/*
 * ─────────────────────────────────────────────────────────────
 *  ✏️  EDIT ME — every word on the page lives in this one file.
 * ─────────────────────────────────────────────────────────────
 *
 *  • Anything inside [square brackets] is a placeholder. It shows up on the
 *    page with a dashed underline so you can spot what is left to write.
 *    Replace the whole thing, brackets included, with your own words.
 *  • {her} and {me} are filled in automatically from herName / yourName.
 *  • Use \n inside a line for a line break.
 *  • Lists (paragraphs, lines, memories, promises…) can be longer or shorter —
 *    add or remove items and the page adapts.
 *  • Write it the way you would say it to her. Plain and true beats poetic.
 */
window.APOLOGY = {
  herName: "[Her name]",
  yourName: "[Your name]",

  meta: {
    title: "A little sorry",
    description: "There is something I want to tell you…",
  },

  // Optional: your own music file, e.g. "assets/our-song.mp3".
  // Leave empty to use the soft built-in melody. Music never autoplays.
  music: { src: "" },

  share: {
    text: "There is something I want to tell you…",
  },

  intro: {
    eyebrow: "For {her}",
    title: "There is something\nI want to tell you…",
    sub: "It isn't much. But it's honest, and it's overdue.",
    envelopeNote: "For {her}",
    button: "Open the letter",
    hint: "Take your time. Music is optional — the button is at the top.",
  },

  letter: {
    greeting: "Dear {her},",
    paragraphs: [
      "I've started this letter more times than I can count. Every version tried to say too much, or said it too carefully. So I'll keep it simple, because you deserve simple and honest: I'm sorry.",
      "I'm sorry for [what you did — name it plainly, in your own words, without softening it].",
      "I know it hurt you. [How you understand it made her feel — use her words if she told you.] I'm not going to explain it away or ask you to see my side. Whatever was going on with me, it didn't give me the right to make you feel that way.",
      "You didn't deserve that. Not for a single moment.",
      "That's on me — fully. Not on the timing, not on the situation, and never on you.",
    ],
    signoff: "Honestly,",
    signature: "{me}",
  },

  goBack: {
    title: "If I could go back…",
    lines: [
      "I'd slow down and actually listen.",
      "I'd choose my words with more care.",
      "I'd think about how it would feel for you, first.",
      "[One thing you would do differently in that moment]",
    ],
    closing: "But I can't turn back the clock. I can only choose who I am from here.",
  },

  wishes: {
    title: "What I wish I'd said sooner",
    items: [
      "That your feelings were never an inconvenience to me.",
      "That I notice so much more than I ever show.",
      "That I'm grateful for [something about her you're truly grateful for].",
      "That I'm sorry it took me this long to say any of this.",
    ],
  },

  lights: {
    title: "Little lights I carry",
    sub: "Small moments that stayed with me. Tap each star.",
    empty: "Tap a star to begin.",
    memories: [
      "[A moment with her you never want to forget]",
      "[Something she does that always makes you smile]",
      "[A place that will always remind you of her]",
      "[A song, a joke or a word that belongs to the two of you]",
      "[A time she was there for you when you needed it]",
      "[Something about her you admire more than you've ever told her]",
    ],
    complete: "Every one of these is part of why this matters so much to me.",
  },

  mend: {
    title: "Some things don't mend overnight",
    sub: "Press and hold the heart.",
    after:
      "I know words alone can't fix what I broke. I'm ready to do the slow, quiet work of earning your trust again — at whatever pace feels right to you, if and when it does.",
    note: "In kintsugi, broken pottery is repaired with gold, so the mend becomes part of its story.",
  },

  promises: {
    title: "What I'm promising",
    sub: "Not words to win you back — just how I mean to show up, whatever you decide. Tap each card.",
    cards: [
      {
        icon: "listen",
        title: "To listen",
        text: "To listen to understand you — not to reply, and not to defend myself.",
      },
      {
        icon: "understand",
        title: "To understand",
        text: "To ask how you feel, and to believe you when you tell me.",
      },
      {
        icon: "respect",
        title: "To respect",
        text: "To respect your feelings, your time and your space — including if you need distance right now.",
      },
      {
        icon: "grow",
        title: "To show, not tell",
        text: "To prove this through what I do, not what I say. [One specific, realistic change you will actually make.]",
      },
    ],
    allRead: "I'd rather keep these quietly than say them loudly.",
  },

  final: {
    eyebrow: "One last thing",
    title: "You matter.",
    lines: [
      "You don't have to reply to this. You don't have to forgive me, or decide anything at all.",
      "Take all the time and space you need. Whatever you choose, I'll respect it.",
    ],
    lanternButton: "Send a little light",
    lanternHint: "No reply needed — this one is just for you.",
    last: "I just needed you to know that you matter to me — today, and whatever comes next.",
    signoff: "Always rooting for you,",
    signature: "{me}",
  },

  footer: "Made by hand, for one person.",
};
