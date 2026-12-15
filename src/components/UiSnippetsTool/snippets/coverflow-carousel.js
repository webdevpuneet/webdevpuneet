const coverflowCarousel = {
  id: 'coverflow-carousel',
  title: 'Coverflow Carousel',
  lastmod: '2026-12-15',
  category: 'carousels',
  html: `<div class="cf-stage" id="cfStage" role="region" aria-roledescription="carousel" aria-label="Featured products" tabindex="0">
  <div class="cf-glow" aria-hidden="true"></div>
  <div class="cf-track" id="cfTrack">
    <button class="cf-card" type="button" style="--c1:#818cf8;--c2:#4338ca" data-name="Aero Headphones" data-tag="Wireless · 40h battery" data-price="$249"><span class="cf-badge">New</span><span class="cf-emoji">🎧</span><span class="cf-title">Headphones</span></button>
    <button class="cf-card" type="button" style="--c1:#f472b6;--c2:#9d174d" data-name="Lumen Camera" data-tag="Mirrorless · 4K video" data-price="$899"><span class="cf-badge">Hot</span><span class="cf-emoji">📷</span><span class="cf-title">Camera</span></button>
    <button class="cf-card" type="button" style="--c1:#38bdf8;--c2:#0369a1" data-name="Pulse Watch" data-tag="GPS · Heart rate · 7 days" data-price="$329"><span class="cf-emoji">⌚</span><span class="cf-title">Watch</span></button>
    <button class="cf-card" type="button" style="--c1:#34d399;--c2:#047857" data-name="Nova Console" data-tag="1TB · 120fps gaming" data-price="$499"><span class="cf-badge">-15%</span><span class="cf-emoji">🎮</span><span class="cf-title">Console</span></button>
    <button class="cf-card" type="button" style="--c1:#fbbf24;--c2:#b45309" data-name="Boom Speaker" data-tag="Waterproof · 360° sound" data-price="$129"><span class="cf-emoji">🔊</span><span class="cf-title">Speaker</span></button>
    <button class="cf-card" type="button" style="--c1:#fb7185;--c2:#be123c" data-name="Skyline Drone" data-tag="4K · 34 min flight" data-price="$699"><span class="cf-emoji">🚁</span><span class="cf-title">Drone</span></button>
    <button class="cf-card" type="button" style="--c1:#a78bfa;--c2:#6d28d9" data-name="Vista VR Set" data-tag="Standalone · 2K per eye" data-price="$399"><span class="cf-emoji">🥽</span><span class="cf-title">VR Set</span></button>
  </div>

  <div class="cf-info" aria-live="polite">
    <div class="cf-name" id="cfName"></div>
    <div class="cf-tag" id="cfTag"></div>
    <div class="cf-buy"><span class="cf-price" id="cfPrice"></span><button class="cf-cta" type="button">View product</button></div>
  </div>

  <div class="cf-controls">
    <button class="cf-btn" id="cfPrev" type="button" aria-label="Previous">‹</button>
    <div class="cf-dots" id="cfDots"></div>
    <button class="cf-btn" id="cfNext" type="button" aria-label="Next">›</button>
  </div>
</div>`,

  css: `*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,-apple-system,sans-serif;background:#0b1020;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;color:#e2e8f0}
.cf-stage{--accent:#6366f1;position:relative;width:100%;max-width:640px;outline:none;overflow:hidden;padding:12px 0 8px}
.cf-glow{position:absolute;left:50%;top:130px;width:380px;height:380px;margin-left:-190px;border-radius:50%;background:radial-gradient(circle,var(--accent) 0%,transparent 68%);opacity:.35;filter:blur(30px);transition:background .6s ease;pointer-events:none}
.cf-track{position:relative;height:300px;perspective:1100px;transform-style:preserve-3d;cursor:grab;touch-action:pan-y;user-select:none}
.cf-track.dragging{cursor:grabbing}

.cf-card{position:absolute;left:50%;top:50%;width:190px;height:240px;margin:-130px 0 0 -95px;border:0;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;cursor:pointer;color:#fff;font-family:inherit;background:linear-gradient(160deg,var(--c1),var(--c2));box-shadow:0 24px 50px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .6s cubic-bezier(.2,.8,.2,1),opacity .6s ease;will-change:transform;backface-visibility:hidden}
.cf-track.dragging .cf-card{transition:none}
.cf-card::before{content:'';position:absolute;inset:0;border-radius:20px;background:linear-gradient(120deg,rgba(255,255,255,.28),transparent 45%);pointer-events:none}
.cf-card::after{content:'';position:absolute;inset:0;border-radius:20px;background:#0b1020;opacity:var(--dim,0);transition:opacity .5s;pointer-events:none}
.cf-card.active{box-shadow:0 30px 60px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.55),inset 0 1px 0 rgba(255,255,255,.4)}
.cf-card:focus-visible{outline:3px solid #fff;outline-offset:4px}
.cf-emoji{font-size:64px;filter:drop-shadow(0 10px 18px rgba(0,0,0,.4));position:relative;z-index:1;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.cf-card.active .cf-emoji{transform:scale(1.12) translateY(-4px)}
.cf-title{font-size:16px;font-weight:800;text-shadow:0 2px 6px rgba(0,0,0,.45);position:relative;z-index:1}
.cf-badge{position:absolute;top:12px;right:12px;z-index:1;background:rgba(255,255,255,.92);color:#0f172a;font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px}

.cf-info{position:relative;text-align:center;margin:6px 0 18px;min-height:96px}
.cf-name{font-size:22px;font-weight:800;letter-spacing:-.01em;transition:opacity .25s,transform .25s}
.cf-tag{font-size:13.5px;color:#94a3b8;margin-top:3px;transition:opacity .25s,transform .25s}
.cf-buy{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:12px;transition:opacity .25s,transform .25s}
.cf-info.swap .cf-name,.cf-info.swap .cf-tag,.cf-info.swap .cf-buy{opacity:0;transform:translateY(6px)}
.cf-price{font-size:20px;font-weight:800;color:#fff}
.cf-cta{background:var(--accent);color:#fff;border:0;border-radius:999px;padding:9px 20px;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit;transition:filter .15s,transform .1s,background .6s}
.cf-cta:hover{filter:brightness(1.12)}
.cf-cta:active{transform:scale(.96)}

.cf-controls{position:relative;display:flex;align-items:center;justify-content:center;gap:18px}
.cf-btn{width:44px;height:44px;border-radius:50%;background:#1e293b;border:1px solid #334155;color:#cbd5e1;font-size:22px;line-height:1;cursor:pointer;transition:background .15s,color .15s,transform .1s,opacity .15s;display:flex;align-items:center;justify-content:center;font-family:inherit}
.cf-btn:hover:not(:disabled){background:#334155;color:#fff}
.cf-btn:active:not(:disabled){transform:scale(.92)}
.cf-btn:disabled{opacity:.35;cursor:default}
.cf-btn:focus-visible,.cf-dot:focus-visible,.cf-cta:focus-visible,.cf-stage:focus-visible{outline:2px solid #fff;outline-offset:3px}
.cf-dots{display:flex;gap:8px}
.cf-dot{width:8px;height:8px;border:0;padding:0;border-radius:50%;background:#334155;cursor:pointer;transition:background .2s,width .25s}
.cf-dot.active{background:var(--accent);width:24px;border-radius:4px}

@media (max-width:520px){.cf-track{height:270px}.cf-card{width:160px;height:210px;margin:-115px 0 0 -80px}.cf-emoji{font-size:52px}}
@media (prefers-reduced-motion:reduce){.cf-card,.cf-emoji,.cf-glow,.cf-name,.cf-tag,.cf-buy{transition:none}}`,

  js: `var stage = document.getElementById('cfStage');
var track = document.getElementById('cfTrack');
var cards = Array.prototype.slice.call(track.querySelectorAll('.cf-card'));
var info = stage.querySelector('.cf-info');
var dots = document.getElementById('cfDots');
var prevBtn = document.getElementById('cfPrev');
var nextBtn = document.getElementById('cfNext');
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

var STEP = 120;      // px between neighbours
var current = 3;     // active index
var pos = current;   // fractional position (moves while dragging)
var timer = null;

// Build dots from the card count
cards.forEach(function (c, i) {
  var d = document.createElement('button');
  d.type = 'button';
  d.className = 'cf-dot';
  d.setAttribute('aria-label', 'Go to ' + c.dataset.name);
  d.addEventListener('click', function () { go(i, true); });
  dots.appendChild(d);
});
var dotEls = dots.children;

// One function writes every card's transform from its distance to pos
function layout() {
  cards.forEach(function (card, i) {
    var off = i - pos;
    var abs = Math.abs(off);
    var sign = off < 0 ? -1 : 1;
    // active card stays flat; neighbours fan out
    var x = off * STEP + sign * Math.min(abs, 1) * 40;
    var z = -Math.min(abs, 3) * 130;
    var rot = Math.max(-1, Math.min(1, off)) * -52;
    var s = 1 - Math.min(abs, 3) * 0.07;
    card.style.transform = 'translateX(' + x + 'px) translateZ(' + z + 'px) rotateY(' + rot + 'deg) scale(' + s + ')';
    card.style.zIndex = String(100 - Math.round(abs * 10));
    card.style.opacity = String(Math.max(0, Math.min(1, 3 - abs)));
    card.style.pointerEvents = abs > 2.5 ? 'none' : 'auto';
    card.style.setProperty('--dim', Math.min(abs, 1) * 0.5);
  });
}

function paint() {
  cards.forEach(function (card, i) {
    var on = i === current;
    card.classList.toggle('active', on);
    card.tabIndex = on ? 0 : -1;
    card.setAttribute('aria-label', card.dataset.name + ' — ' + (i + 1) + ' of ' + cards.length);
    dotEls[i].classList.toggle('active', on);
  });
  var c = cards[current];
  stage.style.setProperty('--accent', getComputedStyle(c).getPropertyValue('--c2'));
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === cards.length - 1;
  info.classList.add('swap');
  setTimeout(function () {
    document.getElementById('cfName').textContent = c.dataset.name;
    document.getElementById('cfTag').textContent = c.dataset.tag;
    document.getElementById('cfPrice').textContent = c.dataset.price;
    info.classList.remove('swap');
  }, reduce ? 0 : 160);
}

function go(i, user) {
  i = Math.max(0, Math.min(cards.length - 1, i));
  if (user) stopAuto();
  var changed = i !== current;
  current = i; pos = i;
  layout();
  if (changed || !document.getElementById('cfName').textContent) paint();
}
function next() { go(current + 1, true); }
function prev() { go(current - 1, true); }

cards.forEach(function (card, i) {
  card.addEventListener('click', function () { if (!moved) go(i, true); });
});
prevBtn.addEventListener('click', prev);
nextBtn.addEventListener('click', next);
stage.addEventListener('keydown', function (e) {
  if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
  else if (e.key === 'Home') go(0, true);
  else if (e.key === 'End') go(cards.length - 1, true);
});

// Drag / swipe: cards follow the pointer, then snap to the nearest index
var startX = 0, startPos = 0, dragging = false, moved = false;
track.addEventListener('pointerdown', function (e) {
  dragging = true; moved = false; startX = e.clientX; startPos = pos;
  stopAuto();
});
window.addEventListener('pointermove', function (e) {
  if (!dragging) return;
  var dx = e.clientX - startX;
  if (!moved && Math.abs(dx) < 6) return;
  moved = true;
  track.classList.add('dragging');
  pos = Math.max(0, Math.min(cards.length - 1, startPos - dx / STEP));
  layout();
});
window.addEventListener('pointerup', function () {
  if (!dragging) return;
  dragging = false;
  track.classList.remove('dragging');
  if (moved) { go(Math.round(pos)); setTimeout(function () { moved = false; }, 0); }
});

// Mouse wheel / trackpad horizontal scroll
var wheelLock = false;
track.addEventListener('wheel', function (e) {
  if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || wheelLock) return;
  e.preventDefault();
  wheelLock = true;
  go(current + (e.deltaX > 0 ? 1 : -1), true);
  setTimeout(function () { wheelLock = false; }, 350);
}, { passive: false });

// Gentle autoplay; stops for good once the user interacts
function startAuto() {
  if (reduce) return;
  timer = setInterval(function () {
    go(current === cards.length - 1 ? 0 : current + 1);
  }, 3500);
}
function stopAuto() { clearInterval(timer); timer = null; }
stage.addEventListener('mouseenter', stopAuto);

layout();
paint();
startAuto();`,

  seo: {
    title: 'Coverflow Carousel — Draggable 3D Cards HTML CSS JS',
    description: `Draggable 3D coverflow carousel with swipe, autoplay, arrow keys, a glow that follows the active card and a live info panel. Exports to React, Vue & Tailwind.`,
    about: {
      title: `Coverflow Carousel — Drag, Swipe, 3D Depth & a Live Product Panel`,
      description: `Coverflow — the 3D carousel that fans cards out in perspective with the active one front and centre — is one of the most impressive ways to browse a small set of items. This version is built for real product pages: cards follow your finger or mouse as you drag, snap to the nearest item on release, and an info panel below shows the active item's name, tagline, price and a call-to-action. A soft glow behind the stack takes on the active card's colour. It is plain HTML, CSS and vanilla JavaScript, driven entirely by transforms, so it stays smooth and exports cleanly to React, Vue and Tailwind.

**One layout function, one fractional position**

Every card's appearance comes from a single number: its distance from \`pos\`, the carousel's current position. \`layout\` loops the cards and builds one \`transform\` each: \`translateX\` to fan it out, \`translateZ\` to push it back, \`rotateY\` to angle it like an album cover, and \`scale\` to shrink it with distance. Because \`pos\` can be fractional, the same function renders both the resting state and the mid-drag state — there is no separate drag code path to keep in sync.

**Drag, swipe and snap**

Pointer events on the track move \`pos\` by the horizontal delta while a \`dragging\` class turns transitions off, so the cards track the pointer with no lag. On release the position rounds to the nearest index and transitions come back, giving a satisfying snap. A small movement threshold keeps ordinary clicks working, and \`touch-action: pan-y\` leaves vertical page scrolling alone on phones. Horizontal trackpad scrolling steps through the cards too.

**Ambient glow and live info panel**

Each card carries its colours as CSS variables. When a card becomes active the stage's \`--accent\` variable updates, recolouring the glow, the call-to-action button and the active dot together. The info panel fades out, swaps its text from the card's \`data-\` attributes, and fades back in, inside an \`aria-live\` region so screen readers hear the new item.

**Accessible by default**

The stage is a labelled carousel region. Cards are real buttons, only the active one is in the tab order, and Left, Right, Home and End move through the set. Autoplay only runs without \`prefers-reduced-motion\` and stops permanently the moment the user hovers or interacts, so it never fights the visitor.

Swap the emoji for product images, edit the \`data-\` attributes, and you have a production showcase. Pair it with a flat [carousel](/ui-snippets/carousel/), a [scroll-snap gallery](/ui-snippets/scroll-snap-gallery/) or a [product card](/ui-snippets/product-card/) grid.`,
    },
    howToUse: { type: 'steps', items: [
      { title: 'Paste HTML, CSS, and JS', text: `A 3D coverflow of seven product cards appears with autoplay running; the centre card faces you and a glow takes on its colour.` },
      { title: 'Drag or swipe', text: `Drag the cards with mouse or finger — they follow the pointer, then snap to the nearest item when you let go.` },
      { title: 'Use buttons, dots or keys', text: `Click ‹ and ›, a dot, or press Left, Right, Home and End. The buttons disable at the first and last card.` },
      { title: 'Click a side card', text: `Any angled card animates to the centre and flattens, becoming the active item.` },
      { title: 'Watch the info panel', text: `The name, tagline and price below fade to match the active card; the CTA button uses its accent colour.` },
      { title: 'Swap in real content', text: `Replace each card's emoji with an image and edit its \`data-name\`, \`data-tag\` and \`data-price\` attributes.` },
    ] },
    features: [
      { title: 'Drag, swipe & wheel', text: `Pointer events move a fractional position so cards follow the finger live, then snap to the nearest index; horizontal wheel scrolling works too.` },
      { title: 'Offset-driven layout', text: `Each card's transform is computed from its distance to \`pos\`, so one \`layout\` function defines the entire 3D arrangement, resting or mid-drag.` },
      { title: 'Real 3D depth', text: `\`perspective\` and \`preserve-3d\` on the track turn per-card rotateY and translateZ into genuine depth, with z-index and opacity following distance.` },
      { title: 'Colour-matched glow', text: `Each card sets its own gradient variables; the active one drives an \`--accent\` that recolours the background glow, CTA and active dot.` },
      { title: 'Live info panel', text: `Name, tagline, price and a CTA update from \`data-\` attributes with a fade, inside an \`aria-live\` region.` },
      { title: 'Smart autoplay', text: `Cycles gently, skips entirely for reduced-motion users and stops for good once the visitor interacts.` },
      { title: 'Keyboard & screen readers', text: `Cards are buttons with roving tabindex and "n of N" labels; Left, Right, Home and End navigate.` },
      { title: 'Responsive', text: `Cards shrink on narrow screens, and dots are generated from the card count so adding a slide needs no extra markup.` },
    ],
    useCases: [
      { title: 'Product and album showcases', text: `Browse a small set of featured products with price and CTA beneath. Link selections to a [product card](/ui-snippets/product-card/) detail view.` },
      { title: 'Portfolio and project galleries', text: `Fan out featured work with the active piece centred; pair with an [image lightbox](/ui-snippets/image-lightbox/) for full views.` },
      { title: 'App / feature highlights', text: `Showcase screenshots or features in a hero; combine with an [app download hero](/ui-snippets/app-download-hero/) on a landing page.` },
      { title: 'Media and content browsers', text: `Movies, playlists, or articles where a visual, tactile browse beats a flat list — a richer alternative to a [carousel](/ui-snippets/carousel/).` },
      { title: 'Onboarding and tutorials', text: `Step through a few visual slides with depth; for guided in-app flows use an [onboarding tour](/ui-snippets/onboarding-tour/).` },
      { title: 'Pricing or plan spotlights', text: `Centre the recommended plan with others angled beside it; combine with a [plan selector](/ui-snippets/plan-selector/) for selection.` },
      { icon: 'CODE', title: 'Related: Image Hover Reveal Cards', desc: 'See the [Image Hover Reveal Cards](/ui-snippets/image-hover-reveal/) for a related cards pattern worth pairing with this one.' },
    ],
    faqs: [
      { q: 'How does the drag-to-scroll work?', a: `\`pointerdown\` records the start X and position; \`pointermove\` sets the fractional \`pos\` to \`startPos - dx / STEP\` and calls \`layout\`, with a \`dragging\` class that disables transitions so cards track the pointer. On \`pointerup\` the position is rounded and transitions return, snapping to the nearest card. A 6px threshold stops tiny movements swallowing clicks.` },
      { q: 'How do I tune the spread, angle, and depth?', a: `Edit the constants in \`layout\`: \`STEP\` sets horizontal spacing, the \`-52\` rotation controls the tilt of neighbours, \`130\` is how far back each step recedes, and \`0.07\` the size falloff. Increase rotation and depth for a more dramatic fan, or reduce them for a subtler one.` },
      { q: 'How do I stop or change the autoplay?', a: `Remove the \`startAuto()\` call to disable it, or change the 3500 ms interval. It already stops permanently when the visitor hovers, drags or navigates, and never starts for users with \`prefers-reduced-motion\`.` },
      { q: 'Is the coverflow carousel accessible?', a: `The stage is a labelled carousel region, cards are real buttons with "n of N" labels, only the active card is tabbable, the info panel is \`aria-live\`, and Left, Right, Home and End work. Autoplay is off for reduced motion and ends on first interaction.` },
      { q: 'How do I use this coverflow in React, Vue, or Angular?', a: `Hold \`current\` (and a fractional \`pos\` while dragging) in state and compute each card's transform inline from its index in render. The perspective/preserve-3d CSS and the offset math port unchanged, and the \`data-\` attributes become props.` },
    ],
    aiPrompt: {
      paragraph: `Paste this snippet's HTML, CSS and JS into an AI coding assistant like Claude and ask it to explain how one fractional position value drives every card's translateX, translateZ, rotateY and scale, and why the same layout function handles both resting and mid-drag states. You can ask it to review the pointer-drag logic for edge cases such as multi-touch or a drag that starts on a button. It can also help you extend the carousel: loop infinitely instead of stopping at the ends, add momentum so a fast flick skips several cards, swap the emoji for lazy-loaded responsive images, or sync the active item to the URL hash so a product is shareable. It can also port the whole thing to a React component with hooks. Treat the code as a starting point for a conversation rather than a finished artifact.`,
      prompt: `Build a draggable 3D "coverflow" product carousel in plain HTML, CSS and JavaScript using only CSS 3D transforms — no carousel library.

Requirements:
- A perspective-enabled track with preserve-3d holding seven absolutely-positioned card buttons, each with its own gradient (set as CSS variables), an emoji, a title, an optional badge, and data- attributes for name, tagline and price.
- A single layout function is the only place that writes card transforms. It takes a fractional position and, for each card, derives translateX, translateZ, rotateY and scale from the card's signed distance to that position. The card at the position stays flat and largest; neighbours fan out and tilt; z-index, opacity and a dimming overlay follow distance; cards far away are transparent with pointer-events disabled.
- Pointer-event drag/swipe: while dragging, disable transitions and move the fractional position with the pointer so cards follow it live; on release round to the nearest index and re-enable transitions. A small movement threshold must not swallow plain clicks, and touch-action: pan-y must keep vertical scrolling working. Horizontal wheel/trackpad scroll steps one card with a short lock.
- Clicking a side card centres it. Prev/next buttons disable at the ends. Dots are generated from the card count; the active dot widens into a pill.
- An info panel below shows the active card's name, tagline, price and a "View product" button; it fades out and in on change and sits in an aria-live region.
- When a card becomes active, set an --accent CSS variable on the stage from its colours, driving a blurred radial glow behind the cards, the CTA button and the active dot, with a colour transition.
- Accessibility: the stage is a labelled carousel region, only the active card has tabindex 0, each card has an "n of N" aria-label, Left/Right/Home/End navigate, focus rings are visible.
- Gentle autoplay that does not run with prefers-reduced-motion and stops permanently on hover or any user interaction.
- Responsive: smaller cards under 520px wide. Transitions apply to transform and opacity only.`,
    },
  },
};

export default coverflowCarousel;
