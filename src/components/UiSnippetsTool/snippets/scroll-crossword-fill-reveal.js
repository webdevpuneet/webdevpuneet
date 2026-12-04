const scrollCrosswordFillReveal = {
  id: 'scroll-crossword-fill-reveal',
  title: 'Scroll Crossword Fill Reveal',
  lastmod: '2026-12-04',
  category: 'scroll',
  cdnUrls: [
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js',
    'https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js',
  ],
  html: `<section class="stage" id="stage">
  <article class="sheet">
    <header class="masthead">
      <span>Weekend edition</span>
      <h1>The Scroll Crossword</h1>
      <span><b id="solved">0</b> of <b id="total">12</b> solved</span>
    </header>
    <div class="bar"><i id="bar"></i></div>

    <p class="now" aria-live="polite"><strong id="nowLabel"></strong> <span id="nowClue"></span></p>

    <div class="body">
      <div class="board">
        <div class="grid" id="grid"></div>
        <div class="stamp" id="stamp" aria-hidden="true">Solved!</div>
      </div>
      <div class="clues">
        <div><h2>Across</h2><ol id="across"></ol></div>
        <div><h2>Down</h2><ol id="down"></ol></div>
      </div>
    </div>

    <p class="hint">Scroll to pencil in the answers, or pick a clue</p>
  </article>
</section>
<div class="outro"><p>Same time next week?</p><span>Scroll up to rub it all out</span></div>`,
  css: `* { box-sizing: border-box; }
body { margin: 0; background: #d9d1bf; color: #221f19; font-family: Georgia, 'Times New Roman', serif; }

.stage { height: 100vh; min-height: 460px; display: flex; align-items: center; justify-content: center; padding: 12px; overflow: hidden; background: radial-gradient(ellipse at 50% 30%, #e9e2d2, #c9bfa8); }
.sheet { width: min(100%, 940px); padding: clamp(12px, 2.6vh, 26px) clamp(12px, 3vw, 30px); background: #fbf8ef; border-radius: 3px; box-shadow: 0 2px 2px rgba(60,45,20,0.18), 0 26px 60px rgba(60,45,20,0.3); }

.masthead { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-bottom: 8px; border-bottom: 4px double #221f19; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #6d6657; }
.masthead h1 { margin: 0; font-size: clamp(18px, 3.4vw, 32px); font-weight: 700; letter-spacing: 0; text-transform: none; color: #221f19; text-align: center; }
.masthead b { color: #1d4fa8; font-variant-numeric: tabular-nums; }
.bar { height: 3px; background: #e8e1cf; }
.bar i { display: block; height: 100%; background: #1d4fa8; transform-origin: left; transform: scaleX(0); }

.now { min-height: 2.6em; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 10px; margin: clamp(6px, 1.4vh, 14px) 0; font-size: 15px; line-height: 1.3; text-align: center; }
.now strong { padding: 2px 8px; font: 700 11px Arial, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; background: #ffe48a; border-radius: 3px; }

.body { display: flex; align-items: flex-start; justify-content: center; gap: clamp(18px, 3vw, 36px); }
.board { position: relative; flex: none; }
.grid { --cell: min(calc((100vw - 76px) / 13), calc((100vh - 220px) / 10), 40px); display: grid; grid-template-columns: repeat(13, var(--cell)); grid-template-rows: repeat(10, var(--cell)); }
.cell { position: relative; margin: 0 -1px -1px 0; padding: 0; display: flex; align-items: center; justify-content: center; border: 1px solid #221f19; background: #fff; cursor: pointer; transition: background-color 0.25s; }
.cell.word { background: #fff1b8; }
.cell.tip { background: #ffd84d; }
.cell small { position: absolute; top: 1px; left: 2px; font: 700 calc(var(--cell) * 0.23) Arial, sans-serif; color: #6d6657; }
.cell span { font-family: 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive; font-size: calc(var(--cell) * 0.55); line-height: 1; color: #1d4fa8; opacity: 0; transform: scale(1.8) rotate(-14deg); transition: opacity 0.2s, transform 0.25s cubic-bezier(0.3, 1.6, 0.5, 1); }
.cell span.on { opacity: 1; transform: none; }
.cell:focus-visible, .clues button:focus-visible { outline: 3px solid #1d4fa8; outline-offset: -1px; z-index: 2; }
.grid.done .cell { animation: wave 0.6s ease calc(var(--d) * 35ms); }

.stamp { position: absolute; right: -6px; bottom: -30px; padding: 2px 12px; font: 700 clamp(16px, 2.6vw, 24px) Arial, sans-serif; letter-spacing: 0.1em; text-transform: uppercase; color: #c22f21; border: 4px double #c22f21; border-radius: 8px; background: rgba(251,248,239,0.86); opacity: 0; transform: rotate(-10deg) scale(2.2); transition: opacity 0.2s, transform 0.3s cubic-bezier(0.3, 1.5, 0.5, 1); pointer-events: none; }
.stamp.on { opacity: 1; transform: rotate(-10deg) scale(1); }

.clues { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; flex: 1; min-width: 0; }
.clues h2 { margin: 0 0 6px; padding-bottom: 3px; font: 700 11px Arial, sans-serif; letter-spacing: 0.16em; text-transform: uppercase; border-bottom: 1px solid #221f19; }
.clues ol { margin: 0; padding: 0; list-style: none; }
.clues button { display: flex; gap: 6px; width: 100%; padding: 3px 5px; border: 0; border-radius: 3px; background: transparent; font: clamp(11px, 1.7vh, 13px)/1.3 Georgia, serif; text-align: left; color: inherit; cursor: pointer; }
.clues button b { flex: none; min-width: 16px; }
.clues button.on { background: #fff1b8; }
.clues button.done { color: #9a9282; text-decoration: line-through; }

.hint { margin: clamp(8px, 1.6vh, 16px) 0 0; text-align: center; font-size: 12px; font-style: italic; color: #8a8271; }
.outro { height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.outro p { margin: 0; font-size: 28px; font-style: italic; }
.outro span { font-size: 13px; color: #6d6657; }

@keyframes wave { 40% { transform: translateY(-6px); background: #ffe48a; } }
@media (max-width: 760px) { .clues, .masthead span:first-child { display: none; } }
@media (max-height: 560px) { .hint, .bar { display: none; } .now { min-height: 0; margin: 6px 0; font-size: 13px; } }
@media (prefers-reduced-motion: reduce) { .cell span, .stamp { transition: none; } .grid.done .cell { animation: none; } }`,
  js: `gsap.registerPlugin(ScrollTrigger);

// answer, row, column, 1 = down, clue. Listed in the order they get solved
var words = [
  ['SCROLL', 4, 7, 0, 'What your finger or wheel is doing right now'],
  ['TRIGGER', 2, 5, 0, 'The point that sets an animation off'],
  ['TIMELINE', 2, 5, 1, 'Holds several animations in sequence'],
  ['REVEAL', 6, 7, 0, 'Bring hidden content into view'],
  ['PARALLAX', 0, 11, 1, 'Layers moving at different speeds for depth'],
  ['SNAP', 0, 8, 0, 'Jump neatly to the nearest section'],
  ['STAGGER', 5, 0, 0, 'Offset the start of each item in a group'],
  ['SCRUB', 5, 0, 1, 'Tie playback directly to the scrollbar'],
  ['VIEWPORT', 9, 3, 0, 'The part of the page you can actually see'],
  ['PIN', 7, 4, 0, 'Hold an element in place while the page moves'],
  ['EASING', 0, 3, 1, 'Curve that controls how motion speeds up and slows'],
  ['TWEEN', 0, 0, 0, 'The in-between frames from one value to another']
];

var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var grid = document.getElementById('grid');
var cells = {};
var current = -1;
var finished = false;
var st;

function keys(w) {
  return w[0].split('').map(function (ch, i) { return (w[1] + w[3] * i) + '-' + (w[2] + (1 - w[3]) * i); });
}

// Build the squares, sharing one square where two words cross
words.forEach(function (w, n) {
  keys(w).forEach(function (key, i) {
    if (cells[key]) { cells[key].words.push(n); return; }
    var at = key.split('-').map(Number);
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'cell';
    el.tabIndex = -1;
    el.style.gridRow = at[0] + 1;
    el.style.gridColumn = at[1] + 1;
    el.style.setProperty('--d', at[0] + at[1]);
    el.innerHTML = '<span>' + w[0][i] + '</span>';
    el.setAttribute('aria-label', 'Row ' + (at[0] + 1) + ', column ' + (at[1] + 1));
    cells[key] = { el: el, letter: el.firstChild, words: [n], row: at[0], col: at[1] };
    // A crossing square alternates between its two words on repeat clicks
    el.addEventListener('click', function () {
      var own = cells[key].words;
      jump(own[(own.indexOf(current) + 1) % own.length]);
    });
    grid.appendChild(el);
  });
});

// Number the starting squares left to right, top to bottom, like a printed puzzle
var starts = words.map(function (w) { return keys(w)[0]; });
var number = 0;
Object.keys(cells)
  .sort(function (a, b) { return cells[a].row - cells[b].row || cells[a].col - cells[b].col; })
  .forEach(function (key) {
    if (starts.indexOf(key) === -1) return;
    cells[key].n = ++number;
    cells[key].el.insertAdjacentHTML('beforeend', '<small>' + number + '</small>');
  });

var clueButtons = [];
words.map(function (w, n) { return n; })
  .sort(function (a, b) { return cells[starts[a]].n - cells[starts[b]].n; })
  .forEach(function (n) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<b>' + cells[starts[n]].n + '</b>' + words[n][4] + ' (' + words[n][0].length + ')';
    b.addEventListener('click', function () { jump(n); });
    li.appendChild(b);
    document.getElementById(words[n][3] ? 'down' : 'across').appendChild(li);
    clueButtons[n] = b;
  });
document.getElementById('total').textContent = words.length;

// Timeline units: one per letter, plus a short pause after each word
var PAUSE = 2;
var offsets = [];
var total = 0;
words.forEach(function (w) { offsets.push(total); total += w[0].length + PAUSE; });
var END = total + 4;

function render(pos) {
  var written = {};
  var solved = 0;
  var active = 0;
  var tip = null;
  words.forEach(function (w, n) {
    var count = Math.max(0, Math.min(w[0].length, Math.floor(pos - offsets[n])));
    var list = keys(w);
    for (var i = 0; i < count; i++) written[list[i]] = true;
    if (pos >= offsets[n]) active = n;
  });
  words.forEach(function (w, n) {
    var done = keys(w).every(function (key) { return written[key]; });
    if (done) solved++;
    clueButtons[n].classList.toggle('done', done && n !== active);
    clueButtons[n].classList.toggle('on', n === active);
  });

  var activeKeys = keys(words[active]);
  var next = Math.floor(pos - offsets[active]);
  if (next < activeKeys.length) tip = activeKeys[Math.max(0, next)];
  Object.keys(cells).forEach(function (key) {
    var c = cells[key];
    c.letter.classList.toggle('on', !!written[key]);
    c.el.classList.toggle('word', activeKeys.indexOf(key) !== -1);
    c.el.classList.toggle('tip', key === tip);
  });

  if (active !== current) {
    current = active;
    var w = words[active];
    document.getElementById('nowLabel').textContent = cells[starts[active]].n + (w[3] ? ' Down' : ' Across');
    document.getElementById('nowClue').textContent = w[4] + ' (' + w[0].length + ')';
  }
  document.getElementById('solved').textContent = solved;
  document.getElementById('bar').style.transform = 'scaleX(' + Math.min(1, pos / total) + ')';

  var complete = solved === words.length;
  if (complete !== finished) {
    finished = complete;
    grid.classList.toggle('done', complete);
    document.getElementById('stamp').classList.toggle('on', complete);
  }
}

var state = { pos: 0 };
st = gsap.to(state, {
  pos: END,
  ease: 'none',
  onUpdate: function () { render(state.pos); },
  scrollTrigger: { trigger: '#stage', start: 'top top', end: '+=450%', pin: true, scrub: calm ? true : 0.3 }
}).scrollTrigger;

// Scroll to the moment just after the chosen word is fully written
function jump(n) {
  var pos = offsets[n] + words[n][0].length + 0.5;
  window.scrollTo({ top: st.start + (st.end - st.start) * pos / END, behavior: calm ? 'auto' : 'smooth' });
}

render(0);`,
  seo: {
    title: 'Scroll Crossword Puzzle Animation: GSAP Fill-In Snippet',
    description: 'A real interlocking crossword that pencils itself in as you scroll, with numbered clues, word highlights, a solved stamp and click-to-jump. Free HTML, CSS, JS.',
    about: {
      title: 'Scroll-Solved Crossword With Crossing Words, Clue Tracking and a Solved Stamp',
      description: `This is a newspaper-style crossword that solves itself as you scroll. Twelve words about web animation interlock on a 13 by 10 grid, answers are written letter by letter in a handwriting font, the matching clue is highlighted and then struck through, and a stamp lands when the last answer goes in. For other letter-based effects see [Scroll Text Clip Reveal](/ui-snippets/scroll-text-clip-reveal/), or [Reveal on Scroll](/ui-snippets/reveal-on-scroll/) for a simpler staggered entrance.

**The whole puzzle comes from one array**

Each entry is an answer, its starting row and column, a direction and a clue. The script builds a square for every letter, reuses the square where two words cross, numbers the starting squares in reading order and splits the clues into Across and Down lists. Nothing is positioned by hand in the HTML.

**Scroll position becomes writing time**

ScrollTrigger pins the sheet and a scrubbed tween counts through timeline units: one for each letter and a two-unit pause after each word. On every update the script works out which letters should be visible at that moment. Because the state is recalculated rather than accumulated, scrolling up erases the answers in reverse and crossing letters stay while the word that wrote them is still filled.

**Following the current clue**

The active word is tinted yellow, the next square to be written is a stronger yellow, and the clue is repeated above the grid. That banner matters on phones, where the full clue lists are hidden to give the grid room.

**Jumping to an answer**

Clicking a clue, or a square in the grid, scrolls to the point where that word is complete. Clicking a crossing square again moves to the other word. Letter transitions, the finishing wave and smooth jumps are turned off for reduced motion.`,
    },
    howToUse: {
      type: 'steps',
      items: [
        {
          title: 'Scroll to solve',
          text: 'Answers are pencilled in one letter at a time while the current clue and word are highlighted.',
        },
        {
          title: 'Pick a clue',
          text: 'Click a clue or a grid square to jump to that answer.',
        },
        {
          title: 'Write your own puzzle',
          text: 'Edit the words array. Each row is the answer, row, column, 1 for down or 0 for across, and the clue. Check that crossing words share the same letter.',
        },
        {
          title: 'Resize the grid',
          text: 'If your words need more space, change the 13 columns and 10 rows in the .grid rule, including the --cell calculation.',
        },
        {
          title: 'Change the pace',
          text: 'Adjust end: "+=450%" for the total scroll length, or PAUSE for the gap between words.',
        },
        {
          title: 'Export in your format',
          text: 'Click "HTML" for a standalone file, "JSX" for React, or "Tailwind" for a React and Tailwind version.',
        },
      ],
    },
    features: [
      'Twelve interlocking words with automatic reading-order numbering',
      'Letter-by-letter handwriting fill tied to scroll position',
      'Current word, next square and clue highlighted together',
      'Across and Down lists that strike through solved clues',
      'Solved counter, progress bar, final wave and stamp',
      'Click a clue or square to jump to that answer',
      'Grid scales to the viewport, with a clue banner for phones',
      'Reversible, with motion reduced for visitors who ask for it',
    ],
    useCases: [
      {
        icon: 'GAME',
        title: 'Puzzle or word-game landing page',
        desc: 'Show how your game looks while being solved, before a visitor installs or signs up.',
      },
      {
        icon: 'LEARN',
        title: 'Vocabulary recap',
        desc: 'Put a lesson\'s key terms in the words array and use their definitions as clues, so students can scroll or jump to check each one.',
      },
      {
        icon: 'STAR',
        title: 'Product feature teaser',
        desc: 'Make each answer a feature name and each clue the problem it solves.',
      },
      {
        icon: 'DESIGN',
        title: 'Magazine or newspaper feature',
        desc: 'The masthead and paper sheet suit an editorial page that wants a puzzle break between stories.',
      },
      {
        icon: 'ANIM',
        title: 'Learning state-based scroll animation',
        desc: 'Study how recalculating the whole grid from one number keeps shared crossing squares correct in both directions.',
      },
    ],
    faqs: [
      {
        q: 'How are crossing letters handled?',
        a: 'Squares are stored by row and column, so two words that pass through the same position share one square. It shows its letter if any word has written that far.',
      },
      {
        q: 'Can visitors type their own answers?',
        a: 'Not in this version, which is a scroll demonstration. To make it playable, turn each square into an input and compare what is typed with the letter in the words array.',
      },
      {
        q: 'Does the script check my word layout?',
        a: 'No. If two words cross on different letters, the first one wins, so check each crossing when you edit the array.',
      },
      {
        q: 'Why not give every letter its own GSAP tween?',
        a: 'Crossing squares belong to two words, which makes separate tweens fight each other. One function that derives every square from the current position avoids that.',
      },
      {
        q: 'How does it fit on a phone?',
        a: 'The square size is the smallest of the width-based size, the height-based size and 40px. Below 760px the clue lists are hidden and the current clue stays above the grid.',
      },
    ],
    aiPrompt: {
      paragraph: 'The reusable idea is deriving the whole interface from one scroll number: letters, highlights, counter and stamp are all recalculated for that moment. Ask an AI assistant why this handles crossing squares and reverse scrolling better than one tween per letter. Good follow-ups are a play mode where visitors type answers and get them checked, a generator that lays out a grid from a plain word list, or a printable version of the empty puzzle.',
      prompt: `Build a scroll-solved crossword section in plain HTML, CSS and JavaScript using GSAP ScrollTrigger, with no canvas or images.

Requirements:
- A pinned full-height stage with a newspaper-style paper sheet: masthead, "N of 12 solved" counter, progress bar, current-clue banner, grid, Across and Down clue lists and a hint line.
- Define the puzzle as an array of [answer, row, column, direction, clue] with words that genuinely interlock. Build the squares in JavaScript, share squares at crossings, number starting squares in reading order and generate both clue lists.
- Give each word one timeline unit per letter plus a two-unit pause. Tween a position value with a scrubbed, pinned ScrollTrigger (end "+=450%") and recalculate every square from it, so scrolling up erases.
- Letters appear in a handwriting font in blue with a small overshoot. Tint the active word yellow, the next square darker, highlight its clue and strike through solved clues.
- When all words are solved, run a diagonal wave across the grid and drop a red "Solved!" stamp.
- Clicking a clue or square scrolls to where that word is complete; repeat clicks on a crossing switch words.
- Size squares from both viewport width and height, hide the clue lists on narrow screens, and reduce motion for prefers-reduced-motion.`,
    },
  },
};

export default scrollCrosswordFillReveal;
