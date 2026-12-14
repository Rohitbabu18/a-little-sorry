/*
 * A little sorry — interactions.
 * You shouldn't need to edit this file: all words live in js/content.js.
 */
(function () {
  "use strict";

  const C = window.APOLOGY || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const html = document.documentElement;

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motionQuery.matches;
  const onMotionChange = (e) => { reduced = e.matches; };
  if (motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionChange);
  else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);

  /* ----------------------------------------------------------
     Content
     ---------------------------------------------------------- */
  const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), C);
  const names = (s) =>
    String(s == null ? "" : s)
      .replace(/\{her\}/g, C.herName || "")
      .replace(/\{me\}/g, C.yourName || "");
  const esc = (s) =>
    s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rich = (s) =>
    esc(names(s))
      .replace(/\[([^\]]+)\]/g, '<span class="ph" title="Placeholder — edit in js/content.js">[$1]</span>')
      .replace(/\n/g, "<br>");
  const plain = (s) => names(s).replace(/\[([^\]]+)\]/g, "$1").replace(/\n/g, " ");
  const list = (path) => (Array.isArray(get(path)) ? get(path) : []);

  const ICONS = {
    listen: '<path d="M8 9a4 4 0 1 1 8 0c0 2.6-3 3.2-3 6a3 3 0 0 1-5.6 1.5"/><path d="M5 9a7 7 0 0 1 14 0"/><path d="M11 10.5a1 1 0 1 1 2 0"/>',
    understand: '<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.3-4.6A7.5 7.5 0 1 1 20 11.5z"/><path d="M12 14.6s-3-1.8-3-3.8a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2-3 3.8-3 3.8z"/>',
    respect: '<path d="M5 19c8.5 0 14-5.5 14-14-8.5 0-14 5.5-14 14z"/><path d="M5 19l8-8"/>',
    grow: '<path d="M12 21v-9"/><path d="M12 12C12 8 9 5.5 5 5.5 5 9.5 8 12 12 12z"/><path d="M12 10c0-3.2 2.4-5.5 6.5-5.5 0 3.2-2.4 5.5-6.5 5.5z"/><path d="M8 21h8"/>',
    heart: '<path d="M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>',
  };
  const HEART_SVG =
    '<svg viewBox="0 0 32 29" aria-hidden="true"><path d="M16 28.5S1 19.6 1 9.4C1 4.6 4.7 1 9.2 1c2.9 0 5.4 1.5 6.8 3.8C17.4 2.5 19.9 1 22.8 1 27.3 1 31 4.6 31 9.4c0 10.2-15 19.1-15 19.1z"/></svg>';

  function renderContent() {
    document.title = plain(get("meta.title") || "A little sorry");
    const desc = $('meta[name="description"]');
    if (desc && get("meta.description")) desc.setAttribute("content", plain(get("meta.description")));

    $$("[data-text]").forEach((el) => {
      const v = get(el.dataset.text);
      if (v != null) el.innerHTML = rich(v);
    });

    $("#letterBody").innerHTML = list("letter.paragraphs")
      .map((p) => {
        const short = plain(p).length < 70 ? " is-short" : "";
        return `<p class="${short.trim()}" data-reveal>${rich(p)}</p>`;
      })
      .join("");

    $("#gobackLines").innerHTML = list("goBack.lines")
      .map((l, i) => `<li data-reveal style="--d:${0.12 * i}s">${rich(l)}</li>`)
      .join("");

    $("#wishesList").innerHTML = list("wishes.items")
      .map(
        (w, i) =>
          `<li><p class="wish" data-reveal><span class="wish__num" aria-hidden="true">${i + 1}.</span>${rich(w)}</p></li>`
      )
      .join("");

    $("#finalLines").innerHTML = list("final.lines")
      .map((l, i) => `<p data-reveal style="--d:${0.15 * i}s">${rich(l)}</p>`)
      .join("");

    $("#cards").innerHTML = list("promises.cards")
      .map(
        (c, i) => `
        <button class="card" type="button" aria-pressed="false" data-reveal style="--d:${0.1 * i}s">
          <span class="card__inner">
            <span class="card__face card__front">
              <span class="card__icon" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS[c.icon] || ICONS.heart}</svg></span>
              <span class="card__title">${rich(c.title)}</span>
              <span class="card__tap" aria-hidden="true">Tap to read</span>
            </span>
            <span class="card__face card__back" aria-hidden="true">
              <span class="card__text">${rich(c.text)}</span>
              <span class="card__mark" aria-hidden="true">— promise</span>
            </span>
          </span>
        </button>`
      )
      .join("");
  }

  /* ----------------------------------------------------------
     Atmosphere: stars, floating hearts, bursts
     ---------------------------------------------------------- */
  const sky = $("#sky");
  const fx = $("#fx");

  const Stars = (function () {
    const cv = $("#stars");
    const ctx = cv.getContext("2d");
    let w = 0, h = 0, stars = [], raf = 0, offset = 0, shoot = null, nextShoot = 0;

    function resize(force) {
      const nw = window.innerWidth, nh = window.innerHeight;
      if (!force && nw === w && Math.abs(nh - h) < 140) return; // ignore mobile URL-bar jiggle
      w = nw; h = nh;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = w + "px";
      cv.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(230, Math.round((w * h) / 6500));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.08 ? Math.random() * 0.8 + 1.2 : Math.random() * 0.9 + 0.25,
        a: Math.random() * 0.55 + 0.3,
        s: Math.random() * 1.4 + 0.4,
        ph: Math.random() * Math.PI * 2,
        z: Math.random() * 0.8 + 0.2,
        warm: Math.random() < 0.25,
      }));
      draw(performance.now());
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const y = (((s.y - offset * s.z * 0.06) % h) + h) % h;
        const a = reduced ? s.a : s.a * (0.6 + 0.4 * Math.sin(t * 0.001 * s.s + s.ph));
        ctx.globalAlpha = a;
        ctx.fillStyle = s.warm ? "#ffd9c2" : "#fff6ee";
        ctx.beginPath();
        ctx.arc(s.x, y, s.r, 0, 6.2832);
        ctx.fill();
        if (s.r > 1.2) {
          ctx.globalAlpha = a * 0.18;
          ctx.beginPath();
          ctx.arc(s.x, y, s.r * 4, 0, 6.2832);
          ctx.fill();
        }
      }
      if (!reduced) drawShootingStar(t);
      ctx.globalAlpha = 1;
    }

    function drawShootingStar(t) {
      if (!shoot && t > nextShoot) {
        if (nextShoot) {
          shoot = {
            x: w * (0.35 + Math.random() * 0.65),
            y: h * Math.random() * 0.35,
            vx: -(5 + Math.random() * 3),
            vy: 2 + Math.random() * 1.5,
            life: 1,
          };
        }
        nextShoot = t + 7000 + Math.random() * 9000;
      }
      if (!shoot) return;
      const tail = 18;
      const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * tail, shoot.y - shoot.vy * tail);
      g.addColorStop(0, "rgba(255,240,225," + 0.9 * shoot.life + ")");
      g.addColorStop(1, "rgba(255,240,225,0)");
      ctx.globalAlpha = 1;
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(shoot.x, shoot.y);
      ctx.lineTo(shoot.x - shoot.vx * tail, shoot.y - shoot.vy * tail);
      ctx.stroke();
      shoot.x += shoot.vx;
      shoot.y += shoot.vy;
      shoot.life -= 0.014;
      if (shoot.life <= 0 || shoot.x < -50 || shoot.y > h + 50) shoot = null;
    }

    function loop(t) {
      draw(t);
      raf = requestAnimationFrame(loop);
    }

    return {
      init() {
        resize(true);
        window.addEventListener("resize", () => resize(false), { passive: true });
        window.addEventListener("orientationchange", () => setTimeout(() => resize(true), 300));
        this.start();
      },
      start() {
        if (raf || document.hidden) return;
        if (reduced) { draw(0); return; }
        raf = requestAnimationFrame(loop);
      },
      stop() { cancelAnimationFrame(raf); raf = 0; },
      setOffset(y) { offset = y; if (reduced) draw(0); },
    };
  })();

  const floatLayer = $("#floatHearts");
  function floatHeart() {
    if (reduced || document.hidden || floatLayer.childElementCount > 11) return;
    const el = document.createElement("span");
    const tone = Math.random();
    el.className = "fheart" + (tone < 0.25 ? " is-gold" : tone < 0.5 ? " is-blush" : "");
    const size = 8 + Math.random() * 16;
    el.style.left = Math.random() * 100 + "%";
    el.style.width = size + "px";
    el.style.setProperty("--dur", 11 + Math.random() * 9 + "s");
    el.style.setProperty("--drift", Math.random() * 90 - 45 + "px");
    el.style.setProperty("--o", (0.18 + Math.random() * 0.4).toFixed(2));
    el.innerHTML = HEART_SVG;
    el.addEventListener("animationend", () => el.remove());
    floatLayer.appendChild(el);
  }

  function burst(x, y, count = 16, spread = 140) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      const tone = Math.random();
      el.className = "bheart" + (tone < 0.3 ? " is-gold" : tone < 0.55 ? " is-blush" : "");
      const angle = Math.random() * Math.PI * 2;
      const dist = spread * (0.45 + Math.random() * 0.75);
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.style.setProperty("--s", 9 + Math.random() * 14 + "px");
      el.style.setProperty("--tx", Math.cos(angle) * dist + "px");
      el.style.setProperty("--ty", Math.sin(angle) * dist - 40 + "px");
      el.style.setProperty("--r", Math.random() * 60 - 30 + "deg");
      el.style.animationDelay = Math.random() * 0.12 + "s";
      el.innerHTML = HEART_SVG;
      el.addEventListener("animationend", () => el.remove());
      fx.appendChild(el);
    }
  }

  function sparks(x, y, count = 14) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "spark";
      el.style.left = x + (Math.random() * 30 - 15) + "px";
      el.style.top = y + "px";
      el.style.setProperty("--tx", Math.random() * 80 - 40 + "px");
      el.style.setProperty("--ty", -(60 + Math.random() * 160) + "px");
      el.style.setProperty("--dur", 1.4 + Math.random() * 1.6 + "s");
      el.style.animationDelay = Math.random() * 0.8 + "s";
      el.addEventListener("animationend", () => el.remove());
      fx.appendChild(el);
    }
  }

  const centerOf = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };

  /* ----------------------------------------------------------
     Reveal on scroll
     ---------------------------------------------------------- */
  const revealer =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add("is-in");
                revealer.unobserve(e.target);
              }
            }),
          { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
        )
      : null;

  function observeReveals() {
    $$("#story [data-reveal]").forEach((el) => {
      el.classList.remove("is-in");
      if (revealer) revealer.observe(el);
      else el.classList.add("is-in");
    });
  }

  /* ----------------------------------------------------------
     Scroll: progress, chapters, sky, clock
     ---------------------------------------------------------- */
  const progressBar = $("#progressBar");
  const chapterNum = $("#chapterNum");
  const chapterName = $("#chapterName");
  const sections = $$("main section[data-chapter]");
  const total = String(sections.length).padStart(2, "0");
  let currentChapter = -1;
  let ticking = false;

  const hourHand = $("#hourHand");
  const minuteHand = $("#minuteHand");
  const clockTrail = $("#clockTrail");
  const goback = $("#goback");

  function buildClock() {
    const ticks = [];
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      const a = (i / 60) * Math.PI * 2;
      const r1 = major ? 78 : 83, r2 = 87;
      const x1 = 100 + Math.sin(a) * r1, y1 = 100 - Math.cos(a) * r1;
      const x2 = 100 + Math.sin(a) * r2, y2 = 100 - Math.cos(a) * r2;
      ticks.push(
        `<line class="clock__tick${major ? " is-major" : ""}" x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`
      );
    }
    $("#clockTicks").innerHTML = ticks.join("");
  }

  function setClock(p) {
    // The hands start at 10:10 and sweep backwards as you scroll through the section.
    const back = reduced ? 0 : p * 1080;
    const minute = 60 - back;
    const hour = 305 - back / 12;
    minuteHand.setAttribute("transform", `rotate(${minute.toFixed(2)} 100 100)`);
    hourHand.setAttribute("transform", `rotate(${hour.toFixed(2)} 100 100)`);
    // short glowing trail behind the minute hand
    const sweep = Math.min(70, back);
    if (sweep < 1) { clockTrail.setAttribute("d", ""); return; }
    const r = 66;
    const a1 = (minute * Math.PI) / 180, a2 = ((minute + sweep) * Math.PI) / 180;
    const x1 = 100 + Math.sin(a1) * r, y1 = 100 - Math.cos(a1) * r;
    const x2 = 100 + Math.sin(a2) * r, y2 = 100 - Math.cos(a2) * r;
    clockTrail.setAttribute("d", `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`);
  }

  function update() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const p = clamp(y / max, 0, 1);
    sky.style.setProperty("--progress", p.toFixed(4));
    progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
    Stars.setOffset(y);

    let idx = 0;
    sections.forEach((s, i) => {
      if (!s.closest("[hidden]") && s.getBoundingClientRect().top <= vh * 0.5) idx = i;
    });
    if (idx !== currentChapter) {
      currentChapter = idx;
      chapterNum.textContent = `${String(idx + 1).padStart(2, "0")} / ${total}`;
      chapterName.textContent = sections[idx].dataset.chapter;
    }

    const r = goback.getBoundingClientRect();
    if (r.height) setClock(clamp((vh - r.top) / (vh + r.height), 0, 1));
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  /* ----------------------------------------------------------
     Opening the letter
     ---------------------------------------------------------- */
  const intro = $("#intro");
  const story = $("#story");
  const envelope = $("#envelope");
  const openBtn = $("#openBtn");
  const openLabel = $("#openLabel");
  let opened = false;
  let opening = false;

  function scrollToLetter() {
    $("#letter").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    setTimeout(() => $("#letterTitle").focus({ preventScroll: true }), reduced ? 50 : 1000);
  }

  async function openLetter() {
    if (opened) return scrollToLetter();
    if (opening) return;
    opening = true;
    openBtn.setAttribute("aria-expanded", "true");
    envelope.classList.add("is-open");
    const [x, y] = centerOf(envelope);
    setTimeout(() => burst(x, y - 40, 18, 170), reduced ? 0 : 650);
    await sleep(reduced ? 100 : 1900);

    story.hidden = false;
    html.classList.remove("is-locked");
    intro.classList.add("is-opened");
    openLabel.textContent = "Read the letter";
    opened = true;
    opening = false;
    observeReveals();
    update();
    scrollToLetter();
  }

  /* ----------------------------------------------------------
     Little lights — heart constellation
     ---------------------------------------------------------- */
  const constellation = $("#constellation");
  const memoryText = $("#memoryText");
  const memoryCount = $("#memoryCount");
  const lightsComplete = $("#lightsComplete");
  const memories = list("lights.memories");
  let visited = [];
  let starButtons = [];
  let segs = [];

  function heartPoint(t) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return { x: 50 + x * 2.75, y: 9 + (12 - y) * 2.75 };
  }

  function buildConstellation() {
    const N = memories.length;
    if (!N) { $("#lights").remove(); return; }
    const outline = [];
    for (let i = 0; i <= 160; i++) {
      const p = heartPoint((i / 160) * Math.PI * 2);
      outline.push(`${i ? "L" : "M"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
    }
    const d = outline.join("") + "Z";
    $("#heartOutline").setAttribute("d", d);
    $("#heartFill").setAttribute("d", d);

    const dust = [];
    for (let i = 0; i < 46; i++) {
      const p = heartPoint((i / 46) * Math.PI * 2 + 0.05);
      const jx = (Math.random() - 0.5) * 3, jy = (Math.random() - 0.5) * 3;
      dust.push(`<circle cx="${(p.x + jx).toFixed(2)}" cy="${(p.y + jy).toFixed(2)}" r="${(0.25 + Math.random() * 0.35).toFixed(2)}"/>`);
    }
    const dustG = $("#heartDust");
    dustG.innerHTML = dust.join("");
    dustG.setAttribute("class", "constellation__dust");

    const pts = memories.map((_, i) => heartPoint((i / N) * Math.PI * 2));
    $("#heartSegs").innerHTML = pts
      .map((p, i) => {
        const q = pts[(i + 1) % N];
        return `<line class="constellation__seg" pathLength="1" x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${q.x.toFixed(2)}" y2="${q.y.toFixed(2)}"/>`;
      })
      .join("");
    segs = $$("#heartSegs line");

    const holder = $("#starButtons");
    holder.innerHTML = pts
      .map(
        (p, i) =>
          `<button class="star" type="button" style="left:${p.x}%;top:${p.y}%;--tw:${(-Math.random() * 2.6).toFixed(2)}s" aria-pressed="false" aria-label="Memory ${i + 1} of ${N}"></button>`
      )
      .join("");
    starButtons = $$(".star", holder);
    starButtons.forEach((b, i) => b.addEventListener("click", () => showMemory(i)));
    resetConstellation();
  }

  function resetConstellation() {
    visited = memories.map(() => false);
    starButtons.forEach((b) => {
      b.classList.remove("is-visited", "is-current");
      b.setAttribute("aria-pressed", "false");
    });
    segs.forEach((s) => s.classList.remove("is-on"));
    constellation.classList.remove("is-complete");
    lightsComplete.classList.remove("is-in");
    memoryCount.textContent = "";
    memoryText.innerHTML = rich(get("lights.empty") || "");
  }

  function showMemory(i) {
    const N = memories.length;
    const first = !visited[i];
    visited[i] = true;
    starButtons.forEach((b, j) => b.classList.toggle("is-current", j === i));
    starButtons[i].classList.add("is-visited");
    starButtons[i].setAttribute("aria-pressed", "true");

    memoryText.classList.add("is-swapping");
    setTimeout(() => {
      memoryCount.textContent = `Memory ${i + 1} of ${N}`;
      memoryText.innerHTML = rich(memories[i]);
      memoryText.classList.remove("is-swapping");
    }, reduced ? 0 : 220);

    segs.forEach((s, k) => {
      if (visited[k] && visited[(k + 1) % N]) s.classList.add("is-on");
    });

    if (first) {
      const [x, y] = centerOf(starButtons[i]);
      burst(x, y, 5, 50);
    }
    if (first && visited.every(Boolean)) {
      constellation.classList.add("is-complete");
      lightsComplete.classList.add("is-in");
      const [x, y] = centerOf(constellation);
      setTimeout(() => burst(x, y, 24, 200), reduced ? 0 : 900);
    }
  }

  /* ----------------------------------------------------------
     Mending heart — press & hold
     ---------------------------------------------------------- */
  const mendBtn = $("#mendBtn");
  const mendRing = $("#mendRing");
  const halfLeft = $("#halfLeft");
  const halfRight = $("#halfRight");
  const mendHint = $("#mendHint");
  const mendAfter = $("#mendAfter");
  const RING = 2 * Math.PI * 56;
  const HOLD_MS = 2200;
  let mendP = 0, holding = false, mended = false, mendRaf = 0, lastT = 0;

  mendRing.style.strokeDasharray = RING.toFixed(2);

  function renderMend() {
    const q = 1 - Math.pow(1 - mendP, 2);
    const apart = 1 - q;
    halfLeft.style.transform = `translate(${(-8 * apart).toFixed(2)}px, ${(2 * apart).toFixed(2)}px) rotate(${(-10 * apart).toFixed(2)}deg)`;
    halfRight.style.transform = `translate(${(8 * apart).toFixed(2)}px, ${(2 * apart).toFixed(2)}px) rotate(${(10 * apart).toFixed(2)}deg)`;
    mendRing.style.strokeDashoffset = (RING * (1 - mendP)).toFixed(2);
    mendBtn.style.setProperty("--p", mendP.toFixed(3));
  }

  function mendTick(t) {
    const dt = Math.min(64, t - lastT);
    lastT = t;
    if (mended) { mendRaf = 0; return; }
    mendP = holding ? Math.min(1, mendP + dt / HOLD_MS) : Math.max(0, mendP - dt / 900);
    renderMend();
    if (mendP >= 1) { mendRaf = 0; completeMend(); return; }
    mendRaf = holding || mendP > 0 ? requestAnimationFrame(mendTick) : 0;
  }

  function startHold(e) {
    if (mended) return;
    if (e && e.pointerId != null && mendBtn.setPointerCapture) {
      try { mendBtn.setPointerCapture(e.pointerId); } catch (_) { /* not capturable */ }
    }
    holding = true;
    mendBtn.classList.add("is-holding");
    if (!mendRaf) {
      lastT = performance.now();
      mendRaf = requestAnimationFrame(mendTick);
    }
  }

  function endHold() {
    holding = false;
    mendBtn.classList.remove("is-holding");
  }

  function completeMend() {
    mended = true;
    holding = false;
    mendP = 1;
    renderMend();
    mendBtn.classList.remove("is-holding");
    mendBtn.classList.add("is-mended");
    mendBtn.setAttribute("aria-disabled", "true");
    mendBtn.setAttribute("aria-label", "The heart is mended");
    mendHint.classList.add("is-hidden");
    mendAfter.classList.add("is-in");
    if (navigator.vibrate) { try { navigator.vibrate([18, 60, 24]); } catch (_) { /* ignore */ } }
    const [x, y] = centerOf(mendBtn);
    burst(x, y, 20, 180);
    sparks(x, y + 20, 10);
  }

  function resetMend() {
    mended = false;
    holding = false;
    mendP = 0;
    cancelAnimationFrame(mendRaf);
    mendRaf = 0;
    mendBtn.classList.remove("is-mended", "is-holding");
    mendBtn.removeAttribute("aria-disabled");
    mendBtn.setAttribute("aria-label", "Mend the heart: press and hold, or press Enter");
    mendHint.classList.remove("is-hidden");
    mendAfter.classList.remove("is-in");
    renderMend();
  }

  mendBtn.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    startHold(e);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => mendBtn.addEventListener(ev, endHold));
  mendBtn.addEventListener("contextmenu", (e) => e.preventDefault());
  mendBtn.addEventListener("click", (e) => {
    // Keyboard activation (Enter / Space) arrives as a click with detail 0.
    if (e.detail === 0 && !mended) {
      mendP = 0.999;
      completeMend();
    }
  });

  /* ----------------------------------------------------------
     Promise cards
     ---------------------------------------------------------- */
  const promisesNote = $("#promisesNote");
  let readCards = new Set();

  function bindCards() {
    $$("#cards .card").forEach((card, i) => {
      card.addEventListener("click", () => {
        const flipped = card.classList.toggle("is-flipped");
        setCardFace(card, flipped);
        if (flipped) {
          const isNew = !readCards.has(i);
          readCards.add(i);
          if (isNew) {
            const [x, y] = centerOf(card);
            burst(x, y, 6, 70);
          }
          if (readCards.size === $$("#cards .card").length) promisesNote.classList.add("is-in");
        }
      });
    });
  }

  function setCardFace(card, flipped) {
    card.setAttribute("aria-pressed", String(flipped));
    $(".card__front", card).setAttribute("aria-hidden", String(flipped));
    $(".card__back", card).setAttribute("aria-hidden", String(!flipped));
  }

  function resetCards() {
    readCards = new Set();
    $$("#cards .card").forEach((c) => {
      c.classList.remove("is-flipped");
      setCardFace(c, false);
    });
    promisesNote.classList.remove("is-in");
  }

  /* ----------------------------------------------------------
     Lantern & ending
     ---------------------------------------------------------- */
  const lantern = $("#lantern");
  const lanternBtn = $("#lanternBtn");
  const lanternStage = $(".lantern-stage");
  const finalAfter = $("#finalAfter");

  async function releaseLantern() {
    if (lanternStage.classList.contains("is-released")) return;
    lanternStage.classList.add("is-released");
    lanternBtn.disabled = true;
    const [x, y] = centerOf(lantern);
    sparks(x, y + 30, 18);
    lantern.classList.add("is-rising");
    await sleep(reduced ? 50 : 1600);
    finalAfter.classList.add("is-in");
    await sleep(reduced ? 0 : 500);
    const [fx2, fy2] = centerOf($("#finalTitle"));
    burst(fx2, fy2, 26, 220);
  }

  function resetLantern() {
    lanternStage.classList.remove("is-released");
    lanternBtn.disabled = false;
    lantern.classList.remove("is-rising");
    finalAfter.classList.remove("is-in");
  }

  function jumpToTop() {
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prev;
  }

  /* ----------------------------------------------------------
     Replay & share
     ---------------------------------------------------------- */
  const curtain = $("#curtain");

  async function replay() {
    curtain.classList.add("is-on");
    await sleep(reduced ? 30 : 750);

    jumpToTop();
    story.hidden = true;
    html.classList.add("is-locked");
    opened = false;
    envelope.classList.remove("is-open");
    intro.classList.remove("is-opened");
    openBtn.setAttribute("aria-expanded", "false");
    openLabel.innerHTML = rich(get("intro.button"));
    resetConstellation();
    resetMend();
    resetCards();
    resetLantern();
    fx.innerHTML = "";
    $$("#story [data-reveal]").forEach((el) => el.classList.remove("is-in"));
    currentChapter = -1;
    update();

    intro.classList.add("is-replaying");
    void intro.offsetWidth; // restart the entrance transition
    curtain.classList.remove("is-on");
    await sleep(80);
    intro.classList.remove("is-replaying");
    openBtn.focus({ preventScroll: true });
  }

  const toastEl = $("#toast");
  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 3200);
  }

  function copyFallback(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }

  async function share() {
    const url = location.origin + location.pathname;
    const data = { title: plain(get("meta.title")), text: plain(get("share.text") || ""), url };
    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied — send it whenever it feels right.");
    } catch (_) {
      if (copyFallback(url)) toast("Link copied — send it whenever it feels right.");
      else toast(url);
    }
  }

  /* ----------------------------------------------------------
     Music button
     ---------------------------------------------------------- */
  const musicBtn = $("#musicBtn");
  const musicLabel = $("#musicLabel");
  function setMusicUI(on) {
    musicBtn.setAttribute("aria-pressed", String(on));
    musicLabel.textContent = on ? "Pause music" : "Play music";
    musicBtn.setAttribute("aria-label", on ? "Pause background music" : "Play background music");
  }
  musicBtn.addEventListener("click", async () => {
    if (!window.Music) return;
    try {
      const on = await window.Music.toggle();
      setMusicUI(on);
    } catch (_) {
      setMusicUI(false);
      toast("Music couldn't start on this device.");
    }
  });

  /* ----------------------------------------------------------
     Boot
     ---------------------------------------------------------- */
  function boot() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    jumpToTop();
    renderContent();
    buildClock();
    setClock(0);
    buildConstellation();
    bindCards();
    renderMend();
    setMusicUI(false);
    if (!navigator.share) $("#shareLabel").textContent = "Copy link";

    Stars.init();
    setInterval(floatHeart, 1500);
    for (let i = 0; i < 3; i++) setTimeout(floatHeart, i * 400);

    openBtn.addEventListener("click", openLetter);
    envelope.addEventListener("click", openLetter);
    lanternBtn.addEventListener("click", releaseLantern);
    $("#replayBtn").addEventListener("click", replay);
    $("#shareBtn").addEventListener("click", share);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    document.addEventListener("visibilitychange", () => (document.hidden ? Stars.stop() : Stars.start()));
    update();

    // Loading → reveal the prologue once fonts are in (or after a short cap).
    const started = performance.now();
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, sleep(1800)]).then(async () => {
      const elapsed = performance.now() - started;
      await sleep(Math.max(0, (reduced ? 200 : 1100) - elapsed));
      const loader = $("#loader");
      loader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      setTimeout(() => loader.setAttribute("hidden", ""), 1000);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
