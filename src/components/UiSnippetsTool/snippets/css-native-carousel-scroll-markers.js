const cssNativeCarouselScrollMarkers = {
  id: 'css-native-carousel-scroll-markers',
  title: 'CSS Carousel Without JavaScript: scroll-marker Dots',
  lastmod: '2026-12-15',
  category: 'carousels',
  html: `<section class="nc-stage">
  <h1 class="nc-title">Weekend trips, no JavaScript</h1>
  <div class="nc-frame">
    <ul class="nc-carousel" aria-label="Weekend trip ideas" tabindex="0" data-autoplay="4000">
      <li class="nc-slide" style="--h:18"><span>01</span><h2>Lake District</h2><p>Two nights, one ferry, zero traffic.</p></li>
      <li class="nc-slide" style="--h:350"><span>02</span><h2>Isle of Skye</h2><p>Fairy pools and a very long drive.</p></li>
      <li class="nc-slide" style="--h:150"><span>03</span><h2>Peak District</h2><p>Hill walks and a pub at the end.</p></li>
      <li class="nc-slide" style="--h:285"><span>04</span><h2>Cornish Coast</h2><p>Cliff paths, pasties and surf.</p></li>
      <li class="nc-slide" style="--h:215"><span>05</span><h2>Norfolk Broads</h2><p>Slow boats and wide skies.</p></li>
    </ul>
    <span class="nc-pause" id="ncPause" aria-hidden="true">Paused</span>
    <div class="nc-fallback" hidden>
      <button type="button" data-dir="-1" aria-label="Previous slide">&#8592;</button>
      <button type="button" data-dir="1" aria-label="Next slide">&#8594;</button>
    </div>
  </div>
  <p class="nc-note" id="ncNote"></p>
</section>`,

  css: `*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;background:#0f1420;color:#eef1f8;min-height:100vh}
.nc-stage{max-width:760px;margin:0 auto;padding:40px 20px 56px}
.nc-title{font-size:clamp(24px,4.5vw,34px);letter-spacing:-.02em;margin-bottom:22px}
.nc-frame{position:relative}
.nc-carousel{list-style:none;display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;overscroll-behavior-x:contain;border-radius:20px;scrollbar-width:none;anchor-name:--nc;scroll-marker-group:after}
.nc-carousel::-webkit-scrollbar{display:none}
.nc-carousel:focus-visible{outline:3px solid #7dd3fc;outline-offset:4px}
.nc-slide{position:relative;overflow:hidden;flex:0 0 100%;scroll-snap-align:center;min-height:280px;padding:34px 76px;border-radius:20px;box-shadow:0 18px 50px rgb(0 0 0 / .35),inset 0 0 0 1px rgb(255 255 255 / .1);display:flex;flex-direction:column;justify-content:flex-end;gap:6px;background:linear-gradient(145deg,hsl(var(--h) 70% 38%),hsl(calc(var(--h) + 40) 75% 22%))}
.nc-slide::before{content:'';position:absolute;width:340px;height:340px;right:-80px;top:-120px;border-radius:50%;background:radial-gradient(circle,rgb(255 255 255 / .24),transparent 65%);pointer-events:none}
.nc-slide>*{position:relative}
.nc-slide span{font:700 14px/1 ui-monospace,Menlo,monospace;letter-spacing:.2em;opacity:.7}
.nc-slide h2{font-size:clamp(26px,5vw,38px);line-height:1.1}
.nc-slide p{opacity:.85;font-size:17px}

/* Native dots: the browser builds one ::scroll-marker per slide */
.nc-carousel::scroll-marker-group{display:flex;justify-content:center;gap:10px;padding-top:18px}
.nc-slide::scroll-marker{content:'';width:12px;height:12px;border-radius:99px;background:#3a4560;transition:width .25s ease,background .25s ease}
.nc-slide::scroll-marker:target-current{width:34px;background:#7dd3fc}
.nc-slide::scroll-marker:focus-visible{outline:3px solid #fff;outline-offset:3px}

/* Native arrows, positioned with anchor positioning */
.nc-carousel::scroll-button(inline-start),.nc-carousel::scroll-button(inline-end){position:absolute;position-anchor:--nc;top:anchor(center);translate:0 -50%;width:46px;height:46px;border:0;border-radius:50%;background:rgb(15 20 32 / .78);color:#fff;font-size:22px;cursor:pointer;backdrop-filter:blur(6px)}
.nc-carousel::scroll-button(inline-start){content:'\\2190' / 'Previous slide';left:anchor(left);margin-left:12px}
.nc-carousel::scroll-button(inline-end){content:'\\2192' / 'Next slide';right:anchor(right);margin-right:12px}
.nc-carousel::scroll-button(*):hover{background:#7dd3fc;color:#0f1420}
.nc-carousel::scroll-button(*):disabled{opacity:.3;cursor:default}

/* Fallback for browsers without the feature: plain snap carousel plus two buttons */
.nc-fallback{display:flex;justify-content:center;gap:12px;padding-top:16px}
.nc-fallback[hidden]{display:none}
.nc-fallback button{width:46px;height:46px;border:0;border-radius:50%;background:#26304a;color:#fff;font-size:20px;cursor:pointer}
.nc-fallback button:hover{background:#7dd3fc;color:#0f1420}
.nc-fallback button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.nc-note{margin-top:18px;text-align:center;font-size:14px;color:#9aa6c4}
/* Slides fade and scale as they scroll into view (scroll-driven animation, no JS) */
@supports (animation-timeline:view()){
  .nc-slide{animation:nc-focus linear both;animation-timeline:view(inline)}
  @keyframes nc-focus{0%,100%{opacity:.35;transform:scale(.93)}50%{opacity:1;transform:scale(1)}}
}
.nc-pause{position:absolute;top:14px;right:14px;z-index:2;font-size:11px;font-weight:600;letter-spacing:.04em;color:#fff;background:rgb(15 20 32 / .6);padding:4px 11px;border-radius:99px;backdrop-filter:blur(6px);opacity:0;transform:translateY(-6px);transition:opacity .2s,transform .2s;pointer-events:none}
.nc-frame.is-paused .nc-pause{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.nc-slide{animation:none;opacity:1;transform:none}.nc-carousel{scroll-behavior:auto}.nc-slide::scroll-marker{transition:none}}`,

  js: `var track = document.querySelector('.nc-carousel');
var frame = document.querySelector('.nc-frame');
var note = document.getElementById('ncNote');

// The carousel itself needs no script. This part only adds fallback buttons where
// ::scroll-button is NOT supported, so older browsers still get previous / next.
var native = CSS.supports('selector(::scroll-button(*))') && CSS.supports('selector(::scroll-marker)');
if (native) {
  note.textContent = 'Arrows and dots are generated by CSS (::scroll-button and ::scroll-marker).';
} else {
  var fb = document.querySelector('.nc-fallback');
  fb.hidden = false;
  note.textContent = 'This browser has no native carousel pseudo-elements yet, so a small fallback is active.';
  fb.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    track.scrollBy({ left: track.clientWidth * Number(b.dataset.dir), behavior: 'smooth' });
  });
}

// Optional autoplay: remove data-autoplay from the list to turn it off.
// It pauses on hover, keyboard focus, touch and while the tab is hidden.
var delay = Number(track.dataset.autoplay);
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (delay && !reduce) {
  var timer, hovered = false, focused = false, touching = false;
  var advance = function () {
    var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + track.clientWidth, behavior: 'smooth' });
  };
  var sync = function () {
    clearInterval(timer);
    var paused = hovered || focused || touching || document.hidden;
    frame.classList.toggle('is-paused', hovered || focused);
    if (!paused) timer = setInterval(advance, delay);
  };
  frame.addEventListener('mouseenter', function () { hovered = true; sync(); });
  frame.addEventListener('mouseleave', function () { hovered = false; sync(); });
  frame.addEventListener('focusin', function () { focused = true; sync(); });
  frame.addEventListener('focusout', function () { focused = false; sync(); });
  track.addEventListener('touchstart', function () { touching = true; sync(); }, { passive: true });
  track.addEventListener('touchend', function () { touching = false; sync(); });
  document.addEventListener('visibilitychange', sync);
  sync();
}`,

  seo: {
    title: 'CSS Carousel Without JavaScript: scroll-marker Dots',
    description: `Free CSS carousel with native arrows and dots from ::scroll-button and ::scroll-marker, scroll-driven slide effects and autoplay that pauses on hover. Copy it.`,
    about: {
      title: 'A Carousel Built From CSS Pseudo-Elements, Not a Library',
      description: `Chrome now builds carousel controls for you. Give a scroll container \`scroll-marker-group\` and the browser generates a dot for every slide, marks the one in view, and adds previous and next buttons you can style like any other element. This snippet is a five-slide travel carousel that uses exactly that, with no slider library. Slides fade and scale as they scroll into view using a scroll-driven animation, and an optional autoplay pauses on hover and focus.

**Dots from ::scroll-marker**

Each \`.nc-slide::scroll-marker\` becomes one dot inside the group that \`scroll-marker-group: after\` places below the track. The active dot uses \`:target-current\`, so the browser keeps it in sync with the slide in view and the dot stretches into a pill with a plain transition. Dots are real focusable controls and pressing one scrolls to its slide.

**Arrows from ::scroll-button**

\`::scroll-button(inline-start)\` and \`(inline-end)\` are generated buttons that scroll the container by one page. The \`content\` value takes an alt text after a slash, so screen readers announce "Previous slide" instead of an arrow glyph. They disable themselves at either end, which the CSS styles with \`:disabled\`. Anchor positioning pins them to the middle of the track.

**Scroll snap does the motion**

The track is a flex row with \`scroll-snap-type: x mandatory\` and each slide snaps to centre. Touch swipe, trackpad, arrow keys and wheel all work without any handler, and \`overscroll-behavior-x: contain\` stops the page from navigating back on a hard swipe.

**Optional autoplay that pauses**

Add \`data-autoplay="4000"\` to the list and a few lines of script advance one page every four seconds, looping back to the first slide. Hovering, keyboard focus, touching the track or switching tabs pauses it, and a small "Paused" pill appears. People who prefer reduced motion never get autoplay. Remove the attribute and the carousel is fully manual.

**Scroll-driven slide effects**

\`animation-timeline: view(inline)\` ties each slide's opacity and scale to its position in the scrollport, so the slide in view is sharp and its neighbours fade back. It runs on the compositor and needs no scroll listener.

**Fallback for other browsers**

A short script tests \`CSS.supports('selector(::scroll-button(*))')\`. Where it fails, two ordinary buttons appear and call \`scrollBy\`; browsers without scroll-driven animations just skip the fade. The slides, snapping and swiping still work everywhere, so nothing breaks while support spreads.

**Customising**

Change \`flex-basis\` to show two or three slides at once, recolour the dots, or move the group above the track. For a drag-driven version with momentum see the [magnetic snap carousel](/ui-snippets/magnetic-snap-carousel/).

**Accessibility**

The generated buttons and dots are real focusable controls, the arrows are announced as "Previous slide" and "Next slide", and the track itself is focusable so keyboard users can scroll it with the arrow keys. Smooth scrolling is switched off for people who prefer reduced motion.`,
    },
    howToUse: { type: 'steps', items: [
      { title: "Give the list scroll-snap", text: "Set overflow-x: auto and scroll-snap-type: x mandatory on the ul, and scroll-snap-align: center on each li. This alone gives you a swipeable carousel in every browser." },
      { title: "Turn on the generated dots", text: "Add scroll-marker-group: after to the list and a ::scroll-marker with content: \"\" to each slide. Chrome creates one dot per slide and fills :target-current for the one in view." },
      { title: "Turn on the generated arrows", text: "Style ::scroll-button(inline-start) and (inline-end). Put the spoken name after a slash in content, as in content: \"→\" / \"Next slide\"." },
      { title: "Pin the arrows to the track", text: "Name the list with anchor-name: --nc, then use position-anchor and top: anchor(center) so the buttons sit over the edges without a wrapper." },
      { title: "Pause on hover (optional autoplay)", text: "With data-autoplay on the list the carousel advances itself. Hover or focus it and a Paused pill appears and the timer stops; leave and it carries on. Delete the attribute for manual only." },
      { title: "Keep the fallback script", text: "It tests CSS.supports for ::scroll-button and, only if that fails, reveals two ordinary buttons that call scrollBy by one container width." },
      { title: "Show more than one slide", text: "Change flex: 0 0 100% to 0 0 calc(50% - 8px) for two slides at a time and keep scroll-snap-align on each." },
    ] },
    features: [
      { title: 'Generated dots', text: `One ::scroll-marker per slide, with no markup for the indicators.` },
      { title: 'Generated arrows', text: `::scroll-button previous and next that disable at the ends.` },
      { title: 'Active-dot styling', text: `:target-current stretches the current dot into a pill.` },
      { title: 'Accessible names', text: `The content alt text gives each arrow a spoken label.` },
      { title: 'Scroll snap motion', text: `Swipe, wheel, keys and trackpad work with no event handlers.` },
      { title: 'Anchor-positioned controls', text: `Arrows are pinned to the track with position-anchor, not wrapper hacks.` },
      { title: 'Feature-detected fallback', text: `Two buttons appear only where CSS.supports fails.` },
      { title: 'Autoplay that pauses', text: `Optional timer stops on hover, focus, touch and hidden tabs, with a Paused pill.` },
      { title: 'Scroll-driven effects', text: `Slides fade and scale as they enter view with animation-timeline: view().` },
      { title: 'Reduced motion', text: `Smooth scrolling and dot transitions switch off for users who ask.` },
    ],
    useCases: [
      { title: 'Content-site feature rows', text: 'Add a swipeable strip of featured articles or destinations to a blog or travel page without shipping a slider library or its bundle weight.' },
      { title: 'Product and testimonial strips', text: 'Show reviews or product cards that scroll sideways on a phone, with dots that tell shoppers how many there are and where they are.' },
      { title: 'Performance-budget projects', text: 'Replace a 30 KB carousel package on a site judged on Core Web Vitals; the controls cost a few lines of CSS and no main-thread work.' },
      { title: "Photo and itinerary strips", text: "On a holiday or estate-agent page, let visitors swipe through five or six photos or trip days, with dots showing how many are left, and no gallery plugin to keep updated." },
    ],
    faqs: [
      { q: 'Which browsers support ::scroll-marker and ::scroll-button?', a: `Chromium browsers from version 135 (Chrome and Edge). Safari and Firefox do not support them yet, which is why the snippet includes a feature test and a two-button fallback. Snapping and swiping work in every browser regardless.` },
      { q: 'Do I need any JavaScript?', a: `Not in supporting browsers. The script only checks CSS.supports and, if the pseudo-elements are missing, reveals fallback buttons. You can delete it if you accept a plain swipe carousel without arrows in older browsers.` },
      { q: 'Is it accessible?', a: `The dots and arrows are real focusable controls generated by the browser, the arrows get spoken names from the content alt text, and the track is focusable for keyboard scrolling. Add a clear aria-label for the list and keep contrast high.` },
      { q: 'How do I show more than one slide?', a: `Change the slide's flex-basis from 100% to 50% or 33.33% (subtract the gap), and keep scroll-snap-align on each slide. The dots then represent each slide, so consider fewer slides or grouping them.` },
    ],
    aiPrompt: {
      paragraph: `Paste this snippet into an AI coding assistant and ask it to explain how ::scroll-marker, :target-current and ::scroll-button work and why the fallback is feature-detected. Useful follow-ups: show three slides at once on desktop, move the dots above the track, or change the autoplay interval and add a progress bar. Ask it to keep the alt text on the arrow content values.`,
      prompt: `Build a carousel with no JavaScript carousel logic, using the CSS scroll-marker and scroll-button features, in plain HTML and CSS plus a tiny feature-detect script.

Requirements:
- A ul with five full-width slides (gradient cards with a number, heading and sentence) in a flex row with scroll-snap-type x mandatory, snap-align center, hidden scrollbar and overscroll-behavior-x contain. Make the list focusable and give it an aria-label.
- On the scroll container set scroll-marker-group: after and style ::scroll-marker-group as a centred flex row. Give each slide a ::scroll-marker (content '') as a small dot, and use :target-current to stretch the active dot into a wider pill with a transition.
- Add ::scroll-button(inline-start) and ::scroll-button(inline-end) with arrow content plus a slash alt text ("Previous slide", "Next slide"), round styling, :hover, :disabled, and anchor positioning (anchor-name on the track, position-anchor and top: anchor(center)) so they sit over the left and right edges.
- Script: if CSS.supports('selector(::scroll-button(*))') is false, unhide two normal fallback buttons that call scrollBy by one container width; otherwise show a note that the controls are native.
- Slides fade and scale as they scroll into view using animation-timeline: view(inline) inside @supports.
- Optional autoplay via a data-autoplay millisecond attribute: advance one page per interval, loop to the start, pause on mouseenter, focusin and touch, pause while document.hidden, show a Paused pill, and never run under prefers-reduced-motion.
- Respect prefers-reduced-motion and work at phone width.`,
    },
  },
};

export default cssNativeCarouselScrollMarkers;
