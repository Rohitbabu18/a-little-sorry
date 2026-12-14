# A little sorry

A small, hand-made apology letter as a single web page. It opens like an envelope under a night sky
that slowly warms toward dawn as she reads.

**Live:** https://rohitbabu18.github.io/a-little-sorry/

## The experience

1. **Prologue** – "There is something I want to tell you…" and a sealed envelope.
2. **The letter** – the envelope opens and the apology unfolds on paper.
3. **If I could go back…** – a clock that rewinds as you scroll.
4. **Unsaid** – what I wish I'd said sooner, one line at a time.
5. **Little lights** – tap six stars to reveal memories; together they form a heart.
6. **Mending** – press and hold a broken heart until it's mended with gold (kintsugi).
7. **Promises** – four cards that flip to show a promise each.
8. **You matter** – a closing note with no pressure to reply, a lantern to release, replay and share.

Also: optional background music (never autoplays), share / copy link, replay, reduced-motion support,
keyboard and screen-reader friendly, and no build step or dependencies.

## Make it yours (do this before you send the link)

Every word on the page lives in **one file: [`js/content.js`](js/content.js)**.

1. Set `herName` and `yourName` at the top. They fill in everywhere `{her}` and `{me}` appear.
2. Replace every **`[text in square brackets]`**. On the page these show with a dashed gold underline,
   so open the site and look for any you missed. Swap the whole thing, brackets included.
3. Read each section out loud and change any line that isn't true for you two. Most important:
   - `letter.paragraphs`: say plainly what you did and how it affected her. No excuses.
   - `goBack.lines`, `wishes.items`: keep only what you mean.
   - `lights.memories`: six real moments (you can use more or fewer; the stars adjust).
   - `promises.cards`: only promise what you will actually do.
4. Optional: add your own song. Put an mp3 in `assets/` and set `music: { src: "assets/your-song.mp3" }`.
   If you leave it empty, a soft built-in melody plays when she taps **Play music**.

Write it the way you'd say it to her. Plain and true beats poetic.

### Editing on GitHub (no tools needed)

1. Open the repo, go to `js/content.js` and click the ✏️ pencil icon.
2. Make your changes and click **Commit changes** on `main`.
3. The site redeploys automatically in about a minute (see the **Actions** tab).

### Editing locally

```bash
git clone https://github.com/Rohitbabu18/a-little-sorry.git
cd a-little-sorry
python3 -m http.server 8000   # then open http://localhost:8000
```

Edit `js/content.js`, refresh, then `git commit` and `git push` to publish.

## Privacy note

The repository and the site are public, and `robots` is set to `noindex` so search engines are asked
not to list it. Anyone with the link can still read it, so leave out anything she wouldn't want public.
If you'd rather keep it private, consider making the repository private after she's seen it
(GitHub Pages on private repositories requires a paid plan).

## Deployment

`.github/workflows/deploy.yml` publishes the site to GitHub Pages on every push to `main`.
Pages is set to **Source: GitHub Actions** under *Settings → Pages*.

## Files

```
index.html          structure
css/style.css       all styling and animation
js/content.js       ✏️  all words: edit this one
js/main.js          interactions
js/music.js         optional music (generated with Web Audio, or your own file)
assets/             favicon, share image, home-screen icon
```
