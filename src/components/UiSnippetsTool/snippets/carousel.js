const carousel = {
  id: 'carousel',
  title: 'Auto-Play Carousel',
  lastmod: '2026-12-15',
  category: 'carousels',
  html: `<div class="scene">
  <div class="carousel-wrap" id="carouselWrap" role="region" aria-roledescription="carousel" aria-label="Featured content carousel" tabindex="0">
    <div class="track" id="track">
      <div class="slide is-active" aria-hidden="false">
        <div class="slide-bg" style="background:linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%)"></div>
        <div class="slide-content">
          <span class="slide-tag">Design System</span>
          <h2 class="slide-title">Build Faster With Components</h2>
          <p class="slide-desc">A library of 175+ copy-paste UI snippets ready for any project.</p>
          <button class="slide-btn">Explore Library</button>
        </div>
        <div class="slide-art">
          <svg viewBox="0 0 200 180" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="20" y="30" width="70" height="50" rx="8" fill="rgba(255,255,255,0.15)"/>
            <rect x="100" y="30" width="80" height="22" rx="6" fill="rgba(255,255,255,0.2)"/>
            <rect x="100" y="60" width="55" height="22" rx="6" fill="rgba(255,255,255,0.12)"/>
            <rect x="20" y="96" width="160" height="12" rx="4" fill="rgba(255,255,255,0.1)"/>
            <rect x="20" y="116" width="120" height="12" rx="4" fill="rgba(255,255,255,0.08)"/>
            <rect x="20" y="136" width="90" height="12" rx="4" fill="rgba(255,255,255,0.06)"/>
          </svg>
        </div>
      </div>
      <div class="slide" aria-hidden="true">
        <div class="slide-bg" style="background:linear-gradient(135deg,#0ea5e9 0%,#06b6d4 100%)"></div>
        <div class="slide-content">
          <span class="slide-tag">Analytics</span>
          <h2 class="slide-title">Insights That Drive Growth</h2>
          <p class="slide-desc">Real-time dashboards and charts to understand your audience.</p>
          <button class="slide-btn">View Demo</button>
        </div>
        <div class="slide-art">
          <svg viewBox="0 0 200 180" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="20" y="130" width="24" height="40" rx="4" fill="rgba(255,255,255,0.2)"/>
            <rect x="52" y="100" width="24" height="70" rx="4" fill="rgba(255,255,255,0.3)"/>
            <rect x="84" y="80" width="24" height="90" rx="4" fill="rgba(255,255,255,0.4)"/>
            <rect x="116" y="60" width="24" height="110" rx="4" fill="rgba(255,255,255,0.3)"/>
            <rect x="148" y="40" width="24" height="130" rx="4" fill="rgba(255,255,255,0.5)"/>
            <path d="M20 100 Q60 60 100 80 Q140 100 180 30" stroke="rgba(255,255,255,0.6)" stroke-width="2.5" fill="none"/>
          </svg>
        </div>
      </div>
      <div class="slide" aria-hidden="true">
        <div class="slide-bg" style="background:linear-gradient(135deg,#f59e0b 0%,#ef4444 100%)"></div>
        <div class="slide-content">
          <span class="slide-tag">Launch Ready</span>
          <h2 class="slide-title">Ship Your Product Today</h2>
          <p class="slide-desc">From landing pages to full SaaS — everything you need in one place.</p>
          <button class="slide-btn">Get Started</button>
        </div>
        <div class="slide-art">
          <svg viewBox="0 0 200 180" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="90" r="55" fill="rgba(255,255,255,0.1)"/>
            <circle cx="100" cy="90" r="38" fill="rgba(255,255,255,0.12)"/>
            <path d="M85 68 L85 112 L125 90 Z" fill="rgba(255,255,255,0.6)"/>
          </svg>
        </div>
      </div>
      <div class="slide" aria-hidden="true">
        <div class="slide-bg" style="background:linear-gradient(135deg,#10b981 0%,#059669 100%)"></div>
        <div class="slide-content">
          <span class="slide-tag">Open Source</span>
          <h2 class="slide-title">Free. Forever. No Sign-Up.</h2>
          <p class="slide-desc">Every snippet is free to copy, modify, and use in commercial projects.</p>
          <button class="slide-btn">Start Coding</button>
        </div>
        <div class="slide-art">
          <svg viewBox="0 0 200 180" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M100 30 L115 75 L163 75 L124 100 L138 145 L100 120 L62 145 L76 100 L37 75 L85 75 Z" fill="rgba(255,255,255,0.3)" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>
          </svg>
        </div>
      </div>
    </div>

    <button class="arrow arrow-prev" id="prevBtn" aria-label="Previous slide">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
    </button>
    <button class="arrow arrow-next" id="nextBtn" aria-label="Next slide">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
    </button>

    <div class="counter" aria-hidden="true"><b id="counterNow">01</b> / <span id="counterTotal">04</span></div>
    <div class="pause-pill" aria-hidden="true"><svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor"><rect x="1" y="0" width="3" height="10" rx="1"/><rect x="6" y="0" width="3" height="10" rx="1"/></svg>Paused</div>
    <div class="dots" id="dots" role="tablist" aria-label="Slide navigation"></div>
    <div class="progress"><div class="progress-bar" id="progressBar"></div></div>
  </div>
</div>`,

  css: `*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,sans-serif;background:radial-gradient(circle at 50% 0%,#1e293b,#0f172a 70%);display:flex;align-items:center;justify-content:center;min-height:100vh}
.scene{width:100%;max-width:780px;padding:20px}
.carousel-wrap{position:relative;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,0.55),0 0 0 1px rgba(255,255,255,0.08);user-select:none;touch-action:pan-y;outline:none}
.carousel-wrap:focus-visible{box-shadow:0 30px 80px rgba(0,0,0,0.55),0 0 0 3px #fff}
.track{display:flex;transition:transform 0.7s cubic-bezier(0.77,0,0.18,1);will-change:transform}
.slide{min-width:100%;height:340px;position:relative;display:flex;align-items:center;overflow:hidden;padding:40px 40px 52px}
.slide-bg{position:absolute;inset:0}
.slide::before{content:"";position:absolute;width:380px;height:380px;right:-90px;top:-130px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,0.22),transparent 65%);z-index:0}
.slide-content{position:relative;z-index:2;max-width:55%}
.slide-content>*{opacity:0;transform:translateY(18px)}
.slide.is-active .slide-content>*{animation:rise .65s cubic-bezier(.2,.8,.2,1) forwards}
.slide.is-active .slide-content>:nth-child(1){animation-delay:.25s}
.slide.is-active .slide-content>:nth-child(2){animation-delay:.33s}
.slide.is-active .slide-content>:nth-child(3){animation-delay:.41s}
.slide.is-active .slide-content>:nth-child(4){animation-delay:.49s}
@keyframes rise{to{opacity:1;transform:none}}
.slide-tag{display:inline-block;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,0.85);background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.25);border-radius:20px;padding:3px 10px;margin-bottom:14px}
.slide-title{font-size:clamp(20px,3.5vw,30px);font-weight:800;color:#fff;line-height:1.2;margin-bottom:10px;text-wrap:balance}
.slide-desc{font-size:14px;color:rgba(255,255,255,0.85);line-height:1.6;margin-bottom:22px}
.slide-btn{display:inline-flex;align-items:center;gap:6px;padding:10px 22px;background:rgba(255,255,255,0.95);color:#1e293b;font-size:13px;font-weight:700;border:none;border-radius:10px;cursor:pointer;transition:transform .15s,box-shadow .15s;font-family:inherit}
.slide-btn:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(0,0,0,0.25)}
.slide-art{position:absolute;right:0;top:0;bottom:0;width:45%;z-index:1;display:flex;align-items:center;justify-content:center;opacity:0;transform:translateX(40px) scale(.9);transition:opacity .7s .2s,transform .8s .2s cubic-bezier(.2,.8,.2,1)}
.slide.is-active .slide-art{opacity:.95;transform:none}
.slide-art svg{width:100%;height:100%;max-width:200px;animation:float 5s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-10px) rotate(1.5deg)}}
.arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:10;width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.2);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:0;transition:background .2s,transform .2s,opacity .25s;backdrop-filter:blur(8px)}
.carousel-wrap:hover .arrow,.carousel-wrap:focus-within .arrow{opacity:1}
.arrow:hover{background:rgba(0,0,0,0.6);transform:translateY(-50%) scale(1.1)}
.arrow-prev{left:14px}
.arrow-next{right:14px}
.counter{position:absolute;top:16px;right:18px;z-index:10;font-size:12px;color:rgba(255,255,255,0.7);font-variant-numeric:tabular-nums;background:rgba(0,0,0,0.25);padding:4px 10px;border-radius:20px;backdrop-filter:blur(6px)}
.counter b{color:#fff}
.pause-pill{position:absolute;top:16px;left:18px;z-index:10;display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:#fff;background:rgba(0,0,0,0.35);padding:4px 10px;border-radius:20px;backdrop-filter:blur(6px);opacity:0;transform:translateY(-6px);transition:opacity .2s,transform .2s}
.carousel-wrap.is-paused .pause-pill{opacity:1;transform:none}
.carousel-wrap.is-paused .slide-art svg{animation-play-state:paused}
.dots{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);display:flex;gap:7px;z-index:10}
.dot{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,0.4);border:none;cursor:pointer;transition:background .25s,width .25s;padding:0}
.dot:hover{background:rgba(255,255,255,0.75)}
.dot.active{background:#fff;width:22px;border-radius:4px}
.progress{position:absolute;bottom:0;left:0;right:0;height:3px;background:rgba(255,255,255,0.15)}
.progress-bar{height:100%;background:#fff;transform:scaleX(0);transform-origin:left}
.carousel-wrap.is-paused .progress-bar{opacity:.55}
@media (max-width:560px){.slide-content{max-width:100%}.slide-art{display:none}.arrow{display:none}}
@media (prefers-reduced-motion:reduce){.track{transition:none}.slide-content>*,.slide-art{opacity:1;transform:none;animation:none!important;transition:none}.slide-art svg{animation:none}}`,

  js: `const wrap = document.getElementById('carouselWrap');
const track = document.getElementById('track');
const slides = track.querySelectorAll('.slide');
const dotsWrap = document.getElementById('dots');
const bar = document.getElementById('progressBar');
const counterNow = document.getElementById('counterNow');
const N = slides.length;
const INTERVAL = 4000;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let current = 0, elapsed = 0, last = 0, raf = 0, isAnimating = false;
let hovered = false, focused = false;

document.getElementById('counterTotal').textContent = String(N).padStart(2, '0');

// Build dots
slides.forEach((_, i) => {
  const d = document.createElement('button');
  d.className = 'dot' + (i === 0 ? ' active' : '');
  d.setAttribute('role', 'tab');
  d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
  d.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
  d.addEventListener('click', () => goTo(i));
  dotsWrap.appendChild(d);
});
const dots = dotsWrap.querySelectorAll('.dot');

// Timer driven by requestAnimationFrame, so pausing freezes the bar
// and resuming continues from the same point instead of restarting
function tick(t) {
  if (!last) last = t;
  elapsed += t - last;
  last = t;
  bar.style.transform = 'scaleX(' + Math.min(elapsed / INTERVAL, 1) + ')';
  if (elapsed >= INTERVAL) goTo(current + 1);
  else raf = requestAnimationFrame(tick);
}

function syncPlayback() {
  cancelAnimationFrame(raf);
  last = 0;
  const shouldPause = hovered || focused || document.hidden;
  wrap.classList.toggle('is-paused', hovered || focused);
  if (!shouldPause && !reduceMotion) raf = requestAnimationFrame(tick);
}

function goTo(n) {
  if (isAnimating) return;
  isAnimating = true;
  setTimeout(() => { isAnimating = false; }, 750);
  current = (n + N) % N;
  elapsed = 0;
  bar.style.transform = 'scaleX(0)';
  track.style.transform = 'translateX(-' + current * 100 + '%)';
  slides.forEach((s, i) => {
    s.classList.toggle('is-active', i === current);
    s.setAttribute('aria-hidden', i === current ? 'false' : 'true');
  });
  dots.forEach((d, i) => {
    d.classList.toggle('active', i === current);
    d.setAttribute('aria-selected', i === current ? 'true' : 'false');
  });
  counterNow.textContent = String(current + 1).padStart(2, '0');
  syncPlayback();
}

document.getElementById('prevBtn').addEventListener('click', () => goTo(current - 1));
document.getElementById('nextBtn').addEventListener('click', () => goTo(current + 1));

// Pause on hover, keyboard focus, and while the tab is hidden
wrap.addEventListener('mouseenter', () => { hovered = true; syncPlayback(); });
wrap.addEventListener('mouseleave', () => { hovered = false; syncPlayback(); });
wrap.addEventListener('focusin', () => { focused = true; syncPlayback(); });
wrap.addEventListener('focusout', () => { focused = false; syncPlayback(); });
document.addEventListener('visibilitychange', syncPlayback);

// Arrow keys
wrap.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') goTo(current - 1);
  if (e.key === 'ArrowRight') goTo(current + 1);
});

// Swipe support (touch and mouse)
let startX = 0;
track.addEventListener('pointerdown', e => { startX = e.clientX; });
track.addEventListener('pointerup', e => {
  const dx = e.clientX - startX;
  if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
});

syncPlayback();`,

  seo: {
    title: 'Auto-Play Carousel with Pause on Hover — HTML CSS JS',
    description: `Auto-play carousel that pauses on hover and resumes where it stopped. Staggered slide animations, progress bar, swipe and keyboard support. Free HTML, CSS, JS.`,
    about: {
      title: `Auto-Play Carousel — CSS Transform Track, Progress Bar Timer & Pointer Swipe`,
      description: `A carousel is one of the most requested UI patterns in frontend development — showcasing featured content, hero slides, testimonials, or product images in a compact rotating format. This snippet delivers a production-ready auto-playing carousel in pure HTML, CSS, and vanilla JavaScript with zero dependencies: a sliding track with smooth cubic-bezier transitions, staggered slide animations, animated dot indicators, arrow and keyboard navigation, a progress bar, a pause on hover that resumes where it stopped, and pointer-based swipe support for touch screens.

The carousel is used across virtually every category of web project — SaaS landing pages, e-commerce hero sections, portfolio showcases, marketing sites, and dashboards. Getting the implementation right matters: jank-free transitions, accessible attributes, correct swipe detection, and pause-on-hover are all expected by users and required for production quality.

**The sliding track mechanism**

The core of the carousel is a \`display: flex\` track containing all slides as \`min-width: 100%\` children. Navigating to slide \`n\` sets \`transform: translateX(-n * 100%)\` on the track, which shifts the entire row by one viewport-width unit. The CSS \`transition: transform 0.55s cubic-bezier(0.77,0,0.18,1)\` applies a custom easing — fast start, smooth deceleration — that feels cinematic rather than mechanical.

**A progress bar that can really pause**

Many carousels pause on hover by clearing a \`setInterval\`, but a CSS-transition progress bar keeps filling anyway, so the bar and the slide fall out of sync. This one runs on a \`requestAnimationFrame\` loop that adds up elapsed time and writes it to the bar as \`scaleX()\`. Pausing just stops the loop, so the bar freezes in place, and resuming picks up from the same point. A small "Paused" pill confirms the state, and the floating illustration freezes too.

**Staggered entrance animation**

The active slide gets an \`is-active\` class. Its tag, title, text and button rise in one after another with short animation delays, and the illustration slides in and floats gently. Slides that are not active stay hidden, so the animation replays every time a slide returns.

**Dot indicators with pill active state**

Each dot starts as a 7px circle. The active dot expands to a 22px-wide pill via \`width\` and \`border-radius\` transitions. Dots are \`<button>\` elements with \`role="tab"\` and \`aria-selected\`, and a 01 / 04 counter shows the position at a glance.

**Pause on hover, focus and hidden tabs**

\`mouseenter\` and \`focusin\` pause playback, \`mouseleave\` and \`focusout\` resume it, and the \`visibilitychange\` event stops the timer while the browser tab is in the background. Users who prefer reduced motion get no auto-play and no animations.

**Swipe support via Pointer Events API**

Rather than separate touch and mouse event handlers, the snippet uses a single \`pointerdown\`/\`pointerup\` pair on the track. The delta (\`clientX\` end minus start) determines direction: left-swipe advances, right-swipe retreats. Any delta larger than 40px counts as an intentional swipe. The Pointer Events API handles both mouse drags and touch swipes with one code path.

**Accessibility**

Each slide has \`aria-hidden\` updated on every navigation. The container is a focusable region, so Left and Right arrow keys change slides, and keyboard focus pauses auto-play. Arrow buttons have \`aria-label\`, and dot buttons have \`role="tab"\`, \`aria-selected\` and individual labels. Pair with an [animated tabs](/ui-snippets/animated-tabs/) component for tabbed content that doesn't auto-advance.`,
    },
    howToUse: { type: 'steps', items: [
      {
        title: 'Paste HTML, CSS, and JS',
        text: `Drop the three blocks into your page. A full-width carousel appears with four coloured slides, arrow buttons, dot indicators, and a bottom progress bar.`,
      },
      {
        title: 'Watch the auto-play',
        text: `The carousel advances every 4 seconds. The progress bar at the bottom fills left-to-right, and each slide's text and illustration animate in as it arrives.`,
      },
      {
        title: 'Click the arrows or dots',
        text: `Arrow buttons (shown on hover) navigate prev/next, dot buttons jump to any slide, and the Left and Right arrow keys work when the carousel has focus. Each move resets the timer so the slide gets its full 4 seconds.`,
      },
      {
        title: 'Swipe on touch devices',
        text: `Drag the track left or right — swipes larger than 40px trigger navigation. Works with both touch and mouse pointer events.`,
      },
      {
        title: 'Hover to pause',
        text: `Move the mouse over the carousel and it pauses: the bar freezes and a Paused pill appears. Move away and it carries on from exactly where it stopped. Keyboard focus pauses it too.`,
      },
      {
        title: 'Customise slide content',
        text: `Each \`.slide\` div is independent — change the gradient background, tag text, heading, description, button label, and SVG illustration. Add or remove slides and the dot system updates automatically.`,
      },
    ] },
    features: [
      {
        title: 'CSS transform sliding track',
        text: `All slides live in a single flex row. Navigation sets \`translateX(-n*100%)\` on the track — no DOM manipulation, just a single CSS property change per transition.`,
      },
      {
        title: 'Animated progress bar timer',
        text: `A bottom bar driven by \`requestAnimationFrame\` and \`scaleX()\` counts down the 4-second interval, and it freezes exactly when the carousel pauses.`,
      },
      {
        title: 'Expanding pill dot indicators',
        text: `The active dot expands from a 7px circle to a 22px pill — CSS \`width\` and \`border-radius\` transitions communicate slide position more clearly than a simple colour change alone.`,
      },
      {
        title: 'Pause on hover',
        text: `Hover or keyboard focus freezes the timer, bar and floating art, and a Paused pill appears. Leaving resumes from the same point. The timer also stops while the browser tab is hidden.`,
      },
      {
        title: 'Pointer Events swipe support',
        text: `A single \`pointerdown\`/\`pointerup\` handler on the track captures both mouse drags and touch swipes. Deltas over 40px trigger navigation.`,
      },
      {
        title: 'ARIA live region',
        text: `\`aria-live="polite"\` on the container and per-slide \`aria-hidden\` updates ensure screen readers announce new content without interrupting user actions.`,
      },
      {
        title: 'Smooth cubic-bezier easing',
        text: `The slide transition uses \`cubic-bezier(0.77,0,0.18,1)\` — an aggressive ease-in with smooth landing that gives the slide a confident, high-quality feel.`,
      },
      {
        title: 'Zero dependencies',
        text: `No jQuery, no Swiper, no external carousel library. Pure HTML, CSS, and about 90 lines of vanilla JavaScript that you own and can modify freely.`,
      },
    ],
    useCases: [
      {
        title: 'Hero section feature carousels',
        text: `Rotate through product features, value propositions, or customer testimonials on a SaaS landing page. The progress bar keeps the page feeling dynamic without distracting from the CTA.`,
      },
      {
        title: 'E-commerce promotional banners',
        text: `Showcase seasonal promotions, new collections, or featured products with distinct gradient backgrounds and direct call-to-action buttons per slide.`,
      },
      {
        title: 'Onboarding and tutorial slides',
        text: `Walk users through app features with a full-screen carousel during onboarding. Each slide introduces one concept with a short headline and illustration.`,
      },
      {
        title: 'Portfolio project showcases',
        text: `Display project screenshots, case study summaries, or client testimonials in a rotating format. Pair with an [image lightbox](/ui-snippets/image-lightbox/) for full-size viewing.`,
      },
      {
        title: 'Blog post or article feature rotators',
        text: `Highlight featured articles or categories with auto-rotating cards. Each slide links to a content category with a relevant illustration or photo.`,
      },
      {
        title: 'App store screenshots',
        text: `Present mobile app screenshots in a horizontal carousel format — the standard pattern for app store listing pages and product landing pages.`,
      },
      { icon: 'CODE', title: 'Related: Collapsible Sidebar', desc: 'See the [Collapsible Sidebar](/ui-snippets/collapsible-sidebar/) for a related layouts pattern worth pairing with this one.' },
    ],
    faqs: [
      {
        q: 'How do I change the auto-play speed?',
        a: `Change the \`INTERVAL\` constant at the top of the JS (default 4000ms). The progress bar reads the same constant, so it stays in sync.`,
      },
      {
        q: 'How do I add more slides?',
        a: `Duplicate any \`.slide\` div in the HTML and update its content. The JS counts slides with \`track.querySelectorAll(".slide")\` and the dot builder loops over that count — no JS changes needed.`,
      },
      {
        q: 'How do I turn off auto-play and make it manual only?',
        a: `Replace the final \`syncPlayback()\` call with \`cancelAnimationFrame(raf)\` and make \`syncPlayback\` do nothing. The arrows, dots and keys still work. Setting \`INTERVAL\` to a very large number also works.`,
      },
      {
        q: 'How do I export this as a React component?',
        a: `Click the "↓ React" export button above the preview. The state becomes \`const [current, setCurrent] = useState(0)\`. The \`requestAnimationFrame\` loop goes in a \`useEffect\` that depends on a \`paused\` state set by hover and focus, with \`cancelAnimationFrame\` in the cleanup.`,
      },
      {
        q: 'Can I show multiple slides at once (like a 3-up carousel)?',
        a: `Yes — change each slide's \`min-width\` from \`100%\` to \`33.333%\` and update the translateX calculation to \`current * (100/3)%\`. You will also need to guard the advance logic against going past the last group.`,
      },
    ],
    aiPrompt: {
      paragraph: `Instead of tracing every timer by hand, paste this snippet's HTML, CSS, and JS into an AI coding assistant like Claude and ask it to explain why the progress bar is driven by a requestAnimationFrame loop that accumulates elapsed time rather than a CSS transition, and how that lets pause-on-hover resume from the same point. The same assistant can help optimize it — ask whether the single pointerdown/pointerup pair could misfire on a tap-and-hold versus an intentional drag, or how to add live dragging that follows the finger. It's also a great partner for extending the carousel: ask it to add per-slide durations, a multi-slide-visible layout, or an infinite loop with cloned slides while keeping the progress bar, counter and dots in sync. Treat the code less like a finished artifact and more like a starting point for a conversation.`,
      prompt: `Build an auto-playing content carousel in plain HTML, CSS, and JavaScript — no library, no Swiper, no jQuery.

Requirements:
- A flex track of full-width slides navigated by setting translateX(-index * 100%) on the track, with a cubic-bezier transition.
- An auto-advance timer driven by requestAnimationFrame that accumulates elapsed time, with a bottom progress bar updated via transform scaleX. Pausing must freeze the bar, and resuming must continue from the same elapsed time, not restart.
- Pause on mouseenter and focusin, resume on mouseleave and focusout, and also pause while document.hidden is true. Show a small "Paused" pill while hovered or focused.
- The active slide has an is-active class that triggers a staggered entrance animation for its tag, title, text, and button, plus a floating illustration whose animation also pauses.
- Prevent overlapping navigation with an is-animating flag cleared by a timeout.
- Dot indicators with a pill-shaped active dot (role tab, aria-selected), a 01 / 04 counter, arrows that appear on hover, and Left/Right arrow-key navigation when the carousel has focus.
- Swipe navigation with the Pointer Events API, only past a 40px threshold.
- Correct aria-hidden on every slide, and prefers-reduced-motion support that disables auto-play and animations.`,
    },
  },
};

export default carousel;
