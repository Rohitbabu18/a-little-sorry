/*
 * Background music — never autoplays; only starts from the music button.
 * With no file set in content.js it plays a soft, generated music-box melody
 * (Web Audio, no download). Set APOLOGY.music.src to use your own track.
 */
(function () {
  "use strict";

  const cfg = (window.APOLOGY && window.APOLOGY.music) || {};
  const AudioCtx = window.AudioContext || window.webkitAudioContext;

  // Fmaj7 – Em7 – Dm7 – Cmaj7, played gently as a music box.
  const CHORDS = [
    [53, 57, 60, 64],
    [52, 55, 59, 62],
    [50, 53, 57, 60],
    [48, 52, 55, 59],
  ];
  const PATTERN = [0, 1, 2, 3, 2, 1, 3, 2];
  const BPM = 68;
  const EIGHTH = 60 / BPM / 2;
  const VOLUME = 0.6;

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  let ctx = null;
  let master = null;
  let timer = null;
  let nextTime = 0;
  let step = 0;
  let playing = false;
  let stopToken = 0;
  let audioEl = null;

  function setupSynth() {
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = 0;

    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 3400;

    const delay = ctx.createDelay(2);
    delay.delayTime.value = EIGHTH * 3;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    const damp = ctx.createBiquadFilter();
    damp.type = "lowpass";
    damp.frequency.value = 1800;

    master.connect(tone);
    tone.connect(ctx.destination);
    tone.connect(delay);
    delay.connect(damp);
    damp.connect(feedback);
    feedback.connect(delay);
    damp.connect(wet);
    wet.connect(ctx.destination);
  }

  function pluck(time, midi, vel, length) {
    const f = hz(midi);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(vel, time + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, time + length);
    env.connect(master);

    const body = ctx.createOscillator();
    body.type = "sine";
    body.frequency.value = f;
    body.connect(env);

    // a quick bright partial gives the music-box "tine"
    const tineEnv = ctx.createGain();
    tineEnv.gain.setValueAtTime(0.0001, time);
    tineEnv.gain.exponentialRampToValueAtTime(vel * 0.22, time + 0.004);
    tineEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);
    tineEnv.connect(master);
    const tine = ctx.createOscillator();
    tine.type = "sine";
    tine.frequency.value = f * 3.98;
    tine.connect(tineEnv);

    body.start(time);
    tine.start(time);
    body.stop(time + length + 0.05);
    tine.stop(time + 0.4);
  }

  function schedule() {
    while (nextTime < ctx.currentTime + 0.3) {
      const bar = Math.floor(step / 8) % CHORDS.length;
      const i = step % 8;
      const chord = CHORDS[bar];
      const human = 0.85 + Math.random() * 0.15;
      pluck(nextTime, chord[PATTERN[i]] + 12, (i === 0 ? 0.15 : 0.1) * human, 2.4);
      if (i === 0) pluck(nextTime, chord[0] - 12, 0.13, 3.6);
      if (i === 4) pluck(nextTime, chord[2] - 12, 0.06, 2.6);
      if (i === 6 && Math.random() < 0.4) pluck(nextTime + EIGHTH * 0.5, chord[3] + 24, 0.045, 1.8);
      nextTime += EIGHTH;
      step++;
    }
  }

  async function playSynth() {
    if (!AudioCtx) throw new Error("Web Audio unavailable");
    if (!ctx) setupSynth();
    stopToken++;
    await ctx.resume();
    if (!timer) {
      nextTime = ctx.currentTime + 0.08;
      timer = setInterval(schedule, 80);
      schedule();
    }
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(VOLUME, now + 2.5);
  }

  function pauseSynth() {
    if (!ctx) return;
    const token = ++stopToken;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.8);
    setTimeout(() => {
      if (token !== stopToken) return;
      clearInterval(timer);
      timer = null;
      ctx.suspend();
    }, 900);
  }

  function fade(el, to, ms) {
    const from = el.volume;
    const start = performance.now();
    return new Promise((resolve) => {
      function tick(t) {
        const k = Math.min(1, (t - start) / ms);
        el.volume = from + (to - from) * k;
        if (k < 1) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });
  }

  async function playFile() {
    if (!audioEl) {
      audioEl = new Audio(cfg.src);
      audioEl.loop = true;
      audioEl.preload = "auto";
      audioEl.volume = 0;
    }
    stopToken++;
    await audioEl.play();
    fade(audioEl, 0.7, 1500);
  }

  async function pauseFile() {
    if (!audioEl) return;
    const token = ++stopToken;
    await fade(audioEl, 0, 600);
    if (token === stopToken) audioEl.pause();
  }

  const useFile = typeof cfg.src === "string" && cfg.src.trim() !== "";

  window.Music = {
    get playing() { return playing; },
    async play() {
      if (useFile) await playFile();
      else await playSynth();
      playing = true;
      return playing;
    },
    pause() {
      playing = false;
      if (useFile) pauseFile();
      else pauseSynth();
      return playing;
    },
    async toggle() {
      return playing ? this.pause() : this.play();
    },
  };

  // Background tabs throttle timers, which would make the melody stumble.
  document.addEventListener("visibilitychange", () => {
    if (!playing || useFile || !ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });
})();
