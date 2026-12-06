'use client';
import { useState, useRef, useEffect, useLayoutEffect, useMemo, useCallback, useReducer } from 'react';
import s from './styles.module.css';
import ImageToolsTopNav from '@/components/ImageToolsTopNav';
import PlaygroundTopAd from '@/components/PlaygroundTopAd';

/* ─────────────────────────────────────────────────────────────
   Image Slicer: drag guides out of the rulers like in Photoshop (top ruler =
   horizontal guide, left ruler = vertical guide) and every cell between them
   becomes its own image. Everything runs in the browser.
───────────────────────────────────────────────────────────── */

const RULER = 22;          // ruler thickness, px
const PAD = 36;            // space around the image inside the workspace
const MIN_ZOOM = 0.02;
const MAX_ZOOM = 8;
const SNAP_PX = 6;         // screen pixels within which a guide snaps to the image centre
const MAX_PREVIEWS = 120;  // slice cards rendered below the canvas
const EMPTY = { v: [], h: [], gapX: 0, gapY: 0 };

// Guide ids: a counter plus a random prefix per module load, so ids stay unique even after a hot reload
// resets the counter while guides from before are still on screen (React would report duplicate keys).
const ID_PREFIX = Math.random().toString(36).slice(2, 8);
let uid = 0;
const nid = () => `${ID_PREFIX}-${++uid}`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmtBytes = n => (n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(2) + ' MB');
const mimeToExt = m => (m === 'image/jpeg' ? 'jpg' : m === 'image/webp' ? 'webp' : 'png');

/** Split one axis into segments. Each guide removes `gap` px centred on itself. */
function segments(guides, size, gap) {
  const pts = [...new Set(guides.map(g => Math.round(g.pos)))].filter(p => p > 0 && p < size).sort((a, b) => a - b);
  const edges = [0, ...pts, size];
  const out = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const a = Math.round(edges[i] + (i > 0 ? gap / 2 : 0));
    const b = Math.round(edges[i + 1] - (i + 1 < edges.length - 1 ? gap / 2 : 0));
    if (b - a >= 1) out.push({ start: a, size: b - a });
  }
  return out;
}

/** Guide positions for an equal grid, accounting for the gap that each guide removes. */
function gridPositions(count, size, gap) {
  if (count < 2) return [];
  const cell = (size - (count - 1) * gap) / count;
  if (cell < 1) return [];
  const out = [];
  for (let i = 1; i < count; i++) out.push(Math.round(i * cell + (i - 0.5) * gap));
  return out;
}

/** Ruler tick spacing: a labelled tick roughly every 60+ screen px, minor ticks between. */
function rulerSteps(zoom) {
  const majors = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000];
  const major = majors.find(m => m * zoom >= 60) || 20000;
  let div = 1;
  for (const d of [10, 5, 4, 2]) {
    if (major % d === 0 && (major / d) * zoom >= 5) { div = d; break; }
  }
  return { major, minor: major / div, div };
}

function drawRuler(cv, axis, o) {
  if (!cv) return;
  const dpr = window.devicePixelRatio || 1;
  const cw = cv.clientWidth, ch = cv.clientHeight;
  if (!cw || !ch) return;
  if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) {
    cv.width = Math.round(cw * dpr);
    cv.height = Math.round(ch * dpr);
  }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const len = axis === 'x' ? cw : ch;
  const thick = axis === 'x' ? ch : cw;
  ctx.fillStyle = '#232835';
  ctx.fillRect(0, 0, cw, ch);
  if (!o.size) return;

  const toScreen = v => o.off + v * o.zoom - o.scroll;
  // Image extent band
  const a = clamp(toScreen(0), 0, len), b = clamp(toScreen(o.size), 0, len);
  ctx.fillStyle = '#2f3647';
  if (axis === 'x') ctx.fillRect(a, 0, b - a, ch); else ctx.fillRect(0, a, cw, b - a);

  const { major, minor, div } = rulerSteps(o.zoom);
  const startK = Math.floor((o.scroll - o.off) / o.zoom / minor) - 1;
  const endV = (len + o.scroll - o.off) / o.zoom;
  ctx.strokeStyle = '#7d879c';
  ctx.fillStyle = '#aeb6c8';
  ctx.font = '10px system-ui, sans-serif';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let k = startK; k * minor <= endV + minor; k++) {
    const v = k * minor;
    const p = Math.round(toScreen(v)) + 0.5;
    if (p < -1 || p > len + 1) continue;
    const isMajor = ((k % div) + div) % div === 0;
    const isHalf = !isMajor && div % 2 === 0 && ((k % (div / 2)) + div / 2) % (div / 2) === 0;
    const t = isMajor ? thick - 2 : isHalf ? thick * 0.45 : thick * 0.28;
    if (axis === 'x') { ctx.moveTo(p, ch); ctx.lineTo(p, ch - t); } else { ctx.moveTo(cw, p); ctx.lineTo(cw - t, p); }
    if (isMajor) {
      const label = String(Math.round(v));
      if (axis === 'x') {
        ctx.textAlign = 'left';
        ctx.fillText(label, p + 3, 10);
      } else {
        ctx.save();
        ctx.translate(10, p + 3);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'right';
        ctx.fillText(label, 0, 0);
        ctx.restore();
      }
    }
  }
  ctx.stroke();

  // Guide markers
  ctx.fillStyle = '#38bdf8';
  for (const g of o.guides) {
    const p = toScreen(g.pos);
    if (p < -4 || p > len + 4) continue;
    ctx.beginPath();
    if (axis === 'x') { ctx.moveTo(p - 4, ch); ctx.lineTo(p + 4, ch); ctx.lineTo(p, ch - 6); }
    else { ctx.moveTo(cw, p - 4); ctx.lineTo(cw, p + 4); ctx.lineTo(cw - 6, p); }
    ctx.fill();
  }
  // Pointer position
  if (o.mark != null) {
    const p = Math.round(toScreen(o.mark)) + 0.5;
    ctx.strokeStyle = '#f472b6';
    ctx.beginPath();
    if (axis === 'x') { ctx.moveTo(p, 0); ctx.lineTo(p, ch); } else { ctx.moveTo(0, p); ctx.lineTo(cw, p); }
    ctx.stroke();
  }
  // Inner edge line
  ctx.strokeStyle = '#3a4152';
  ctx.beginPath();
  if (axis === 'x') { ctx.moveTo(0, ch - 0.5); ctx.lineTo(cw, ch - 0.5); } else { ctx.moveTo(cw - 0.5, 0); ctx.lineTo(cw - 0.5, ch); }
  ctx.stroke();
}

/** A built-in test picture so the tool can be tried without a file. */
function makeSample() {
  return new Promise(resolve => {
    const W = 1200, H = 1200;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0ea5e9'); g.addColorStop(0.5, '#6366f1'); g.addColorStop(1, '#ec4899');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,0.9)';
    x.beginPath(); x.arc(860, 300, 150, 0, Math.PI * 2); x.fill();
    const hills = [['rgba(15,23,42,0.35)', 760], ['rgba(15,23,42,0.55)', 880], ['rgba(15,23,42,0.8)', 1000]];
    hills.forEach(([col, base], i) => {
      x.fillStyle = col; x.beginPath(); x.moveTo(0, H); x.lineTo(0, base);
      for (let px = 0; px <= W; px += 100) x.lineTo(px, base - 80 - Math.sin(px / 170 + i * 2) * 70 - (i === 0 ? 90 : 0));
      x.lineTo(W, H); x.closePath(); x.fill();
    });
    x.fillStyle = '#fff';
    x.font = 'bold 92px system-ui, sans-serif';
    x.textAlign = 'center';
    x.fillText('SLICE ME', W / 2, 560);
    x.font = '36px system-ui, sans-serif';
    x.fillText('1200 × 1200 sample', W / 2, 620);
    c.toBlob(b => resolve(new File([b], 'sample.png', { type: 'image/png' })), 'image/png');
  });
}

function sliceBlob(img, sl, mime, quality) {
  return new Promise(resolve => {
    const c = document.createElement('canvas');
    c.width = sl.w; c.height = sl.h;
    const ctx = c.getContext('2d');
    if (mime === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, sl.w, sl.h); }
    ctx.drawImage(img, sl.x, sl.y, sl.w, sl.h, 0, 0, sl.w, sl.h);
    c.toBlob(b => resolve(b), mime, mime === 'image/png' ? undefined : quality);
  });
}

function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** Guides + gaps with undo history. 'live' changes skip history (used while dragging). */
function historyReducer(st, a) {
  switch (a.type) {
    case 'live': return { ...st, layout: a.fn(st.layout) };
    case 'change': {
      const next = a.fn(st.layout);
      if (next === st.layout) return st;
      return { layout: next, past: [...st.past.slice(-99), st.layout], future: [] };
    }
    case 'mark': return { ...st, past: [...st.past.slice(-99), a.prev], future: [] };
    case 'undo':
      if (!st.past.length) return st;
      return { layout: st.past[st.past.length - 1], past: st.past.slice(0, -1), future: [st.layout, ...st.future].slice(0, 100) };
    case 'redo':
      if (!st.future.length) return st;
      return { layout: st.future[0], past: [...st.past.slice(-99), st.layout], future: st.future.slice(1) };
    case 'load': return { layout: EMPTY, past: [], future: [] };
    default: return st;
  }
}

const PRESETS = [
  { group: 'Equal grid', items: [['2 columns', 2, 1], ['3 columns', 3, 1], ['2 rows', 1, 2], ['3 rows', 1, 3], ['2 × 2', 2, 2], ['3 × 3', 3, 3], ['4 × 4', 4, 4]] },
  { group: 'Instagram grid', items: [['3 × 1', 3, 1, 'insta'], ['3 × 2', 3, 2, 'insta'], ['3 × 3', 3, 3, 'insta']] },
  { group: 'Swipe carousel', items: [['2 slides', 2, 1], ['3 slides', 3, 1], ['4 slides', 4, 1], ['5 slides', 5, 1]] },
];

export default function ImageSlicerTool() {
  const [img, setImg] = useState(null);        // { url, el, w, h, name, type, bytes }
  const [hist, dispatch] = useReducer(historyReducer, { layout: EMPTY, past: [], future: [] });
  const layout = hist.layout; // guides + gaps (one undo step = one layout)
  const [selected, setSelected] = useState(null); // { axis: 'v'|'h', id }
  const [zoom, setZoom] = useState(1);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const [scroll, setScroll] = useState({ x: 0, y: 0 });
  const [hover, setHover] = useState(null);       // image coords of the pointer
  const [dragTip, setDragTip] = useState(null);   // { x, y, text, remove }
  // Quick add: rest the pointer on the image and a small + appears; it opens a Horizontal / Vertical cut menu
  const [quick, setQuick] = useState(null);        // { x, y (image px), cx, cy (client px), open }
  const [quickPreview, setQuickPreview] = useState(null); // 'h' | 'v' | 'both' while a menu item is hovered
  const [showSizes, setShowSizes] = useState(true);
  const [hoverSlice, setHoverSlice] = useState(-1);
  const [dropping, setDropping] = useState(false);
  const [error, setError] = useState('');

  const [gridCols, setGridCols] = useState(3);
  const [gridRows, setGridRows] = useState(2);
  const [everyPx, setEveryPx] = useState(300);
  const [addX, setAddX] = useState('');
  const [addY, setAddY] = useState('');
  const [format, setFormat] = useState('original');
  const [quality, setQuality] = useState(92);
  const [naming, setNaming] = useState('rc');
  const [htmlPrefix, setHtmlPrefix] = useState('images/');
  const [busy, setBusy] = useState('');
  const [copied, setCopied] = useState(false);
  const [instaNote, setInstaNote] = useState(false);
  const [slicesOpen, setSlicesOpen] = useState(false);

  const fileRef = useRef(null);
  const vpRef = useRef(null);
  const topRef = useRef(null);
  const leftRef = useRef(null);
  const anchorRef = useRef(null);  // keep a point under the cursor while zooming
  const fitPending = useRef(false);
  // Stays true until the user zooms by hand: the image then re-fits whenever the canvas changes size
  // (the toolbar and ad appear after an image loads, which made the first fit too tall)
  const autoFit = useRef(true);

  /* ── Geometry ── */
  const W = img?.w || 0, H = img?.h || 0;
  const stageW = W * zoom, stageH = H * zoom;
  const contentW = Math.max(vp.w, stageW + PAD * 2);
  const contentH = Math.max(vp.h, stageH + PAD * 2);
  const offX = (contentW - stageW) / 2;
  const offY = (contentH - stageH) / 2;

  // Latest values for window-level pointer handlers
  const quickRef = useRef(null);
  quickRef.current = quick;
  const restTimer = useRef(null);
  const draggingRef = useRef(false);
  const tapRef = useRef(null);
  useEffect(() => () => clearTimeout(restTimer.current), []);
  const live = useRef({});
  live.current = { zoom, offX, offY, W, H, layout };

  /* ── Slices ── */
  const cols = useMemo(() => (W ? segments(layout.v, W, layout.gapX) : []), [layout.v, layout.gapX, W]);
  const rows = useMemo(() => (H ? segments(layout.h, H, layout.gapY) : []), [layout.h, layout.gapY, H]);
  const slices = useMemo(() => {
    const out = [];
    rows.forEach((r, ri) => cols.forEach((c, ci) => out.push({ row: ri, col: ci, x: c.start, y: r.start, w: c.size, h: r.size })));
    return out;
  }, [rows, cols]);

  const outMime = format === 'png' ? 'image/png' : format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp'
    : (img?.type === 'image/jpeg' || img?.type === 'image/webp' ? img.type : 'image/png');
  const base = (img?.name || 'image').replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'image';
  const pad = String(slices.length).length < 2 ? 2 : String(slices.length).length;
  const nameFor = useCallback((sl, i, ext) => {
    if (naming === 'seq') return `${base}_${String(i + 1).padStart(pad, '0')}.${ext}`;
    if (naming === 'insta') return `${base}_post-${String(slices.length - i).padStart(pad, '0')}.${ext}`;
    return `${base}_r${sl.row + 1}_c${sl.col + 1}.${ext}`;
  }, [naming, base, pad, slices.length]);

  /* ── History ── */
  const setLive = useCallback(fn => dispatch({ type: 'live', fn }), []);
  const change = useCallback(fn => dispatch({ type: 'change', fn }), []);
  const commit = useCallback(next => dispatch({ type: 'change', fn: () => next }), []);
  const undo = useCallback(() => { dispatch({ type: 'undo' }); setSelected(null); }, []);
  const redo = useCallback(() => { dispatch({ type: 'redo' }); setSelected(null); }, []);

  /* ── Loading ── */
  const loadFile = useCallback(file => {
    if (!file) return;
    if (!/^image\//.test(file.type)) { setError('That file is not an image. Use JPG, PNG, WebP, GIF or BMP.'); return; }
    setError('');
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => {
      setImg(prev => { if (prev?.url) URL.revokeObjectURL(prev.url); return { url, el, w: el.naturalWidth, h: el.naturalHeight, name: file.name || 'pasted-image.png', type: file.type, bytes: file.size }; });
      dispatch({ type: 'load' }); setSelected(null); setInstaNote(false);
      fitPending.current = true;
    };
    el.onerror = () => { URL.revokeObjectURL(url); setError('This image could not be opened. Try saving it as PNG or JPG first.'); };
    el.src = url;
  }, []);

  const removeImage = () => {
    if (img?.url) URL.revokeObjectURL(img.url);
    setImg(null); dispatch({ type: 'load' }); setSelected(null);
  };

  // Paste an image from the clipboard
  useEffect(() => {
    const onPaste = e => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const item = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/'));
      if (item) { e.preventDefault(); loadFile(item.getAsFile()); }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [loadFile]);

  /* ── Viewport size and scroll ── */
  useEffect(() => {
    const el = vpRef.current;
    if (!el) return undefined;
    const measure = () => setVp({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [img]);

  const fitZoom = useCallback(() => {
    if (!W || !vp.w) return 1;
    return clamp(Math.min((vp.w - PAD * 2) / W, (vp.h - PAD * 2) / H, 1), MIN_ZOOM, MAX_ZOOM);
  }, [W, H, vp.w, vp.h]);

  useEffect(() => {
    if (!W || !vp.w) return;
    if (fitPending.current || autoFit.current) {
      if (fitPending.current) autoFit.current = true;
      fitPending.current = false;
      setZoom(fitZoom());
      if (vpRef.current) { vpRef.current.scrollLeft = 0; vpRef.current.scrollTop = 0; }
    }
  }, [W, vp.w, vp.h, fitZoom]);

  const zoomTo = useCallback((z, clientX, clientY) => {
    const el = vpRef.current;
    const nz = clamp(z, MIN_ZOOM, MAX_ZOOM);
    autoFit.current = false;
    if (el) {
      const r = el.getBoundingClientRect();
      const sx = clientX == null ? el.clientWidth / 2 : clientX - r.left;
      const sy = clientY == null ? el.clientHeight / 2 : clientY - r.top;
      const { offX: ox, offY: oy, zoom: oz } = live.current;
      anchorRef.current = { ix: (sx + el.scrollLeft - ox) / oz, iy: (sy + el.scrollTop - oy) / oz, sx, sy };
    }
    setZoom(nz);
  }, []);

  useLayoutEffect(() => {
    const a = anchorRef.current, el = vpRef.current;
    if (!a || !el) return;
    anchorRef.current = null;
    el.scrollLeft = offX + a.ix * zoom - a.sx;
    el.scrollTop = offY + a.iy * zoom - a.sy;
    setScroll({ x: el.scrollLeft, y: el.scrollTop });
  }, [zoom, offX, offY]);

  // Ctrl / Cmd + wheel zooms around the pointer
  useEffect(() => {
    const el = vpRef.current;
    if (!el) return undefined;
    const onWheel = e => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomTo(live.current.zoom * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [img, zoomTo]);

  /* ── Rulers ── */
  // Layout effect: the rulers (and their guide markers) are drawn before the browser paints, in the same frame as
  // the guide line. A plain effect ran after the paint, so the ruler arrows trailed one frame behind a dragged line.
  useLayoutEffect(() => {
    drawRuler(topRef.current, 'x', { zoom, off: offX, scroll: scroll.x, size: W, guides: layout.v, mark: hover?.x ?? null });
    drawRuler(leftRef.current, 'y', { zoom, off: offY, scroll: scroll.y, size: H, guides: layout.h, mark: hover?.y ?? null });
  }, [zoom, offX, offY, scroll, W, H, layout.v, layout.h, hover, vp]);

  /* ── Dragging guides ── */
  const posFrom = (e, axis) => {
    const el = vpRef.current;
    const r = el.getBoundingClientRect();
    const { zoom: z, offX: ox, offY: oy } = live.current;
    return axis === 'v' ? (e.clientX - r.left + el.scrollLeft - ox) / z : (e.clientY - r.top + el.scrollTop - oy) / z;
  };

  const startDrag = (e, axis, existingId) => {
    if (!img || e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();
    const snapshot = live.current.layout;
    const id = existingId ?? nid();
    const isNew = existingId == null;
    draggingRef.current = true;
    clearTimeout(restTimer.current);
    setQuick(null); setQuickPreview(null);
    const before = isNew ? null : snapshot[axis].find(g => g.id === id)?.pos;
    if (isNew) setLive(l => ({ ...l, [axis]: [...l[axis], { id, pos: NaN }] }));
    setSelected({ axis, id });

    let lastPos = before;
    let removing = false;
    const move = ev => {
      const { W: iw, H: ih, zoom: z } = live.current;
      const size = axis === 'v' ? iw : ih;
      let p = posFrom(ev, axis);
      if (Math.abs(p - size / 2) * z <= SNAP_PX) p = size / 2;
      p = Math.round(p);
      const r = vpRef.current.getBoundingClientRect();
      // Dropped back onto a ruler (either one) removes the guide, as in Photoshop
      const overRuler = ev.clientY < r.top || ev.clientX < r.left;
      removing = overRuler || p <= 0 || p >= size;
      lastPos = p;
      setLive(l => ({ ...l, [axis]: l[axis].map(g => (g.id === id ? { ...g, pos: p } : g)) }));
      setDragTip({ x: ev.clientX, y: ev.clientY, text: removing ? (isNew ? 'Release to cancel' : 'Release to remove') : `${axis === 'v' ? 'X' : 'Y'}: ${p}px`, remove: removing });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      draggingRef.current = false;
      setDragTip(null);
      if (removing || lastPos == null || Number.isNaN(lastPos)) {
        setLive(l => ({ ...l, [axis]: l[axis].filter(g => g.id !== id) }));
        setSelected(null);
        if (!isNew) dispatch({ type: 'mark', prev: snapshot });
        return;
      }
      if (isNew || lastPos !== before) dispatch({ type: 'mark', prev: snapshot });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    move(e);
  };

  /* ── Guide editing ── */
  const removeGuide = useCallback((axis, id) => {
    change(l => ({ ...l, [axis]: l[axis].filter(g => g.id !== id) }));
    setSelected(sel => (sel?.id === id ? null : sel));
  }, [change]);

  const setGuidePos = (axis, id, value) => {
    const size = axis === 'v' ? W : H;
    const p = Math.round(Number(value));
    if (!Number.isFinite(p)) return;
    if (p <= 0 || p >= size) { removeGuide(axis, id); return; }
    change(l => (l[axis].some(g => g.id === id && g.pos === p) ? l : { ...l, [axis]: l[axis].map(g => (g.id === id ? { ...g, pos: p } : g)) }));
  };

  const addGuide = (axis, value) => {
    const size = axis === 'v' ? W : H;
    const p = Math.round(Number(value));
    if (!Number.isFinite(p) || p <= 0 || p >= size) { setError(`Enter a position between 1 and ${size - 1} px.`); return false; }
    setError('');
    const id = nid();
    change(l => ({ ...l, [axis]: [...l[axis], { id, pos: p }] }));
    setSelected({ axis, id });
    return true;
  };

  const applyGrid = (c, r, insta = false) => {
    if (!img) return;
    const v = gridPositions(clamp(Math.round(c) || 1, 1, 100), W, layout.gapX).map(pos => ({ id: nid(), pos }));
    const h = gridPositions(clamp(Math.round(r) || 1, 1, 100), H, layout.gapY).map(pos => ({ id: nid(), pos }));
    commit({ ...layout, v, h });
    setGridCols(c); setGridRows(r);
    setSelected(null);
    setInstaNote(insta);
    if (insta) setNaming('insta');
  };

  const applyEvery = axis => {
    const n = Math.round(Number(everyPx));
    const size = axis === 'v' ? W : H;
    if (!img || !Number.isFinite(n) || n < 1) return;
    if (size / n > 200) { setError('That would make more than 200 cuts. Use a larger number.'); return; }
    setError('');
    const list = [];
    for (let p = n; p < size; p += n) list.push({ id: nid(), pos: p });
    commit({ ...layout, [axis]: list });
    setSelected(null);
  };

  const setGap = (key, value) => {
    const n = clamp(Math.round(Number(value)) || 0, 0, 500);
    if (n === layout[key]) return;
    commit({ ...layout, [key]: n });
  };

  const resetAll = () => {
    if (!layout.v.length && !layout.h.length && !layout.gapX && !layout.gapY) return;
    commit(EMPTY);
    setSelected(null);
    setInstaNote(false);
  };

  /* ── Keyboard ── */
  useEffect(() => {
    if (!img) return undefined;
    const onKey = e => {
      if (slicesOpen) { if (e.key === 'Escape') setSlicesOpen(false); return; }
      if (e.key === 'Escape' && quickRef.current) { setQuick(null); setQuickPreview(null); return; }
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
      if (!selected) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeGuide(selected.axis, selected.id); return; }
      if (e.key === 'Escape') { setSelected(null); return; }
      const step = e.shiftKey ? 10 : 1;
      const dir = selected.axis === 'v'
        ? (e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0)
        : (e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0);
      if (!dir) return;
      e.preventDefault();
      const size = selected.axis === 'v' ? W : H;
      change(l => ({ ...l, [selected.axis]: l[selected.axis].map(g => (g.id === selected.id ? { ...g, pos: clamp(g.pos + dir * step, 1, size - 1) } : g)) }));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [img, selected, undo, redo, removeGuide, change, W, H, slicesOpen]);

  /* ── Export ── */
  const downloadOne = async (sl, i) => {
    const blob = await sliceBlob(img.el, sl, outMime, quality / 100);
    if (!blob) { setError('Your browser could not create this slice.'); return; }
    saveBlob(blob, nameFor(sl, i, mimeToExt(blob.type)));
  };

  const downloadAll = async () => {
    if (!slices.length || busy) return;
    setError('');
    try {
      setBusy('Loading…');
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      for (let i = 0; i < slices.length; i++) {
        setBusy(`Slicing ${i + 1} / ${slices.length}`);
        const blob = await sliceBlob(img.el, slices[i], outMime, quality / 100);
        if (blob) zip.file(nameFor(slices[i], i, mimeToExt(blob.type)), blob);
      }
      setBusy('Zipping…');
      const out = await zip.generateAsync({ type: 'blob' });
      saveBlob(out, `${base}-slices.zip`);
    } catch (err) {
      setError('The ZIP could not be created: ' + (err?.message || err));
    } finally {
      setBusy('');
    }
  };

  const emailHtml = useMemo(() => {
    if (!slices.length) return '';
    const ext = mimeToExt(outMime);
    const single = cols.length === 1;
    const lines = [`<table role="presentation" width="${W}" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${single ? `width:100%;max-width:${W}px;` : ''}">`];
    rows.forEach((r, ri) => {
      lines.push('  <tr>');
      cols.forEach((c, ci) => {
        const i = ri * cols.length + ci;
        const sl = slices[i];
        const style = single ? 'display:block;border:0;width:100%;max-width:' + sl.w + 'px;height:auto;' : 'display:block;border:0;';
        lines.push(`    <td style="padding:0;"${single ? '' : ` width="${sl.w}"`}><img src="${htmlPrefix}${nameFor(sl, i, ext)}" width="${sl.w}" height="${sl.h}" alt="" style="${style}"></td>`);
      });
      lines.push('  </tr>');
    });
    lines.push('</table>');
    return lines.join('\n');
  }, [slices, rows, cols, W, htmlPrefix, nameFor, outMime]);

  const copyHtml = async () => {
    try { await navigator.clipboard.writeText(emailHtml); setCopied(true); setTimeout(() => setCopied(false), 1500); }
    catch { setError('Copy failed. Select the code and copy it by hand.'); }
  };

  /* ── Render helpers ── */
  const guideList = axis => [...layout[axis]].filter(g => !Number.isNaN(g.pos)).sort((a, b) => a.pos - b.pos);
  const onDrop = e => { e.preventDefault(); setDropping(false); loadFile(e.dataTransfer.files?.[0]); };
  const onVpMove = e => {
    if (!img) return;
    const x = posFrom(e, 'v'), y = posFrom(e, 'h');
    const inImg = x > 0 && x < W && y > 0 && y < H;
    setHover(x >= 0 && x <= W && y >= 0 && y <= H ? { x: Math.round(x), y: Math.round(y) } : null);
    // Quick-add +: appears where the mouse rests on the image, stays while the pointer is near it
    if (draggingRef.current || e.pointerType !== 'mouse') return;
    const q = quickRef.current;
    if (q?.open) return;
    if (q) {
      if (Math.hypot(e.clientX - q.cx, e.clientY - q.cy) <= 44) return;
      setQuick(null);
    }
    clearTimeout(restTimer.current);
    if (!inImg || e.buttons || e.target.closest?.('[role="separator"]')) return;
    const pt = { x: Math.round(x), y: Math.round(y), cx: e.clientX, cy: e.clientY, open: false };
    restTimer.current = setTimeout(() => setQuick(pt), 450);
  };
  // Touch: no hover, so a tap on the image opens the same menu straight away
  const onVpDown = e => {
    if (e.target === e.currentTarget || e.target.dataset?.stage) {
      setSelected(null);
      if (quickRef.current) { setQuick(null); setQuickPreview(null); }
      tapRef.current = e.pointerType !== 'mouse' ? { cx: e.clientX, cy: e.clientY } : null;
    }
  };
  const onVpUp = e => {
    const t = tapRef.current;
    tapRef.current = null;
    if (!t || !img || Math.hypot(e.clientX - t.cx, e.clientY - t.cy) > 8) return;
    const x = posFrom(e, 'v'), y = posFrom(e, 'h');
    if (x > 0 && x < W && y > 0 && y < H) setQuick({ x: Math.round(x), y: Math.round(y), cx: e.clientX, cy: e.clientY, open: true });
  };
  const quickAdd = which => {
    const q = quickRef.current;
    if (!q) return;
    const add = [];
    if (which !== 'v' && q.y > 0 && q.y < H) add.push(['h', q.y]);
    if (which !== 'h' && q.x > 0 && q.x < W) add.push(['v', q.x]);
    if (add.length) {
      const ids = add.map(() => nid());
      change(l => {
        const next = { ...l };
        add.forEach(([axis, pos], i) => { next[axis] = [...next[axis], { id: ids[i], pos }]; });
        return next;
      });
      setSelected({ axis: add[0][0], id: ids[0] });
    }
    setQuick(null); setQuickPreview(null);
  };
  const thumbBox = 150;
  const previewCols = cols.length > 0 && cols.length <= 6 ? cols.length : 0;

  return (
    <div className={s.wrap}>
      <ImageToolsTopNav active="image-slicer" />
      <div className={s.body}>
        {/* ── Sidebar ── */}
        <aside className={s.side}>
          <div className={`${s.titleRow} ${s.sideTitle}`}>
            <img src="/icons/image-slicer.svg" alt="" width={28} height={28} className={s.logoIcon} />
            <span className={s.title}>Image <span className={s.accent}>Slicer</span></span>
            <span className={s.subtitle}>Online image splitter</span>
          </div>
          <div className={s.sideScroll}>

          <section className={s.panel}>
            <h2 className={s.panelTitle}>Image</h2>
            {img ? (
              <div className={s.fileInfo}>
                <div className={s.fileName} title={img.name}>{img.name}</div>
                <div className={s.fileMeta}>{W} × {H} px · {fmtBytes(img.bytes)}</div>
                <div className={s.btnRow}>
                  <button type="button" className={s.btn} onClick={() => fileRef.current?.click()}>Replace</button>
                  <button type="button" className={s.btn} onClick={removeImage}>Remove</button>
                </div>
              </div>
            ) : (
              <div className={s.btnCol}>
                <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={() => fileRef.current?.click()}>Upload image</button>
                <button type="button" className={s.btn} onClick={async () => loadFile(await makeSample())}>Try a sample image</button>
                <p className={s.hint}>JPG, PNG, WebP, GIF or BMP. You can also drop a file or paste with Ctrl+V.</p>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif" hidden onChange={e => { loadFile(e.target.files?.[0]); e.target.value = ''; }} />
          </section>

          {img && (
            <>
              <section className={s.panel}>
                <h2 className={s.panelTitle}>Presets</h2>
                {PRESETS.map(g => (
                  <div key={g.group} className={s.presetGroup}>
                    <span className={s.presetLabel}>{g.group}</span>
                    <div className={s.chips}>
                      {g.items.map(([label, c, r, kind]) => (
                        <button key={label} type="button" className={s.chip} onClick={() => applyGrid(c, r, kind === 'insta')}>{label}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </section>

              <section className={s.panel}>
                <h2 className={s.panelTitle}>Equal grid</h2>
                <div className={s.fieldGrid}>
                  <label className={s.field}><span>Columns</span><input type="number" min="1" max="100" value={gridCols} onChange={e => setGridCols(e.target.value)} /></label>
                  <label className={s.field}><span>Rows</span><input type="number" min="1" max="100" value={gridRows} onChange={e => setGridRows(e.target.value)} /></label>
                  <label className={s.field}><span>Gap X (px)</span><input type="number" min="0" max="500" value={layout.gapX} onChange={e => setGap('gapX', e.target.value)} /></label>
                  <label className={s.field}><span>Gap Y (px)</span><input type="number" min="0" max="500" value={layout.gapY} onChange={e => setGap('gapY', e.target.value)} /></label>
                </div>
                <button type="button" className={`${s.btn} ${s.btnPrimary} ${s.btnFull}`} onClick={() => applyGrid(Number(gridCols), Number(gridRows))}>Apply {gridCols || 1} × {gridRows || 1} grid</button>
                <p className={s.hint}>A gap cuts that many pixels out at each guide, for collages with white borders between pictures.</p>
              </section>

              <section className={s.panel}>
                <h2 className={s.panelTitle}>Cut every N pixels</h2>
                <div className={s.inline}>
                  <input type="number" min="1" value={everyPx} onChange={e => setEveryPx(e.target.value)} aria-label="Slice size in pixels" />
                  <span>px</span>
                  <button type="button" className={s.btn} onClick={() => applyEvery('h')}>Rows</button>
                  <button type="button" className={s.btn} onClick={() => applyEvery('v')}>Columns</button>
                </div>
                <p className={s.hint}>For long email banners and landing pages: Rows cuts the height into {everyPx || 'N'} px strips.</p>
              </section>

              <section className={s.panel}>
                <h2 className={s.panelTitle}>Guides <span className={s.count}>{layout.v.length + layout.h.length}</span></h2>
                <div className={s.inline}>
                  <input type="number" placeholder="X px" value={addX} onChange={e => setAddX(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && addGuide('v', addX)) setAddX(''); }} aria-label="Vertical guide position in pixels" />
                  <button type="button" className={s.btn} onClick={() => { if (addGuide('v', addX)) setAddX(''); }}>Add vertical</button>
                </div>
                <div className={s.inline}>
                  <input type="number" placeholder="Y px" value={addY} onChange={e => setAddY(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && addGuide('h', addY)) setAddY(''); }} aria-label="Horizontal guide position in pixels" />
                  <button type="button" className={s.btn} onClick={() => { if (addGuide('h', addY)) setAddY(''); }}>Add horizontal</button>
                </div>
                {['v', 'h'].map(axis => guideList(axis).length > 0 && (
                  <div key={axis} className={s.guideGroup}>
                    <span className={s.presetLabel}>{axis === 'v' ? 'Vertical (X)' : 'Horizontal (Y)'}</span>
                    {guideList(axis).map(g => (
                      <div key={axis + g.id} className={`${s.guideRow} ${selected?.id === g.id ? s.guideRowOn : ''}`} onClick={() => setSelected({ axis, id: g.id })}>
                        <span className={s.guideIcon} aria-hidden="true">{axis === 'v' ? '┃' : '━'}</span>
                        <input
                          key={g.pos}
                          type="number"
                          defaultValue={g.pos}
                          aria-label={`${axis === 'v' ? 'Vertical' : 'Horizontal'} guide position`}
                          onBlur={e => setGuidePos(axis, g.id, e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                        />
                        <span className={s.unit}>px</span>
                        <button type="button" className={s.iconBtn} onClick={ev => { ev.stopPropagation(); removeGuide(axis, g.id); }} aria-label="Remove guide" title="Remove guide">✕</button>
                      </div>
                    ))}
                  </div>
                ))}
                {!layout.v.length && !layout.h.length && <p className={s.hint}>Drag down from the top ruler for a horizontal cut and right from the left ruler for a vertical cut, as in Photoshop. Drag a guide back onto a ruler to remove it.</p>}
              </section>

              <section className={s.panel}>
                <h2 className={s.panelTitle}>Export</h2>
                <label className={s.field}>
                  <span>Format</span>
                  <select value={format} onChange={e => setFormat(e.target.value)}>
                    <option value="original">Same as original ({mimeToExt(img.type === 'image/jpeg' || img.type === 'image/webp' ? img.type : 'image/png').toUpperCase()})</option>
                    <option value="png">PNG (lossless)</option>
                    <option value="jpeg">JPEG</option>
                    <option value="webp">WebP</option>
                  </select>
                </label>
                {outMime !== 'image/png' && (
                  <label className={s.field}>
                    <span>Quality {quality}%</span>
                    <input type="range" min="40" max="100" value={quality} onChange={e => setQuality(Number(e.target.value))} />
                  </label>
                )}
                <label className={s.field}>
                  <span>File names</span>
                  <select value={naming} onChange={e => setNaming(e.target.value)}>
                    <option value="rc">Row and column ({base}_r1_c2)</option>
                    <option value="seq">Numbered left to right ({base}_01)</option>
                    <option value="insta">Instagram posting order ({base}_post-01)</option>
                  </select>
                </label>
                <button type="button" className={`${s.btn} ${s.btnPrimary} ${s.btnFull}`} onClick={downloadAll} disabled={!slices.length || !!busy}>
                  {busy || `Download all ${slices.length} as ZIP`}
                </button>
              </section>
            </>
          )}
          </div>
        </aside>

        {/* ── Workspace ── */}
        <div className={s.main}>
          {/* Top leaderboard sits at the top of the right panel, sized to this column's width */}
          <PlaygroundTopAd />
          {img ? (
            <div className={s.toolbar}>
              <div className={s.tbGroup}>
                <button type="button" className={s.tbBtn} onClick={undo} disabled={!hist.past.length} title="Undo (Ctrl+Z)">↶ Undo</button>
                <button type="button" className={s.tbBtn} onClick={redo} disabled={!hist.future.length} title="Redo (Ctrl+Shift+Z)">↷ Redo</button>
                <button type="button" className={s.tbBtn} onClick={resetAll} title="Remove all guides and gaps">Reset</button>
              </div>
              <div className={s.tbGroup}>
                <button type="button" className={s.tbBtn} onClick={() => zoomTo(zoom / 1.25)} aria-label="Zoom out">−</button>
                <span className={s.zoomVal}>{Math.round(zoom * 100)}%</span>
                <button type="button" className={s.tbBtn} onClick={() => zoomTo(zoom * 1.25)} aria-label="Zoom in">+</button>
                <button type="button" className={s.tbBtn} onClick={() => { const el = vpRef.current; autoFit.current = true; setZoom(fitZoom()); if (el) { el.scrollLeft = 0; el.scrollTop = 0; } }}>Fit</button>
                <button type="button" className={s.tbBtn} onClick={() => zoomTo(1)}>100%</button>
              </div>
              <label className={s.toggle}><input type="checkbox" checked={showSizes} onChange={e => setShowSizes(e.target.checked)} /> Show sizes</label>
              <button type="button" className={s.summary} onClick={() => setSlicesOpen(true)} title="View and download the slices">
                <span>{slices.length} slice{slices.length === 1 ? '' : 's'} · {cols.length} × {rows.length}</span>
                <span className={s.summaryCta}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
                  View &amp; download
                </span>
              </button>
            </div>
          ) : null}


          <div className={s.editor}>
            <div className={s.corner} title={hover ? `${hover.x}, ${hover.y}` : ''}>{hover ? '⌖' : ''}</div>
            <canvas
              ref={topRef}
              className={`${s.ruler} ${s.rulerTop}`}
              onPointerDown={e => startDrag(e, 'h')}
              title={img ? 'Drag down to add a horizontal guide' : undefined}
            />
            <canvas
              ref={leftRef}
              className={`${s.ruler} ${s.rulerLeft}`}
              onPointerDown={e => startDrag(e, 'v')}
              title={img ? 'Drag right to add a vertical guide' : undefined}
            />
            <div
              ref={vpRef}
              className={`${s.viewport} ${dropping ? s.viewportDrop : ''}`}
              onScroll={e => setScroll({ x: e.currentTarget.scrollLeft, y: e.currentTarget.scrollTop })}
              onPointerMove={onVpMove}
              onPointerLeave={() => { setHover(null); clearTimeout(restTimer.current); if (quickRef.current && !quickRef.current.open) setQuick(null); }}
              onPointerDown={onVpDown}
              onPointerUp={onVpUp}
              onDragOver={e => { e.preventDefault(); setDropping(true); }}
              onDragLeave={() => setDropping(false)}
              onDrop={onDrop}
            >
              {!img ? (
                <div className={s.empty}>
                  <button type="button" className={s.dropZone} onClick={() => fileRef.current?.click()}>
                    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M3 12h18" strokeDasharray="2 2" /></svg>
                    <strong>Drop an image here or click to upload</strong>
                    <span>Then drag guides out of the rulers to cut it into pieces</span>
                  </button>
                  <button type="button" className={s.sampleLink} onClick={async () => loadFile(await makeSample())}>or try a sample image</button>
                </div>
              ) : (
                <div className={s.content} style={{ width: contentW, height: contentH }} data-stage="1">
                  <div className={s.stage} style={{ left: offX, top: offY, width: stageW, height: stageH }} data-stage="1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="Image being sliced" width={W} height={H} draggable={false} style={{ width: stageW, height: stageH }} data-stage="1" />
                    {/* Gap bands (the pixels cut out between slices) */}
                    {layout.gapX > 0 && layout.v.filter(g => g.pos > 0 && g.pos < W).map(g => (
                      <div key={'gx' + g.id} className={s.gapBand} style={{ left: (g.pos - layout.gapX / 2) * zoom, top: 0, width: layout.gapX * zoom, height: stageH }} />
                    ))}
                    {layout.gapY > 0 && layout.h.filter(g => g.pos > 0 && g.pos < H).map(g => (
                      <div key={'gy' + g.id} className={s.gapBand} style={{ top: (g.pos - layout.gapY / 2) * zoom, left: 0, height: layout.gapY * zoom, width: stageW }} />
                    ))}
                    {/* Slice labels */}
                    {slices.length <= 400 && slices.map((sl, i) => {
                      const w = sl.w * zoom, h = sl.h * zoom;
                      return (
                        <div key={i} className={`${s.cell} ${hoverSlice === i ? s.cellOn : ''}`} style={{ left: sl.x * zoom, top: sl.y * zoom, width: w, height: h }}>
                          {showSizes && w >= 34 && h >= 22 && (
                            <span className={s.cellLabel}>
                              <b>{i + 1}</b>{w >= 84 && h >= 40 ? <> {sl.w} × {sl.h}</> : null}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {/* Quick add: + at the rested pointer, menu with Horizontal / Vertical / Both, dashed preview of the choice */}
                  {quick && (() => {
                    const px = offX + quick.x * zoom, py = offY + quick.y * zoom;
                    const flipX = px - scroll.x > vp.w - 230, flipY = py - scroll.y > vp.h - 150;
                    return (
                      <>
                        {(quickPreview === 'h' || quickPreview === 'both') && <div className={`${s.quickLine} ${s.quickLineH}`} style={{ left: offX, top: py, width: stageW }} />}
                        {(quickPreview === 'v' || quickPreview === 'both') && <div className={`${s.quickLine} ${s.quickLineV}`} style={{ left: px, top: offY, height: stageH }} />}
                        <div className={s.quick} style={{ left: px, top: py }} onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()}>
                          <button
                            type="button"
                            className={s.quickPlus}
                            aria-label={`Add a cut line at ${quick.x}, ${quick.y}`}
                            aria-haspopup="menu"
                            aria-expanded={quick.open}
                            title="Add a cut line here"
                            onClick={() => setQuick(q => (q ? { ...q, open: !q.open } : q))}
                          >
                            {/* Drawn plus, so it sits exactly in the centre (a text "+" is offset by the font's own spacing) */}
                            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path className={s.edge} d="M6 1v10M1 6h10" strokeWidth="3.4" strokeLinecap="round" /><path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                          </button>
                          {quick.open && (
                            <div className={`${s.quickMenu} ${flipX ? s.quickFlipX : ''} ${flipY ? s.quickFlipY : ''}`} role="menu" onMouseLeave={() => setQuickPreview(null)}>
                              {[['h', 'Horizontal cut', `Y ${quick.y}`, '━'], ['v', 'Vertical cut', `X ${quick.x}`, '┃'], ['both', 'Both', `${quick.x}, ${quick.y}`, '╋']].map(([k, label, pos, icon], i) => (
                                <button
                                  key={k}
                                  type="button"
                                  role="menuitem"
                                  className={s.quickItem}
                                  autoFocus={i === 0}
                                  onMouseEnter={() => setQuickPreview(k)}
                                  onFocus={() => setQuickPreview(k)}
                                  onClick={() => quickAdd(k)}
                                >
                                  <span className={s.quickIcon} aria-hidden="true">{icon}</span>{label}<em>{pos} px</em>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    );
                  })()}
                  {/* Guides span the whole workspace, like in a design app */}
                  {layout.v.filter(g => !Number.isNaN(g.pos)).map(g => {
                    const out = g.pos <= 0 || g.pos >= W;
                    return (
                      <div
                        key={'v' + g.id}
                        className={`${s.guide} ${s.guideV} ${selected?.id === g.id ? s.guideSel : ''} ${out ? s.guideOut : ''}`}
                        style={{ left: offX + g.pos * zoom }}
                        onPointerDown={e => startDrag(e, 'v', g.id)}
                        onDoubleClick={() => removeGuide('v', g.id)}
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={`Vertical guide at ${g.pos} px`}
                        tabIndex={0}
                        onFocus={() => setSelected({ axis: 'v', id: g.id })}
                        title={`X ${g.pos}px · drag to move, double-click to remove`}
                      ><i /></div>
                    );
                  })}
                  {layout.h.filter(g => !Number.isNaN(g.pos)).map(g => {
                    const out = g.pos <= 0 || g.pos >= H;
                    return (
                      <div
                        key={'h' + g.id}
                        className={`${s.guide} ${s.guideH} ${selected?.id === g.id ? s.guideSel : ''} ${out ? s.guideOut : ''}`}
                        style={{ top: offY + g.pos * zoom }}
                        onPointerDown={e => startDrag(e, 'h', g.id)}
                        onDoubleClick={() => removeGuide('h', g.id)}
                        role="separator"
                        aria-orientation="horizontal"
                        aria-label={`Horizontal guide at ${g.pos} px`}
                        tabIndex={0}
                        onFocus={() => setSelected({ axis: 'h', id: g.id })}
                        title={`Y ${g.pos}px · drag to move, double-click to remove`}
                      ><i /></div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {error && <p className={s.error} role="alert">{error}</p>}

          {img && (
            <div className={s.keys}>
              <span><kbd>Ctrl</kbd>+<kbd>Z</kbd> undo</span>
              <span><kbd>Del</kbd> remove selected guide</span>
              <span><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> nudge 1 px (<kbd>Shift</kbd> 10 px)</span>
              <span><kbd>Ctrl</kbd>+scroll zoom</span>
              <span className={s.coords}>{hover ? `${hover.x}, ${hover.y} px` : ''}</span>
              <span className={s.privacy}>Runs in your browser · nothing is uploaded</span>
            </div>
          )}

          {/* ── Slice previews ── */}
          {img && slicesOpen && (
            <div className={s.modalBack} onClick={e => { if (e.target === e.currentTarget) setSlicesOpen(false); }}>
            <section className={`${s.slices} ${s.modal}`} role="dialog" aria-modal="true" aria-label="Slices">
              <div className={s.slicesHead}>
                <h2 className={s.panelTitle}>Slices <span className={s.count}>{slices.length}</span></h2>
                <div className={s.btnRow}>
                  <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={downloadAll} disabled={!slices.length || !!busy}>{busy || 'Download all (ZIP)'}</button>
                  <button type="button" className={s.btn} onClick={() => setSlicesOpen(false)} autoFocus aria-label="Close slices">✕ Close</button>
                </div>
              </div>
              {instaNote && (
                <p className={s.note}>
                  Instagram shows the newest post first, so upload <b>post-01</b> (the bottom-right tile) first and the top-left tile last.
                  The profile grid also crops each tile to a portrait shape, so keep important detail away from the left and right edges.
                </p>
              )}
              {slices.length === 1 && <p className={s.hint}>Add guides to cut the image. With no guides the whole picture is one slice.</p>}
              <div className={s.sliceGrid} style={previewCols ? { gridTemplateColumns: `repeat(${previewCols}, minmax(0, 1fr))` } : undefined}>
                {slices.slice(0, MAX_PREVIEWS).map((sl, i) => {
                  const k = Math.min(thumbBox / sl.w, thumbBox / sl.h);
                  return (
                    <div key={i} className={s.sliceCard} onMouseEnter={() => setHoverSlice(i)} onMouseLeave={() => setHoverSlice(-1)}>
                      <div className={s.thumbBox}>
                        <div
                          className={s.thumb}
                          style={{
                            width: Math.max(1, sl.w * k), height: Math.max(1, sl.h * k),
                            backgroundImage: `url(${img.url})`,
                            backgroundSize: `${W * k}px ${H * k}px`,
                            backgroundPosition: `${-sl.x * k}px ${-sl.y * k}px`,
                          }}
                          role="img"
                          aria-label={`Slice ${i + 1}, ${sl.w} by ${sl.h} pixels`}
                        />
                      </div>
                      <div className={s.sliceMeta}>
                        <span><b>{i + 1}</b> · {sl.w} × {sl.h}</span>
                        <button type="button" className={s.iconBtn} onClick={() => downloadOne(sl, i)} title={`Download ${nameFor(sl, i, mimeToExt(outMime))}`} aria-label={`Download slice ${i + 1}`}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {slices.length > MAX_PREVIEWS && <p className={s.hint}>Showing the first {MAX_PREVIEWS} of {slices.length} slices. The ZIP contains all of them.</p>}

              {slices.length > 1 && (
                <details className={s.htmlBox}>
                  <summary>HTML table for a sliced email</summary>
                  <div className={s.inline}>
                    <label className={s.prefix}>Image path <input type="text" value={htmlPrefix} onChange={e => setHtmlPrefix(e.target.value)} /></label>
                    <button type="button" className={s.btn} onClick={copyHtml}>{copied ? 'Copied' : 'Copy HTML'}</button>
                  </div>
                  <pre className={s.code}>{emailHtml}</pre>
                  <p className={s.hint}>Upload the slices to your email platform or server, set the path above to where they live, then wrap any image in a link if it should be clickable.{(layout.gapX || layout.gapY) ? ' Gaps are not added back in the table.' : ''}</p>
                </details>
              )}
            </section>
            </div>
          )}
        </div>
      </div>

      {dragTip && (
        <div className={`${s.dragTip} ${dragTip.remove ? s.dragTipOut : ''}`} style={{ left: dragTip.x + 14, top: dragTip.y + 14 }}>{dragTip.text}</div>
      )}
    </div>
  );
}
