const scrollPinballFlipperLaunch = {
  id: 'scroll-pinball-flipper-launch',
  title: 'Scroll Pinball Flipper Launch',
  lastmod: '2026-12-04',
  category: 'scroll',
  cdnUrls: [
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js',
  ],
  html: `<section class="stage" id="stage">
  <div class="cabinet" id="cabinet">
    <header class="backglass">
      <h1>Neon Comet</h1>
      <div class="dmd">
        <p id="score">0000000</p>
        <p id="message" aria-live="polite">Scroll to pull the plunger</p>
      </div>
      <ul class="goals">
        <li id="goalLanes">Light W-I-N <b>2× score</b></li>
        <li id="goalTargets">Drop 3 targets <b>open vault</b></li>
        <li id="goalJackpot">Sink the vault <b>jackpot</b></li>
      </ul>
      <button type="button" id="auto">▶ Watch it play</button>
    </header>

    <div class="playfield">
      <svg viewBox="0 0 400 680" role="img" aria-label="Pinball table played by scrolling">
        <path class="wood" d="M12 668V200C12 90 96 14 200 14S388 90 388 200V668Z"/>
        <g class="art"><circle cx="185" cy="250" r="118"/><circle cx="185" cy="250" r="86"/><path d="M185 400L215 520L185 490L155 520Z"/></g>
        <path class="wall" d="M350 668V240M20 500L97 596M350 500L273 596M157 82V128M212 82V128M102 82V128M267 82V128"/>
        <path class="sling" id="slingL" d="M62 455L62 525L105 555Z"/>
        <path class="sling" id="slingR" d="M308 455L308 525L265 555Z"/>
        <g class="lane" id="lane0" transform="translate(130 105)"><circle r="15"/><text y="5">W</text></g>
        <g class="lane" id="lane1" transform="translate(185 105)"><circle r="15"/><text y="5">I</text></g>
        <g class="lane" id="lane2" transform="translate(240 105)"><circle r="15"/><text y="5">N</text></g>
        <g class="bumper" id="bumpA" transform="translate(130 220)"><g class="pop"><circle r="30" class="halo"/><circle r="26" class="skirt"/><circle r="18" class="top"/><text y="4">100</text></g></g>
        <g class="bumper" id="bumpB" transform="translate(240 205)"><g class="pop"><circle r="30" class="halo"/><circle r="26" class="skirt"/><circle r="18" class="top"/><text y="4">100</text></g></g>
        <g class="bumper" id="bumpC" transform="translate(187 290)"><g class="pop"><circle r="30" class="halo"/><circle r="26" class="skirt"/><circle r="18" class="top"/><text y="4">100</text></g></g>
        <rect class="target" id="target0" x="30" y="317" width="12" height="26" rx="3"/>
        <rect class="target" id="target1" x="30" y="352" width="12" height="26" rx="3"/>
        <rect class="target" id="target2" x="30" y="387" width="12" height="26" rx="3"/>
        <g class="vault" id="vault" transform="translate(185 395)"><circle r="22"/><circle r="13" class="hole"/><text y="38">VAULT</text></g>
        <g class="spinner" transform="translate(318 300)"><path d="M-24 0H24" class="wall"/><rect id="spinner" x="-18" y="-9" width="36" height="18" rx="3"/></g>
        <g id="trail"></g>
        <circle id="ball" r="9"/>
        <g class="flipper" id="flipL"><path d="M0-9L62-5A5 5 0 0 1 62 5L0 9A9 9 0 0 1 0-9Z"/><circle r="3"/></g>
        <g class="flipper" id="flipR"><path d="M0-9L62-5A5 5 0 0 1 62 5L0 9A9 9 0 0 1 0-9Z"/><circle r="3"/></g>
        <path id="spring" class="spring"/>
        <rect id="plunger" class="plunger" x="358" y="619" width="24" height="7" rx="2"/>
        <g id="popup" class="popup"><text id="popupText"></text></g>
      </svg>
    </div>
  </div>
</section>
<div class="outro"><p>Insert coin</p><span>Scroll up to replay the ball</span></div>`,
  css: `* { box-sizing: border-box; }
body { margin: 0; background: #07040f; color: #eef; font-family: 'Courier New', Courier, monospace; }
.stage { height: 100vh; min-height: 460px; display: flex; align-items: center; justify-content: center; padding: 10px; overflow: hidden; background: radial-gradient(ellipse at 50% 30%, #241046, #07040f 70%); }
.cabinet { display: flex; align-items: center; justify-content: center; gap: clamp(14px, 4vw, 44px); width: 100%; height: 100%; max-height: 720px; }

.backglass { width: min(100%, 300px); display: flex; flex-direction: column; gap: 14px; }
.backglass h1 { margin: 0; font: italic 900 clamp(26px, 4.4vw, 44px)/1 'Arial Black', Arial, sans-serif; text-transform: uppercase; color: #fff; text-shadow: 0 0 6px #ff3fb4, 0 0 22px #ff3fb4, 3px 3px 0 #4a1470; }
.dmd { padding: 12px 14px; border-radius: 10px; border: 2px solid #3b2466; background: radial-gradient(circle, rgba(255,150,40,0.12) 1px, transparent 1.6px) 0 0 / 5px 5px, #110703; }
.dmd p { margin: 0; color: #ffa22b; text-shadow: 0 0 8px rgba(255,150,30,0.9); font-weight: 700; }
#score { font-size: clamp(28px, 4vw, 40px); letter-spacing: 0.08em; text-align: right; font-variant-numeric: tabular-nums; }
#message { min-height: 2.6em; margin-top: 6px; font-size: 13px; line-height: 1.3; text-transform: uppercase; }
.goals { margin: 0; padding: 0; list-style: none; display: grid; gap: 7px; }
.goals li { display: flex; justify-content: space-between; gap: 8px; padding: 8px 10px; font-size: 12px; border: 1px solid #3b2466; border-radius: 8px; color: #9d8cc4; transition: 0.25s; }
.goals li b { color: #6f5f97; text-transform: uppercase; font-size: 10px; align-self: center; }
.goals li.done { color: #07040f; background: #46f5c4; border-color: #46f5c4; box-shadow: 0 0 18px rgba(70,245,196,0.5); }
.goals li.done b { color: #07040f; }
#auto { align-self: flex-start; padding: 10px 18px; font: 700 13px 'Courier New', monospace; color: #07040f; background: #ffe156; border: 0; border-radius: 99px; cursor: pointer; box-shadow: 0 0 18px rgba(255,225,86,0.45); }
#auto:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }

.playfield { height: 100%; aspect-ratio: 400 / 680; max-width: 100%; min-height: 0; }
.playfield svg { display: block; width: 100%; height: 100%; }
.wood { fill: #150b2e; stroke: #8a5cff; stroke-width: 5; filter: drop-shadow(0 0 12px rgba(138,92,255,0.6)); }
.art { fill: none; stroke: rgba(138,92,255,0.18); stroke-width: 2; }
.wall { fill: none; stroke: #b9a4ff; stroke-width: 4; stroke-linecap: round; }
.sling { fill: #3a1d6b; stroke: #46f5c4; stroke-width: 3; stroke-linejoin: round; }
.sling.hit { fill: #46f5c4; }
.lane circle { fill: #241446; stroke: #ffe156; stroke-width: 2; }
.lane text, .bumper text, .vault text { text-anchor: middle; font: 900 13px Arial, sans-serif; fill: #ffe156; }
.lane.lit circle { fill: #ffe156; filter: drop-shadow(0 0 8px #ffe156); }
.lane.lit text { fill: #241446; }
.halo { fill: rgba(255,63,180,0.14); }
.skirt { fill: #ff3fb4; stroke: #ffd0ee; stroke-width: 2; }
.top { fill: #2a1050; }
.bumper text { font-size: 11px; fill: #fff; }
.pop { transition: transform 0.1s; }
.bumper.hit .pop { transform: scale(1.16); }
.bumper.hit .skirt { fill: #fff; filter: drop-shadow(0 0 14px #ff3fb4); }
.bumper.hit .halo { fill: rgba(255,63,180,0.55); }
.target { fill: #46f5c4; transition: 0.15s; }
.target.down { fill: #1d4f48; transform: translateX(-8px); }
.vault circle { fill: #3a1d6b; stroke: #6f5f97; stroke-width: 3; }
.vault .hole { fill: #05020c; }
.vault text { font-size: 10px; fill: #6f5f97; }
.vault.open circle:first-child { stroke: #ffe156; filter: drop-shadow(0 0 10px #ffe156); }
.vault.open text { fill: #ffe156; }
.spinner rect { fill: #ff8a3d; stroke: #ffd9bd; stroke-width: 1.5; }
.flipper path { fill: #46f5c4; filter: drop-shadow(0 0 8px rgba(70,245,196,0.8)); }
.flipper circle { fill: #150b2e; }
#ball { fill: #f4f7ff; stroke: #8f9bb8; stroke-width: 1.5; filter: drop-shadow(0 0 7px #fff); }
#trail circle { fill: #9fd8ff; }
.spring { fill: none; stroke: #b9a4ff; stroke-width: 2.5; }
.plunger { fill: #ffe156; }
.popup { opacity: 0; pointer-events: none; }
.popup text { text-anchor: middle; font: 900 18px Arial, sans-serif; fill: #fff; stroke: #07040f; stroke-width: 4; paint-order: stroke; }

.outro { height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.outro p { margin: 0; font: italic 900 30px 'Arial Black', Arial, sans-serif; text-transform: uppercase; color: #ffe156; }
.outro span { font-size: 12px; color: #9d8cc4; }

@media (max-width: 680px) {
  .cabinet { flex-direction: column; gap: 8px; }
  .backglass { width: min(100%, 360px); gap: 6px; }
  .backglass h1, .goals, #auto { display: none; }
  .dmd { padding: 8px 12px; }
  #score { font-size: 24px; }
  #message { min-height: 0; margin-top: 2px; font-size: 11px; }
  .playfield { flex: 1; height: auto; width: 100%; aspect-ratio: auto; }
}
@media (min-width: 681px) and (max-height: 560px) { .goals { display: none; } }`,
  js: `gsap.registerPlugin(ScrollTrigger);

var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(id) { return document.getElementById(id); }

// Each move: end x, end y, duration, curve control point (or null), event on arrival
var START = [370, 610];
var moves = [
  [370, 640, 2, null, { say: 'Plunger pulled' }],
  [370, 240, 0.7, null, { say: 'Ball launched!' }],
  [240, 48, 0.6, [370, 56]],
  [130, 105, 0.8, [128, 40], { lane: 0, points: 500, say: 'W lit' }],
  [153, 194, 0.6, null, { bump: 'bumpA', points: 100 }],
  [212, 184, 0.7, [182, 132], { bump: 'bumpB', points: 100, say: 'Bumper frenzy' }],
  [196, 256, 0.6, null, { bump: 'bumpC', points: 100 }],
  [162, 231, 0.6, [142, 296], { bump: 'bumpA', points: 100 }],
  [185, 105, 1, [96, 62], { lane: 1, points: 500, say: 'I lit' }],
  [232, 172, 0.6, null, { bump: 'bumpB', points: 100 }],
  [240, 105, 0.8, [306, 112], { lane: 2, points: 500, say: 'W-I-N! All scores doubled', goal: 'goalLanes', double: true }],
  [51, 330, 1.3, [72, 130], { target: 0, points: 750, say: 'Target one down' }],
  [112, 336, 0.5, [84, 312]],
  [51, 365, 0.5, null, { target: 1, points: 750, say: 'Target two down' }],
  [112, 380, 0.5, [84, 350]],
  [51, 400, 0.5, null, { target: 2, points: 750, say: 'Vault is open', goal: 'goalTargets', open: true }],
  [92, 505, 0.8, [132, 440], { sling: 'slingL', points: 50 }],
  [277, 505, 0.9, [186, 430], { sling: 'slingR', points: 50 }],
  [128, 600, 1.2, [150, 460]],
  [142, 607, 0.4, null, { flip: 'L', say: 'Left flipper!' }],
  [318, 300, 0.9, [246, 440], { spin: true, points: 1000, say: 'Spinner' }],
  [200, 48, 0.7, [348, 62]],
  [44, 210, 0.7, [48, 52], { points: 2000, say: 'Full orbit' }],
  [242, 603, 1.4, [46, 470]],
  [230, 607, 0.4, null, { flip: 'R', say: 'Shoot the vault...' }],
  [185, 395, 1, [262, 480], { points: 25000, say: '★ JACKPOT ★', goal: 'goalJackpot', jackpot: true }],
  [185, 395, 2.8, null, { say: 'Vault kicks the ball out' }],
  [153, 194, 0.7, null, { bump: 'bumpA', points: 100 }],
  [213, 183, 0.6, [182, 130], { bump: 'bumpB', points: 100 }],
  [196, 256, 0.6, null, { bump: 'bumpC', points: 100, say: 'Victory lap' }],
  [185, 664, 2.2, [150, 390], { say: 'Ball drained. What a run!' }]
];

var segments = [];
var events = [];
var clock = 0;
var from = START;
moves.forEach(function (m) {
  segments.push({ from: from, to: [m[0], m[1]], start: clock, time: m[2], via: m[3] });
  clock += m[2];
  if (m[4]) { var e = m[4]; e.at = clock; e.x = m[0]; e.y = m[1]; events.push(e); }
  from = [m[0], m[1]];
});
var END = clock + 1;

// Where the ball is at any moment of the run
function ballAt(t) {
  var s = segments[0];
  for (var i = 0; i < segments.length; i++) if (t >= segments[i].start) s = segments[i];
  var u = Math.max(0, Math.min(1, (t - s.start) / s.time));
  var rise = s.to[1] - s.from[1];
  // Slow down while climbing, speed up while falling
  if (rise < -60) u = 1 - Math.pow(1 - u, 1.5);
  else if (rise > 60) u = Math.pow(u, 1.5);
  var c = s.via || [(s.from[0] + s.to[0]) / 2, (s.from[1] + s.to[1]) / 2];
  var v = 1 - u;
  return [v * v * s.from[0] + 2 * v * u * c[0] + u * u * s.to[0], v * v * s.from[1] + 2 * v * u * c[1] + u * u * s.to[1]];
}

var ns = 'http://www.w3.org/2000/svg';
var ball = $('ball');
var trail = [];
for (var i = 0; i < 7; i++) {
  var dot = document.createElementNS(ns, 'circle');
  dot.setAttribute('r', 8 - i);
  dot.setAttribute('opacity', calm ? 0 : 0.34 - i * 0.045);
  $('trail').appendChild(dot);
  trail.push(dot);
}

var now = 0;
var jackpotShown = false;

// How strongly something reacts, 1 at the moment of impact and fading to 0
function near(t, at, width) { return Math.max(0, 1 - Math.abs(t - at) / width); }

function render(t) {
  now = t;
  var p = ballAt(t);
  ball.setAttribute('cx', p[0]);
  ball.setAttribute('cy', p[1]);
  trail.forEach(function (d, n) {
    var q = ballAt(Math.max(0, t - (n + 1) * 0.05));
    d.setAttribute('cx', q[0]);
    d.setAttribute('cy', q[1]);
  });

  var score = 0, factor = 1, message = 'Scroll to pull the plunger';
  var lanes = [false, false, false], targets = [false, false, false];
  var goals = {}, open = false, hit = {}, flipL = 0, flipR = 0, spin = 0, latest = null;

  events.forEach(function (e) {
    if (e.flip) {
      var f = near(t, e.at + 0.14, 0.4);  // peaks just after contact
      if (e.flip === 'L') flipL = Math.max(flipL, f); else flipR = Math.max(flipR, f);
    }
    if (t < e.at) return;
    var age = t - e.at;
    if (e.points) {
      score += e.points * factor;
      latest = { e: e, value: e.points * factor, age: age };
    }
    if (e.double) factor = 2;
    if (e.say) message = e.say;
    if (e.lane !== undefined) lanes[e.lane] = true;
    if (e.target !== undefined) targets[e.target] = true;
    if (e.goal) goals[e.goal] = true;
    if (e.open) open = true;
    if (age < 0.35 && (e.bump || e.sling)) hit[e.bump || e.sling] = true;
    if (e.spin) spin = Math.min(1, age / 3);
  });

  ['bumpA', 'bumpB', 'bumpC', 'slingL', 'slingR'].forEach(function (id) { $(id).classList.toggle('hit', !!hit[id]); });
  lanes.forEach(function (on, n) { $('lane' + n).classList.toggle('lit', on); });
  targets.forEach(function (on, n) { $('target' + n).classList.toggle('down', on); });
  ['goalLanes', 'goalTargets', 'goalJackpot'].forEach(function (id) { $(id).classList.toggle('done', !!goals[id]); });
  $('vault').classList.toggle('open', open);

  $('flipL').setAttribute('transform', 'translate(97 596) rotate(' + (28 - 56 * flipL) + ')');
  $('flipR').setAttribute('transform', 'translate(273 596) rotate(' + (152 + 56 * flipR) + ')');
  // The spinner plate flips edge over edge, slowing down
  $('spinner').setAttribute('transform', 'scale(1 ' + Math.cos((1 - Math.pow(1 - spin, 3)) * 50) + ')');

  // Plunger follows the ball down, then springs back
  var launch = segments[1].start;
  var pull = t < launch ? Math.min(1, t / launch) : Math.max(0, 1 - (t - launch) / 0.12);
  var top = 619 + pull * 30;
  $('plunger').setAttribute('y', top);
  var coil = 'M370 ' + (top + 7);
  for (var k = 1; k <= 6; k++) coil += 'L' + (k % 2 ? 362 : 378) + ' ' + (top + 7 + (668 - top - 7) * k / 7);
  $('spring').setAttribute('d', coil + 'L370 668');

  var popup = $('popup');
  if (latest && latest.age < 0.9) {
    $('popupText').textContent = '+' + latest.value.toLocaleString('en-US');
    var px = Math.max(60, Math.min(320, latest.e.x));
    popup.setAttribute('transform', 'translate(' + px + ' ' + (latest.e.y - 20 - latest.age * 30) + ')');
    popup.style.opacity = 1 - latest.age / 0.9;
  } else popup.style.opacity = 0;

  $('score').textContent = ('000000' + score).slice(-7);
  if ($('message').textContent !== message) $('message').textContent = message;

  if (!!goals.goalJackpot !== jackpotShown) {
    jackpotShown = !!goals.goalJackpot;
    if (jackpotShown && !calm) gsap.fromTo($('cabinet'), { x: -9 }, { x: 0, duration: 0.7, ease: 'elastic.out(1.4, 0.2)' });
  }
}

var state = { t: 0 };
var st = gsap.to(state, {
  t: END,
  ease: 'none',
  onUpdate: function () { render(state.t); },
  scrollTrigger: { trigger: '#stage', start: 'top top', end: '+=600%', pin: true, scrub: calm ? true : 0.25 }
}).scrollTrigger;

// "Watch it play" scrolls the page for you; any manual input takes control back
var player = null;
function stop() {
  if (!player) return;
  player.kill();
  player = null;
  $('auto').textContent = '▶ Watch it play';
}
$('auto').addEventListener('click', function () {
  if (player) { stop(); return; }
  var at = { y: window.scrollY >= st.end - 2 ? st.start : Math.max(st.start, window.scrollY) };
  window.scrollTo(0, at.y);
  $('auto').textContent = '❚❚ Pause';
  player = gsap.to(at, {
    y: st.end,
    duration: 24 * (st.end - at.y) / (st.end - st.start),
    ease: 'none',
    onUpdate: function () { window.scrollTo(0, at.y); },
    onComplete: stop
  });
});
['wheel', 'touchstart'].forEach(function (type) { window.addEventListener(type, stop, { passive: true }); });
window.addEventListener('keydown', function (e) { if (/^(Arrow|Page|Home|End)/.test(e.key)) stop(); });

render(0);`,
  seo: {
    title: 'Scroll Pinball Animation: GSAP ScrollTrigger SVG Game',
    description: 'Scroll to play a ball of neon pinball: plunger, pop bumpers, drop targets, flippers and a jackpot, with live score and autoplay. Free HTML, CSS and JavaScript.',
    about: {
      title: 'Scroll-Driven SVG Pinball Table With Bumpers, Drop Targets, Flippers and Jackpot',
      description: `Scrolling plays one scripted ball on a neon pinball table. The plunger compresses and fires, the ball rolls over the W-I-N lanes, ricochets between pop bumpers, knocks down three targets, gets saved by both flippers and drops into the vault for a jackpot before draining. For simpler motion along a curve see [Scroll SVG Path Draw](/ui-snippets/scroll-svg-path-draw/), or [Scroll Parallax Layers](/ui-snippets/scroll-parallax-layers/) for a basic scrub effect.

**A list of moves instead of a physics engine**

Each move has an end point, a duration, an optional curve control point and an optional event. The ball follows a quadratic Bezier for each move, slowing as it climbs and speeding up as it falls, which gives the impression of gravity while staying completely predictable. Every impact point is placed against the bumper, target or flipper it hits.

**Everything is recalculated from the current time**

ScrollTrigger pins the cabinet and a scrubbed tween moves a clock through the run. On each update the script replays the event list up to that moment to work out the score, lit lanes, fallen targets, completed goals and message. Nothing is stored between frames, so scrolling up rewinds the score and puts targets back.

**Short reactions**

Bumpers and slingshots flash for a moment after impact, flippers swing based on how close the clock is to their hit, the spinner flips and slows, points float up from the contact point and a few fading circles trail the ball.

**Autoplay**

The Watch it play button scrolls the page at a steady pace. A mouse wheel, touch or navigation key hands control back. With reduced motion the ball trail, cabinet shake and scrub smoothing are turned off.

This is a scripted animation, not a playable game: visitors control time, not the flippers.`,
    },
    howToUse: {
      type: 'steps',
      items: [
        {
          title: 'Scroll to play',
          text: 'The plunger pulls and fires, then the ball works through the lanes, bumpers, targets, flippers and vault.',
        },
        {
          title: 'Or watch it',
          text: 'Press Watch it play for hands-free playback. Scroll or press again to stop. On narrow screens the button is hidden.',
        },
        {
          title: 'Change the route',
          text: 'Edit the moves array. Each row is x, y, duration, control point and event.',
        },
        {
          title: 'Change the scoring',
          text: 'Edit the points and say values on any event, and the goal labels in the HTML.',
        },
        {
          title: 'Set the length',
          text: 'Adjust end: "+=600%" for scroll distance and the 24 second figure for autoplay speed.',
        },
        {
          title: 'Export in your format',
          text: 'Click "HTML" for a standalone file, "JSX" for React, or "Tailwind" for a React and Tailwind version.',
        },
      ],
    },
    features: [
      'Scripted ball path with gravity-like acceleration, no physics library',
      'Pop bumpers, slingshots, rollover lanes, drop targets, spinner and vault',
      'Flippers that swing to meet the ball',
      'Dot-matrix style score and messages, with a 2× multiplier',
      'Three goals that light up as they are completed',
      'Floating points, ball trail and a jackpot shake',
      'Autoplay button that yields to manual scrolling',
      'Fully reversible, with reduced motion support',
    ],
    useCases: [
      {
        icon: 'GAME',
        title: 'Arcade or entertainment venue page',
        desc: 'Give a barcade or games room site an opening section that shows what an evening there feels like.',
      },
      {
        icon: 'STAR',
        title: 'Campaign or reward reveal',
        desc: 'End the run on your offer by putting it in the jackpot message.',
      },
      {
        icon: 'FLOW',
        title: 'Process explained as a route',
        desc: 'Rename targets and goals to the stages of a signup or delivery process and let the ball visit each one.',
      },
      {
        icon: 'DESIGN',
        title: 'Playful portfolio section',
        desc: 'Show interaction and SVG skills with something visitors will scroll through twice.',
      },
      {
        icon: 'ANIM',
        title: 'Learning timeline-based animation',
        desc: 'Study how a plain array of moves and events can replace dozens of separate tweens.',
      },
    ],
    faqs: [
      {
        q: 'Is there real collision detection?',
        a: 'No. The route is written in advance, with each impact point placed next to the object it hits. That keeps the run identical every time and in both directions.',
      },
      {
        q: 'Why not use a physics engine?',
        a: 'Scroll can go backwards and jump around. A scripted path can be evaluated at any moment, while a simulation would have to be rerun or recorded.',
      },
      {
        q: 'Can visitors work the flippers?',
        a: 'Not in this version. The flippers are timed to the script. A playable table needs live physics and keyboard or touch controls.',
      },
      {
        q: 'How is the score rewound?',
        a: 'It is not subtracted. The score is summed again from the start of the event list up to the current time on every update.',
      },
      {
        q: 'What happens on phones?',
        a: 'The table fills most of the screen with the score and message above it. The title, goal list and autoplay button are hidden.',
      },
    ],
    aiPrompt: {
      paragraph: 'The technique to study is describing an animation as data: a list of moves and events that can be evaluated at any moment, forwards or backwards. Ask an AI assistant to explain why the state is rebuilt from the event list instead of updated step by step. Good follow-ups are sound effects with a mute button, a second ball for multiball after the jackpot, or a small editor that records new route points by clicking the table.',
      prompt: `Build a scroll-driven pinball table in plain HTML, CSS and JavaScript using GSAP ScrollTrigger and inline SVG, with no physics library or canvas.

Requirements:
- A neon cabinet: a backglass with title, dot-matrix style 7 digit score and message, three goal rows and an autoplay button, beside an SVG playfield with a plunger lane, spring, three rollover lanes spelling WIN, three pop bumpers, two slingshots, three drop targets, a spinner, a vault saucer and two flippers.
- Describe the ball route as an array of moves: end point, duration, optional quadratic control point and optional event. Ease upward moves out and downward moves in. Place impacts against the objects.
- Tween a clock with a scrubbed, pinned ScrollTrigger (end "+=600%") and rebuild score, lights, targets, goals and message from the events up to that time.
- Completing WIN doubles later scores; the three targets open the vault; sinking it awards a jackpot with a short shake.
- Add brief bumper and slingshot flashes, flippers that swing around their hit time, a slowing spinner, floating points and a fading ball trail.
- Autoplay scrolls the page at a steady speed and stops on wheel, touch or arrow keys.
- On narrow screens show a compact score bar above the table, and respect prefers-reduced-motion.`,
    },
  },
};

export default scrollPinballFlipperLaunch;
