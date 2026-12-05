const scrollFabricUnrollBolt = {
  id: 'scroll-fabric-unroll-bolt',
  title: 'Scroll Fabric Unroll Bolt',
  lastmod: '2026-12-05',
  category: 'scroll',
  cdnUrls: [
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js',
  ],
  html: `<section class="stage" id="stage">
  <div class="shop">
    <header class="head">
      <div>
        <p class="kicker">The cutting table</p>
        <h1 id="name">Picnic Gingham</h1>
        <p class="spec" id="spec"></p>
      </div>
      <div class="swatches" id="swatches" role="group" aria-label="Choose a fabric"></div>
    </header>

    <div class="table" id="table">
      <div class="cloth" id="cloth"></div>
      <div class="bolt" id="bolt">
        <div class="barrel" id="barrel"></div>
        <div class="cap top"></div>
        <div class="cap bottom"></div>
      </div>
      <div class="cutline" id="cutline">
        <i></i>
        <svg class="scissors" viewBox="0 0 40 52" aria-hidden="true">
          <path d="M11 14L28 50M29 14L12 50" stroke="#47525c" stroke-width="5" stroke-linecap="round" fill="none"/>
          <circle cx="9" cy="9" r="6.5" fill="none" stroke="#2f2a26" stroke-width="4"/>
          <circle cx="31" cy="9" r="6.5" fill="none" stroke="#2f2a26" stroke-width="4"/>
          <circle cx="20" cy="33" r="2" fill="#2f2a26"/>
        </svg>
      </div>
    </div>

    <div class="tape" id="tape" role="slider" tabindex="0" aria-label="Length in metres" aria-valuemin="0" aria-valuemax="5" aria-valuenow="0">
      <div class="marks" id="marks"></div>
      <div class="pointer" id="pointer"></div>
    </div>

    <footer class="till">
      <dl>
        <div><dt>Length</dt><dd><span id="metres">0.0</span> m</dd></div>
        <div><dt>Price</dt><dd id="price">£0.00</dd></div>
      </dl>
      <p class="slip" id="slip" aria-live="polite">Scroll to unroll, then cut the length you want.</p>
      <button type="button" class="cut" id="cut" disabled>Cut here</button>
    </footer>
  </div>
</section>
<div class="outro"><p>Cut to order, wrapped in paper</p><span>Scroll up to roll it back</span></div>`,
  css: `* { box-sizing: border-box; }
body { margin: 0; background: #efe7da; color: #3a2c20; font-family: Georgia, 'Times New Roman', serif; }

.stage { height: 100vh; min-height: 440px; display: flex; align-items: center; justify-content: center; padding: 14px; overflow: hidden; background: radial-gradient(ellipse at 50% 20%, #fbf6ec, #e2d5c0); }
.shop { width: min(100%, 1000px); }

.head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 10px 20px; margin-bottom: clamp(10px, 2.4vh, 22px); }
.kicker { margin: 0 0 4px; font: 700 11px Arial, sans-serif; letter-spacing: 0.2em; text-transform: uppercase; color: #a4552f; }
.head h1 { margin: 0; font-size: clamp(24px, 4.4vw, 40px); font-weight: 400; line-height: 1.1; }
.spec { margin: 5px 0 0; font-size: 14px; font-style: italic; color: #7d6a56; }
.swatches { display: flex; gap: 10px; }
.swatches button { width: 44px; height: 44px; padding: 0; border: 3px solid #fff; border-radius: 50%; cursor: pointer; box-shadow: 0 2px 8px rgba(58,44,32,0.3); transition: transform 0.2s; }
.swatches button:hover { transform: translateY(-3px); }
.swatches button[aria-pressed="true"] { box-shadow: 0 0 0 3px #3a2c20; }

.table { position: relative; height: clamp(180px, 42vh, 330px); border-radius: 10px; background:
    repeating-linear-gradient(0deg, transparent 0 29px, rgba(255,255,255,0.14) 29px 30px),
    repeating-linear-gradient(90deg, transparent 0 29px, rgba(255,255,255,0.14) 29px 30px),
    #35655a; box-shadow: inset 0 0 40px rgba(0,0,0,0.3), 0 0 0 7px #8a5f3b, 0 22px 40px rgba(58,44,32,0.35); margin: 0 7px; }
.cloth { position: absolute; top: 9%; bottom: 9%; width: 0; box-shadow: 0 8px 16px rgba(0,0,0,0.3); }
.cloth::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,0.18), transparent 22px), linear-gradient(180deg, rgba(255,255,255,0.16), transparent 18%, rgba(0,0,0,0.07) 42%, rgba(255,255,255,0.12) 64%, transparent 82%, rgba(0,0,0,0.14)); }
.cloth::after { content: ''; position: absolute; top: 0; bottom: 0; left: -5px; width: 6px; background: repeating-linear-gradient(180deg, #5a3d27 0 5px, transparent 5px 9px); }

.bolt { position: absolute; top: 5%; bottom: 5%; left: 0; width: 96px; filter: drop-shadow(12px 10px 12px rgba(0,0,0,0.45)); }
.barrel { position: absolute; inset: 0; border-radius: 3px; overflow: hidden; }
.barrel::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,0.55), rgba(0,0,0,0.1) 24%, rgba(255,255,255,0.35) 40%, rgba(0,0,0,0.08) 62%, rgba(0,0,0,0.6)); }
/* Seen from above, the roll ends face sideways: only the cardboard core pokes out */
.cap { position: absolute; left: 34%; right: 34%; height: 9px; background: linear-gradient(90deg, #6e4c2c, #d2a874 40%, #b98c58 62%, #5f4025); }
.cap.top { top: -9px; border-radius: 3px 3px 0 0; }
.cap.bottom { bottom: -9px; border-radius: 0 0 3px 3px; }

.cutline { position: absolute; top: 9%; bottom: 9%; left: 0; width: 0; opacity: 0; }
.cutline i { position: absolute; top: 0; left: -1px; height: 0; border-left: 2px dashed #fff; }
.scissors { filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 1px #fff); position: absolute; left: -20px; top: -26px; width: 40px; height: 52px; transform: rotate(0deg); opacity: 0; }

.tape { position: relative; height: 34px; margin: clamp(14px, 2.6vh, 24px) 7px 0; background: linear-gradient(#ffe27a, #f3c93f); border-radius: 4px; box-shadow: 0 3px 8px rgba(58,44,32,0.25); cursor: pointer; touch-action: none; }
.marks { position: absolute; top: 0; bottom: 0; left: 48px; right: 48px; background: repeating-linear-gradient(90deg, #5c4a12 0 1px, transparent 1px 2%) top / 100% 8px no-repeat; }
.marks span { position: absolute; bottom: 3px; transform: translateX(-50%); font: 700 11px Arial, sans-serif; color: #4a3a0c; white-space: nowrap; }
.marks span::before { content: ''; position: absolute; left: 50%; bottom: 15px; width: 2px; height: 13px; background: #4a3a0c; }
.pointer { position: absolute; top: -6px; bottom: -6px; left: 48px; width: 3px; margin-left: -1px; background: #c22f21; border-radius: 2px; pointer-events: none; }

.till { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-top: clamp(12px, 2.4vh, 22px); }
.till dl { display: flex; gap: 22px; margin: 0; }
.till dt { font: 700 10px Arial, sans-serif; letter-spacing: 0.16em; text-transform: uppercase; color: #8a735c; }
.till dd { margin: 2px 0 0; font-size: 24px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.slip { flex: 1; margin: 0; font-size: 14px; font-style: italic; text-align: center; color: #7d6a56; }
.slip.done { color: #2f6b45; font-style: normal; font-weight: 700; }
.cut { flex: none; padding: 12px 24px; font: 700 14px Arial, sans-serif; color: #fff; background: #a4382a; border: 0; border-radius: 99px; cursor: pointer; box-shadow: 0 4px 12px rgba(164,56,42,0.35); }
.cut:disabled { opacity: 0.4; cursor: default; box-shadow: none; }
button:focus-visible, .tape:focus-visible { outline: 3px solid #1d4fa8; outline-offset: 3px; }

.outro { height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.outro p { margin: 0; font-size: 28px; font-style: italic; text-align: center; }
.outro span { font-size: 13px; color: #7d6a56; }

@media (max-width: 620px) { .slip { display: none; } .swatches button { width: 38px; height: 38px; } .till dl { gap: 16px; } }
@media (max-height: 560px) { .spec { display: none; } .table { height: 36vh; min-height: 150px; } }`,
  js: `gsap.registerPlugin(ScrollTrigger);

var MAX = 5; // metres on the bolt
var fabrics = [
  { name: 'Picnic Gingham', spec: '100% cotton · 148 cm wide · £12.50 per metre', price: 12.5,
    art: 'repeating-linear-gradient(0deg, rgba(190,52,45,0.55) 0 16px, transparent 16px 32px), repeating-linear-gradient(90deg, rgba(190,52,45,0.55) 0 16px, transparent 16px 32px) #f8efe3' },
  { name: 'Harbour Ticking', spec: 'Cotton twill · 137 cm wide · £16.00 per metre', price: 16,
    art: 'repeating-linear-gradient(0deg, #23456b 0 10px, transparent 10px 15px, #23456b 15px 18px, transparent 18px 34px) #eee6d4' },
  { name: 'Indigo Dot', spec: 'Linen blend · 140 cm wide · £21.00 per metre', price: 21,
    art: 'radial-gradient(circle, #f1ead9 0 4px, transparent 5px) 0 0 / 24px 24px, radial-gradient(circle, #f1ead9 0 2px, transparent 3px) 12px 12px / 24px 24px #27345f' },
  { name: 'Moorland Tartan', spec: 'Wool blend · 150 cm wide · £28.00 per metre', price: 28,
    art: 'repeating-linear-gradient(0deg, transparent 0 22px, rgba(232,190,80,0.8) 22px 25px, transparent 25px 34px, rgba(20,32,30,0.55) 34px 52px), repeating-linear-gradient(90deg, transparent 0 22px, rgba(232,190,80,0.8) 22px 25px, transparent 25px 34px, rgba(20,32,30,0.55) 34px 52px) #7a3b34' }
];

var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(id) { return document.getElementById(id); }
var table = $('table'), cloth = $('cloth'), bolt = $('bolt'), barrel = $('barrel');
var cutline = $('cutline'), scissors = cutline.querySelector('.scissors'), dashes = cutline.querySelector('i');
var tape = $('tape'), slip = $('slip'), cutButton = $('cut');
var fabric = fabrics[0];
var progress = 0;
var cutAt = null;
var cutTween = null;
var st;

var FULL = 96;  // bolt thickness when full
var BARE = 52;  // thickness after five metres
var START = FULL / 2; // where zero metres sits, matching the tape's 48px inset

function money(m) { return '£' + (m * fabric.price).toFixed(2); }
function length() { return Math.round(progress * MAX * 10) / 10; }

function render() {
  var travel = table.clientWidth - FULL;
  var centre = START + travel * progress;
  // Thickness falls as cloth leaves the bolt
  var thick = Math.sqrt(FULL * FULL - (FULL * FULL - BARE * BARE) * progress);
  cloth.style.left = START + 'px';
  cloth.style.width = (centre - START) + 'px';
  bolt.style.width = thick + 'px';
  bolt.style.transform = 'translateX(' + (centre - thick / 2) + 'px)';
  // Sliding the print across the barrel reads as the bolt turning
  barrel.style.backgroundPosition = (travel * progress * 1.6) + 'px 0';
  $('pointer').style.left = centre + 'px';
  $('metres').textContent = length().toFixed(1);
  $('price').textContent = money(length());
  tape.setAttribute('aria-valuenow', length());
  cutButton.disabled = cutAt !== null || length() < 0.5;
}

function clearCut() {
  if (cutAt === null) return;
  cutAt = null;
  if (cutTween) cutTween.kill();
  gsap.set(cutline, { opacity: 0 });
  gsap.set(cloth, { clearProps: 'filter' });
  slip.textContent = 'Scroll to unroll, then cut the length you want.';
  slip.classList.remove('done');
}

function cut() {
  cutAt = progress;
  cutButton.disabled = true;
  var thick = parseFloat(bolt.style.width);
  var x = START + (table.clientWidth - FULL) * progress - thick / 2 - 6;
  var metres = length();
  gsap.set(cutline, { x: Math.max(START, x), opacity: 1 });
  gsap.set(dashes, { height: 0 });
  gsap.set(scissors, { opacity: 1, top: -26 });
  cutTween = gsap.timeline()
    .to(dashes, { height: cutline.offsetHeight, duration: calm ? 0 : 1, ease: 'none' }, 0)
    .fromTo(scissors, { top: -26 }, { top: cutline.offsetHeight - 26, duration: calm ? 0 : 1, ease: 'none' }, 0)
    .to(scissors, { rotation: 10, duration: calm ? 0 : 0.125, repeat: 7, yoyo: true }, 0)
    .to(scissors, { opacity: 0, duration: 0.2 })
    .add(function () {
      slip.textContent = '✓ Cut ' + metres.toFixed(1) + ' m of ' + fabric.name + ': ' + money(metres);
      slip.classList.add('done');
    });
}

function choose(i) {
  clearCut();
  fabric = fabrics[i];
  $('name').textContent = fabric.name;
  $('spec').textContent = fabric.spec;
  cloth.style.background = fabric.art;
  barrel.style.background = fabric.art;
  Array.prototype.forEach.call($('swatches').children, function (b, n) { b.setAttribute('aria-pressed', n === i); });
  render();
}

fabrics.forEach(function (f, i) {
  var b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', f.name);
  b.title = f.name;
  b.style.background = f.art;
  b.addEventListener('click', function () { choose(i); });
  $('swatches').appendChild(b);
});

for (var m = 0; m <= MAX; m++) {
  var mark = document.createElement('span');
  mark.style.left = (m / MAX * 100) + '%';
  mark.textContent = m + ' m';
  $('marks').appendChild(mark);
}

var state = { p: 0 };
st = gsap.to(state, {
  p: 1,
  ease: 'none',
  onUpdate: function () {
    progress = state.p;
    // Moving the bolt again cancels a cut
    if (cutAt !== null && Math.abs(progress - cutAt) > 0.01) clearCut();
    render();
  },
  scrollTrigger: { trigger: '#stage', start: 'top top', end: '+=300%', pin: true, scrub: calm ? true : 0.5 }
}).scrollTrigger;

function seek(p, smooth) {
  p = Math.max(0, Math.min(1, p));
  window.scrollTo({ top: st.start + (st.end - st.start) * p, behavior: smooth && !calm ? 'smooth' : 'auto' });
}
function fromPointer(e) {
  var r = $('marks').getBoundingClientRect();
  seek((e.clientX - r.left) / r.width, false);
}
var dragging = false;
tape.addEventListener('pointerdown', function (e) { dragging = true; tape.setPointerCapture(e.pointerId); fromPointer(e); });
tape.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
tape.addEventListener('pointerup', function () { dragging = false; });
tape.addEventListener('pointercancel', function () { dragging = false; });
tape.addEventListener('keydown', function (e) {
  var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!dir) return;
  e.preventDefault();
  seek((length() + dir * 0.1) / MAX, false);
});
cutButton.addEventListener('click', cut);
window.addEventListener('resize', function () { clearCut(); render(); });

choose(0);`,
  seo: {
    title: 'Scroll Fabric Unroll Animation: GSAP Shop UI Snippet',
    description: 'Scroll to roll a fabric bolt across a cutting table, with a measuring tape, four CSS fabrics, live price per metre and a scissor cut. Free HTML, CSS and JS.',
    about: {
      title: 'Scroll-Driven Fabric Bolt With Measuring Tape, Swatches and Cut-to-Length Price',
      description: `A fabric shop interaction built around scrolling. A bolt rolls across a green cutting mat, leaving patterned cloth behind it and getting thinner as it goes. A tape underneath reads the length from 0 to 5 metres, the price updates, and a button sends scissors down the cloth to cut that amount. For related scroll scrubbing see [Scroll Parallax Layers](/ui-snippets/scroll-parallax-layers/) or [Scroll Progress](/ui-snippets/scroll-progress/).

**Making the bolt look like it rolls**

The bolt moves along the table while the cloth behind it grows to meet its centre. The print on the bolt slides sideways faster than the bolt travels, and a fixed shading layer sits on top, so the surface reads as a turning cylinder without 3D transforms. Its thickness follows a square root curve, because cloth leaving a roll reduces its cross-section area evenly rather than its width.

**One progress value for the whole table**

ScrollTrigger pins the stage and a scrubbed tween moves one number from 0 to 1. Bolt position, cloth width, tape pointer, length and price are all worked out from it, so they agree in both directions. Dragging the tape or using its arrow keys scrolls the page, which keeps scroll as the single source of truth.

**Cutting**

The cut button grows a dashed line while an SVG pair of scissors travels down it, then writes an order line with the fabric, length and price. Moving the bolt or choosing another fabric clears the cut.

**Fabrics without images**

Gingham, ticking, dots and tartan are each a CSS gradient string in one array, used for the cloth, the bolt and the swatch button. With reduced motion, the cut appears at once and scroll smoothing is off.

The cut button is a front-end demonstration. It does not add anything to a basket, so connect it to your own shop code.`,
    },
    howToUse: {
      type: 'steps',
      items: [
        {
          title: 'Scroll to unroll',
          text: 'The bolt travels across the mat while the length and price rise.',
        },
        {
          title: 'Choose a fabric',
          text: 'Pick a swatch to change the cloth, bolt, description and price per metre.',
        },
        {
          title: 'Set an exact length',
          text: 'Drag the tape or focus it and use the arrow keys to move in tenths of a metre.',
        },
        {
          title: 'Cut it',
          text: 'From half a metre, press Cut here to run the scissors and show the order line.',
        },
        {
          title: 'Add your stock',
          text: 'Edit the fabrics array with your names, details, prices and gradients, or a url() image for a photographed fabric.',
        },
        {
          title: 'Export in your format',
          text: 'Click "HTML" for a standalone file, "JSX" for React, or "Tailwind" for a React and Tailwind version.',
        },
      ],
    },
    features: [
      'Bolt rolls along the table and thins as cloth leaves it',
      'Measuring tape you can drag or move with arrow keys',
      'Live length and price per metre',
      'Four fabrics made from CSS gradients, with swatch buttons',
      'Scissor cut animation with an order summary',
      'Cut clears automatically when the length or fabric changes',
      'Layout recalculates on resize and adapts to phones',
      'Reduced motion support',
    ],
    useCases: [
      {
        icon: 'APP',
        title: 'Fabric or haberdashery shop',
        desc: 'Let customers see a cut length and its price before ordering, then pass both values to your basket.',
      },
      {
        icon: 'DESIGN',
        title: 'Upholstery and curtain maker',
        desc: 'Present house fabrics with their widths and prices in a way that feels like standing at the counter.',
      },
      {
        icon: 'STAR',
        title: 'Textile brand launch page',
        desc: 'Open a collection page with each new print unrolling across the screen.',
      },
      {
        icon: 'FLOW',
        title: 'Other goods sold by length',
        desc: 'Adapt the table for ribbon, vinyl, cable or wallpaper by changing the maximum length and prices.',
      },
      {
        icon: 'ANIM',
        title: 'Learning scroll-linked layout',
        desc: 'Study how position, size, text and a slider can all be derived from one scrubbed value.',
      },
    ],
    faqs: [
      {
        q: 'How does the bolt appear to turn without 3D?',
        a: 'Its background print shifts sideways as you scroll while the light and shadow overlay stays still, which the eye reads as a rotating surface.',
      },
      {
        q: 'Can I use photos of real fabric?',
        a: 'Yes. Set art to something like url(your-image.jpg) with a repeating tile. The same value styles the cloth, bolt and swatch.',
      },
      {
        q: 'How do I change the maximum length?',
        a: 'Edit MAX in the script. The tape labels and price follow. The small tick spacing is set in the .marks rule if you want it to match.',
      },
      {
        q: 'Does Cut here create an order?',
        a: 'No. It only shows the summary line. Call your add-to-basket code inside the final step of the cut() timeline.',
      },
      {
        q: 'Why does the bolt thin quickly near the end?',
        a: 'Thickness is based on the area of the roll, which shrinks at a steady rate. The diameter therefore changes faster as the roll gets smaller.',
      },
    ],
    aiPrompt: {
      paragraph: 'What is worth learning here is faking rotation with a sliding print under fixed shading, and deriving the whole shop counter from one scroll number. Ask an AI assistant to explain the square root used for the bolt thickness. Good follow-ups are connecting the cut button to a basket, letting the cut piece slide off the table as a folded parcel, or adding a project calculator that suggests metres for curtains or cushions.',
      prompt: `Build a scroll-driven fabric cutting table in plain HTML, CSS and JavaScript using GSAP ScrollTrigger, with no image files.

Requirements:
- A pinned full-height stage with a fabric name and details, four round swatch buttons, a green cutting mat with a wooden edge, a yellow measuring tape from 0 to 5 m, length and price readouts, a message line and a "Cut here" button.
- A vertical cylindrical bolt seen from above (flat ends, with a short cardboard core poking out of each) that moves right across the mat, leaving a flat cloth strip behind it. Slide its print under a fixed shading overlay so it looks like it turns, and shrink its thickness with a square root curve.
- Tween one progress value with a scrubbed, pinned ScrollTrigger (end "+=300%") and derive bolt, cloth, tape pointer, length (0.1 m steps) and price from it.
- The tape can be clicked, dragged and moved with arrow keys, scrolling the page to match.
- Four fabrics (gingham, ticking stripe, dots, tartan) as CSS gradient strings with per-metre prices.
- Cut button (enabled from 0.5 m) draws a dashed line while SVG scissors travel down it, then shows the cut length, fabric and price. Moving or changing fabric clears the cut.
- Recalculate on resize, stay usable on phones and respect prefers-reduced-motion.`,
    },
  },
};

export default scrollFabricUnrollBolt;
