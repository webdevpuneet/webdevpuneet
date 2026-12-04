const scrollFilmStripScrub = {
  id: 'scroll-film-strip-scrub',
  title: 'Scroll Film Strip Scrub',
  lastmod: '2026-12-04',
  category: 'scroll',
  cdnUrls: [
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js',
  ],
  html: `<section class="stage" id="stage">
  <header class="head">
    <p class="kicker">Reel No. 7</p>
    <h1>A day at Cape Lumen</h1>
  </header>

  <div class="theatre">
    <div class="reel left" id="reelL" aria-hidden="true"><div class="pack"></div><div class="spool"></div></div>
    <figure class="screen">
      <div class="picture" id="picture"></div>
      <div class="grain"></div>
      <div class="flash" id="flash"></div>
      <figcaption><span id="shotName">First light</span><span id="shotTime">05:40</span></figcaption>
    </figure>
    <div class="reel right" id="reelR" aria-hidden="true"><div class="pack"></div><div class="spool"></div></div>
  </div>

  <div class="film" id="film">
    <div class="strip" id="strip"></div>
    <div class="gate" aria-hidden="true"></div>
  </div>

  <footer class="deck">
    <span class="count">FRAME <b id="frameNum">01</b> / <span id="frameTotal">08</span></span>
    <nav class="ticks" id="ticks" aria-label="Jump to frame"></nav>
    <span class="hint">Scroll or drag the film</span>
  </footer>
</section>
<div class="outro"><p>End of reel</p><span>Scroll back up to rewind</span></div>`,
  css: `* { box-sizing: border-box; }
body { margin: 0; background: #0e0a07; color: #f3e4c6; font-family: 'Courier New', Courier, monospace; }

.stage { height: 100vh; min-height: 460px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: clamp(10px, 2.6vh, 26px); overflow: hidden; background: radial-gradient(ellipse at 50% 34%, #3a2a18 0%, #17100a 48%, #0a0705 100%); }

.head { text-align: center; }
.kicker { margin: 0 0 4px; font-size: 11px; letter-spacing: 0.34em; text-transform: uppercase; color: #d9a441; }
.head h1 { margin: 0; font: italic 400 clamp(20px, 4.2vh, 38px)/1.1 Georgia, 'Times New Roman', serif; }

.theatre { display: flex; align-items: center; justify-content: center; gap: clamp(16px, 4vw, 60px); width: 100%; }
.screen { position: relative; margin: 0; width: min(86vw, 74vh, 640px); aspect-ratio: 16 / 9; border-radius: 14px; overflow: hidden; background: #000; box-shadow: 0 0 0 1px rgba(255,226,170,0.18), 0 0 70px rgba(255,196,110,0.22), 0 24px 60px rgba(0,0,0,0.6); }
.picture, .picture svg, .grain, .flash { position: absolute; inset: 0; width: 100%; height: 100%; }
.picture svg { display: block; filter: sepia(0.18) contrast(1.04); }
.grain { pointer-events: none; opacity: 0.55; mix-blend-mode: overlay; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"); animation: grain 0.5s steps(4) infinite; }
.screen::after { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit; box-shadow: inset 0 0 60px 12px rgba(0,0,0,0.55); }
.flash { pointer-events: none; opacity: 0; background: #fff1d0; }
.screen figcaption { position: absolute; z-index: 2; left: 16px; right: 16px; bottom: 11px; display: flex; justify-content: space-between; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: #fff; text-shadow: 0 1px 6px rgba(0,0,0,0.9); }

.reel { position: relative; flex: none; width: clamp(80px, 12vw, 160px); aspect-ratio: 1; }
.pack, .spool { position: absolute; inset: 0; border-radius: 50%; }
.pack { background: repeating-radial-gradient(circle, #2a1b10 0 2px, #150d07 2px 4px); transform: scale(var(--fill, 0.9)); box-shadow: 0 10px 30px rgba(0,0,0,0.55); }
.spool { inset: 22%; background:
  radial-gradient(circle, #1a120b 0 9%, #e8c680 10% 17%, transparent 18%),
  radial-gradient(circle at 50% 20%, #160f09 0 14%, transparent 15%),
  radial-gradient(circle at 76% 65%, #160f09 0 14%, transparent 15%),
  radial-gradient(circle at 24% 65%, #160f09 0 14%, transparent 15%),
  linear-gradient(135deg, #b8955a, #6d5330); box-shadow: 0 0 0 3px rgba(232,198,128,0.35); }

.film { position: relative; width: 100%; padding: 8px 0; cursor: grab; touch-action: pan-y; user-select: none; -webkit-mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); }
.film.dragging { cursor: grabbing; }
.strip { position: relative; left: 50%; display: flex; gap: 10px; width: max-content; padding: 20px 0; will-change: transform; }
.strip::before { content: ''; position: absolute; top: 0; bottom: 0; left: -100vw; right: -100vw; background:
  repeating-linear-gradient(90deg, #0e0a07 0 11px, transparent 11px 22px) top 5px left 0 / 100% 10px no-repeat,
  repeating-linear-gradient(90deg, #0e0a07 0 11px, transparent 11px 22px) bottom 5px left 0 / 100% 10px no-repeat,
  #3d2a17; }
.cell { position: relative; flex: none; width: clamp(118px, 20vh, 190px); aspect-ratio: 16 / 9; padding: 0; border: 0; border-radius: 4px; overflow: hidden; background: #000; cursor: inherit; opacity: 0.45; transition: opacity 0.3s; }
.cell.on { opacity: 1; }
.cell svg { display: block; width: 100%; height: 100%; pointer-events: none; }
.cell span { position: absolute; left: 6px; top: 4px; font: 700 10px 'Courier New', monospace; color: #fff; text-shadow: 0 1px 3px #000; }
.gate { position: absolute; left: 50%; top: 22px; bottom: 22px; width: calc(clamp(118px, 20vh, 190px) + 12px); transform: translateX(-50%); border: 2px solid #f2c261; border-radius: 7px; box-shadow: 0 0 22px rgba(242,194,97,0.55); pointer-events: none; }

.deck { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 22px; padding: 0 12px; font-size: 12px; letter-spacing: 0.18em; color: #c9a465; }
.count b { color: #fff3da; }
.ticks { display: flex; gap: 4px; }
.ticks button { width: 18px; height: 22px; padding: 0; border: 0; background: transparent; cursor: pointer; }
.ticks button::before { content: ''; display: block; height: 4px; border-radius: 4px; background: rgba(243,228,198,0.22); transition: background 0.25s; }
.ticks button.on::before { background: #f2c261; }
.ticks button:focus-visible, .cell:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.hint { font-size: 11px; opacity: 0.7; text-transform: uppercase; }

.outro { height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.outro p { margin: 0; font: italic 34px Georgia, serif; }
.outro span { font-size: 12px; letter-spacing: 0.2em; color: #c9a465; text-transform: uppercase; }

@keyframes grain { 0% { transform: translate(0,0); } 33% { transform: translate(-3px,2px); } 66% { transform: translate(2px,-3px); } 100% { transform: translate(0,0); } }
@media (max-width: 760px) { .reel { display: none; } }
@media (max-height: 520px) { .head { display: none; } }
@media (prefers-reduced-motion: reduce) { .grain { animation: none; } .flash { display: none; } }`,
  js: `gsap.registerPlugin(ScrollTrigger);

// Each shot: name, time, sky top, sky bottom, sea, land, sun x, sun y, sun colour, boat x, night level
var shots = [
  ['First light', '05:40', '#232a55', '#e8958a', '#3b3f66', '#171a33', 46, 112, '#ffd2a8', 30, 0.35],
  ['Sunrise', '07:10', '#5d77b8', '#ffc27a', '#5a6f96', '#26304f', 78, 82, '#fff0b8', 62, 0],
  ['Morning', '09:30', '#4f9ed6', '#cdeaf2', '#2f7d9e', '#1f4a45', 112, 52, '#fffbe0', 98, 0],
  ['High noon', '12:00', '#2579c4', '#a8dcf0', '#1a6c93', '#1d5440', 160, 30, '#ffffff', 134, 0],
  ['Afternoon', '15:45', '#3f86bd', '#f3dcae', '#2b6a85', '#3b4a2c', 212, 54, '#fff1bd', 170, 0],
  ['Golden hour', '18:20', '#6b5a92', '#ffab4d', '#8a5a5e', '#3a2430', 250, 88, '#ffe08a', 206, 0],
  ['Dusk', '19:50', '#1f1d4a', '#d2607a', '#3a2c55', '#160f26', 276, 114, '#ff9f7a', 240, 0.6],
  ['Night watch', '22:30', '#050a1e', '#1f3358', '#0d1a33', '#03060f', 70, 38, '#eef3ff', 274, 1]
];

function scene(s, uid) {
  var night = s[10], stars = '', i;
  for (i = 0; i < 28 && night > 0; i++) {
    stars += '<circle cx="' + (i * 83 % 316 + 2) + '" cy="' + (i * 47 % 82 + 4) + '" r="' + (i % 3 ? 0.7 : 1.2) + '" fill="#fff" opacity="' + night + '"/>';
  }
  var glints = '';
  for (i = 0; i < 6; i++) {
    var w = 8 + i * 7;
    glints += '<rect x="' + (s[6] - w / 2) + '" y="' + (126 + i * 9) + '" width="' + w + '" height="1.6" rx="1" fill="' + s[8] + '" opacity="' + (0.7 - i * 0.09) + '"/>';
  }
  return '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs><linearGradient id="' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s[2] + '"/><stop offset="1" stop-color="' + s[3] + '"/></linearGradient></defs>' +
    '<rect width="320" height="122" fill="url(#' + uid + ')"/>' + stars +
    '<circle cx="' + s[6] + '" cy="' + s[7] + '" r="26" fill="' + s[8] + '" opacity="0.2"/>' +
    '<circle cx="' + s[6] + '" cy="' + s[7] + '" r="13" fill="' + s[8] + '"/>' +
    (night < 0.5 ? '<path d="M' + (s[9] + 20) + ' 44q5-5 10 0q5-5 10 0M' + (s[9] + 46) + ' 56q4-4 8 0q4-4 8 0" fill="none" stroke="' + s[5] + '" stroke-width="1.4"/>' : '') +
    '<path d="M0 122L44 88L72 106L108 76L160 122Z" fill="' + s[5] + '" opacity="0.55"/>' +
    '<rect y="121" width="320" height="59" fill="' + s[4] + '"/>' + glints +
    '<g transform="translate(' + s[9] + ' 136)"><path d="M-15 0H15L9 8H-9Z" fill="' + s[5] + '"/><path d="M0-24V-2H13Z M-2-18V-2H-11Z" fill="#f6ead2"/></g>' +
    (night > 0.5 ? '<path d="M279 70L96 36V96Z" fill="#fff2b0" opacity="0.2"/>' : '') +
    '<path d="M226 180Q250 128 281 124Q304 122 320 112V180Z" fill="' + s[5] + '"/>' +
    '<path d="M272 126L275 78H284L287 126Z" fill="#f1e6d4"/><path d="M274 94H285L286 106H273Z" fill="#b8433a"/>' +
    '<rect x="274" y="66" width="11" height="12" fill="' + (night > 0 ? '#ffe27a' : '#4a4a55') + '"/><path d="M271 66L279.5 57L288 66Z" fill="#8f2f28"/>' +
    '</svg>';
}

function pad(n) { return (n < 10 ? '0' : '') + n; }

var stage = document.getElementById('stage');
var film = document.getElementById('film');
var strip = document.getElementById('strip');
var picture = document.getElementById('picture');
var flash = document.getElementById('flash');
var reelL = document.getElementById('reelL');
var reelR = document.getElementById('reelR');
var ticksBox = document.getElementById('ticks');
var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var last = shots.length - 1;
var current = -1;
var cells = [];
var ticks = [];
var st;

shots.forEach(function (s, i) {
  var cell = document.createElement('button');
  cell.type = 'button';
  cell.className = 'cell';
  cell.setAttribute('aria-label', 'Frame ' + (i + 1) + ': ' + s[0]);
  cell.innerHTML = scene(s, 'sky-cell-' + i) + '<span>' + pad(i + 1) + '</span>';
  cell.addEventListener('click', function () { jump(i); });
  strip.appendChild(cell);
  cells.push(cell);

  var tick = document.createElement('button');
  tick.type = 'button';
  tick.setAttribute('aria-label', 'Go to frame ' + (i + 1));
  tick.addEventListener('click', function () { jump(i); });
  ticksBox.appendChild(tick);
  ticks.push(tick);
});
document.getElementById('frameTotal').textContent = pad(shots.length);

function show(i) {
  if (i === current) return;
  var first = current === -1;
  current = i;
  picture.innerHTML = scene(shots[i], 'sky-screen');
  document.getElementById('shotName').textContent = shots[i][0];
  document.getElementById('shotTime').textContent = shots[i][1];
  document.getElementById('frameNum').textContent = pad(i + 1);
  cells.forEach(function (c, n) { c.classList.toggle('on', n === i); });
  ticks.forEach(function (t, n) { t.classList.toggle('on', n <= i); });
  if (!first && !calm) gsap.fromTo(flash, { opacity: 0.5 }, { opacity: 0, duration: 0.28, overwrite: true });
}

// Distance between two neighbouring frames, measured so it follows the CSS size
function step() { return cells[1].offsetLeft - cells[0].offsetLeft; }

function wind(p) {
  show(Math.round(p * last));
  var turn = p * 1440;
  reelL.lastElementChild.style.transform = 'rotate(' + turn + 'deg)';
  reelR.lastElementChild.style.transform = 'rotate(' + turn + 'deg)';
  // Film moves from the left reel to the right one
  reelL.style.setProperty('--fill', 1 - p * 0.36);
  reelR.style.setProperty('--fill', 0.64 + p * 0.36);
}

var tween = gsap.fromTo(strip,
  { x: function () { return -cells[0].offsetWidth / 2; } },
  {
    x: function () { return -cells[0].offsetWidth / 2 - step() * last; },
    ease: 'none',
    onUpdate: function () { wind(this.progress()); },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: '+=300%',
      pin: true,
      scrub: calm ? true : 0.5,
      invalidateOnRefresh: true,
      snap: calm ? false : { snapTo: 1 / last, inertia: false, directional: false, duration: { min: 0.2, max: 0.5 }, delay: 0.12, ease: 'power1.inOut' }
    }
  });
st = tween.scrollTrigger;
wind(0);

function jump(i) {
  window.scrollTo({ top: st.start + (st.end - st.start) * (i / last), behavior: calm ? 'auto' : 'smooth' });
}

// Drag the film sideways: horizontal pointer movement becomes page scroll
var dragX = null;
var moved = 0;
film.addEventListener('pointerdown', function (e) { dragX = e.clientX; moved = 0; });
window.addEventListener('pointermove', function (e) {
  if (dragX === null) return;
  var dx = e.clientX - dragX;
  dragX = e.clientX;
  moved += Math.abs(dx);
  if (moved < 4) return;
  film.classList.add('dragging');
  window.scrollBy(0, -dx * (st.end - st.start) / (step() * last));
});
function release() { dragX = null; film.classList.remove('dragging'); }
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
// A drag that ends on a frame should not also count as a click on it
film.addEventListener('click', function (e) { if (moved >= 4) { e.stopPropagation(); moved = 0; } }, true);`,
  seo: {
    title: 'Scroll Film Strip Scrub: Free GSAP ScrollTrigger Snippet',
    description: 'Wind a film strip with your scroll: a projector screen, spinning reels, sprocket holes and snap-to-frame GSAP ScrollTrigger scrubbing. Free HTML, CSS and JS.',
    about: {
      title: 'Film Strip Scroll Animation With Projector Screen, Spinning Reels and Snap-to-Frame',
      description: `This snippet turns vertical scroll into a small film projector. A strip with sprocket holes slides through a glowing gate, the frame in the gate is projected onto a large screen, and two reels turn as the film moves from one to the other. The eight shots tell one day at a lighthouse, from first light to night watch, and every one is drawn as inline SVG, so there are no image files to load. For the plain version of the underlying technique see [Scroll Horizontal Pin](/ui-snippets/scroll-horizontal-pin/), or [Scroll Image Sequence](/ui-snippets/scroll-image-sequence/) for a frame-by-frame alternative.

**Pin the stage, translate the strip**

The stage is pinned while a single GSAP tween moves the strip along x with \`ease: 'none'\`. The start value centres frame one in the gate and the end value centres the last frame. Both are functions that measure the real frame width, and \`invalidateOnRefresh\` makes ScrollTrigger recalculate them after a resize, so the same code works on a phone and a wide monitor.

**Screen, counter and reels from one progress value**

The tween's \`onUpdate\` passes its progress to one function. \`Math.round(progress * (frames - 1))\` gives the frame sitting in the gate, which drives the screen, caption, counter and tick marks together. The same value rotates both spools and changes the size of the film wound on each reel. Reading the tween rather than the raw scroll position keeps the screen in step with the strip even while the scrub is still catching up.

**Snap, drag and jump**

ScrollTrigger's \`snap\` settles the film on a whole frame when you stop scrolling. Clicking a frame or tick scrolls the page to that point, and dragging the strip sideways converts horizontal pointer movement into scroll distance, so scroll, drag and click never disagree.

**Sprockets, grain and reduced motion**

The sprocket holes are two repeating linear gradients, and the film grain is a tiny SVG noise filter used as a background. With reduced motion turned on, snapping, the frame flash, the moving grain and smooth jumps are switched off.`,
    },
    howToUse: {
      type: 'steps',
      items: [
        {
          title: 'Scroll to wind the film',
          text: 'The strip moves through the gate, the screen shows the current shot, both reels turn and the film settles on a whole frame when you stop.',
        },
        {
          title: 'Drag or click',
          text: 'Drag the strip sideways, or click any frame or tick mark to jump straight to it.',
        },
        {
          title: 'Change the shots',
          text: 'Edit the shots array in the JS panel. Each row sets the name, time, colours, sun position, boat position and night level. Add or remove rows and the counter and ticks follow.',
        },
        {
          title: 'Use your own images',
          text: 'Make scene() return an img tag, for example one with object-fit: cover, and store a URL and caption in each row. The strip and screen both call it.',
        },
        {
          title: 'Adjust the scroll length',
          text: 'Change end: "+=300%" to spread the reel over more or less scrolling.',
        },
        {
          title: 'Export in your format',
          text: 'Click "HTML" for a standalone file, "JSX" for React, or "Tailwind" for a React and Tailwind version.',
        },
      ],
    },
    features: [
      'Large projector screen that always shows the frame sitting in the gate',
      'Two CSS reels that turn and trade film as you scroll',
      'Snaps to a whole frame when scrolling stops',
      'Drag the strip, or click a frame or tick to jump to it',
      'Eight illustrated SVG shots generated from one data array, no image files',
      'Sprocket holes, film grain and gate glow made with CSS and inline SVG',
      'Frame size measured at runtime, so it stays centred after resizing',
      'Respects prefers-reduced-motion',
    ],
    useCases: [
      {
        icon: 'DESIGN',
        title: 'Photography or film portfolio',
        desc: 'Show a series of stills on a large screen while the contact strip below keeps visitors oriented in the sequence.',
      },
      {
        icon: 'APP',
        title: 'Product walkthrough',
        desc: 'Put one screenshot in each frame and its step name in the caption, so scrolling plays the setup process in order.',
      },
      {
        icon: 'FLOW',
        title: 'Company history timeline',
        desc: 'Replace the clock times with years and give each milestone one frame, with ticks for jumping between eras.',
      },
      {
        icon: 'STAR',
        title: 'Cinema, festival or retro brand page',
        desc: 'The reels, grain and amber gate give an archive screening or film event a fitting opening section.',
      },
      {
        icon: 'ANIM',
        title: 'Learning ScrollTrigger scrubbing',
        desc: 'Study pinning, function-based tween values, snapping and driving several elements from one progress number.',
      },
    ],
    faqs: [
      {
        q: 'How does scrolling down move the strip sideways?',
        a: 'ScrollTrigger pins the stage for a set scroll distance and scrubs one tween on the strip x position with ease "none", so equal scroll distances move the film by equal amounts.',
      },
      {
        q: 'How does the screen know which frame to show?',
        a: 'It takes the tween progress, from 0 to 1, multiplies it by the number of frames minus one and rounds. That is the frame closest to the centre of the gate.',
      },
      {
        q: 'Can I use real photos?',
        a: 'Yes. Change the scene() function to return an img element and put an image URL in each row of the shots array. Use a 16:9 crop or object-fit: cover.',
      },
      {
        q: 'Does it work on phones?',
        a: 'Yes. The screen and frames scale with the viewport and the reels are hidden on narrow screens. A vertical swipe scrolls the page and a sideways swipe on the strip drags the film.',
      },
      {
        q: 'How do I turn off snapping?',
        a: 'Remove the snap option from the scrollTrigger settings. The film will then stop wherever scrolling stops, and the screen shows the nearest frame.',
      },
    ],
    aiPrompt: {
      paragraph: 'The useful idea here is that one progress number drives everything: strip position, projected picture, counter, ticks and both reels. Ask an AI assistant to explain why the screen reads the tween\'s progress instead of the scroll position, and why the x values are functions combined with invalidateOnRefresh. Good follow-ups are a projector sound that clicks on each frame, an autoplay button that runs the reel hands-free, or a light beam that flickers between the reels and the screen.',
      prompt: `Build a scroll-scrubbed film projector section in plain HTML, CSS and JavaScript using GSAP and ScrollTrigger, with no canvas, video or image files.

Requirements:
- A pinned full-height stage with a heading, a large 16:9 projector screen with rounded corners and a warm glow, and a reel on each side of the screen.
- Below it, a full-width film strip with CSS sprocket holes (repeating-linear-gradient) along both edges, faded at the left and right with a mask, and a fixed glowing amber "gate" box in the centre.
- Eight 16:9 frames generated from a data array, each an inline SVG illustration of the same lighthouse scene at a different time of day (sky colours, sun position, moving boat, stars and light beam at night).
- One GSAP tween moves the strip so frame one starts centred in the gate and the last frame ends there. Compute x with functions that measure the frame width, use ease "none" and invalidateOnRefresh.
- ScrollTrigger: pin, scrub, end "+=300%", and snap to 1 / (frames - 1).
- From the tween progress, round to the current frame and update the screen picture, a caption with shot name and time, a FRAME 01 / 08 counter, tick marks and a highlight on the active frame, with a short light flash on each change.
- Rotate both reel spools with progress and shrink the film on the left reel while the right one grows.
- Clicking a frame or tick scrolls to it, and dragging the strip sideways scrolls the page by the matching amount without triggering a click.
- Add animated film grain, hide the reels on narrow screens, and disable snap, flash, grain movement and smooth scrolling for prefers-reduced-motion.`,
    },
  },
};

export default scrollFilmStripScrub;
