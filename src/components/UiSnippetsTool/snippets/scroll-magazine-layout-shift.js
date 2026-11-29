const scrollMagazineLayoutShift = {
  id: 'scroll-magazine-layout-shift',
  title: 'Scroll Magazine Layout Shift',
  lastmod: '2026-11-29',
  category: 'scroll',
  cdnUrls: [
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js',
  ],
  html: `<section class="mag-stage" id="magStage">
  <header class="mag-run">
    <span class="mag-mast">Analog</span>
    <span class="mag-section">
      <span class="on">01 · Opening</span>
      <span>02 · The Makers</span>
      <span>03 · In Their Words</span>
      <span>04 · Coda</span>
    </span>
    <span class="mag-issue">Issue 07 · Winter 2026</span>
  </header>

  <!-- The four spreads are CSS grid layouts (see data-l rules in the CSS). -->
  <div class="mag-page is-live" id="magPage" data-l="0">
    <h2 class="m m-head">The Slow Return of Analog Craft</h2>
    <figure class="m m-img m-a"><img src="https://picsum.photos/id/1060/1400/1000" alt="A pour-over coffee being brewed by hand at a café bar"></figure>
    <figure class="m m-img m-b"><img src="https://picsum.photos/id/435/900/700" alt="Gloved hands holding a vintage film camera"></figure>
    <blockquote class="m m-quote">“Craft is not nostalgia. It is attention, repeated until it becomes a language.”</blockquote>
    <div class="m m-body">
      <p>Across a dozen studios, the same quiet shift is underway: makers trading automation for the friction of the hand. It is not a rejection of technology so much as a choice about what deserves it.</p>
      <p>The result is work that resists being scrolled past: objects and pages built to be held, read slowly and returned to.</p>
    </div>
  </div>

  <footer class="mag-foot">
    <span class="mag-hint">Scroll to turn the page ↓</span>
    <span class="mag-ticks" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></span>
    <span class="mag-folio">Spread <strong id="magNum">01</strong> / 04</span>
  </footer>
  <div class="mag-sweep" aria-hidden="true"></div>
</section>

<section class="mag-after">
  <p class="mag-after-kicker">End of feature</p>
  <h2>Four spreads, one set of elements.</h2>
  <p>Scroll back up and the same headline, photos, quote and text rebuild each earlier spread in reverse.</p>
</section>`,

  css: `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,800;1,500&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#f3ede2}
body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}

.mag-stage{
  --paper:#f3ede2;--ink:#1d1915;--accent:#9a3b25;
  position:relative;height:100vh;height:100dvh;overflow:hidden;
  display:grid;grid-template-rows:auto 1fr auto;gap:clamp(10px,2vh,20px);
  padding:clamp(14px,3vh,28px) clamp(16px,4vw,56px);
  background:var(--paper);color:var(--ink);
}

/* running head and folio */
.mag-run,.mag-foot{position:relative;display:flex;align-items:center;justify-content:space-between;gap:16px;font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase}
.mag-run{padding-bottom:10px}
.mag-run::after,.mag-foot::before{content:"";position:absolute;left:0;right:0;height:1px;background:currentColor;opacity:.25}
.mag-run::after{bottom:0}
.mag-foot{padding-top:10px}
.mag-foot::before{top:0}
.mag-mast{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:500;font-size:22px;letter-spacing:0;text-transform:none}
.mag-section{display:grid;text-align:center}
.mag-section span{grid-area:1/1;opacity:0;transform:translateY(6px);transition:opacity .35s ease,transform .35s ease}
.mag-section span.on{opacity:1;transform:none}
.mag-hint{opacity:.7}
.mag-ticks{display:flex;gap:6px}
.mag-ticks i{width:22px;height:3px;border-radius:2px;background:currentColor;opacity:.2;transition:opacity .3s}
.mag-ticks i.on{opacity:1}
.mag-folio strong{font-family:'Playfair Display',Georgia,serif;font-size:15px;letter-spacing:0}

/* ---------- the page ---------- */
.mag-page{position:relative;min-height:0;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));gap:clamp(8px,1.4vw,18px)}
.m{--op:1;min-width:0;min-height:0;overflow:hidden}
/* Live: the script places every element absolutely and tweens between measured spreads.
   grid-area:auto matters: an absolutely positioned grid child would otherwise be placed
   relative to its grid area instead of the page, offsetting every measured position. */
.mag-page.is-live > .m{position:absolute;left:0;top:0;grid-area:auto!important}
/* Measuring: elements drop back into the grid so their real spot in each spread can be read. */
.mag-page:not(.is-live) > .m{position:relative;left:auto!important;top:auto!important;width:auto!important;height:auto!important;font-size:var(--fs)!important;opacity:1!important}

.m-head{--fs:40px;font-family:'Playfair Display',Georgia,serif;font-weight:800;line-height:.98;letter-spacing:-.02em}
.m-img{position:relative;border-radius:2px;background:#2a2420}
.m-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.m-quote{--fs:18px;font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:500;line-height:1.2;color:var(--accent);border-left:3px solid var(--accent);padding-left:.7em}
.m-body{--fs:15px;line-height:1.65;
  -webkit-mask:linear-gradient(#000 82%,transparent);mask:linear-gradient(#000 82%,transparent)}
.m-body p + p{margin-top:.8em}
.m-body p:first-child::first-letter{float:left;font-family:'Playfair Display',Georgia,serif;font-weight:800;font-size:3.3em;line-height:.82;padding:.04em .08em 0 0;color:var(--accent)}

/* ---------- the four spreads (grid-area: row-start / col-start / row-end / col-end) ---------- */
/* 01 Opening: big headline, tall photo right */
.mag-page[data-l="0"] .m-head{grid-area:1/1/4/8;--fs:clamp(38px,5.6vw,84px)}
.mag-page[data-l="0"] .m-a{grid-area:1/8/9/13}
.mag-page[data-l="0"] .m-b{grid-area:5/5/9/8}
.mag-page[data-l="0"] .m-body{grid-area:5/1/9/5}
.mag-page[data-l="0"] .m-quote{grid-area:4/1/5/7;--op:0}
/* 02 The Makers: full-height photo left, text column right */
.mag-page[data-l="1"] .m-a{grid-area:1/1/9/7}
.mag-page[data-l="1"] .m-head{grid-area:1/7/3/13;--fs:clamp(26px,3vw,44px)}
.mag-page[data-l="1"] .m-body{grid-area:3/7/7/11}
.mag-page[data-l="1"] .m-b{grid-area:6/10/9/13}
.mag-page[data-l="1"] .m-quote{grid-area:7/7/9/10;--fs:16px}
/* 03 In Their Words: the quote takes the page */
.mag-page[data-l="2"] .m-head{grid-area:1/1/2/9;--fs:clamp(16px,1.6vw,22px)}
.mag-page[data-l="2"] .m-quote{grid-area:2/2/6/12;--fs:clamp(28px,4vw,58px)}
.mag-page[data-l="2"] .m-a{grid-area:6/1/9/4}
.mag-page[data-l="2"] .m-body{grid-area:6/4/9/10}
.mag-page[data-l="2"] .m-b{grid-area:6/10/9/13}
/* 04 Coda: wide banner photo, headline and text below */
.mag-page[data-l="3"] .m-a{grid-area:1/1/5/13}
.mag-page[data-l="3"] .m-head{grid-area:5/1/7/8;--fs:clamp(30px,3.8vw,56px)}
.mag-page[data-l="3"] .m-body{grid-area:5/8/9/13}
.mag-page[data-l="3"] .m-b{grid-area:7/1/9/4}
.mag-page[data-l="3"] .m-quote{grid-area:7/4/9/8;--fs:17px}

/* the light band that sweeps across during a page turn */
.mag-sweep{position:absolute;top:0;bottom:0;left:0;width:40%;pointer-events:none;transform:translateX(-120%);
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.22) 45%,rgba(0,0,0,.12) 55%,transparent)}

.mag-after{min-height:70vh;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;text-align:center;padding:48px 24px;background:#fbfaf7;color:#141414}
.mag-after-kicker{font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#2f5d50}
.mag-after h2{font-family:'Playfair Display',Georgia,serif;font-size:clamp(26px,3.4vw,40px)}
.mag-after p{max-width:480px;color:#5c5650;font-size:15.5px;line-height:1.7}

/* ---------- phones: the same four spreads on a 6 x 10 grid ---------- */
@media (max-width:700px){
  .mag-page{grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(10,minmax(0,1fr));gap:8px}
  .mag-issue,.mag-hint{display:none}
  .m-body{--fs:13.5px}
  .mag-page[data-l="0"] .m-head{grid-area:1/1/4/7;--fs:clamp(30px,9vw,44px)}
  .mag-page[data-l="0"] .m-a{grid-area:4/1/8/5}
  .mag-page[data-l="0"] .m-b{grid-area:4/5/8/7}
  .mag-page[data-l="0"] .m-body{grid-area:8/1/11/7}
  .mag-page[data-l="0"] .m-quote{grid-area:7/1/8/7;--op:0}
  .mag-page[data-l="1"] .m-a{grid-area:1/1/5/7}
  .mag-page[data-l="1"] .m-head{grid-area:5/1/7/7;--fs:26px}
  .mag-page[data-l="1"] .m-body{grid-area:7/1/11/5}
  .mag-page[data-l="1"] .m-b{grid-area:7/5/10/7}
  .mag-page[data-l="1"] .m-quote{grid-area:10/5/11/7;--fs:12px;--op:0}
  .mag-page[data-l="2"] .m-head{grid-area:1/1/2/7;--fs:15px}
  .mag-page[data-l="2"] .m-quote{grid-area:2/1/6/7;--fs:clamp(24px,7vw,32px)}
  .mag-page[data-l="2"] .m-a{grid-area:6/1/10/4}
  .mag-page[data-l="2"] .m-b{grid-area:6/4/10/7}
  .mag-page[data-l="2"] .m-body{grid-area:10/1/11/7;--op:0}
  .mag-page[data-l="3"] .m-a{grid-area:1/1/4/7}
  .mag-page[data-l="3"] .m-head{grid-area:4/1/6/7;--fs:28px}
  .mag-page[data-l="3"] .m-body{grid-area:6/1/9/7}
  .mag-page[data-l="3"] .m-b{grid-area:9/1/11/3}
  .mag-page[data-l="3"] .m-quote{grid-area:9/3/11/7;--fs:14px}
}`,

  js: `gsap.registerPlugin(ScrollTrigger);

const stage = document.getElementById('magStage');
const page = document.getElementById('magPage');
const els = gsap.utils.toArray('#magPage > .m');
const labels = gsap.utils.toArray('.mag-section span');
const ticks = gsap.utils.toArray('.mag-ticks i');
const numEl = document.getElementById('magNum');
const hint = stage.querySelector('.mag-hint');
const sweep = stage.querySelector('.mag-sweep');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Colours per spread; tweened as CSS variables on the stage.
const THEMES = [
  { '--paper': '#f3ede2', '--ink': '#1d1915', '--accent': '#9a3b25' }, // 01 cream
  { '--paper': '#151311', '--ink': '#f3ede2', '--accent': '#e3a868' }, // 02 ink black
  { '--paper': '#c4553a', '--ink': '#fff6ea', '--accent': '#1d1915' }, // 03 terracotta
  { '--paper': '#fbfaf7', '--ink': '#141414', '--accent': '#2f5d50' }, // 04 white
];
const N = THEMES.length;
const HOLD = 0.5, MOVE = 1; // timeline units: rest on a spread, then turn the page

// Measure where every element sits in every spread. The layouts live in the CSS
// (.mag-page[data-l="k"] rules), so the script only reads them: switch the page
// out of live mode, apply each data-l in turn and read the boxes.
let snaps = [];
function measure() {
  page.classList.remove('is-live');
  const pr = page.getBoundingClientRect();
  snaps = [];
  for (let k = 0; k < N; k++) {
    page.dataset.l = k;
    snaps.push(els.map(el => {
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      return {
        left: r.left - pr.left, top: r.top - pr.top, width: r.width, height: r.height,
        fontSize: parseFloat(cs.fontSize), opacity: parseFloat(cs.getPropertyValue('--op')),
      };
    }));
  }
  page.dataset.l = 0;
  page.classList.add('is-live');
}
measure();
// Re-measure before every ScrollTrigger refresh (resize, font load), then the
// function-based tween values below pick up the new numbers.
ScrollTrigger.addEventListener('refreshInit', measure);
if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());

const val = (k, i, p) => () => snaps[k][i][p];
const box = (k, i) => ({
  left: val(k, i, 'left'), top: val(k, i, 'top'), width: val(k, i, 'width'), height: val(k, i, 'height'),
  fontSize: val(k, i, 'fontSize'), opacity: val(k, i, 'opacity'),
});

let shown = -1;
const tl = gsap.timeline({
  onUpdate: update,
  scrollTrigger: {
    trigger: stage,
    start: 'top top',
    end: () => '+=' + Math.round(window.innerHeight * 3.4),
    pin: true,
    scrub: reduceMotion ? true : 0.8,
    invalidateOnRefresh: true,
  },
});

els.forEach((el, i) => tl.set(el, box(0, i), 0));
tl.set(stage, THEMES[0], 0);
for (let k = 1; k < N; k++) {
  const t0 = HOLD + (k - 1) * (MOVE + HOLD);
  // Every element moves from its spot in spread k-1 to its spot in spread k,
  // a few hundredths apart so the page settles like a real turn.
  els.forEach((el, i) => {
    tl.fromTo(el, box(k - 1, i), Object.assign(box(k, i), { duration: MOVE, ease: 'power3.inOut', immediateRender: false }), t0 + i * 0.04);
  });
  tl.fromTo(stage, Object.assign({}, THEMES[k - 1]), Object.assign({}, THEMES[k], { duration: MOVE * 0.6, ease: 'none', immediateRender: false }), t0 + MOVE * 0.2);
  if (!reduceMotion) tl.fromTo(sweep, { xPercent: -120 }, { xPercent: 320, duration: MOVE, ease: 'power1.inOut', immediateRender: false }, t0);
}
tl.to({}, { duration: HOLD });

// Running head, ticks and folio follow the spread that is more than half turned in.
function update() {
  const time = tl.time();
  let idx = 0;
  for (let k = 1; k < N; k++) if (time >= HOLD + (k - 1) * (MOVE + HOLD) + MOVE / 2) idx = k;
  hint.style.opacity = time > 0.15 ? 0 : '';
  if (idx === shown) return;
  shown = idx;
  labels.forEach((l, j) => l.classList.toggle('on', j === idx));
  ticks.forEach((t, j) => t.classList.toggle('on', j <= idx));
  numEl.textContent = '0' + (idx + 1);
}
update();`,

  seo: {
    title: 'Scroll Magazine Layout Shift — Editorial Spreads, GSAP',
    description: 'One editorial spread redesigns itself as you scroll: headline, photos, quote and text glide and resize through 4 magazine layouts with new colours and type.',
    about: {
      title: 'Scroll Magazine Layout Shift — One Set of Elements, Four Magazine Spreads',
      description: `This snippet is a magazine feature, "The Slow Return of Analog Craft", that redesigns itself as you scroll. The same five elements (a headline, a feature photo, a detail photo, a pull quote and the body text) glide and resize through four spreads: an opening page with a huge headline beside a tall photo, an ink-black "makers" spread with the photo filling the left half, a terracotta page where the pull quote takes over, and a white closing spread with a wide banner photo. The paper and ink colours, the type sizes, a running head with the section name, the page ticks and the folio all change with it, and a soft band of light sweeps across each page turn.

**Layouts in CSS, motion in GSAP**

Each spread is just a set of \`grid-area\` rules on a 12 × 8 grid, written as \`.mag-page[data-l="0"] .m-head { ... }\` and so on, with a \`--fs\` variable for the font size and \`--op\` for elements a spread hides. Animating \`grid-column\` or \`grid-row\` directly does not work well, because grid lines are whole numbers: the element jumps from cell to cell instead of moving, which is what earlier versions of this effect did. So the script measures the layouts instead of animating them.

**Measure every spread, then tween real boxes**

\`measure()\` takes the page out of its live mode, so the elements fall back into the grid, then applies each \`data-l\` in turn and reads every element's box with \`getBoundingClientRect()\`, its computed font size and its \`--op\` value. In live mode the elements are absolutely positioned, and one GSAP timeline tweens \`left\`, \`top\`, \`width\`, \`height\`, \`fontSize\` and \`opacity\` from one measured spread to the next. Photos keep \`object-fit: cover\`, so they re-crop smoothly as their frame changes shape, and the text re-wraps as its column narrows or widens. Each element starts 0.04 timeline units after the previous one, which gives every turn a slightly layered, settling feel.

**Always measured from the real layout**

The tween values are functions that read from the measured snapshots, the ScrollTrigger uses \`invalidateOnRefresh: true\`, and \`measure()\` runs on ScrollTrigger's \`refreshInit\` event and again once the web fonts have loaded. Resize the window, switch to the phone layout (which uses its own 6 × 10 versions of the four spreads) or change a font, and every element still lands exactly where the CSS says. To design a new spread, you only write CSS.

**Colour and chrome follow the page**

The stage's colours are three CSS variables, \`--paper\`, \`--ink\` and \`--accent\`, and GSAP tweens them between four themes during each turn, so the whole page, including the drop cap, pull-quote rule and folio, changes colour together. The timeline rests on each spread for half a unit before turning, so each layout holds still long enough to read. A timeline \`onUpdate\` works out which spread is more than half turned in and updates the running head, the four page ticks and the "Spread 02 / 04" folio.

**Pinned and reversible**

The stage is pinned for 3.4 screen heights with \`scrub: 0.8\`, and every part of the turn lives on one timeline, so scrolling back up rebuilds each earlier spread in reverse. With prefers-reduced-motion, the scrub is direct and the light sweep is skipped. For other scroll-driven layouts, see [CSS-Only Parallax Perspective Section](/ui-snippets/css-only-parallax-perspective-section/) and [Scroll Polaroid Stack Flip](/ui-snippets/scroll-polaroid-stack-flip/).`,
    },
    howToUse: {
      type: 'steps',
      items: [
        { title: 'Load GSAP and ScrollTrigger', text: 'Add gsap.min.js and ScrollTrigger.min.js from the CDN panel, in that order, before the snippet JS.' },
        { title: 'Scroll through the spreads', text: 'The page pins and turns through four spreads. The headline, photos, quote and text move and resize, and the colours, section name and folio change with each turn.' },
        { title: 'Scroll back up', text: 'Each earlier spread is rebuilt in reverse from the same elements.' },
        { title: 'Edit the content', text: 'Change the headline, the two image URLs and alt text, the pull quote and the body paragraphs in the HTML.' },
        { title: 'Redesign a spread', text: 'Edit the .mag-page[data-l="k"] rules in the CSS: grid-area places an element on the 12 x 8 grid, --fs sets its font size and --op: 0 hides it on that spread. The script measures the new layout by itself.' },
        { title: 'Change the colours', text: 'Edit the THEMES array in the JS. Each spread has a paper, ink and accent colour.' },
      ],
    },
    features: [
      'Five elements glide and resize through four distinct magazine spreads as you scroll',
      'Layouts written as plain CSS grid-area rules; the script measures them instead of hard-coding positions',
      'Smooth movement of real position, size, font size and opacity, without the cell-to-cell jumps of tweening grid lines',
      'Paper, ink and accent colours change per spread through tweened CSS variables',
      'Running head with the section name, page ticks and a "Spread 02 / 04" folio that follow the scroll',
      'Light band sweeps across each page turn, with a short rest on every spread',
      'Re-measures on resize and after fonts load, with separate 6 x 10 phone versions of every spread',
      'Playfair Display headlines, a drop cap and a pull-quote rule for a real editorial look',
    ],
    useCases: [
      { icon: 'WEB', title: 'Digital magazines and long-form features', desc: 'Give an online feature the feel of turning through a print spread, without losing the reader\'s place between pages.' },
      { icon: 'DESIGN', title: 'Portfolio case studies', desc: 'Walk through a project\'s brief, process and result while the same photos and headline rearrange around each stage.' },
      { icon: 'APP', title: 'Brand and product stories', desc: 'Swap the theme colours for brand colours and let a hero photo, tagline and copy rearrange through a launch story.' },
      { icon: 'ART', title: 'Photography and editorial showcases', desc: 'Show one strong image in several crops and sizes as the page redesigns itself around it.' },
      { icon: 'LEARN', title: 'Learning layout animation (FLIP-style)', desc: 'A clear example of measuring CSS layouts and tweening between them, the idea behind the FLIP technique, driven by scroll.' },
    ],
    faqs: [
      { q: 'Why not just animate grid-column and grid-row?', a: 'Grid lines are whole numbers, so tweening "1 / 7" to "5 / 13" makes an element jump from cell to cell rather than move, and its size changes in steps. This snippet keeps the layouts in CSS grid but measures them, then tweens each element\'s real left, top, width and height, which moves smoothly at any speed.' },
      { q: 'How do I design my own spread?', a: 'Write CSS. Each spread is a set of .mag-page[data-l="k"] rules that give every element a grid-area on the 12 x 8 grid, plus --fs for its font size and --op: 0 if it should be hidden. measure() reads those layouts at runtime, so you do not touch the JS unless you add a fifth spread, in which case add a THEMES entry and a tick.' },
      { q: 'What happens when the window is resized?', a: 'measure() is registered on ScrollTrigger\'s refreshInit event, and the tween values are functions with invalidateOnRefresh: true. On every resize ScrollTrigger refreshes, the spreads are measured again (including the phone versions below 700 px) and the timeline is rebuilt from the new numbers.' },
      { q: 'How do the colours change between spreads?', a: 'The stage uses three CSS variables, --paper, --ink and --accent, for its background, text and accent details. Each turn tweens those variables from one entry in the THEMES array to the next, so every element that uses them changes colour together.' },
      { q: 'Can I use it in React, Vue or Angular?', a: 'Yes. Click JSX for a React component, Vue for a Vue 3 SFC or Angular for a standalone component. Run the measuring and build the timeline in a mount effect, and on unmount remove the refreshInit listener and kill the ScrollTrigger (or revert a gsap.context).' },
    ],
    aiPrompt: {
      paragraph: `You do not need a layout-animation library to understand how this spread redesigns itself. Paste this snippet's HTML, CSS and JS into an AI assistant like Claude and ask it why the layouts are measured instead of tweening grid-column, how the function-based values survive a resize, or how the colour themes are tweened as CSS variables. It can also help you extend it: add a fifth spread with a two-column body, give each spread its own photo caption, make the page ticks clickable so they scroll to a spread, or add a subtle paper texture to the background.`,
      prompt: `Build a scroll-driven "magazine layout shift" in HTML, CSS and JavaScript using GSAP and ScrollTrigger from a CDN.

Requirements:
- A pinned full-screen stage with a running head (italic masthead, a section name that changes per spread, issue and date), a page area, and a footer with a scroll hint, four page ticks and a "Spread 01 / 04" folio.
- The page is a CSS grid (12 x 8, or 6 x 10 on phones) holding five elements: a serif headline, a feature photo, a detail photo (img with object-fit: cover inside a figure), an italic pull quote with an accent border, and body text with a drop cap.
- Define four spreads purely in CSS as .mag-page[data-l="k"] rules: grid-area for each element, a --fs variable for its font size and --op: 0 to hide it on that spread. Make them clearly different: a big headline beside a tall photo, a full-height photo with a text column, a page dominated by the quote, and a wide banner photo with text below.
- Do not tween grid-column or grid-row. Instead write measure(): take the page out of live mode so the elements sit in the grid, apply each data-l in turn, and record each element's box (getBoundingClientRect relative to the page), computed font size and --op. In live mode the elements are absolutely positioned.
- One GSAP timeline on a pinned ScrollTrigger (end about 3.4 screen heights, scrub 0.8, invalidateOnRefresh: true). Set spread 0 at time 0; for each next spread, after a short hold, tween every element's left, top, width, height, fontSize and opacity from the previous measured spread to the next with power3.inOut and a 0.04 stagger, using function-based values that read the measured snapshots. Run measure() on ScrollTrigger's refreshInit event and refresh after document.fonts.ready.
- Tween --paper, --ink and --accent CSS variables on the stage between four colour themes during each turn, and sweep a soft light band across the page.
- A timeline onUpdate updates the section name, ticks and folio when a turn is more than half done. With prefers-reduced-motion, use scrub: true and skip the sweep. Scrolling back up reverses everything.`,
    },
  },
};

export default scrollMagazineLayoutShift;
