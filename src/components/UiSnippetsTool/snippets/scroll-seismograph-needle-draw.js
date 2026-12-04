const scrollSeismographNeedleDraw = {
  id: 'scroll-seismograph-needle-draw',
  title: 'Scroll Seismograph Needle Draw',
  lastmod: '2026-12-04',
  category: 'scroll',
  cdnUrls: [
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js',
  ],
  html: `<section class="stage" id="stage">
  <div class="station" id="station">
    <header class="top">
      <div>
        <p class="kicker"><i id="lamp"></i>Station KV-04 · vertical channel</p>
        <h1 id="phaseName">Quiet ground</h1>
        <p class="note" id="phaseNote">Only wind, traffic and distant surf.</p>
      </div>
      <dl class="meters">
        <div><dt>Time</dt><dd id="clock">03:14:00</dd></div>
        <div><dt>Ground motion</dt><dd><span id="motion">0.0</span><small>mm</small></dd></div>
        <div class="mag"><dt>Magnitude</dt><dd id="mag">—</dd></div>
      </dl>
    </header>

    <div class="drum">
      <canvas id="paper" role="img" aria-label="Seismograph trace drawn by scrolling"></canvas>
    </div>

    <div class="overview" id="overview" role="slider" tabindex="0" aria-label="Position in the recording" aria-valuemin="0" aria-valuemax="120" aria-valuenow="0">
      <canvas id="mini"></canvas>
      <div class="head" id="playhead"></div>
    </div>

    <footer class="bottom">
      <nav class="phases" id="phases" aria-label="Jump to a phase"></nav>
      <span class="hint">Scroll to feed the paper</span>
    </footer>
  </div>
</section>
<div class="outro"><p>Recording complete</p><span>Scroll up to rewind the drum</span></div>`,
  css: `* { box-sizing: border-box; }
body { margin: 0; background: #14110d; color: #efe4cc; font-family: 'Courier New', Courier, monospace; }

.stage { height: 100vh; min-height: 440px; display: flex; align-items: center; justify-content: center; padding: 14px; overflow: hidden; background: radial-gradient(ellipse at 50% 30%, #3b3024 0%, #181410 70%); }
.station { width: min(100%, 980px); padding: clamp(12px, 2.4vw, 24px); border-radius: 16px; background: linear-gradient(160deg, #2e261d, #1b1611); border: 1px solid rgba(214,170,98,0.28); box-shadow: 0 30px 70px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,235,200,0.08); }

.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px 24px; margin-bottom: 14px; }
.kicker { display: flex; align-items: center; gap: 8px; margin: 0 0 6px; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #c9a465; }
.kicker i { width: 9px; height: 9px; border-radius: 50%; background: #5fbf77; box-shadow: 0 0 10px #5fbf77; transition: background 0.2s, box-shadow 0.2s; }
.kicker i.alarm { background: #ff5a43; box-shadow: 0 0 14px #ff5a43; }
.top h1 { margin: 0; font: 400 clamp(22px, 4vw, 34px)/1.1 Georgia, 'Times New Roman', serif; }
.note { margin: 6px 0 0; font-size: 13px; color: #b7a98d; }
.meters { display: flex; gap: 8px; margin: 0; }
.meters div { min-width: 104px; padding: 8px 12px; border-radius: 8px; background: #0f0c09; border: 1px solid rgba(214,170,98,0.18); }
.meters dt { font-size: 9px; letter-spacing: 0.16em; text-transform: uppercase; color: #8f8169; }
.meters dd { margin: 4px 0 0; font-size: 20px; font-weight: 700; color: #ffd48a; font-variant-numeric: tabular-nums; white-space: nowrap; }
.meters small { margin-left: 3px; font-size: 11px; color: #8f8169; }
.meters .mag dd { color: #ff7a5c; }

.drum { position: relative; height: clamp(170px, 42vh, 360px); border-radius: 8px; overflow: hidden; background: #f3ead4; box-shadow: 0 0 0 5px #0f0c09, 0 0 0 6px rgba(214,170,98,0.35); }
.drum canvas { display: block; width: 100%; height: 100%; }
.drum::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, rgba(60,35,10,0.35), transparent 9%, transparent 91%, rgba(60,35,10,0.35)), linear-gradient(rgba(60,35,10,0.18), transparent 14%, transparent 86%, rgba(60,35,10,0.22)); }

.overview { position: relative; height: 46px; margin-top: 16px; border-radius: 6px; background: #0f0c09; cursor: pointer; touch-action: none; }
.overview canvas { display: block; width: 100%; height: 100%; }
.overview .head { position: absolute; top: -3px; bottom: -3px; left: 0; width: 2px; margin-left: -1px; background: #ffd48a; box-shadow: 0 0 10px #ffd48a; pointer-events: none; }

.bottom { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-top: 12px; }
.phases { display: flex; flex-wrap: wrap; gap: 6px; }
.phases button { padding: 6px 10px; font: 700 11px 'Courier New', monospace; letter-spacing: 0.08em; color: #b7a98d; background: transparent; border: 1px solid rgba(214,170,98,0.25); border-radius: 99px; cursor: pointer; }
.phases button.on { color: #1b1611; background: #ffd48a; border-color: #ffd48a; }
.phases button:focus-visible, .overview:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
.hint { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #8f8169; }

.outro { height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.outro p { margin: 0; font: italic 30px Georgia, serif; }
.outro span { font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase; color: #c9a465; }

@media (max-width: 620px) {
  .meters { width: 100%; }
  .meters div { flex: 1; min-width: 0; padding: 7px 8px; }
  .meters dd { font-size: 16px; }
  .hint { display: none; }
}
@media (max-height: 560px) { .note, .bottom { display: none; } .overview { height: 30px; } .drum { height: 36vh; min-height: 130px; } }`,
  js: `gsap.registerPlugin(ScrollTrigger);

var LENGTH = 120;   // seconds of recording
var SPAN = 34;      // seconds of paper visible behind the pen
var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// start second, button label, heading, description
var phases = [
  [0, 'Quiet', 'Quiet ground', 'Only wind, traffic and distant surf.'],
  [18, 'Foreshock', 'A small foreshock', 'A brief shiver that most people would not notice.'],
  [40, 'P wave', 'P wave arrives', 'The fastest wave: quick pushes and pulls through the rock.'],
  [55, 'S wave', 'S wave hits', 'Slower side-to-side shearing with far bigger swings.'],
  [66, 'Surface', 'Surface waves', 'Long rolling motion along the ground, the most damaging part.'],
  [84, 'Coda', 'Coda', 'Scattered echoes fade as the energy spreads out.'],
  [100, 'Aftershock', 'Aftershock', 'The fault settles with a second, weaker jolt.']
];

// One burst of energy: climbs for "rise" seconds, then dies away
function burst(t, start, size, rise, decay) {
  var d = t - start;
  if (d < 0) return 0;
  return d < rise ? size * d / rise : size * Math.exp(-(d - rise) / decay);
}

function envelope(t) {
  return Math.min(1,
    0.022 +
    burst(t, 18, 0.13, 1.2, 2.5) +
    burst(t, 40, 0.24, 0.8, 14) +
    burst(t, 55, 0.66, 2, 9) +
    burst(t, 66, 0.72, 4, 13) +
    burst(t, 100, 0.36, 0.8, 5));
}

// Ground motion from -1 to 1. No randomness, so rewinding redraws the same line
function motion(t) {
  var slow = t > 66 && t < 96 ? 0.55 : 1.25;
  var v = 0.55 * Math.sin(6.283 * slow * t) +
          0.34 * Math.sin(6.283 * 2.7 * t + 1.7) +
          0.27 * Math.sin(6.283 * 0.83 * t + 2 * Math.sin(1.9 * t)) +
          0.16 * Math.sin(6.283 * 4.3 * t + 0.4);
  return Math.max(-1, Math.min(1, v * envelope(t)));
}

var stage = document.getElementById('stage');
var station = document.getElementById('station');
var paper = document.getElementById('paper');
var mini = document.getElementById('mini');
var overview = document.getElementById('overview');
var phaseBox = document.getElementById('phases');
var ctx = paper.getContext('2d');
var now = 0;
var active = -1;
var W = 0;
var H = 0;
var st;

function size(canvas) {
  var ratio = Math.min(window.devicePixelRatio || 1, 2);
  var w = canvas.clientWidth;
  var h = canvas.clientHeight;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  canvas.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
  return [w, h];
}

function line(c, x1, y1, x2, y2, color, width) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function draw() {
  var penX = W * 0.8;
  var mid = H / 2;
  var amp = H * 0.44;
  var px = penX / SPAN; // pixels per second
  var i, x, s, y;
  ctx.clearRect(0, 0, W, H);

  // Printed grid travels with the paper
  for (y = mid % 18; y < H; y += 18) line(ctx, 0, y, W, y, 'rgba(150,60,40,0.13)', 1);
  for (s = Math.floor(now - SPAN); s <= now + SPAN * 0.3; s++) {
    x = penX - (now - s) * px;
    var major = s % 5 === 0;
    line(ctx, x, 0, x, H, major ? 'rgba(150,60,40,0.28)' : 'rgba(150,60,40,0.09)', 1);
    if (major && s >= 0 && s <= LENGTH) {
      ctx.fillStyle = 'rgba(90,50,30,0.6)';
      ctx.font = '10px Courier New, monospace';
      ctx.fillText(s + 's', x + 3, H - 7);
    }
  }

  // Pencilled phase marks appear once the pen has passed them
  for (i = 1; i < phases.length; i++) {
    if (phases[i][0] > now) continue;
    x = penX - (now - phases[i][0]) * px;
    ctx.setLineDash([4, 4]);
    line(ctx, x, 0, x, H, 'rgba(30,70,110,0.65)', 1.2);
    ctx.setLineDash([]);
    ctx.fillStyle = '#1e466e';
    ctx.font = '700 11px Courier New, monospace';
    ctx.fillText(phases[i][1].toUpperCase(), x + 5, 15 + (i % 2) * 13);
  }

  // Ink
  ctx.beginPath();
  for (x = 0; x <= penX; x += 0.7) {
    y = mid - motion(now - (penX - x) / px) * amp;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  var tipY = mid - motion(now) * amp;
  ctx.lineTo(penX, tipY);
  ctx.strokeStyle = '#8e1f16';
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Pen arm swinging from a pivot on the right
  var pivotX = W - 14;
  ctx.save();
  ctx.shadowColor = 'rgba(40,20,5,0.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 6;
  line(ctx, pivotX, mid, penX, tipY, '#4a3b28', 3);
  ctx.beginPath();
  ctx.arc(pivotX, mid, 9, 0, 6.283);
  ctx.fillStyle = '#b8914e';
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(penX, tipY, 4.5, 0, 6.283);
  ctx.fillStyle = '#8e1f16';
  ctx.fill();
}

// The whole recording in miniature
function drawMini() {
  var dim = size(mini);
  var c = mini.getContext('2d');
  for (var x = 0; x < dim[0]; x++) {
    var t = x / dim[0] * LENGTH;
    var h = Math.max(1, envelope(t) * dim[1] * 0.85 * (0.7 + 0.3 * Math.abs(Math.sin(x * 1.7))));
    c.fillStyle = envelope(t) > 0.5 ? '#ff7a5c' : '#c9a465';
    c.fillRect(x, (dim[1] - h) / 2, 1, h);
  }
}

function pad(n) { return (n < 10 ? '0' : '') + n; }

function update(t) {
  now = t;
  var i = 0;
  while (i < phases.length - 1 && t >= phases[i + 1][0]) i++;
  if (i !== active) {
    active = i;
    document.getElementById('phaseName').textContent = phases[i][2];
    document.getElementById('phaseNote').textContent = phases[i][3];
    Array.prototype.forEach.call(phaseBox.children, function (b, n) { b.classList.toggle('on', n === i); });
  }

  // Strongest swing over the last second, and the biggest seen so far
  var local = 0, peak = 0, s;
  for (s = Math.max(0, t - 1); s <= t; s += 0.05) local = Math.max(local, Math.abs(motion(s)));
  for (s = 0; s <= t; s += 0.25) peak = Math.max(peak, envelope(s));

  var sec = Math.floor(t);
  document.getElementById('clock').textContent = '03:' + pad(14 + Math.floor(sec / 60)) + ':' + pad(sec % 60);
  document.getElementById('motion').textContent = (local * 48).toFixed(1);
  // Illustrative scale: logarithmic like real magnitudes, held at the largest swing
  document.getElementById('mag').textContent = peak < 0.05 ? '—' : (6.4 + Math.log(peak) / Math.LN10 * 2.6).toFixed(1);
  document.getElementById('lamp').classList.toggle('alarm', envelope(t) > 0.18);
  document.getElementById('playhead').style.left = t / LENGTH * 100 + '%';
  overview.setAttribute('aria-valuenow', sec);
  draw();
}

function resize() {
  var dim = size(paper);
  W = dim[0];
  H = dim[1];
  drawMini();
  draw();
}

function seek(t, smooth) {
  t = Math.max(0, Math.min(LENGTH, t));
  window.scrollTo({ top: st.start + (st.end - st.start) * t / LENGTH, behavior: smooth && !calm ? 'smooth' : 'auto' });
}

phases.forEach(function (p, i) {
  var b = document.createElement('button');
  b.type = 'button';
  b.textContent = p[1];
  // Land a few seconds into the phase so its shape is already on the paper
  b.addEventListener('click', function () { seek(i ? p[0] + 7 : 0, true); });
  phaseBox.appendChild(b);
});

var state = { t: 0 };
var tween = gsap.to(state, {
  t: LENGTH,
  ease: 'none',
  onUpdate: function () {
    var before = now;
    update(state.t);
    // The cabinet rattles only while the paper moves through strong shaking
    var force = envelope(now) * Math.min(1, Math.abs(now - before) * 3);
    if (!calm && force > 0.15) {
      gsap.fromTo(station,
        { x: (Math.random() - 0.5) * force * 14, y: (Math.random() - 0.5) * force * 9 },
        { x: 0, y: 0, duration: 0.25, overwrite: true });
    }
  },
  scrollTrigger: { trigger: stage, start: 'top top', end: '+=420%', pin: true, scrub: calm ? true : 0.4 }
});
st = tween.scrollTrigger;

function fromPointer(e) {
  var r = overview.getBoundingClientRect();
  seek((e.clientX - r.left) / r.width * LENGTH, false);
}
var dragging = false;
overview.addEventListener('pointerdown', function (e) {
  dragging = true;
  overview.setPointerCapture(e.pointerId);
  fromPointer(e);
});
overview.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
overview.addEventListener('pointerup', function () { dragging = false; });
overview.addEventListener('pointercancel', function () { dragging = false; });
overview.addEventListener('keydown', function (e) {
  var move = e.key === 'ArrowRight' ? 3 : e.key === 'ArrowLeft' ? -3 : 0;
  if (!move) return;
  e.preventDefault();
  seek(now + move, false);
});

window.addEventListener('resize', resize);
resize();
update(0);`,
  seo: {
    title: 'Scroll Seismograph Animation: GSAP and Canvas Snippet',
    description: 'Scroll to feed paper under a swinging pen: a canvas seismograph with P, S and surface waves, live readouts and a scrubbable overview. Free HTML, CSS and JS.',
    about: {
      title: 'Scroll-Driven Seismograph With Moving Paper, Pen Arm and Earthquake Phases',
      description: `Scrolling runs a two-minute earthquake recording through a drum-style seismograph. The paper and its grid move left under a pen arm that swings from a pivot, the record passes through quiet ground, a foreshock, P wave, S wave, surface waves, coda and an aftershock, and the heading explains each phase as it arrives. For the simpler SVG line-drawing technique see [Scroll SVG Path Draw](/ui-snippets/scroll-svg-path-draw/), or [Scroll Progress](/ui-snippets/scroll-progress/) for a basic scroll indicator.

**One number drives everything**

A single GSAP tween moves a time value from 0 to 120 seconds while ScrollTrigger pins the section. Every update redraws the canvas for that moment, so the trace, grid, phase marks, clock, meters and overview playhead cannot drift apart. Scrolling up rewinds all of them.

**A waveform built from bursts of energy**

The signal is calculated, not typed in as path data. An envelope adds several bursts, each with a start time, size, rise and decay, and that envelope scales a mix of sine waves. Surface waves use a lower frequency so they look long and rolling. There is no random number in the signal, so rewinding draws exactly the same line.

**Fixed pen, moving paper**

The pen tip stays at 80% of the drum width and only moves up and down. Each pixel to its left is an earlier moment, so the canvas samples the signal backwards from the current time. The canvas is sized for the device pixel ratio to keep the ink sharp.

**Overview, jumps and shake**

The strip under the drum shows the whole recording. Click or drag it, use the arrow keys, or press a phase button to scroll to that moment. The cabinet rattles slightly while you move through strong shaking, and that effect, along with scrub smoothing and smooth jumps, is off when reduced motion is requested.

The magnitude and millimetre figures are illustrative. They are not a real seismological calculation or real station data.`,
    },
    howToUse: {
      type: 'steps',
      items: [
        {
          title: 'Scroll to feed the paper',
          text: 'The trace is drawn under the pen, phase marks are pencilled onto the paper and the heading, clock and meters follow.',
        },
        {
          title: 'Jump around the record',
          text: 'Click or drag the overview strip, use the arrow keys on it, or press a phase button.',
        },
        {
          title: 'Shape your own quake',
          text: 'Edit the burst() lines in envelope(). Each takes a start time, size, rise time and decay time.',
        },
        {
          title: 'Rename the phases',
          text: 'Change the phases array to set start times, button labels, headings and descriptions.',
        },
        {
          title: 'Change the pace',
          text: 'Adjust end: "+=420%" for more or less scrolling, or SPAN to show more or fewer seconds of paper.',
        },
        {
          title: 'Export in your format',
          text: 'Click "HTML" for a standalone file, "JSX" for React, or "Tailwind" for a React and Tailwind version.',
        },
      ],
    },
    features: [
      'Paper and grid move under a fixed pen on a pivoting arm',
      'Seven phases from quiet ground to aftershock, each with a short explanation',
      'Live clock, ground motion and illustrative magnitude readouts',
      'Overview of the full recording that you can click, drag or arrow through',
      'Phase buttons that jump to each part of the quake',
      'Repeatable calculated signal, so rewinding matches exactly',
      'Sharp canvas drawing on high-density screens',
      'Cabinet shake that is disabled for reduced motion',
    ],
    useCases: [
      {
        icon: 'LEARN',
        title: 'Earth science lesson',
        desc: 'Let students scroll through P, S and surface waves and see why they arrive in that order, with the note under each heading as the caption.',
      },
      {
        icon: 'FLOW',
        title: 'Data-driven news story',
        desc: 'Replace the phases with moments in your story and the signal with your own readings, so readers control the pace of the timeline.',
      },
      {
        icon: 'DASH',
        title: 'Monitoring product page',
        desc: 'Show what your sensor or alerting product records, with the lamp and readouts changing as activity passes a threshold.',
      },
      {
        icon: 'STAR',
        title: 'Museum or exhibition site',
        desc: 'The brass, paper and ink styling suits a page about scientific instruments or the history of a notable event.',
      },
      {
        icon: 'ANIM',
        title: 'Learning canvas with ScrollTrigger',
        desc: 'Study redrawing a whole scene from one scrubbed value instead of animating many elements separately.',
      },
    ],
    faqs: [
      {
        q: 'How does the paper appear to move?',
        a: 'Nothing is translated. On each scroll update the canvas is redrawn for the new time, with grid lines and samples positioned by how many seconds they are behind the pen.',
      },
      {
        q: 'Can I use real seismic data?',
        a: 'Yes. Replace motion() with a function that looks up your samples by time and returns a value from -1 to 1, and build envelope() from the same data.',
      },
      {
        q: 'Is the magnitude accurate?',
        a: 'No. It is a logarithmic figure based on the largest swing so far, chosen to look sensible. Real magnitudes need distance and calibrated instrument data.',
      },
      {
        q: 'Why use canvas instead of an SVG path?',
        a: 'The visible part of the trace changes shape on every frame as the paper moves. Redrawing a canvas is simpler than rebuilding a long path string each time.',
      },
      {
        q: 'How do I turn off the shaking?',
        a: 'Delete the gsap.fromTo block inside onUpdate. It is already skipped for visitors who prefer reduced motion.',
      },
    ],
    aiPrompt: {
      paragraph: 'The idea to take from this is that a scroll position becomes a moment in time, and one function redraws everything for that moment. Ask an AI assistant to explain how the canvas samples the signal backwards from the pen, and why a repeatable signal matters when users can scroll up. Good follow-ups are loading real station data from a file, adding two more channels for horizontal motion, or a low rumble sound that follows the envelope with a mute button.',
      prompt: `Build a scroll-driven seismograph section in plain HTML, CSS and JavaScript using GSAP ScrollTrigger and canvas, with no image files.

Requirements:
- A pinned full-height stage holding a dark instrument cabinet with brass accents: a heading and description for the current phase, a status lamp, and meters for time, ground motion in mm and magnitude.
- A cream paper drum canvas with a faint red grid. A pen on an arm pivoting from the right edge sits at 80% of the width; paper, grid, second labels and ink move left behind it.
- Calculate a 120 second signal: an envelope made of bursts with start, size, rise and decay, multiplying a sum of sine waves, with no randomness. Include quiet noise, a foreshock, P wave, S wave, lower-frequency surface waves, coda and an aftershock.
- Draw dashed labelled phase marks on the paper after the pen passes each one.
- Tween a time value 0 to 120 with a scrubbed ScrollTrigger (pin, end "+=420%") and redraw everything from it.
- An overview canvas of the whole envelope with a playhead that can be clicked, dragged or moved with arrow keys, plus a button per phase, all of which scroll the page to that time.
- Shake the cabinet briefly while scrolling through strong motion; skip shake and smoothing for prefers-reduced-motion.
- Size canvases for devicePixelRatio, redraw on resize, and keep the layout usable on phones and short screens.`,
    },
  },
};

export default scrollSeismographNeedleDraw;
