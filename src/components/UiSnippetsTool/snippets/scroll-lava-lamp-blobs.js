const scrollLavaLampBlobs = {
  id: 'scroll-lava-lamp-blobs',
  title: 'Scroll Lava Lamp Blobs',
  lastmod: '2026-11-29',
  category: 'scroll',
  cdnUrls: [
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js',
  ],
  html: `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="lvGoo">
    <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
    <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" result="goo" />
    <feComposite in="SourceGraphic" in2="goo" operator="atop" />
  </filter>
</svg>

<section class="lv-stage" id="lvStage" data-theme="classic">
  <div class="lv-copy">
    <span class="lv-eyebrow">Scroll-heated</span>
    <h2>Warm it up.<br>Watch it flow.</h2>
    <p>Scroll to turn up the heat. Warm wax breaks off the pool, rises, cools at the top and sinks again, merging and splitting on the way.</p>
  </div>

  <div class="lv-lamp" aria-hidden="true">
    <div class="lv-glow"></div>
    <div class="lv-cap"></div>
    <div class="lv-glass">
      <div class="lv-bulb"></div>
      <div class="lv-field" id="lvField">
        <i class="lv-blob lv-pool"></i>
        <i class="lv-blob lv-crown"></i>
      </div>
      <div class="lv-shine"></div>
    </div>
    <div class="lv-collar"></div>
    <div class="lv-base"></div>
    <div class="lv-floor"></div>
  </div>

  <div class="lv-side">
    <div class="lv-meter">
      <div class="lv-tube"><span class="lv-fill"></span></div>
      <div class="lv-read"><small>Wax temp</small><strong id="lvTemp">22°C</strong></div>
    </div>
    <div class="lv-themes" role="group" aria-label="Lamp colour">
      <button type="button" data-theme="classic" aria-pressed="true"><span style="--c:#ff6a2b"></span>Classic</button>
      <button type="button" data-theme="ocean" aria-pressed="false"><span style="--c:#22d3ee"></span>Ocean</button>
      <button type="button" data-theme="acid" aria-pressed="false"><span style="--c:#a3e635"></span>Acid</button>
      <button type="button" data-theme="rose" aria-pressed="false"><span style="--c:#f472b6"></span>Rose</button>
    </div>
  </div>

  <p class="lv-hint" aria-hidden="true">Scroll to heat the wax ↓</p>
</section>

<section class="lv-after">
  <h2>Nice and warm.</h2>
  <p>Scroll back up and the lamp cools down: the blobs slow, sink and settle into the pool again.</p>
</section>`,

  css: `*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#120a20}
body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#f6e9ff}

/* ---------- themes: every colour in the scene comes from these ---------- */
.lv-stage{--lava:#ff5a1f;--lava-hi:#ffd166;--lava-lo:#c2185b;--liq-top:#3b0f45;--liq-bot:#7a1d3a;--glow:255,110,40;--room:#2a1036}
.lv-stage[data-theme="ocean"]{--lava:#06b6d4;--lava-hi:#a5f3fc;--lava-lo:#1d4ed8;--liq-top:#06203a;--liq-bot:#0b3b5c;--glow:34,211,238;--room:#081a2e}
.lv-stage[data-theme="acid"]{--lava:#84cc16;--lava-hi:#ecfccb;--lava-lo:#15803d;--liq-top:#3a0b47;--liq-bot:#6b1361;--glow:163,230,53;--room:#1c0b26}
.lv-stage[data-theme="rose"]{--lava:#ec4899;--lava-hi:#fbcfe8;--lava-lo:#9d174d;--liq-top:#1e1b4b;--liq-bot:#312e81;--glow:244,114,182;--room:#160f32}

.lv-stage{
  --heat:0;
  /* one lamp unit: the lamp is 240 x 640 units and shrinks to fit the screen */
  --u:min(1px, calc((100vh - 110px) / 640));
  position:relative;height:100vh;height:100dvh;overflow:hidden;
  display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:clamp(20px,5vw,80px);
  padding:0 clamp(20px,5vw,72px);
  background:radial-gradient(ellipse 60% 70% at 50% 55%,var(--room),#0c0716 75%);
  transition:background .6s ease;
}

.lv-copy{justify-self:end;max-width:330px}
.lv-eyebrow{font-size:12px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:rgb(var(--glow))}
.lv-copy h2{font-size:clamp(30px,3.6vw,48px);line-height:1.02;letter-spacing:-.03em;margin:12px 0 14px}
.lv-copy p{color:#cbb8de;font-size:15px;line-height:1.7}

/* ---------- the lamp ---------- */
.lv-lamp{position:relative;width:calc(240 * var(--u));display:flex;flex-direction:column;align-items:center;isolation:isolate}
.lv-glow{position:absolute;z-index:-1;left:50%;top:42%;width:calc(620 * var(--u));height:calc(760 * var(--u));translate:-50% -50%;
  background:radial-gradient(ellipse at center,rgba(var(--glow),.55),rgba(var(--glow),.12) 40%,transparent 68%);
  opacity:calc(.12 + .88 * var(--heat));pointer-events:none}
.lv-cap,.lv-collar,.lv-base{background:linear-gradient(90deg,#4a3a20,#b08a4a 18%,#f6deaa 38%,#fff6df 44%,#c69b55 62%,#6d5228 84%,#3a2c16)}
.lv-cap{width:calc(104 * var(--u));height:calc(74 * var(--u));clip-path:polygon(31% 0,69% 0,100% 100%,0 100%);margin-bottom:calc(-1 * var(--u))}
.lv-glass{position:relative;width:calc(180 * var(--u));height:calc(400 * var(--u));overflow:hidden;
  clip-path:polygon(22% 0,78% 0,100% 100%,0 100%);
  background:linear-gradient(to bottom,var(--liq-top),var(--liq-bot))}
.lv-bulb{position:absolute;left:50%;bottom:calc(-120 * var(--u));width:calc(260 * var(--u));height:calc(260 * var(--u));translate:-50% 0;border-radius:50%;
  background:radial-gradient(circle,rgba(var(--glow),.95),rgba(var(--glow),.35) 35%,transparent 68%);opacity:calc(.25 + .75 * var(--heat))}
.lv-field{position:absolute;inset:0;filter:url(#lvGoo)}
.lv-blob{position:absolute;left:0;top:0;border-radius:50%;will-change:transform;
  background:radial-gradient(circle at 36% 30%,var(--lava-hi),var(--lava) 58%,var(--lava-lo))}
.lv-shine{position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(90deg,rgba(255,255,255,.0) 8%,rgba(255,255,255,.18) 16%,rgba(255,255,255,0) 26%,rgba(255,255,255,0) 74%,rgba(255,255,255,.08) 82%,rgba(255,255,255,0) 90%),
             linear-gradient(to bottom,rgba(255,255,255,.08),transparent 20%)}
.lv-collar{width:calc(188 * var(--u));height:calc(12 * var(--u));border-radius:calc(3 * var(--u))}
.lv-base{width:calc(240 * var(--u));height:calc(150 * var(--u));clip-path:polygon(11% 0,89% 0,100% 100%,0 100%)}
.lv-floor{width:calc(420 * var(--u));height:calc(40 * var(--u));margin-top:calc(-14 * var(--u));z-index:-1;border-radius:50%;
  background:radial-gradient(ellipse,rgba(var(--glow),.45),transparent 70%);opacity:calc(.2 + .8 * var(--heat))}

/* ---------- side: temperature + themes ---------- */
.lv-side{justify-self:start;display:flex;flex-direction:column;gap:28px}
.lv-meter{display:flex;align-items:flex-end;gap:14px}
.lv-tube{position:relative;width:12px;height:150px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);overflow:hidden}
.lv-fill{position:absolute;inset:0;border-radius:99px;transform-origin:bottom;transform:scaleY(calc(.06 + .94 * var(--heat)));
  background:linear-gradient(to top,var(--lava-lo),var(--lava),var(--lava-hi))}
.lv-read small{display:block;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#a993c2}
.lv-read strong{font-size:28px;font-weight:800;font-variant-numeric:tabular-nums;color:#fff}
.lv-themes{display:grid;grid-template-columns:repeat(2,auto);gap:8px}
.lv-themes button{display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:99px;cursor:pointer;
  font:600 12px/1 system-ui,sans-serif;color:#e7d9f5;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);transition:background .2s,border-color .2s}
.lv-themes button:hover{background:rgba(255,255,255,.12)}
.lv-themes button[aria-pressed="true"]{border-color:rgb(var(--glow));background:rgba(var(--glow),.16)}
.lv-themes button:focus-visible{outline:2px solid rgb(var(--glow));outline-offset:2px}
.lv-themes span{width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c)}

.lv-hint{position:absolute;left:50%;bottom:18px;translate:-50% 0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#b9a6cf;
  opacity:calc(1 - var(--heat) * 8);pointer-events:none}

.lv-after{min-height:70vh;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;text-align:center;padding:48px 24px;max-width:520px;margin:0 auto}
.lv-after h2{font-size:clamp(24px,3vw,34px);letter-spacing:-.02em}
.lv-after p{color:#b9a6cf;font-size:15.5px;line-height:1.75}

@media (max-width:760px){
  .lv-stage{grid-template-columns:1fr;grid-template-rows:auto 1fr auto;justify-items:center;gap:10px;padding:22px 18px 46px;
    --u:min(1px, calc((100vh - 260px) / 640), calc((100vw - 60px) / 260))}
  .lv-copy{justify-self:center;text-align:center}
  .lv-copy h2{font-size:26px;margin:6px 0 0}
  .lv-copy p{display:none}
  .lv-side{justify-self:center;flex-direction:row;align-items:center;gap:18px}
  .lv-tube{height:70px}
  .lv-read strong{font-size:22px}
}`,

  js: `gsap.registerPlugin(ScrollTrigger);

const stage = document.getElementById('lvStage');
const glass = stage.querySelector('.lv-glass');
const field = document.getElementById('lvField');
const pool = field.querySelector('.lv-pool');
const crown = field.querySelector('.lv-crown');
const tempEl = document.getElementById('lvTemp');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The glass is 180 x 400 "units"; everything below is in those units and
// scaled to pixels with k, so the lamp can shrink to fit any screen.
const GW = 180, GH = 400;
// r = radius, x = home offset from centre, th = heat needed before the blob
// leaves the pool, w = its own speed. Later blobs only join when it is hotter.
const RECIPE = [
  { r: 30, x: -28, th: 0.00, w: 1.00 },
  { r: 22, x: 30, th: 0.06, w: 1.35 },
  { r: 36, x: 4, th: 0.14, w: 0.78 },
  { r: 18, x: -44, th: 0.22, w: 1.60 },
  { r: 26, x: 40, th: 0.30, w: 1.10 },
  { r: 20, x: -12, th: 0.38, w: 1.45 },
  { r: 32, x: 22, th: 0.46, w: 0.88 },
  { r: 16, x: -28, th: 0.55, w: 1.75 },
  { r: 24, x: 12, th: 0.63, w: 1.20 },
];
const blobs = RECIPE.map((b, i) => {
  const el = document.createElement('i');
  el.className = 'lv-blob';
  field.insertBefore(el, crown);
  // Start each blob at a different point of its cycle so they never move in step.
  return Object.assign({ el, ph: i * 1.7, prevY: 0, i }, b);
});

// Scroll sets the target heat; the scrubbed tween eases toward it.
const heat = { v: 0 };
gsap.to(heat, {
  v: 1, ease: 'none',
  scrollTrigger: { trigger: stage, start: 'top top', end: '+=250%', pin: true, scrub: reduceMotion ? true : 1.2 },
});

let k = 1;
function measure() { k = glass.clientWidth / GW; }
measure();
window.addEventListener('resize', measure);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function place(el, cx, yFromBottom, w, h, sx, sy) {
  el.style.width = (w * k) + 'px';
  el.style.height = (h * k) + 'px';
  el.style.transform = 'translate(' + ((GW / 2 + cx - w / 2) * k) + 'px,' + ((GH - yFromBottom - h / 2) * k) + 'px) scale(' + sx + ',' + sy + ')';
}

let visible = true, last = performance.now(), time = 0, lastHeat = -1;
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!visible) return;
  const h = heat.v;
  // With reduced motion the lamp only changes when the scroll changes.
  if (reduceMotion && Math.abs(h - lastHeat) < 0.0005) return;
  lastHeat = h;
  if (!reduceMotion) time += dt;

  stage.style.setProperty('--heat', h.toFixed(3));
  tempEl.textContent = Math.round(22 + h * 48) + '°C';

  // The molten pool at the bottom, and the cooler wax that gathers at the top when hot.
  const breathe = reduceMotion ? 0 : Math.sin(time * 1.3) * 0.03;
  place(pool, 0, 8, 230, 74, 1 + breathe, 1 - breathe);
  place(crown, 0, GH - 4, 120, 30, 0.4 + 0.6 * h, 0.2 + 0.8 * h);

  blobs.forEach(b => {
    // e = how far this blob is allowed to travel (0 = stays in the pool).
    const e = clamp((h - b.th) / (1 - b.th) * 1.8, 0, 1);
    if (!reduceMotion) b.ph += dt * (0.12 + 0.55 * h) * b.w * (e > 0 ? 1 : 0.35);
    const travel = e * (GH - 70 - b.r * 2);
    const y = 30 + b.r * 0.4 + travel * (0.5 - 0.5 * Math.cos(b.ph));
    // The glass narrows toward the top, so the allowed sideways range does too.
    const half = 90 - 40 * (y / GH) - b.r - 4;
    const x = clamp(b.x + Math.sin(b.ph * 0.6 + b.i) * 16 * e, -half, half);
    // Stretch along the direction of travel: fast wax gets long, slow wax rounds up.
    const vy = dt > 0 ? (y - b.prevY) / dt : 0;
    b.prevY = y;
    const s = reduceMotion ? 0 : Math.min(0.32, Math.abs(vy) / 240);
    place(b.el, x, y, b.r * 2, b.r * 2, 1 / (1 + s), 1 + s);
  });
}
requestAnimationFrame(frame);

// Colour themes: one data attribute swaps every custom property.
stage.querySelectorAll('.lv-themes button').forEach(btn => {
  btn.addEventListener('click', () => {
    stage.dataset.theme = btn.dataset.theme;
    stage.querySelectorAll('.lv-themes button').forEach(o => o.setAttribute('aria-pressed', String(o === btn)));
  });
});`,

  seo: {
    title: 'Scroll Lava Lamp Blobs — Heat-Driven SVG Goo Animation',
    description: 'A glowing lava lamp you heat by scrolling: wax blobs break off, rise, stretch, merge and sink through an SVG goo filter. Wax temp gauge and 4 colour themes.',
    about: {
      title: 'Scroll Lava Lamp Blobs — A Lava Lamp You Heat by Scrolling',
      description: `This snippet is a full lava lamp: a brass cap and base, a tapered glass, a glowing bulb, and molten wax that behaves like the real thing. Scrolling does not move the blobs along a fixed path; it turns up the heat. When the lamp is cold the wax sits in a pool at the bottom. As you scroll, blobs start breaking away one by one, rise, stretch as they speed up, gather at the top as the wax cools, and sink back down, merging and splitting whenever they meet. The room glow, the bulb, a wax temperature gauge and the floor light all follow the same heat value, and four colour themes swap the whole palette with one click. Pair it with [Scroll Parallax Layers](/ui-snippets/scroll-parallax-layers/) for another ambient scroll piece, or the [CSS Scroll Timeline Image Zoom Parallax](/ui-snippets/css-scroll-timeline-image-zoom-parallax/) hero.

**Scroll controls heat, not position**

A GSAP tween takes one plain value, \`heat.v\`, from 0 to 1 across a pinned ScrollTrigger with \`scrub: 1.2\`, so the heat eases smoothly behind the scroll. A \`requestAnimationFrame\` loop then moves the wax every frame using that heat. This split is what makes it feel alive: the blobs keep drifting even when you stop scrolling, but how many of them move, how high they travel and how fast they go all depend on where you are on the page. Scroll back up and the lamp cools: blobs slow down, stop leaving the pool, and settle.

**Each blob has its own heat threshold**

Every blob in the \`RECIPE\` array has a radius, a home position, its own speed, and a threshold \`th\`. A blob only leaves the pool once the heat passes its threshold, and its travel grows from zero to the full height of the glass as the heat rises above it. The first blob moves almost at once and the last one only joins near the top of the scroll, so the lamp gets busier the hotter it gets. Each blob follows a cosine cycle between the pool and the top, starting at a different phase so they never move in step. Because the glass narrows toward the top, the sideways range is worked out from the blob's height and the taper, which keeps the wax inside the glass.

**Stretch from speed**

The loop measures each blob's vertical speed and stretches it along its direction of travel with \`scale(1/(1+s), 1+s)\`, capped so it never turns into a line. Fast-rising wax gets long and thin, and wax that slows at the top or bottom of its cycle rounds back up, which is a big part of why it reads as liquid rather than as bouncing balls.

**The goo filter does the merging**

All the wax lives inside \`.lv-field\`, which has \`filter: url(#lvGoo)\`. The SVG filter blurs everything with \`feGaussianBlur\`, then \`feColorMatrix\` multiplies the alpha by 20 and subtracts 9, which snaps the soft blurred edges back into hard ones. Where two blurred blobs overlap, their combined alpha passes the threshold, so they fuse into one shape with a smooth neck between them. When they move apart the neck thins and breaks. There is no collision code at all. A molten pool at the bottom and a cooler "crown" at the top, which grows with the heat, are blobs too, so rising wax melts into and pulls away from them naturally.

**A lamp built from clip-path**

The cap, glass and base are plain divs shaped with \`clip-path: polygon()\` trapezoids and a shared brushed-brass gradient. The glass holds a liquid gradient, a bulb glow at the bottom, the goo field and a highlight layer with two soft vertical reflections. The whole lamp is sized in a custom unit, \`--u = min(1px, (100vh - 110px) / 640)\`, so it shrinks to fit short screens, and the script measures the glass to turn its 180 × 400 design units into pixels.

**Themes and heat as CSS variables**

The loop writes the current heat into \`--heat\` on the stage. The room glow, bulb, floor light and temperature tube read it with \`calc()\`, so no extra JavaScript is needed to fade them. Every colour in the scene comes from a few custom properties (\`--lava\`, \`--lava-hi\`, \`--liq-top\`, \`--glow\` and so on), and each theme button just sets \`data-theme\` on the stage to swap them all at once.

**Polite by default**

Rendering pauses when the lamp is off screen (IntersectionObserver). With \`prefers-reduced-motion\`, the blobs stop drifting and stretching on their own and only change when the scroll changes, and the scrub becomes direct.`,
    },
    howToUse: {
      type: 'steps',
      items: [
        { title: 'Load GSAP and ScrollTrigger', text: 'Add gsap.min.js and ScrollTrigger.min.js from the CDN panel before the snippet JS.' },
        { title: 'Scroll to heat the lamp', text: 'The stage pins in place. As you scroll, the temperature climbs, the glow brightens and more and more wax breaks off the pool and starts to flow.' },
        { title: 'Stop and watch', text: 'The wax keeps moving at the current heat even when you stop scrolling. Scroll back up to cool it down again.' },
        { title: 'Try the colour themes', text: 'Click Classic, Ocean, Acid or Rose. Each one swaps the wax, liquid and glow colours through CSS variables.' },
        { title: 'Add your own theme', text: 'Copy one of the .lv-stage[data-theme] rules in the CSS, change the colours, and add a matching button with that data-theme value.' },
        { title: 'Tune the wax', text: 'Edit RECIPE in the JS: r is the blob size, th the heat it needs before it leaves the pool, and w its speed. Raise stdDeviation in the SVG filter for gooier merges.' },
      ],
    },
    features: [
      'Scroll controls the heat: more scrolling means more blobs, faster flow and a brighter glow',
      'Each blob has its own heat threshold, so the lamp gets busier the hotter it gets',
      'Wax keeps drifting between scrolls, then cools and settles when you scroll back up',
      'Blobs stretch with their speed and round up as they slow, for a liquid feel',
      'SVG goo filter merges and splits the wax with no collision code, including a bottom pool and a top crown',
      'Lamp drawn with clip-path trapezoids and a brushed-brass gradient, sized to fit any screen',
      'Wax temperature gauge, bulb, room and floor glow driven by one --heat CSS variable',
      'Four colour themes (Classic, Ocean, Acid, Rose) swapped with a single data attribute',
      'Pauses off screen and respects prefers-reduced-motion',
    ],
    useCases: [
      { icon: 'DESIGN', title: 'Retro and 70s-themed brands', desc: 'A warm, hypnotic centrepiece for a vintage shop, café, record label or any brand with a retro look.' },
      { icon: 'GAME', title: 'Music, nightlife and event pages', desc: 'Pick a theme that matches the event and let the lamp glow up as visitors scroll toward the line-up or tickets.' },
      { icon: 'ART', title: 'Creative portfolios', desc: 'A memorable interactive moment that shows off SVG filters and motion without any canvas or WebGL.' },
      { icon: 'STAR', title: 'Product or feature "warm-up" sections', desc: 'Use the heat as a metaphor, such as a product warming up or a campaign heating up, with your own copy beside the lamp.' },
      { icon: 'ANIM', title: 'Learning the goo / metaball trick', desc: 'A complete example of feGaussianBlur and feColorMatrix merging shapes, plus speed-based stretching and heat thresholds.' },
    ],
    faqs: [
      { q: 'How does the scroll heat the lamp?', a: 'A scrubbed GSAP tween on a pinned ScrollTrigger takes a single heat value from 0 to 1 as you scroll. A separate requestAnimationFrame loop moves the wax every frame using that value: it decides how many blobs may leave the pool, how high they go and how fast they cycle. That is why the wax keeps flowing when you stop scrolling.' },
      { q: 'How do the blobs merge and split?', a: 'They all sit inside one element with an SVG filter. feGaussianBlur blurs them, then feColorMatrix boosts the alpha (×20, −9) so the soft edges become hard again. Where two blurred blobs overlap, the combined alpha crosses the threshold and they fuse with a smooth neck; when they move apart, the neck thins and snaps.' },
      { q: 'Why do some blobs only start moving later?', a: 'Each blob in RECIPE has a heat threshold th. Below it, the blob stays in the pool; above it, its travel grows with the heat. Spreading the thresholds from 0 to about 0.6 makes the lamp start calm and get busier as you scroll.' },
      { q: 'How do I add a new colour theme?', a: 'Copy one of the .lv-stage[data-theme="..."] rules, give it a new name and colours (--lava, --lava-hi, --lava-lo, --liq-top, --liq-bot, --glow as an r,g,b list, and --room), then add a button with the same data-theme value. The script already handles any button in .lv-themes.' },
      { q: 'Does it work on phones?', a: 'Yes. The lamp is sized with a --u unit based on the screen height and width, the layout stacks on narrow screens, and the script measures the glass so the wax scales with it. Rendering also pauses when the lamp scrolls out of view.' },
      { q: 'Can I use it in React, Vue or Angular?', a: 'Yes. Click JSX for a React component, Vue for a Vue 3 SFC or Angular for a standalone component. Start the ScrollTrigger and the animation loop in the mount hook, and on unmount kill the ScrollTrigger, cancel the animation frame and disconnect the IntersectionObserver.' },
    ],
    aiPrompt: {
      paragraph: `You do not have to work out the lava lamp's behaviour on your own. Paste this snippet's HTML, CSS and JS into an AI assistant like Claude and ask it how the heat value from the scroll drives the blobs, why the SVG goo filter merges them, or how the stretch is worked out from each blob's speed. It can also help you take it further: add bubbles that rise faster than the wax, make the lamp react to scroll speed so a quick flick boils it, add an on/off switch on the base that cools it down, or put several lamps side by side with different themes.`,
      prompt: `Build a scroll-heated lava lamp in plain HTML, CSS and JavaScript using GSAP and ScrollTrigger from a CDN, with an SVG goo filter (no canvas, no WebGL).

Requirements:
- A pinned full-screen stage (ScrollTrigger pin: true, end +=250%, scrub about 1.2) where a scrubbed tween takes a single heat value from 0 to 1. A requestAnimationFrame loop uses that heat every frame, so the wax keeps moving when scrolling stops.
- A lamp built from divs: a brass cap, a tapered glass and a flared base, each shaped with clip-path: polygon() trapezoids and a brushed-brass gradient; inside the glass a liquid gradient, a bulb glow at the bottom and a highlight layer. Size everything with a --u unit (min(1px, (100vh - 110px) / 640)) so the lamp fits any screen.
- An SVG filter (feGaussianBlur stdDeviation about 9, feColorMatrix alpha row "0 0 0 20 -9", feComposite atop) on the element that holds the wax.
- Wax: a wide molten pool at the bottom, a "crown" at the top that grows with the heat, and about 9 round blobs from a RECIPE array (radius, home x, heat threshold th, speed w). A blob stays in the pool until heat passes its threshold; above it, its travel grows to nearly the full glass height. Each blob follows a cosine cycle with its own starting phase and speed (faster when hotter), sways sideways, stays inside the narrowing glass, and stretches along its direction with scale(1/(1+s), 1+s) based on its vertical speed.
- Write the heat to a --heat CSS variable and use it in calc() for the room glow, bulb, floor light and a vertical temperature tube; show a wax temperature from 22 to 70 °C.
- Four colour themes as [data-theme] rules that set custom properties (wax colours, liquid colours, glow colour), switched by buttons with aria-pressed.
- Pause rendering off screen with IntersectionObserver. With prefers-reduced-motion, stop the free drifting and stretching (update only when the heat changes) and use scrub: true.
- A stacked layout on narrow screens, and a normal content section after the stage.`,
    },
  },
};

export default scrollLavaLampBlobs;
