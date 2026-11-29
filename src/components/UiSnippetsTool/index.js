'use client';

import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react';
import { freshestFirst } from '@/lib/newest-first';
import { createPortal } from 'react-dom';
import { useScrollToolbarMenu, AiPromptButton, FullscreenButton } from '@/components/ToolbarActions';
import { useRouter, useSearchParams } from 'next/navigation';
import UiSnippetsGallery, { LoadMore } from '@/components/UiSnippetsGallery';
import gs from '@/components/UiSnippetsGallery/styles.module.css';
import s from './styles.module.css';
// Never import ./snippets here: it bundles every snippet's source (~33 MB).
// Titles/categories come from the lightweight index; a snippet's own code is
// fetched on demand by loadSnippet (one small chunk per snippet).
import { SNIPPET_INDEX as SNIPPETS, VISIBLE_SNIPPET_INDEX as VISIBLE_SNIPPETS } from '@/lib/snippet-index';
import { publishedTags, tagsForSnippetId } from '@/lib/snippet-tags';
import { usePremiumUnlocked, PremiumUnlockDialog } from '@/components/PremiumGate';
import { LOCK_SNIPPET_AI } from '@/lib/premium';
import { isPatreonGame } from '@/lib/patreon-settings';
import { CATEGORIES } from './categories';
import BookmarkButton from './BookmarkButton';
import { useBookmarks, BOOKMARKED_HREF } from '@/lib/snippet-bookmarks';
import { loadSnippet as fetchSnippet, getLoadedSnippet } from './loadSnippet';

import { SNIPPET_COUNT } from '@/lib/snippet-count';
import {
  toHtmlFile,
  toReactComponent,
  toTailwindComponent,
  toTailwindHtml,
  toVueSfc,
  toAngularComponent,
  componentName,
  angularSelector,
} from '@/lib/snippet-exporters';
import { navStart } from '@/lib/navStart';
import GistSyncButton from '@/components/GistSyncButton';
import { SNIPPET_TOP_AD_ENABLED } from '@/lib/ads-config';
import PlaygroundTopAd from '@/components/PlaygroundTopAd';
import GalleryTopAd from '@/components/GalleryTopAd';
import { useAdFreeOnLoad } from '@/lib/use-ad-free';
import ExportTester from './ExportTester';
import EmbedModal from './EmbedModal';
import SnippetSearch from './SnippetSearch';
import { dbGetAll, dbPut, dbDelete, dbClear } from '@/lib/uiSnippetsDb';
const SNIPPET_BY_ID = new Map(SNIPPETS.map(sn => [sn.id, sn]));

/* — Gist sync ----------------------------------------------------------------- */
const LS_DELETED     = 'uis_deleted_ids'; // { [id]: isoTimestamp }
const CODE_HIDDEN_KEY = 'uis_code_hidden'; // '1' while the user has the code panel collapsed
const codeHiddenPref = () => { try { return localStorage.getItem(CODE_HIDDEN_KEY) === '1'; } catch { return false; } };

function trackDeletion(id) {
  try {
    const map = JSON.parse(localStorage.getItem(LS_DELETED) || '{}');
    map[id] = new Date().toISOString();
    localStorage.setItem(LS_DELETED, JSON.stringify(map));
  } catch {}
}

function getDeletedMap() {
  try { return JSON.parse(localStorage.getItem(LS_DELETED) || '{}'); } catch { return {}; }
}

function pruneDeletedMap(survivingIds) {
  try {
    const map = getDeletedMap();
    survivingIds.forEach(id => delete map[id]);
    localStorage.setItem(LS_DELETED, JSON.stringify(map));
  } catch {}
}
/* — Welcome screen ----------------------------------------------------------- */
const WELCOME_SRCDOC = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f172a;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  overflow: hidden;
}

.aurora {
  position: fixed; inset: 0; pointer-events: none;
  filter: blur(80px); opacity: 0.4;
}
.orb {
  position: absolute; border-radius: 50%;
  mix-blend-mode: screen;
}
.o1 { width: 400px; height: 400px; background: radial-gradient(circle,#6366f1,transparent 70%); top:-100px;left:-80px; animation: drift 14s ease infinite; }
.o2 { width: 300px; height: 300px; background: radial-gradient(circle,#ec4899,transparent 70%); bottom:-80px;right:-60px; animation: drift 18s ease infinite reverse; }
.o3 { width: 250px; height: 250px; background: radial-gradient(circle,#0ea5e9,transparent 70%); top:40%;left:50%; animation: drift 22s ease infinite; }
@keyframes drift { 0%,100%{transform:translate(0,0)} 33%{transform:translate(40px,-30px)} 66%{transform:translate(-30px,40px)} }

.wrap {
  position: relative; z-index: 1;
  display: flex; flex-direction: column;
  align-items: center; gap: 28px;
  max-width: 560px; width: 100%; text-align: center;
}

.badge {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11px; font-weight: 700; letter-spacing: 0.5px;
  color: #a78bfa;
  background: rgba(139,92,246,0.12);
  border: 1px solid rgba(139,92,246,0.25);
  padding: 5px 14px; border-radius: 20px;
}
.badge-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: #a78bfa;
  animation: pulse 2s ease infinite;
}
@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.8)} }

h1 {
  font-size: clamp(28px, 5vw, 44px);
  font-weight: 800; color: #f1f5f9;
  line-height: 1.15; letter-spacing: -0.5px;
}
h1 span {
  background: linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
}

.sub { font-size: 14px; color: #475569; line-height: 1.7; max-width: 420px; }

.cats {
  display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;
}
.cat {
  display: flex; align-items: center; gap: 5px;
  padding: 6px 14px; border-radius: 8px;
  background: #1e293b; border: 1px solid #334155;
  font-size: 12px; font-weight: 600; color: #64748b;
  transition: all 0.15s;
}
.cat:hover { border-color: #6366f1; color: #a78bfa; }
.cat .dot { width: 6px; height: 6px; border-radius: 50%; }

.grid {
  display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; width: 100%;
}
.card {
  background: #1e293b; border: 1px solid #334155;
  border-radius: 10px; padding: 14px 12px;
  text-align: left;
  transition: border-color 0.15s, transform 0.15s;
}
.card:hover { border-color: #6366f1; transform: translateY(-1px); }
.card-icon { font-size: 18px; margin-bottom: 7px; }
.card-name { font-size: 11px; font-weight: 700; color: #94a3b8; }

.hint {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; color: #334155;
  background: #1e293b; border: 1px solid #334155;
  border-radius: 8px; padding: 10px 16px;
}
.hint svg { flex-shrink: 0; color: #475569; }
</style>
</head>
<body>
<div class="aurora">
  <div class="orb o1"></div>
  <div class="orb o2"></div>
  <div class="orb o3"></div>
</div>
<div class="wrap">
  <div class="badge"><span class="badge-dot"></span>65+ snippets ready to use</div>

  <h1>Copy-paste <span>UI components</span><br>that just work</h1>

  <p class="sub">Navigation, cards, buttons, forms, layouts, and animations — all in plain HTML, CSS, and vanilla JS. Edit live. Copy. Done.</p>

  <div class="cats">
    <div class="cat"><span class="dot" style="background:#f97316"></span>Navigation</div>
    <div class="cat"><span class="dot" style="background:#6366f1"></span>Cards</div>
    <div class="cat"><span class="dot" style="background:#ec4899"></span>Buttons</div>
    <div class="cat"><span class="dot" style="background:#10b981"></span>Forms</div>
    <div class="cat"><span class="dot" style="background:#0ea5e9"></span>Layouts</div>
    <div class="cat"><span class="dot" style="background:#8b5cf6"></span>Animations</div>
  </div>

  <div class="grid">
    <div class="card"><div class="card-icon">⌨️</div><div class="card-name">Command Palette</div></div>
    <div class="card"><div class="card-icon">🎭</div><div class="card-name">3D Card Tilt</div></div>
    <div class="card"><div class="card-icon">🎵</div><div class="card-name">Music Player</div></div>
    <div class="card"><div class="card-icon">🧲</div><div class="card-name">Magnetic Button</div></div>
    <div class="card"><div class="card-icon">🌈</div><div class="card-name">Aurora Background</div></div>
    <div class="card"><div class="card-icon">🔦</div><div class="card-name">Spotlight Effect</div></div>
  </div>

  <div class="hint">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
    Select any snippet from the sidebar to preview it here
  </div>
</div>
</body>
</html>`;

/* — srcdoc builder ------------------------------------------------------------ */
const CONSOLE_INTERCEPTOR = `<script>(function(){function _s(l,a){try{window.parent.postMessage({_uisnip:'console',level:l,args:Array.from(a).map(function(x){try{if(x instanceof Error)return x.toString();if(typeof x==='object'&&x!==null)return JSON.stringify(x,null,2);return String(x);}catch(e){return String(x);}})}, '*');}catch(e){}}['log','warn','error','info'].forEach(function(m){var o=console[m];console[m]=function(){o&&o.apply(console,arguments);_s(m,arguments);};});window.addEventListener('error',function(e){_s('error',[e.message+(e.lineno?' (line '+e.lineno+')':'')]);}); window.addEventListener('unhandledrejection',function(e){_s('error',['Uncaught (in promise) '+(e.reason instanceof Error?e.reason.toString():String(e.reason))]);});})();<\/script>`;

/* Games only (library snippets in the Games category). Many games open on a start or level-select overlay that covers the board.
   This small layer runs inside the preview: it picks the default start by itself (a Start / Play / New Game button, else the first level
   tile) so the real game shows at once, and a small floating chip brings the menu back to change level, mode or difficulty ("Menu"),
   or hides it again ("Hide menu"). It does nothing when the overlay holds an input or select, or when no covering overlay is found.
   It also wakes the game's AudioContext on the first real click or key press (the automatic start is not a user gesture), and when the game page has a
   dark background it adds a small "Light" chip that shows a bright version (colours inverted and hue-turned back) on request. Dark games stay dark by default. */
const GAME_HELPER = `<script>(function(){
var ACs=[],AC=window.AudioContext||window.webkitAudioContext;
if(AC){var W=function(){var c=Reflect.construct(AC,Array.prototype.slice.call(arguments));ACs.push(c);return c;};W.prototype=AC.prototype;window.AudioContext=W;window.webkitAudioContext=W;}
function wake(){for(var i=0;i<ACs.length;i++){try{if(ACs[i].state==='suspended')ACs[i].resume();}catch(e){}}}
['pointerdown','keydown','touchstart'].forEach(function(t){document.addEventListener(t,function(e){if(e.isTrusted)wake();},true);});
var target=null,snap=null,box=null,menuBtn=null,themeBtn=null,peeked=false,light=false,INV='invert(1) hue-rotate(180deg)';
function parts(c){var a=c.indexOf('(');return c.slice(a+1,c.indexOf(')')).split(',');}
function alpha(c){if(c.indexOf('(')<0)return c==='transparent'?0:1;var p=parts(c);return p.length>3?parseFloat(p[3]):1;}
function lum(c){var p=parts(c);return (0.2126*p[0]+0.7152*p[1]+0.0722*p[2])/255;}
function pageDark(){
 var bs=getComputedStyle(document.body),hs=getComputedStyle(document.documentElement),txt=[bs.backgroundImage,bs.backgroundColor,hs.backgroundColor].join(' '),vals=[],i=0,j,seg,k,sum=0;
 while((i=txt.indexOf('rgb',i))>=0){j=txt.indexOf(')',i);if(j<0)break;seg=txt.slice(i,j+1);if(alpha(seg)>0.3)vals.push(lum(seg));i=j+1;}
 if(!vals.length)return false;
 for(k=0;k<vals.length;k++)sum+=vals[k];
 return sum/vals.length<0.38;
}
function setLight(on){light=on;document.documentElement.style.filter=on?INV:'';if(box)box.style.filter=on?INV:'';if(themeBtn)themeBtn.textContent=on?'Dark':'Light';}
function cover(el){
 var s=getComputedStyle(el);
 if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)<0.6||(s.position!=='absolute'&&s.position!=='fixed'))return false;
 var r=el.getBoundingClientRect();if(r.width<200||r.height<150)return false;
 var pr=(s.position==='fixed'||!el.offsetParent)?{width:innerWidth,height:innerHeight}:el.offsetParent.getBoundingClientRect();
 if(r.width<pr.width*0.8||r.height<pr.height*0.8)return false;
 if(alpha(s.backgroundColor)<0.4&&s.backgroundImage==='none')return false;
 return true;
}
function findOverlay(){
 var all=document.body.getElementsByTagName('*'),best=null,bz=-1;
 for(var i=0;i<all.length;i++){var el=all[i];if(el.id==='uis-peek'||!el.querySelector('button,[role=button],a'))continue;if(!cover(el))continue;var z=parseInt(getComputedStyle(el).zIndex,10)||0;if(z>=bz){bz=z;best=el;}}
 return best;
}
function words(t){return t.toLowerCase().split(/[^a-z]+/);}
function shown(b){var s=getComputedStyle(b);return !b.disabled&&s.display!=='none'&&s.visibility!=='hidden'&&b.getBoundingClientRect().width>0;}
function has(list,w){for(var j=0;j<w.length;j++)if(list.indexOf(w[j])>=0)return true;return false;}
function pick(ov){
 var bs=[].slice.call(ov.querySelectorAll('button,[role=button]')).filter(shown);
 if(!bs.length)return null;
 var good=['start','play','begin','new','go','launch'],bad=['daily','two','players','player','vs','duel','continue','resume','options','settings','how','help','rules','quit','exit','sound','mute','back','menu'],i,w,c;
 for(i=0;i<bs.length;i++){w=words(bs[i].textContent||'');if(has(good,w)&&!has(bad,w))return bs[i];}
 for(i=0;i<bs.length;i++){c=((typeof bs[i].className==='string'?bs[i].className:'')+' '+bs[i].id).toLowerCase();if(c.indexOf('tile')>=0||c.indexOf('level')>=0)return bs[i];}
 for(i=0;i<bs.length;i++){if(!has(bad,words(bs[i].textContent||'')))return bs[i];}
 return bs[0];
}
function label(){if(!menuBtn||!target)return;menuBtn.textContent=peeked?'Show menu':(cover(target)?'Hide menu':'Menu');}
function toggleMenu(){
 var ov=target;if(!ov||!document.body.contains(ov))return;
 if(peeked){ov.style.removeProperty('opacity');ov.style.removeProperty('pointer-events');peeked=false;label();return;}
 if(cover(ov)){ov.style.setProperty('opacity','0','important');ov.style.setProperty('pointer-events','none','important');peeked=true;label();return;}
 ov.className=snap.cls;if(snap.style===null)ov.removeAttribute('style');else ov.setAttribute('style',snap.style);ov.hidden=snap.hidden;setTimeout(label,300);
}
function mk(text,fn){var b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText='padding:5px 12px;border-radius:14px;border:1px solid rgba(148,163,184,.6);background:rgba(15,23,42,.82);color:#e2e8f0;font:700 11px system-ui,sans-serif;cursor:pointer;opacity:.92';b.addEventListener('click',function(e){e.stopPropagation();fn();});return b;}
function run(){
 var ov=findOverlay(),dark=pageDark();
 box=document.createElement('div');box.id='uis-peek';box.style.cssText='position:fixed;right:8px;bottom:8px;z-index:2147483647;display:flex;gap:6px';
 if(ov){
  target=ov;snap={cls:ov.className,style:ov.getAttribute('style'),hidden:ov.hidden};
  if(!ov.querySelector('input,select,textarea')){var b=pick(ov);if(b)b.click();}
  menuBtn=mk('Menu',toggleMenu);box.appendChild(menuBtn);setInterval(label,600);setTimeout(label,400);
 }
 if(dark){themeBtn=mk('Light',function(){setLight(!light);});box.appendChild(themeBtn);}
 if(box.children.length)document.body.appendChild(box);
}
window.addEventListener('load',function(){setTimeout(run,700);});
})();<\/script>`;

function buildSrcdoc(html, css, js, cdnUrls = [], isGame = false) {
  const cdnTags = cdnUrls.filter(u => u.trim()).map(u =>
    /\.css(\?.*)?$/.test(u.trim())
      ? `<link rel="stylesheet" href="${u.trim()}">`
      : `<script src="${u.trim()}"><\/script>`
  ).join('\n');
  const hasBabel = cdnUrls.some(u => /babel/i.test(u));
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${cdnTags}
<style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif}</style><style>${css}</style>
</head>
<body>
${CONSOLE_INTERCEPTOR}
${isGame ? GAME_HELPER : ''}
${html}
${js ? `<script${hasBabel ? ' type="text/babel" data-presets="react,env"' : ''}>${js}<\/script>` : ''}
<script>document.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&(a.getAttribute('href')==='#'||a.getAttribute('href')==='javascript:void(0)')){e.preventDefault();}});<\/script>
</body>
</html>`;
}

/* — HTML highlighter ----------------------------------------------------------
   Character-preserving: every input character is emitted exactly once (escaped),
   and whitespace inside tags is kept verbatim. This is essential — the colored
   <pre> sits under the textarea, so if it dropped a self-closing slash or
   collapsed multi-line tag whitespace, the caret would drift out of alignment. */
function highlightHTML(raw) {
  raw = raw || '';
  const e = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let out = ''; let i = 0; const n = raw.length;
  while (i < n) {
    if (raw[i] !== '<') {
      const next = raw.indexOf('<', i);
      const text = next === -1 ? raw.slice(i) : raw.slice(i, next);
      if (text) out += `<span class="hl-text">${e(text)}</span>`;
      i = next === -1 ? n : next; continue;
    }
    // HTML comment — emit verbatim
    if (raw.startsWith('<!--', i)) {
      const end = raw.indexOf('-->', i);
      const seg = end === -1 ? raw.slice(i) : raw.slice(i, end + 3);
      out += `<span class="hl-cm">${e(seg)}</span>`;
      i = end === -1 ? n : end + 3; continue;
    }
    const end = raw.indexOf('>', i);
    if (end === -1) { out += e(raw.slice(i)); break; }
    let p = i + 1;
    out += '<span class="hl-punct">&lt;</span>';
    if (raw[p] === '/') { out += '<span class="hl-slash">/</span>'; p++; }
    // tag name (stops at whitespace, slash, or end)
    let s = p; while (p < end && !/[\s/]/.test(raw[p])) p++;
    if (p > s) out += `<span class="hl-tag">${e(raw.slice(s, p))}</span>`;
    // attribute region — preserve every character verbatim
    while (p < end) {
      const ch = raw[p];
      if (/\s/.test(ch)) { out += e(ch); p++; continue; }          // whitespace incl. newlines
      if (ch === '/')    { out += '<span class="hl-slash">/</span>'; p++; continue; }
      if (/[\w-]/.test(ch)) {                                       // attribute name
        let as = p; while (p < end && /[\w-]/.test(raw[p])) p++;
        out += `<span class="hl-attr">${e(raw.slice(as, p))}</span>`;
        if (raw[p] === '=') {
          out += '<span class="hl-eq">=</span>'; p++;
          const q = raw[p];
          if (q === '"' || q === "'") {
            let vs = p; p++; while (p < end && raw[p] !== q) p++; if (p < end) p++;
            out += `<span class="hl-val">${e(raw.slice(vs, p))}</span>`;
          } else {
            let vs = p; while (p < end && !/[\s>]/.test(raw[p])) p++;
            if (p > vs) out += `<span class="hl-val">${e(raw.slice(vs, p))}</span>`;
          }
        }
        continue;
      }
      out += e(ch); p++;                                            // any other char verbatim
    }
    out += '<span class="hl-punct">&gt;</span>';
    i = end + 1;
  }
  return out;
}

/* — CSS highlighter ----------------------------------------------------------- */
function highlightCSS(raw) {
  raw = raw || '';
  const e = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let out = ''; let i = 0; const n = raw.length; let depth = 0; let afterColon = false;
  while (i < n) {
    const c = raw[i];
    if (c === '\n') { out += '\n'; afterColon = false; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { out += c; i++; continue; }
    if (c === '/' && raw[i+1] === '*') { const end = raw.indexOf('*/', i+2); const cm = end === -1 ? raw.slice(i) : raw.slice(i, end+2); out += `<span class="cp-cm">${e(cm)}</span>`; i = end === -1 ? n : end+2; continue; }
    if (c === '"' || c === "'") { const q = c; let j = i+1; while (j < n && raw[j] !== q) { if (raw[j] === '\\') j++; j++; } out += `<span class="cp-str">${e(raw.slice(i, j+1))}</span>`; i = j+1; continue; }
    if (c === '@') { let j = i+1; while (j < n && /[\w-]/.test(raw[j])) j++; out += `<span class="cp-at">${e(raw.slice(i, j))}</span>`; i = j; continue; }
    if (c === '{') { depth++; afterColon = false; out += `<span class="cp-br">{</span>`; i++; continue; }
    if (c === '}') { depth = Math.max(0, depth-1); afterColon = false; out += `<span class="cp-br">}</span>`; i++; continue; }
    if (depth === 0) { const st = i; while (i < n && raw[i] !== '{' && raw[i] !== '\n') i++; out += `<span class="cp-sel">${e(raw.slice(st, i))}</span>`; continue; }
    if (c === ';') { afterColon = false; out += `<span class="cp-semi">;</span>`; i++; continue; }
    if (!afterColon && c !== ':') { const st = i; while (i < n && raw[i] !== ':' && raw[i] !== ';' && raw[i] !== '}' && raw[i] !== '\n') i++; if (raw[i] === ':') { out += `<span class="cp-prop">${e(raw.slice(st, i))}</span>`; afterColon = true; } else { out += e(raw.slice(st, i)); } continue; }
    if (c === ':') { let j = i; while (j < n && /[:a-zA-Z\-()0-9"']/.test(raw[j]) && raw[j] !== '{' && raw[j] !== '\n') j++; out += `<span class="cp-ps">${e(raw.slice(i, j))}</span>`; i = j; continue; }
    out += e(c); i++;
  }
  return out;
}

/* — JS highlighter ------------------------------------------------------------ */
function highlightJS(raw) {
  raw = raw || '';
  const e = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const KW = new Set(['const','let','var','function','return','if','else','for','while','do','class','import','export','default','new','this','typeof','instanceof','true','false','null','undefined','async','await','try','catch','finally','throw','in','of','break','continue','switch','case','delete','void','yield']);
  let out = ''; let i = 0; const n = raw.length;
  while (i < n) {
    const c = raw[i];
    if (c === '/' && raw[i+1] === '/') { const end = raw.indexOf('\n', i); const seg = end === -1 ? raw.slice(i) : raw.slice(i, end); out += `<span class="js-cm">${e(seg)}</span>`; i = end === -1 ? n : end; continue; }
    if (c === '/' && raw[i+1] === '*') { const end = raw.indexOf('*/', i+2); const seg = end === -1 ? raw.slice(i) : raw.slice(i, end+2); out += `<span class="js-cm">${e(seg)}</span>`; i = end === -1 ? n : end+2; continue; }
    if (c === '`') { let j = i+1; while (j < n && raw[j] !== '`') { if (raw[j] === '\\') j++; j++; } out += `<span class="js-str">${e(raw.slice(i, j+1))}</span>`; i = j+1; continue; }
    if (c === '"' || c === "'") { let j = i+1; while (j < n && raw[j] !== c) { if (raw[j] === '\\') j++; j++; } out += `<span class="js-str">${e(raw.slice(i, j+1))}</span>`; i = j+1; continue; }
    if (/[a-zA-Z_$]/.test(c)) { let j = i; while (j < n && /[\w$]/.test(raw[j])) j++; const word = raw.slice(i, j); out += KW.has(word) ? `<span class="js-kw">${word}</span>` : e(word); i = j; continue; }
    if (/\d/.test(c)) { let j = i; while (j < n && /[\d.]/.test(raw[j])) j++; out += `<span class="js-num">${e(raw.slice(i, j))}</span>`; i = j; continue; }
    out += e(c); i++;
  }
  return out;
}

/* — Drag helper --------------------------------------------------------------- */
function startDrag(onMove) {
  document.body.style.userSelect = 'none';
  document.querySelectorAll('iframe').forEach(f => { f.style.pointerEvents = 'none'; });
  function move(ev) { onMove(ev); }
  function up() {
    document.body.style.userSelect = '';
    document.querySelectorAll('iframe').forEach(f => { f.style.pointerEvents = ''; });
    window.removeEventListener('mousemove', move);
    window.removeEventListener('mouseup', up);
  }
  window.addEventListener('mousemove', move);
  window.addEventListener('mouseup', up);
}

/* — Editor panel -------------------------------------------------------------- */
function EditorPanel({ lang, code, highlight, onChange, onReset, collapsed, onToggle, className, flexVal, headerExtra, hideChevron, locked, onUnlock, ...rest }) {
  const taRef = useRef(null);
  const hiRef = useRef(null);
  const [copied, setCopied] = useState(false);

  function copyCode(e) {
    e.stopPropagation();
    navigator.clipboard.writeText(code)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); })
      .catch(() => {});
  }

  function syncScroll() {
    if (!taRef.current || !hiRef.current) return;
    hiRef.current.scrollTop  = taRef.current.scrollTop;
    hiRef.current.scrollLeft = taRef.current.scrollLeft;
  }
  function handleTab(e) {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const ta = e.target; const start = ta.selectionStart; const end = ta.selectionEnd;
    const next = ta.value.slice(0, start) + '  ' + ta.value.slice(end);
    onChange(next);
    requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = start + 2; });
  }

  const langColor  = { html: '#f97316', css: '#0ea5e9', js: '#eab308' };
  const highlighted = useMemo(() => highlight(code), [code, highlight]);

  return (
    <div
      className={`${s.panel} ${className || ''}`}
      style={flexVal !== undefined ? { flex: flexVal } : undefined}
      {...rest}
    >
      <div className={s.panelHeader} onClick={hideChevron ? undefined : onToggle} title={hideChevron ? undefined : 'Click to collapse / expand'} style={hideChevron ? { cursor: 'default' } : undefined}>
        <span className={s.panelLang} style={{ color: langColor[lang] }}>{lang.toUpperCase()}</span>
        {headerExtra}
        <div className={s.panelBtns}>
          {onReset && !locked && <button className={s.panelBtn} onClick={e => { e.stopPropagation(); onReset(e); }} title="Reset to original">Reset</button>}
          {!locked && <button className={`${s.panelBtn} ${copied ? s.panelBtnOk : ''}`} onClick={copyCode}>{copied ? 'Copied!' : 'Copy'}</button>}
          {!hideChevron && (
            <button className={s.panelBtn} onClick={e => { e.stopPropagation(); onToggle(); }} title={collapsed ? 'Expand' : 'Collapse'}>
              {collapsed
                ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                : <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>
              }
            </button>
          )}
        </div>
      </div>
      {!collapsed && locked && (
        <div className={s.codeArea} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8, padding: 16, textAlign: 'center', color: 'var(--text2)', fontSize: 12.5 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
          <span>The game code is for Patreon supporters.</span>
          <button type="button" className={s.panelBtn} onClick={e => { e.stopPropagation(); onUnlock && onUnlock(); }} style={{ background: '#6366f1', borderColor: '#6366f1', color: '#fff' }}>Unlock with passcode</button>
        </div>
      )}
      {!collapsed && !locked && (
        <div className={s.codeArea}>
          <pre ref={hiRef} className={s.highlight} aria-hidden="true" dangerouslySetInnerHTML={{ __html: highlighted + '\n' }} />
          <textarea
            ref={taRef} className={s.editor} value={code || ''}
            onChange={e => onChange(e.target.value)} onKeyDown={handleTab}
            onScroll={syncScroll} spellCheck={false} autoCorrect="off" autoCapitalize="off"
          />
        </div>
      )}
    </div>
  );
}

/* — Confirm dialog ------------------------------------------------------------ */
function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className={s.confirmOverlay}>
      <div className={s.confirmBox}>
        <p className={s.confirmMsg}>{message}</p>
        <div className={s.confirmBtns}>
          <button className={s.confirmCancel} onClick={onCancel}>Cancel</button>
          <button className={s.confirmDelete} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* — UUID helper --------------------------------------------------------------- */
function uuid() {
  return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/* — Fork & Edit hand-off ------------------------------------------------------
   Demo pages (demos/<bucket>/<topic>/, rendered by demos/assets/demo.js) send
   their source here two ways, both landing in /ui-snippets/mycode/#fork=…:

     #fork=ls:<token>   the snippet sits in localStorage under uis_fork_<token>
                        (same origin), and the link carries only the key
     #fork=<base64url>  the snippet itself, for when storage was unavailable

   Either way nothing reaches the server. Nothing here is trusted to be
   well-formed — a reader can hand-edit the URL — so anything malformed
   returns null and is ignored. — */
const FORK_PREFIX = 'uis_fork_';

function normalizeFork(data) {
  if (!data || typeof data !== 'object') return null;
  const str = v => (typeof v === 'string' ? v : '');
  const payload = {
    name: str(data.name).trim().slice(0, 80) || 'Forked snippet',
    html: str(data.html),
    css:  str(data.css),
    js:   str(data.js),
    // Only http(s) URLs — a javascript: or data: entry here would land in a
    // <script src> inside the preview frame.
    cdnUrls: Array.isArray(data.cdnUrls)
      ? data.cdnUrls.filter(u => typeof u === 'string' && /^https?:\/\//i.test(u.trim())).slice(0, 20)
      : [],
  };
  if (!payload.html && !payload.css && !payload.js) return null;
  return payload;
}

/* The stashed snippet is single-use: it is removed before it is even parsed,
   so a refresh, a second tab, or a link opened twice cannot import it again —
   whether or not the import that follows succeeds. */
function claimStashedFork(token) {
  if (!/^[a-z0-9]+$/i.test(token)) return null;
  try {
    const key = FORK_PREFIX + token;
    const raw = localStorage.getItem(key);
    localStorage.removeItem(key);
    if (!raw) return null;
    const rec = JSON.parse(raw);
    return normalizeFork(rec && rec.payload);
  } catch {
    return null;
  }
}

function readFork(raw) {
  if (raw.startsWith('ls:')) return claimStashedFork(raw.slice(3));
  try {
    const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
    return normalizeFork(JSON.parse(decodeURIComponent(escape(atob(b64)))));
  } catch {
    return null;
  }
}

/* — Saved snippets gallery ---------------------------------------------------- */
function buildSrcdocSimple(html, css, js, cdnUrls = []) {
  // Same CDN injection as buildSrcdoc — without it, any snippet that depends
  // on a library (Bootstrap, GSAP, jQuery...) renders broken in the card
  // thumbnail even though the real editor preview loads it correctly.
  const cdnTags = cdnUrls.filter(u => u.trim()).map(u =>
    /\.css(\?.*)?$/.test(u.trim())
      ? `<link rel="stylesheet" href="${u.trim()}">`
      : `<script src="${u.trim()}"><\/script>`
  ).join('\n');
  const hasBabel = cdnUrls.some(u => /babel/i.test(u));
  return `<!DOCTYPE html><html><head><meta charset="UTF-8">${cdnTags}<style>*{box-sizing:border-box}::-webkit-scrollbar{display:none}*{scrollbar-width:none}body{margin:0;font-family:system-ui,sans-serif}</style><style>${css}</style></head><body>${html}${js ? `<script${hasBabel ? ' type="text/babel" data-presets="react,env"' : ''}>${js}<\/script>` : ''}<script>document.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&(a.getAttribute('href')==='#'||a.getAttribute('href')==='javascript:void(0)')){e.preventDefault();}});<\/script></body></html>`;
}

const SAVED_PER_PAGE = 12; // 3 rows of 4

function SavedGallery({ snippets, loaded, activeId, activeIsCustom, onSelect, onCreateNew, onExploreLibrary, onDelete }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState('');
  const [tagFilter, setTagFilter] = useState(null);
  const [sortOrder, setSortOrder] = useState('newest');
  // Which page of SAVED_PER_PAGE cards is shown (0-based). Only one page is
  // rendered at a time — every card is a live iframe, so "Load more" swaps in
  // the next page and "Load previous" goes back, instead of piling them up.
  // Seeded from an old ?page=N link; clicks don't touch the URL.
  const [page, setPage] = useState(() => Math.max(0, (parseInt(searchParams.get('page'), 10) || 1) - 1));
  // Which card the pointer is over — the delete button is only shown on that
  // one, so a full grid is not a grid of trash icons.
  const [hoverId, setHoverId] = useState(null);
  const gridRef = useRef(null);
  const tagCounts = snippets.reduce((m, sn) => {
    (sn.tags || []).forEach(tg => { m[tg] = (m[tg] || 0) + 1; });
    return m;
  }, {});
  const allTags = Object.keys(tagCounts);
  const sorted = sortOrder === 'newest'
    ? [...snippets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : [...snippets].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const filtered = sorted.filter(sn => {
    if (q.trim() && !sn.name.toLowerCase().includes(q.trim().toLowerCase())) return false;
    if (tagFilter && !(sn.tags || []).includes(tagFilter)) return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / SAVED_PER_PAGE));
  const pageStart = page * SAVED_PER_PAGE;
  const shown = filtered.slice(pageStart, pageStart + SAVED_PER_PAGE);
  const topRef = useRef(null);
  const pageChangedByClick = useRef(false);
  const [jumpVal, setJumpVal] = useState('');

  // A new search / tag / sort starts over at the first page. A stale ?page=N
  // from an old link is dropped then too; otherwise the URL is left alone, as
  // a query string would unmount the IndexOnly ad/SEO content below the grid.
  function resetPages() {
    setPage(0);
    if (searchParams.has('page')) {
      const params = new URLSearchParams(Array.from(searchParams.entries()));
      params.delete('page');
      const qs = params.toString();
      router.replace(`${window.location.pathname}${qs ? `?${qs}` : ''}`, { scroll: false });
    }
  }

  // Keep the loaded count in range if the filtered set shrinks (a search
  // narrows the results, or snippets get deleted). Gated on `loaded`:
  // snippets start out as [] before IndexedDB resolves, which would otherwise
  // look like "out of range" and collapse a deep-linked ?page=N too early.
  useEffect(() => {
    if (!loaded) return;
    if (page > totalPages - 1) setPage(totalPages - 1);
  }, [loaded, totalPages, page]);

  function loadMore() {
    pageChangedByClick.current = true;
    setPage(p => Math.min(p + 1, totalPages - 1));
  }
  function loadPrevious() {
    pageChangedByClick.current = true;
    setPage(p => Math.max(0, p - 1));
  }
  function jumpToPage() {
    const n = parseInt(jumpVal, 10);
    setJumpVal('');
    if (!n) return;
    const target = Math.min(totalPages, Math.max(1, n)) - 1;
    if (target === page) return;
    pageChangedByClick.current = true;
    setPage(target);
  }
  // The grid's contents were swapped: bring its top back into view, since
  // "Load more" is clicked from the bottom of the old page.
  useEffect(() => {
    if (!pageChangedByClick.current) return;
    pageChangedByClick.current = false;
    topRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [page]);

  if (snippets.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '40px 24px', gap: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16, lineHeight: 1 }}>✦</div>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-ui)', marginBottom: 8, letterSpacing: '-0.3px' }}>Your personal code space</h2>
        <p style={{ fontSize: 13, color: 'var(--text3)', lineHeight: 1.7, maxWidth: 320, marginBottom: 8 }}>
          Save snippets from the library, or create your own from scratch. Everything stays in your browser — private, always available, never shared.
        </p>
        <p style={{ fontSize: 12, color: 'var(--text3)', lineHeight: 1.6, maxWidth: 300, marginBottom: 28, opacity: 0.7 }}>
          Write HTML, CSS &amp; JS with live preview. Add CDN libraries. Export as HTML, JSX or Tailwind.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={onCreateNew}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-ui)', cursor: 'pointer' }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Create new snippet
          </button>
          <button
            onClick={onExploreLibrary}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: 'none', color: 'var(--text2)', border: '1.5px solid var(--border2)', borderRadius: 8, fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-ui)', cursor: 'pointer' }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            Explore {SNIPPET_COUNT}+ snippets
          </button>
        </div>
        <div style={{ marginTop: 32, display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { icon: '📋', text: 'Save from library' },
            { icon: '✏️', text: 'Write from scratch' },
            { icon: '🔗', text: 'Sync via GitHub Gist' },
          ].map(({ icon, text }) => (
            <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text3)' }}>
              <span>{icon}</span><span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className={gs.wrap}>
      <div className={gs.layout}>
      <div className={gs.main}>
      <div className={gs.controls}>
        <div className={gs.searchRow}>
          <div className={gs.searchWrap}>
            <svg className={gs.searchIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className={gs.searchInput}
              value={q}
              onChange={e => { setQ(e.target.value); resetPages(); }}
              placeholder="Search saved snippets..."
            />
            {q && (
              <button className={gs.clearBtn} onClick={() => { setQ(''); resetPages(); }} aria-label="Clear search">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
          </div>
          <button
            className={gs.gallerySortBtn}
            onClick={() => { setSortOrder(o => o === 'newest' ? 'oldest' : 'newest'); resetPages(); }}
            title={sortOrder === 'newest' ? 'Newest first — click for oldest first' : 'Oldest first — click for newest first'}
            aria-label={sortOrder === 'newest' ? 'Sort: newest first' : 'Sort: oldest first'}
          >
            {sortOrder === 'newest'
              ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="20" x2="12" y2="4"/><polyline points="5 11 12 4 19 11"/><line x1="7" y1="20" x2="17" y2="20"/></svg>
              : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="4" x2="12" y2="20"/><polyline points="5 13 12 20 19 13"/><line x1="7" y1="4" x2="17" y2="4"/></svg>
            }
          </button>
        </div>
        {allTags.length > 0 && (
          <div className={s.tagFilters}>
            <button
              className={`${s.tagFilterBtn} ${!tagFilter ? s.tagFilterActive : ''}`}
              onClick={() => { setTagFilter(null); resetPages(); }}
            >All tags</button>
            {allTags.map(tag => (
              <button
                key={tag}
                className={`${s.tagFilterBtn} ${tagFilter === tag ? s.tagFilterActive : ''}`}
                onClick={() => { setTagFilter(t => t === tag ? null : tag); resetPages(); }}
              >{tag}<span className={s.tagFilterCount}>{tagCounts[tag]}</span></button>
            ))}
          </div>
        )}
      </div>
      {filtered.length === 0 && (
        <div className={gs.empty}>No snippets match &ldquo;{q}&rdquo;</div>
      )}
      <div ref={topRef} style={{ scrollMarginTop: 12 }}>
        {page > 0 && (
          <div className={gs.more} style={{ marginTop: 0, marginBottom: 16 }}>
            <button type="button" className={gs.moreBtn} onClick={loadPrevious}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>
              Load previous
            </button>
            <div className={gs.moreMeta}>
              <span>Showing {(pageStart + 1).toLocaleString('en-US')}–{(pageStart + shown.length).toLocaleString('en-US')} of {filtered.length.toLocaleString('en-US')}</span>
            </div>
          </div>
        )}
      </div>
      <div className={gs.grid} ref={gridRef}>
        {shown.map(sn => (
          <div
            key={sn.id}
            onClick={() => onSelect(sn)}
            style={{
              background: 'var(--surface)', border: `1.5px solid ${sn.id === activeId && activeIsCustom ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
              transition: 'box-shadow 0.15s, border-color 0.15s, transform 0.15s',
            }}
            onMouseEnter={e => { setHoverId(sn.id); e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.1)'; }}
            onMouseLeave={e => { setHoverId(null); e.currentTarget.style.borderColor = sn.id === activeId && activeIsCustom ? 'var(--accent)' : 'var(--border)'; e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
          >
            <div style={{ position: 'relative', height: 240, overflow: 'hidden', background: '#fff' }}>
              <iframe
                srcDoc={buildSrcdocSimple(sn.html || '', sn.css || '', sn.js || '', sn.cdnUrls || [])}
                title={sn.name}
                sandbox="allow-scripts allow-forms"
                style={{ width: '133.33%', height: '133.33%', border: 'none', pointerEvents: 'none', transform: 'scale(0.75)', transformOrigin: 'top left' }}
              />
              <button
                type="button"
                className={s.cardDelete}
                onClick={e => { e.stopPropagation(); onDelete(sn); }}
                aria-label={`Delete "${sn.name}"`}
                title="Delete"
                style={{
                  position: 'absolute', top: 8, right: 8, width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(15,17,23,0.55)', color: '#fff', border: 'none', borderRadius: 7, cursor: 'pointer',
                  backdropFilter: 'blur(2px)', transition: 'background 0.15s, opacity 0.15s',
                  // Only while the pointer is on this card. Left undefined
                  // otherwise so .cardDelete keeps control — it also has to
                  // cover keyboard focus and touch screens, which never hover.
                  opacity: hoverId === sn.id ? 1 : undefined,
                  pointerEvents: hoverId === sn.id ? 'auto' : undefined,
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.85)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(15,17,23,0.55)'; }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              </button>
            </div>
            <div className={gs.cardBody}>
              {(sn.tags?.length > 0)
                ? <span className={gs.catBadge} onClick={e => { e.stopPropagation(); setTagFilter(t => t === sn.tags[0] ? null : sn.tags[0]); resetPages(); }}>{sn.tags[0]}</span>
                : <span className={gs.catBadge} style={{ opacity: 0.45 }}>saved</span>
              }
              <h3 className={gs.cardTitle}>{sn.name}</h3>
            </div>
          </div>
        ))}
      </div>
      <LoadMore shown={pageStart + shown.length} total={filtered.length} onLoadMore={loadMore} />
      {totalPages > 1 && (
        <form
          className={s.pageJump}
          onSubmit={e => { e.preventDefault(); jumpToPage(); }}
        >
          <label htmlFor="mycode-page-jump">Page</label>
          <input
            id="mycode-page-jump"
            className={s.pageJumpInput}
            type="number"
            min={1}
            max={totalPages}
            value={jumpVal}
            placeholder={String(page + 1)}
            onChange={e => setJumpVal(e.target.value)}
            aria-label={`Jump to page, 1 to ${totalPages}`}
          />
          <span>of {totalPages.toLocaleString('en-US')}</span>
          <button type="submit" className={s.pageJumpBtn} disabled={!jumpVal}>Go</button>
        </form>
      )}
      </div>
      </div>
    </div>
  );
}

/* — Export dropdown — single "Export ▾" menu listing every framework format.
   Self-contained: manages its own open/close + outside-click. — */
const EXPORT_ICONS = {
  'HTML':             <svg width="16" height="18" viewBox="0 0 512 512" title="HTML"><path fill="#e44d26" d="M107 457L75 96h362l-32 361-149 41z"/><path fill="#f16529" d="M256 444l120-33 27-307H256z"/><path fill="#ebebeb" d="M256 208h-62l-4-45h66v-44H144l11 127h101zm0 122l-49-13-3-36h-44l6 67 90 25z"/><path fill="#fff" d="M256 208v44h58l-6 58-52 14v46l90-25 7-77 7-60zm0-89v44h114l-4-44z"/></svg>,
  'HTML + Tailwind':  <svg width="18" height="11" viewBox="0 0 54 33" title="Tailwind"><path fillRule="evenodd" clipRule="evenodd" d="M27 0C19.8 0 15.3 3.6 13.5 10.8c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C30.744 12.728 33.808 16 40.5 16c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.514-3.522-2.004-5.147-3.653C37.256 3.272 34.192 0 27 0zM13.5 16C6.3 16 1.8 19.6 0 26.8c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C16.744 28.728 19.808 32 26.5 32c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.514-3.522-2.004-5.147-3.653C23.756 19.272 20.692 16 13.5 16z" fill="#38bdf8"/></svg>,
  'React':            <svg width="17" height="17" viewBox="0 0 100 100" title="React"><ellipse cx="50" cy="50" rx="10" ry="10" fill="#61dafb"/><ellipse cx="50" cy="50" rx="46" ry="18" fill="none" stroke="#61dafb" strokeWidth="5"/><ellipse cx="50" cy="50" rx="46" ry="18" fill="none" stroke="#61dafb" strokeWidth="5" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="46" ry="18" fill="none" stroke="#61dafb" strokeWidth="5" transform="rotate(120 50 50)"/></svg>,
  'React + Tailwind': (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      <svg width="17" height="17" viewBox="0 0 100 100" title="React + Tailwind"><ellipse cx="50" cy="50" rx="10" ry="10" fill="#61dafb"/><ellipse cx="50" cy="50" rx="46" ry="18" fill="none" stroke="#61dafb" strokeWidth="5"/><ellipse cx="50" cy="50" rx="46" ry="18" fill="none" stroke="#61dafb" strokeWidth="5" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="46" ry="18" fill="none" stroke="#61dafb" strokeWidth="5" transform="rotate(120 50 50)"/></svg>
      <svg width="10" height="6" viewBox="0 0 54 33" style={{ position: 'absolute', right: -4, bottom: -2 }}><path fillRule="evenodd" clipRule="evenodd" d="M27 0C19.8 0 15.3 3.6 13.5 10.8c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C30.744 12.728 33.808 16 40.5 16c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.514-3.522-2.004-5.147-3.653C37.256 3.272 34.192 0 27 0zM13.5 16C6.3 16 1.8 19.6 0 26.8c2.7-3.6 5.85-4.95 9.45-4.05 2.054.514 3.522 2.004 5.147 3.653C16.744 28.728 19.808 32 26.5 32c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.054-.514-3.522-2.004-5.147-3.653C23.756 19.272 20.692 16 13.5 16z" fill="#38bdf8"/></svg>
    </span>
  ),
  'Vue':              <svg width="17" height="15" viewBox="0 0 261.76 226.69" title="Vue"><path d="M161.096 0l-30.225 52.351L100.647 0H0l130.871 226.69L261.742 0z" fill="#41b883"/><path d="M161.096 0l-30.225 52.351L100.647 0H52.346l78.525 136.01L209.397 0z" fill="#34495e"/></svg>,
  'Angular':          <svg width="17" height="17" viewBox="0 0 250 250" title="Angular"><path d="M125 30L31.9 63.2l14.2 123.1L125 230l78.9-43.7 14.2-123.1z" fill="#dd0031"/><path d="M125 30v22.2-.1V230l78.9-43.7 14.2-123.1L125 30z" fill="#c3002f"/><path fill="#fff" d="M125 52.1L66.8 182.6h21.7l11.7-29.2h49.4l11.7 29.2H183L125 52.1zm17 83.3h-34l17-40.9 17 40.9z"/></svg>,
  'Embed':            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
  'Test Exports':     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
};

// Tints the icon tile behind each option so the seven wildly-different brand
// glyphs (a shield, a swirl, a circle, a triangle...) read as one consistent
// row of framed icons instead of loose shapes floating at different sizes.
const EXPORT_ICON_TINTS = {
  'HTML':             '#e44d26',
  'HTML + Tailwind':  '#38bdf8',
  'React':            '#61dafb',
  'React + Tailwind': '#61dafb',
  'Vue':              '#41b883',
  'Angular':          '#dd0031',
  'Embed':            '#6b7280',
  'Test Exports':     '#059669',
};

/* Preview-size switcher: one button showing the current device, the others in a dropdown
   (same menu styling as Export). Also hosts "Open in new window". */
const DEVICE_ICONS = {
  desktop: <svg width="16" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
  tablet:  <svg width="13" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><rect x="3" y="2" width="18" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18.01"/></svg>,
  mobile:  <svg width="11" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18.01"/></svg>,
};
const DEVICE_OPTIONS = [
  { id: 'desktop', label: 'Desktop', sub: 'Full width' },
  { id: 'tablet',  label: 'Tablet',  sub: '768px wide' },
  { id: 'mobile',  label: 'Mobile',  sub: '375px wide' },
];

function DeviceMenu({ mode, onChange, allowDesktop, onPopOut }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const fixedPos = useScrollToolbarMenu(open, setOpen, ref);

  useEffect(() => {
    if (!open) return;
    function onDoc(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    function onKey(e) { if (e.key === 'Escape') setOpen(false); }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const options = DEVICE_OPTIONS.filter(o => allowDesktop || o.id !== 'desktop');
  const current = options.find(o => o.id === mode) || options[0];

  return (
    <div className={s.popoverAnchor} ref={ref}>
      <button className={s.iconBtn} onClick={() => setOpen(v => !v)} title={`Preview size: ${current.label}`} aria-label={`Preview size: ${current.label}`} aria-haspopup="true" aria-expanded={open}>
        {DEVICE_ICONS[current.id]}
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 1, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      {open && <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 299 }} />}
      {open && (
        <div className={s.exportMenu} role="menu" style={{ ...(fixedPos || {}), width: 220 }}>
          <div className={s.exportMenuHead}>Preview size</div>
          {options.map(o => (
            <button key={o.id} className={s.exportMenuItem} role="menuitemradio" aria-checked={o.id === mode} onClick={() => { onChange(o.id); setOpen(false); }}>
              <span className={s.exportMenuItemIcon} style={{ background: o.id === mode ? 'rgba(5,150,105,.14)' : 'var(--surface3)', color: o.id === mode ? '#059669' : 'var(--text2)' }}>
                {DEVICE_ICONS[o.id]}
              </span>
              <span className={s.exportMenuItemText}>
                <span className={s.exportMenuItemLabel}>{o.label}</span>
                <span className={s.exportMenuItemSub}>{o.sub}</span>
              </span>
              {o.id === mode && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>}
            </button>
          ))}
          <div className={s.exportMenuDivider} />
          <button className={s.exportMenuItem} role="menuitem" onClick={() => { onPopOut(); setOpen(false); }}>
            <span className={s.exportMenuItemIcon} style={{ background: 'var(--surface3)', color: 'var(--text2)' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </span>
            <span className={s.exportMenuItemText}>
              <span className={s.exportMenuItemLabel}>Open in new window</span>
              <span className={s.exportMenuItemSub}>Pop the preview out</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

function ExportMenu({ options }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const fixedPos = useScrollToolbarMenu(open, setOpen, ref);

  useEffect(() => {
    if (!open) return;
    function onDoc(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    function onKey(e) { if (e.key === 'Escape') setOpen(false); }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div className={s.popoverAnchor} ref={ref}>
      <button className={s.iconBtn} onClick={() => setOpen(v => !v)} title="Download as HTML, Tailwind, React, Vue or Angular" aria-label="Download" aria-haspopup="true" aria-expanded={open}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12"/><path d="M8 11l4 4 4-4"/><path d="M4 19h16"/></svg>
        <span className={s.exportLabel}>Download</span>
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 1, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      {open && <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 299 }} />}
      {open && (
        <div className={s.exportMenu} role="menu" style={fixedPos || undefined}>
          <div className={s.exportMenuHead}>Download this snippet as…</div>
          {options.map((o, i) => (
            <div key={o.label}>
              {/* Embed is a live-preview link, not a code export — set it apart */}
              {(o.label === 'Embed' || (i > 0 && options[i - 1].label === 'Test Exports')) && i > 0 && <div className={s.exportMenuDivider} />}
              <button className={s.exportMenuItem} role="menuitem" onClick={() => { o.onClick(); setOpen(false); }}>
                <span className={s.exportMenuItemIcon} style={{ background: `${EXPORT_ICON_TINTS[o.label]}1a` }}>
                  {EXPORT_ICONS[o.label]}
                </span>
                <span className={s.exportMenuItemText}>
                  <span className={s.exportMenuItemLabel}>{o.label}</span>
                  <span className={s.exportMenuItemSub}>{o.sub}</span>
                </span>
                {o.locked && <span style={{ flex: 'none', fontSize: 9.5, fontWeight: 800, letterSpacing: '.04em', textTransform: 'uppercase', padding: '2px 6px', borderRadius: 99, background: 'rgba(99,102,241,.14)', color: '#6366f1' }}>Patreon</span>}
                <svg className={s.exportMenuItemArrow} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Same fallback prompt as the snippet page's "Build with AI" section (ui-snippets/[slug]/page.js),
// used when a snippet has no hand-written aiPrompt.
function genericAiPrompt(sn) {
  const cat = (sn.category || SNIPPET_META.get(sn.id)?.category || 'ui').toLowerCase();
  const title = sn.title || SNIPPET_META.get(sn.id)?.title || 'snippet';
  return `Build a ${cat} component called "${title}" using plain HTML, CSS${sn.js ? ', and vanilla JavaScript' : ''} — no framework, no build step.

Requirements:
- Match the structure and behavior of the "${title}" snippet from the UI Snippets Library.
- Keep the markup semantic and the styling self-contained (no external dependencies beyond what the original snippet uses).${sn.js ? '\n- Keep the JavaScript vanilla, with no framework runtime required.' : ''}
- Make it easy to restyle via CSS custom properties or class overrides so it can be dropped into a real project.`;
}


/* — Main component ------------------------------------------------------------ */
// id -> {id, title, category} for every library snippet.
const SNIPPET_META = new Map(SNIPPETS.map(sn => [sn.id, sn]));

// Header category strip: computed once at module load (the library is static).
const HEADER_CATEGORIES = CATEGORIES
  .filter(c => c.id !== 'all' && !c.devOnly)
  .map(c => ({ id: c.id, label: c.label, count: VISIBLE_SNIPPETS.filter(sn => sn.category === c.id).length }))
  .filter(c => c.count > 0);
// Category id -> label, for the toolbar search drop-down
const CATEGORY_LABELS = new Map(CATEGORIES.map(c => [c.id, c.label]));
const VISIBLE_SNIPPETS_NEWEST = freshestFirst(VISIBLE_SNIPPETS);
// Header tag list for the strip's drop-down (same set the gallery's Tags column shows).
const HEADER_TAGS = publishedTags(SNIPPETS).map(t => ({ id: t.id, label: t.label }));

/* — Related snippets overlay: covers only the code panels (HTML / CSS / JS), never the preview or the
   header. Library snippets, desktop only (it lives in the desktop editor pane; phones never get it). It
   is hidden by default (since 2026-11-22 it no longer opens by itself) and opens only from the
   "Related" button in the code header. The list is the whole category in gallery order
   (newest first): it opens on the open snippet (marked) with a few previous ones above, shows 10 at a time
   and loads 10 more as you scroll, down and up, until the ends ("see all" card at the bottom). Hovering a
   card shows a large preview beside the overlay. Real links with thumbnails, so each is a crawlable link. — */
const NEWEST_FIRST_SNIPPETS = freshestFirst(VISIBLE_SNIPPETS);
const CODE_OVERLAY_PAGE = 10;
const TOGGLE_RELATED_EVENT = 'uis-toggle-related'; // the "Related" button in the code header toggles the overlay
const RELATED_STATE_EVENT ='uis-related-state'; // detail: true while the overlay is open (the button shows active)
// 2088 -> "2K", 2600 -> "2.6K", 506 -> "506" (the total in the Prev / Next position pill)
const shortCount = n => (n >= 1000 ? `${Math.floor(n / 100) / 10}K` : String(n));
const previewSrc = id => `/images/ui-snippets/previews/${id}.png`;
function RelatedCodeOverlay({ activeId, category, paneRef }) {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(0);
  // Tab + filters are remembered in localStorage and restored on load
  const saved = useMemo(() => { try { return JSON.parse(localStorage.getItem('uis-related-panel') || '{}') || {}; } catch { return {}; } }, []);
  const [tab, setTab] = useState(saved.tab === 'all' || saved.tab === 'bookmarks' ? saved.tab : 'related'); // 'related' = this category, 'all' = every snippet, 'bookmarks' = the visitor's bookmarked snippets
  const bookmarkIds = useBookmarks();
  const bookmarked = useMemo(() => NEWEST_FIRST_SNIPPETS.filter(sn => bookmarkIds.includes(sn.id)), [bookmarkIds]);
  const related = useMemo(() => NEWEST_FIRST_SNIPPETS.filter(sn => sn.category === category), [category]);
  const relatedCount = related.length;
  const [catF, setCatF] = useState(typeof saved.cat === 'string' ? saved.cat : '');   // All snippets tab: category filter ('' = every category)
  const [tagF, setTagF] = useState(typeof saved.tag === 'string' ? saved.tag : '');   // All snippets tab: tag filter ('' = every tag)
  useEffect(() => {
    try { localStorage.setItem('uis-related-panel', JSON.stringify({ tab, cat: catF, tag: tagF })); } catch {}
  }, [tab, catF, tagF]);
  const allFiltered = useMemo(
    () => (catF || tagF ? NEWEST_FIRST_SNIPPETS.filter(sn => (!catF || sn.category === catF) && (!tagF || tagsForSnippetId(sn.id).includes(tagF))) : NEWEST_FIRST_SNIPPETS),
    [catF, tagF]
  );
  const pool = tab === 'all' ? allFiltered : tab === 'bookmarks' ? bookmarked : related;
  const at = Math.max(0, pool.findIndex(sn => sn.id === activeId));
  // The loaded window [from, to) of the pool: starts with 2 previous ones, the open one and the next ones
  const initial = useMemo(() => {
    const from = Math.max(0, at - 2);
    return { from, to: Math.min(pool.length, from + CODE_OVERLAY_PAGE) };
  }, [at, pool.length]);
  const [range, setRange] = useState(initial);
  const gridRef = useRef(null);
  const anchor = useRef(null); // keeps the view still when earlier cards are added above
  const [peek, setPeek] = useState(null);
  const label = CATEGORIES.find(c => c.id === category)?.label || '';

  const reveal = useCallback(() => {
    const first = paneRef.current?.querySelector('[data-panel="html"]');
    // start a little below the top of the HTML panel, so its header and first lines of code peek out above
    setTop(first ? first.offsetTop : 0);
    setRange(initial);
    setOpen(true);
  }, [paneRef, initial]);

  // Hidden by default (changed 2026-11-22: it used to open by itself 3 seconds after every load). It only opens from the Related button,
  // and is closed again whenever the snippet changes.
  const touched = useRef(false);
  // Changed 2026-11-23: open straight away on page load / snippet change, covering the whole code area.
  useEffect(() => {
    setRange(initial);
    setPeek(null);
    const first = paneRef.current?.querySelector('[data-panel="html"]');
    setTop(first ? first.offsetTop : 0); // starts exactly where the code starts, just under the Create / Related header
    setOpen(true);
    touched.current = false;
    // measure again once the header has finished laying out (fonts / wrapping can change its height)
    const t = setTimeout(() => {
      const f = paneRef.current?.querySelector('[data-panel="html"]');
      if (f) setTop(f.offsetTop);
    }, 300);
    return () => clearTimeout(t);
  }, [activeId, pool.length, tab, catF, tagF]); // eslint-disable-line react-hooks/exhaustive-deps
  const openRef = useRef(false);
  useEffect(() => {
    openRef.current = open;
    window.dispatchEvent(new CustomEvent(RELATED_STATE_EVENT, { detail: open }));
  }, [open]);
  useEffect(() => () => { window.dispatchEvent(new CustomEvent(RELATED_STATE_EVENT, { detail: false })); }, []);
  useEffect(() => {
    const toggle = () => { touched.current = true; if (openRef.current) { setOpen(false); setPeek(null); } else reveal(); };
    window.addEventListener(TOGGLE_RELATED_EVENT, toggle);
    return () => window.removeEventListener(TOGGLE_RELATED_EVENT, toggle);
  }, [reveal]);

  // Clicking the code that peeks out above the sheet closes it
  useEffect(() => {
    if (!open) return;
    const onDown = e => {
      const t = e.target;
      if (!(t instanceof Element) || t.closest('aside')?.contains(gridRef.current)) return;
      if (t.closest('[data-panel]') && paneRef.current?.contains(t)) { setOpen(false); setPeek(null); }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, paneRef]);

  // On open, scroll so the open snippet sits near the top (the previous ones are a short scroll up)
  useEffect(() => {
    if (!open) return;
    const g = gridRef.current, cur = g?.querySelector('[aria-current="page"]');
    if (g && cur) g.scrollTop = Math.max(0, cur.offsetTop - g.offsetTop - 12);
    else if (g) g.scrollTop = 0;
  }, [open, tab]);
  // After earlier cards are added above, put the view back where it was
  useLayoutEffect(() => {
    const g = gridRef.current, a = anchor.current;
    if (!g || a === null) return;
    anchor.current = null;
    g.scrollTop += g.scrollHeight - a;
  }, [range.from]);

  // 10 more below / 10 newer above. Used by the buttons, by scrolling near either end, and automatically while
  // the list is too short to scroll at all (so it can never get stuck).
  const loadMore = () => setRange(r => (r.to < pool.length ? { ...r, to: Math.min(pool.length, r.to + CODE_OVERLAY_PAGE) } : r));
  const loadNewer = () => {
    const g = gridRef.current;
    if (!g || range.from <= 0 || anchor.current !== null) return;
    anchor.current = g.scrollHeight;
    setRange(r => ({ ...r, from: Math.max(0, r.from - CODE_OVERLAY_PAGE) }));
  };
  const onScroll = () => {
    setPeek(null);
    const g = gridRef.current;
    if (!g) return;
    if (range.to < pool.length && g.scrollTop + g.clientHeight > g.scrollHeight - 240) loadMore();
    if (range.from > 0 && g.scrollTop < 120) loadNewer();
  };
  useEffect(() => {
    // Not enough cards to fill the list (nothing to scroll): keep adding until it fills or the category ends
    const g = gridRef.current;
    if (open && g && range.to < pool.length && g.scrollHeight <= g.clientHeight + 200) loadMore();
  }, [open, range.to, pool.length]); // eslint-disable-line react-hooks/exhaustive-deps
  // Large preview to the right of the overlay, level with the hovered card
  const showPeek = (sn, el) => {
    const r = el.getBoundingClientRect();
    const box = el.closest('aside')?.getBoundingClientRect();
    const left = (box ? box.right : r.right) + 14;
    const w = Math.min(460, window.innerWidth - left - 12);
    if (w < 200) return;
    const h = Math.round(w * 0.75) + 40;
    const topPx = Math.min(Math.max(12, r.top + r.height / 2 - h / 2), window.innerHeight - h - 12);
    setPeek({ src: previewSrc(sn.id), title: sn.title, left, top: topPx, width: w, cy: r.top + r.height / 2 });
  };

  // Drag the grip at the top of the sheet to resize it: 50% (default) to 100% of the code panel, remembered for the session
  const asideRef = useRef(null);
  const [pct, setPct] = useState(() => { try { const v = Number(sessionStorage.getItem('uis-related-pct-v2')); return v >= 60 && v <= 100 ? v : 100; } catch { return 100; } });
  const pctRef = useRef(pct);
  const applyPct = v => { pctRef.current = Math.max(60, Math.min(100, v)); setPct(pctRef.current); };
  const savePct = () => { try { sessionStorage.setItem('uis-related-pct-v2',String(pctRef.current)); } catch {} };
  const startResize = e => {
    const aside = asideRef.current;
    const host = aside && (aside.offsetParent || aside.parentElement);
    if (!host) return;
    e.preventDefault();
    setPeek(null);
    const r = host.getBoundingClientRect();
    document.body.style.userSelect = 'none';
    document.querySelectorAll('iframe').forEach(f => { f.style.pointerEvents = 'none'; });
    const move = ev => applyPct(((r.bottom - ev.clientY) / r.height) * 100);
    const up = () => {
      document.body.style.userSelect = '';
      document.querySelectorAll('iframe').forEach(f => { f.style.pointerEvents = ''; });
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      savePct();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  const onGripKey = e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); applyPct(pctRef.current + 5); savePct(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); applyPct(pctRef.current - 5); savePct(); }
  };

  if (!open) return null;
  const shown = pool.slice(range.from, range.to);
  return (
    <aside ref={asideRef} className={s.codeOverlay} style={{ top, height: 'auto' }} aria-label="Related snippets" onMouseLeave={() => setPeek(null)}>
      <div className={s.coTabs} role="tablist" aria-label="Snippet lists">
        <button type="button" role="tab" aria-selected={tab === 'related'} className={`${s.coTab} ${tab === 'related' ? s.coTabOn : ''}`} onClick={() => { setTab('related'); setPeek(null); }}>
          Related <span>{relatedCount}</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === 'all'} className={`${s.coTab} ${tab === 'all' ? s.coTabOn : ''}`} onClick={() => { setTab('all'); setPeek(null); }}>
          All <span>{shortCount(NEWEST_FIRST_SNIPPETS.length)}</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === 'bookmarks'} className={`${s.coTab} ${tab === 'bookmarks' ? s.coTabOn : ''}`} onClick={() => { setTab('bookmarks'); setPeek(null); }}>
          Saved <span>{bookmarked.length}</span>
        </button>
      </div>
      {tab === 'all' && (
        <div className={s.coFilters}>
          <select className={s.coSelect} value={catF} onChange={e => { setCatF(e.target.value); setTagF(''); setPeek(null); }} aria-label="Filter by category">
            <option value="">All categories</option>
            {CATEGORIES.filter(c => NEWEST_FIRST_SNIPPETS.some(sn => sn.category === c.id)).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          <select className={s.coSelect} value={tagF} onChange={e => { setTagF(e.target.value); setCatF(''); setPeek(null); }} aria-label="Filter by tag">
            <option value="">All tags</option>
            {HEADER_TAGS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </div>
      )}
      <div className={s.coGrid} ref={gridRef} onScroll={onScroll}>
        {tab === 'bookmarks' && bookmarked.length === 0 && (
          <p style={{ padding: '18px 14px', margin: 0, fontSize: 13, lineHeight: 1.5, opacity: 0.75 }}>No bookmarked snippets yet. Use the bookmark icon next to a snippet's title to save it here.</p>
        )}
        {range.from > 0 && (
          <button type="button" className={s.coMoreBtn} onClick={loadNewer}>
            ↑ Show {Math.min(CODE_OVERLAY_PAGE, range.from)} newer <span>({range.from} above)</span>
          </button>
        )}
        {shown.map(sn => {
          const current = sn.id === activeId;
          const inner = (
            <>
              <img className={s.coThumb} src={previewSrc(sn.id)} alt="" loading="lazy" decoding="async" onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />
              <span className={s.coName}>{(tab !== 'related' ? CATEGORIES.find(c => c.id === sn.category)?.label : label) && <span className={s.coCat}>{tab !== 'related' ? CATEGORIES.find(c => c.id === sn.category)?.label : label}</span>}<span className={s.coNameText}>{sn.title}</span>{current && <span className={s.coNow}>Open now</span>}</span>
            </>
          );
          const hover = { onMouseEnter: e => showPeek(sn, e.currentTarget), onMouseLeave: () => setPeek(null) };
          return current
            ? <span key={sn.id} className={`${s.coCard} ${s.coCardCurrent}`} aria-current="page" {...hover}>{inner}</span>
            : <a key={sn.id} href={`/ui-snippets/${sn.id}/`} className={s.coCard} onClick={() => { setPeek(null); navStart(); }} {...hover}>{inner}</a>;
        })}
        {range.to < pool.length
          ? (
            <button type="button" className={s.coMoreBtn} onClick={loadMore}>
              ↓ Load {Math.min(CODE_OVERLAY_PAGE, pool.length - range.to)} more <span>({pool.length - range.to} left)</span>
            </button>
          )
          : (tab === 'bookmarks' && !pool.length) ? null : (
            <a href={tab === 'all' ? '/ui-snippets/' : tab === 'bookmarks' ? BOOKMARKED_HREF : `/ui-snippets/${category}/`} className={s.coAll} onClick={() => navStart()}>
              <span>See all {pool.length}</span>
              <span className={s.coAllCat}>{tab === 'all' ? 'in the gallery →' : tab === 'bookmarks' ? 'bookmarked →' : `in ${label || 'this category'} →`}</span>
            </a>
          )}
      </div>
      {peek && typeof document !== 'undefined' && createPortal(
        (() => {
          // Size the box from the image's real dimensions: never enlarge a small image, and shrink a
          // tall one so the whole preview + title fits on screen. Hidden until the size is known.
          const TITLE_H = 46, MARGIN = 12, BOTTOM_GAP = 0;   // a tall preview is pushed up just enough that its bottom edge touches the bottom of the window
          let w = peek.width, imgH = null, top = peek.top;
          if (peek.nat && peek.natH) {
            const maxH = Math.max(120, window.innerHeight - MARGIN - BOTTOM_GAP - TITLE_H);
            w = Math.min(peek.width, Math.max(peek.nat, 170));
            imgH = Math.round(w * peek.natH / peek.nat);
            if (imgH > maxH) { imgH = maxH; w = Math.min(w, Math.max(Math.round(imgH * peek.nat / peek.natH), 170)); }
            const h = imgH + TITLE_H;
            top = Math.min(Math.max(MARGIN, peek.cy - h / 2), window.innerHeight - h - BOTTOM_GAP);
          }
          return (
            <div className={s.coPeek} style={{ left: peek.left, top, width: w, opacity: imgH ? undefined : 0 }} aria-hidden="true">
              <img
                src={peek.src}
                alt=""
                style={imgH ? { height: imgH, maxHeight: 'none' } : undefined}
                onLoad={e => {
                  const nat = e.currentTarget.naturalWidth || 0, natH = e.currentTarget.naturalHeight || 0;
                  setPeek(p => (p && p.src === peek.src ? { ...p, nat, natH } : p));
                }}
              />
              <p>{peek.title}</p>
            </div>
          );
        })(),
        document.body
      )}
    </aside>
  );
}

export default function UiSnippetsTool({ initialSnippetId, isHome = false, initialCategory = 'all', initialTag = null, initialView = null } = {}) {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const adFree = useAdFreeOnLoad(); // Patreon supporters see no ads (decided at page load, see lib/use-ad-free.js)
  // Only the id is known synchronously: the snippet's code is fetched on
  // demand (openLibSnippet below), so the editors start empty.
  const _initId      = (initialSnippetId && SNIPPET_META.has(initialSnippetId)) ? initialSnippetId : SNIPPETS[0].id;
  // Active snippet
  const [activeId,      setActiveId]      = useState(_initId);
  const [activeIsCustom, setActiveIsCustom] = useState(false);
  const [htmlCode,      setHtmlCode]      = useState('');
  const [cssCode,       setCssCode]       = useState('');
  const [jsCode,        setJsCode]        = useState('');
  const [srcDoc,        setSrcDoc]        = useState('');

  // Sidebar
  const [sidebarTab,    setSidebarTab]    = useState(initialView === 'saved' ? 'saved' : 'library'); // 'library' | 'saved'
  // Sort order for "My Code" — drives both the removed sidebar's old sort
  // toggle (gone) and customSorted below, which feeds My Code prev/next nav.
  const [savedSortOrder,  setSavedSortOrder]  = useState('newest');

  // ── Author credit popover: zooms out of the "webdevpuneet" link, holds for
  // 5s, then zooms back in on its own (no close button). Shows once on load and
  // re-triggers when you hover the byline.
  const [creditMounted, setCreditMounted] = useState(false);
  const [creditShown,   setCreditShown]   = useState(false);
  const creditTimers = useRef({ hide: null, unmount: null, open: null });
  const closeCredit = useCallback(() => {
    clearTimeout(creditTimers.current.hide);
    setCreditShown(false);                                   // zoom back in
    creditTimers.current.unmount = setTimeout(() => setCreditMounted(false), 340);
  }, []);
  const openCredit = useCallback(() => {
    const t = creditTimers.current;
    clearTimeout(t.unmount); clearTimeout(t.hide); clearTimeout(t.open);
    setCreditMounted(true);
    t.open = setTimeout(() => setCreditShown(true), 20);      // zoom out on next tick
    t.hide = setTimeout(() => closeCredit(), 10000);          // auto-dismiss after 10s (or via close button)
  }, [closeCredit]);
  // Auto-show shortly after the tool mounts, and again every time the active
  // snippet changes (the layout keeps this component mounted across snippet
  // navigations, so a fresh mount-only effect would only ever fire once).
  useEffect(() => {
    if (sidebarTab !== 'library') return;
    const t = setTimeout(openCredit, 900);
    return () => { clearTimeout(t); const c = creditTimers.current; clearTimeout(c.hide); clearTimeout(c.unmount); clearTimeout(c.open); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSnippetId, sidebarTab]);

  // Custom snippets (IndexedDB)
  const [customSnippets,  setCustomSnippets]  = useState([]);
  const [customSnippetsLoaded, setCustomSnippetsLoaded] = useState(false);

  // Layout
  const [editorWidth,   setEditorWidth]   = useState(320); // px — floor is 300px, dragging below it collapses the pane
  const [htmlFlex,      setHtmlFlex]      = useState(1);
  const [cssFlex,       setCssFlex]       = useState(1);
  const [jsFlex,        setJsFlex]        = useState(1);
  // Remember the code column width and HTML/CSS/JS panel heights the user dragged to,
  // so the editor reopens the way they left it.
  const layoutRestored = useRef(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('uis_editor_layout') || 'null');
      if (saved) {
        const w = Number(saved.width);
        if (w >= 300) setEditorWidth(Math.min(w, Math.max(300, window.innerWidth * 0.75)));
        const ok = n => Number.isFinite(n) && n > 0;
        if (ok(saved.htmlFlex) && ok(saved.cssFlex) && ok(saved.jsFlex)) {
          setHtmlFlex(saved.htmlFlex); setCssFlex(saved.cssFlex); setJsFlex(saved.jsFlex);
        }
      }
      // A code panel the user collapsed stays collapsed on the next page load
      if (codeHiddenPref()) setEditorVisible(false);
    } catch { /* storage blocked */ }
    layoutRestored.current = true;
  }, []);
  useEffect(() => {
    if (!layoutRestored.current) return undefined;
    const t = setTimeout(() => {
      try { localStorage.setItem('uis_editor_layout', JSON.stringify({ width: Math.round(editorWidth), htmlFlex, cssFlex, jsFlex })); } catch { /* storage blocked */ }
    }, 300);
    return () => clearTimeout(t);
  }, [editorWidth, htmlFlex, cssFlex, jsFlex]);
  const [htmlCollapsed, setHtmlCollapsed] = useState(false);
  const [cssCollapsed,  setCssCollapsed]  = useState(false);
  const [jsCollapsed,   setJsCollapsed]   = useState(false);

  // Library snippets now open straight into the code panels — the same
  // independently-toggleable HTML/CSS/JS panels as My Code — instead of
  // defaulting to a "Related" tab the reader had to click past.
  function toggleHtmlPanel() { setHtmlCollapsed(p => !p); }
  // Opening a My Code snippet: collapse CSS/JS panels that are empty (e.g. an email
  // forked as one HTML document) and expand those with code. Phones keep everything collapsed.
  function fitPanelsTo(sn) {
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;
    setCssCollapsed(!String(sn?.css || '').trim());
    setJsCollapsed(!String(sn?.js || '').trim());
  }
  function toggleCssPanel()  { setCssCollapsed(p => !p); }
  function toggleJsPanel()   { setJsCollapsed(p => !p); }
  const [editorVisible, setEditorVisible] = useState(true);
  // The user's own collapse / expand of the code panel is remembered across page loads.
  // Maximize and the automatic tablet collapse don't change it.
  function showCode(visible) {
    setEditorVisible(visible);
    try {
      if (visible) localStorage.removeItem(CODE_HIDDEN_KEY);
      else localStorage.setItem(CODE_HIDDEN_KEY, '1');
    } catch { /* storage blocked */ }
  }
  const [showEditor,    setShowEditor]    = useState(initialView === 'saved' ? false : !isHome);
  const [previewMode,   setPreviewMode]   = useState('desktop'); // 'mobile'|'tablet'|'desktop'
  const [isMobile,      setIsMobile]      = useState(false);
  const [isTablet,      setIsTablet]      = useState(false);

  const [isMaximized,   setIsMaximized]   = useState(false);
  const [previewKey,    setPreviewKey]    = useState(0);
  const [previewVisible, setPreviewVisible] = useState(false);
  // Kept alive for catSnippets' prev/next-in-category nav below (its old UI
  // toggle lived in the removed sidebar).
  const [sortOrder,     setSortOrder]     = useState('newest');
  // Mirror of the site Sidebar's Related toggle + sort (published on window
  // and via the 'uis-sidebar-nav' event) so Prev / Next / Random can follow it.
  const [sidebarNav, setSidebarNav] = useState({ related: false, sort: 'newest', ids: null });
  useEffect(() => {
    if (window.__uisSidebarNav) setSidebarNav(window.__uisSidebarNav);
    const onNav = e => setSidebarNav(e.detail);
    window.addEventListener('uis-sidebar-nav', onNav);
    return () => window.removeEventListener('uis-sidebar-nav', onNav);
  }, []);

  const [isNewBlank,  setIsNewBlank]  = useState(false);
  const [cdnUrls,     setCdnUrls]     = useState([]);
  const [cdnInput,    setCdnInput]    = useState('');
  const [cdnCssInput, setCdnCssInput] = useState('');
  const [showCdn,     setShowCdn]     = useState(false);
  const [showCdnCss,  setShowCdnCss]  = useState(false);
  const [copiedCdnUrl, setCopiedCdnUrl] = useState(null);
  const cdnPopRef    = useRef(null);
  const cdnCssPopRef = useRef(null);
  const cdnUrlsRef   = useRef([]);
  const isGameRef    = useRef(false); // the open library snippet is a game: its preview gets the start helper (see GAME_HELPER)
  const [consoleLogs,  setConsoleLogs]  = useState([]);
  const [consoleOpen,  setConsoleOpen]  = useState(false);
  const [jumping, setJumping] = useState(false);   // the "12 / 2,063" counter is a number box while true
  const [jumpVal, setJumpVal] = useState('');
  // Centre the Home / search / Prev / Next / Random group on the whole toolbar once it is wide enough.
  const previewHdrRef = useRef(null);
  // Console button: lives in the empty strip to the right of the preview when there is room (>= 30px),
  // otherwise falls back to a pill inside the preview. sideLeft / sideTop are PAGE coordinates of the
  // preview's bottom-right corner (null = no room): the tab is absolutely positioned in <body>, so it
  // scrolls with the page natively instead of being re-placed (and lagging) on every scroll.
  const stageRef = useRef(null);
  // Phones: the console renders into this node at the very end of the page layout, below the code editors
  const [consoleHost, setConsoleHost] = useState(null);
  const [sideLeft, setSideLeft] = useState(null);
  const [sideTop, setSideTop] = useState(null);
  useEffect(() => {
    if (!showEditor) return;
    const TAB_H = 110;
    let raf = 0;
    const measure = () => {
      const r = stageRef.current?.getBoundingClientRect();
      if (!r) return;
      setSideLeft(window.innerWidth - r.right >= 30 ? Math.round(r.right + window.scrollX) + 2 : null);
      // Pinned to the preview's bottom edge; hidden when the preview is too short to hold it
      const top = r.bottom - 12 - TAB_H;
      setSideTop(top >= r.top + 8 ? Math.round(top + window.scrollY) : null);
    };
    const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    // Page scrolls move the tab by themselves; only inner scroll containers can shift the preview
    const onScroll = e => { if (e.target !== document && e.target !== window) schedule(); };
    measure();
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', onScroll, true); // capture: also scrolls of inner containers
    const ro = typeof ResizeObserver !== 'undefined' && stageRef.current ? new ResizeObserver(schedule) : null;
    if (ro) ro.observe(stageRef.current);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', schedule); window.removeEventListener('scroll', onScroll, true); ro && ro.disconnect(); };
  }, [showEditor, activeId]);
  const [hdrW, setHdrW] = useState(0);
  const [navW, setNavW] = useState(262);        // width of the Refresh / Search / Prev / Home / Next / Random group
  // null = not measured yet: the nav group is invisible (it keeps its space) until the first measurement, so it
  // never shows in the left-hand position and then jumps to the centre. true / false = measured.
  const [navCentered, setNavCentered] = useState(null);
  // useLayoutEffect: the first measurement lands before the browser paints the toolbar
  useLayoutEffect(() => {
    const el = previewHdrRef.current;
    if (!el) return;
    if (typeof ResizeObserver === 'undefined') { setNavCentered(prev => (prev === null ? false : prev)); return; }
    const measure = () => {
      const w = el.clientWidth;
      const nav = el.querySelector('.' + s.previewNav);
      const act = el.querySelector('.' + s.previewActions);
      const kids = nav ? [...nav.children] : [];
      const nw = kids.reduce((sum, c) => sum + c.getBoundingClientRect().width, 0) + Math.max(0, kids.length - 1) * 6;
      const rightW = act ? act.getBoundingClientRect().width : 0;
      // Centre the group on the bar only if it clears the right-hand buttons and a minimal title on the left
      const side = Math.max(rightW + 16, 90);
      setHdrW(w);
      if (nw) setNavW(nw);
      // nw === 0: the nav is not in the DOM yet (the toolbar re-measures when it is); keep waiting instead of guessing "left"
      setNavCentered(prev => (nw > 0 ? w >= 2 * side + nw : prev));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const act = el.querySelector('.' + s.previewActions);
    if (act) ro.observe(act);
    return () => ro.disconnect();
  });
  const premiumUnlocked = usePremiumUnlocked(); // Patreon supporter in this browser (the AI button is supporters-only)
  const [unlockOpen, setUnlockOpen] = useState(false);
  const consoleEndRef = useRef(null);

  // Embed modal — library snippets only, never for a custom/MyCode snippet
  const [embedModalOpen, setEmbedModalOpen] = useState(false);
  // Test Exports lightbox opened from the Export dropdown (the toolbar button keeps its own state).
  const [testerOpen, setTesterOpen] = useState(false);

  // Save popover
  const [showSave,   setShowSave]   = useState(false);
  const [saveName,      setSaveName]      = useState('');
  const [saveTags,      setSaveTags]      = useState([]);
  const [saveTagInput,  setSaveTagInput]  = useState('');
  const [saveStatus, setSaveStatus] = useState(''); // '' | 'saving' | 'saved'

  // Confirm delete
  const [confirmDelete, setConfirmDelete] = useState(null); // { id, name }

  // Toast
  const [toast, setToast] = useState('');

  const bodyRef     = useRef(null);
  const editorRef   = useRef(null);
  const savePopRef  = useRef(null);
  const debounceRef     = useRef(null);
  const jsDebounceRef   = useRef(null);
  const jsCountdownRef  = useRef(null);
  const [jsCountdown, setJsCountdown] = useState(null);
  const syncRef     = useRef(null);
  const forkRef     = useRef(false);
  const htmlRef     = useRef('');
  const cssRef      = useRef('');
  const jsRef       = useRef('');
  // Which library snippet's code is currently in the editors, and which one
  // was requested last (a slower earlier load must not overwrite a newer one).
  const shownLibIdRef = useRef(null);
  const libReqRef     = useRef(null);

  // AI prompt of the open library snippet ({id, prompt}): its own, else the generic one,
  // matching the snippet page.
  const [libAiPrompt, setLibAiPrompt] = useState(null);
  function applyLibSnippet(sn) {
    shownLibIdRef.current = sn.id;
    setLibAiPrompt({ id: sn.id, prompt: sn.seo?.aiPrompt?.prompt || genericAiPrompt(sn) });
    htmlRef.current = sn.html; cssRef.current = sn.css; jsRef.current = sn.js || '';
    setActiveId(sn.id); setActiveIsCustom(false);
    setHtmlCode(sn.html); setCssCode(sn.css); setJsCode(sn.js || '');
    const libUrls = sn.cdnUrls || []; setCdnUrls(libUrls); cdnUrlsRef.current = libUrls;
    isGameRef.current = sn.category === 'games';
    setSrcDoc(buildSrcdoc(sn.html, sn.css, sn.js, libUrls, isGameRef.current));
  }
  // Open a library snippet: title/category switch immediately (from the
  // index); the code follows as soon as its chunk arrives (instant if cached).
  function openLibSnippet(id) {
    libReqRef.current = id;
    setActiveId(id); setActiveIsCustom(false);
    const cached = getLoadedSnippet(id);
    if (cached) { applyLibSnippet(cached); return; }
    // Clear the previous snippet's code so it never shows under the new title.
    shownLibIdRef.current = null;
    htmlRef.current = ''; cssRef.current = ''; jsRef.current = '';
    setHtmlCode(''); setCssCode(''); setJsCode('');
    fetchSnippet(id).then(sn => {
      if (sn && libReqRef.current === id) applyLibSnippet(sn);
    });
  }

  /* — Blank "Create new" editor. The ?new=1 param keeps the URL effects below
       from bouncing back to a gallery or a stale snippet. — */
  const wantsNew = searchParams.get('new') === '1';
  function applyBlank() {
    htmlRef.current = ''; cssRef.current = ''; jsRef.current = '';
    setHtmlCode(''); setCssCode(''); setJsCode('');
    setCdnUrls([]); cdnUrlsRef.current = [];
    isGameRef.current = false; setSrcDoc(buildSrcdoc('', '', ''));
    setActiveId(null); setActiveIsCustom(false);
    setIsNewBlank(true); setShowEditor(true);
    setSidebarTab('saved');
  }

  /* — React to slug change (layout keeps component mounted) — */
  useEffect(() => {
    if (!initialSnippetId) { setShowEditor(false); return; }
    if (!SNIPPET_META.has(initialSnippetId)) return;
    setShowEditor(true);
    if (initialSnippetId === shownLibIdRef.current && !activeIsCustom) return;
    openLibSnippet(initialSnippetId);
  }, [initialSnippetId]); // eslint-disable-line react-hooks/exhaustive-deps

  /* — React to saved snippet param — */
  useEffect(() => {
    const savedId = initialView === 'saved' ? searchParams.get('id') : searchParams.get('saved');
    if (!savedId) {
      if (wantsNew) { applyBlank(); return; }
      if (initialView === 'saved') {
        // Back-navigated to /mycode/ with no ?id= -> return to gallery
        setShowEditor(false);
        setActiveId(null);
        setActiveIsCustom(false);
      } else if (!initialSnippetId) {
        // No param and no slug -> library gallery
        setShowEditor(false);
        setSidebarTab('library');
        setActiveId(null);
        setActiveIsCustom(false);
      }
      return;
    }
    dbGetAll().then(all => {
      const sn = all.find(x => x.id === savedId);
      if (!sn) return;
      setActiveId(sn.id); setActiveIsCustom(true);
      htmlRef.current = sn.html; cssRef.current = sn.css; jsRef.current = sn.js;
      setHtmlCode(sn.html); setCssCode(sn.css); setJsCode(sn.js); fitPanelsTo(sn);
      const urls = sn.cdnUrls || []; setCdnUrls(urls); cdnUrlsRef.current = urls;
      isGameRef.current = false;
      setSrcDoc(buildSrcdoc(sn.html, sn.css, sn.js, urls));
      setSidebarTab('saved'); setShowEditor(true); setIsNewBlank(false);
      setCustomSnippets(all.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
    }).catch(() => {});
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  /* — Arriving from a demo's "Fork & Edit" button — */
  useEffect(() => {
    if (initialView !== 'saved') return;
    // Runs once per mount: the ref is set before the first await so React's
    // double-invoked dev effects cannot save the snippet twice.
    if (forkRef.current) return;
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (!hash.startsWith('#fork=')) return;
    forkRef.current = true;

    const payload = readFork(hash.slice(6));
    if (!payload) {
      window.history.replaceState(null, '', '/ui-snippets/mycode/');
      showToast('That fork link could not be read');
      return;
    }

    const now = new Date().toISOString();
    const record = {
      id: uuid(),
      name: payload.name,
      tags: [],
      cdnUrls: payload.cdnUrls,
      html: payload.html,
      css:  payload.css,
      js:   payload.js,
      createdAt: now,
      updatedAt: now,
    };

    (async () => {
      try {
        await dbPut(record);
        await loadCustomSnippets();
        // Swapping the fragment for ?id= hands the rest to the saved-param
        // effect above, so the fork opens through the same path as any other
        // snippet — and a refresh reopens it instead of forking again.
        router.replace(`/ui-snippets/mycode/?id=${record.id}`, { scroll: false });
        showToast(`Forked "${record.name}" into My Code`);
        syncRef.current?.forcePush();
      } catch {
        showToast('Could not save the forked snippet');
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync showEditor with URL — back/forward navigation changes initialSnippetId prop
  useEffect(() => {
    if (!initialSnippetId && wantsNew) { applyBlank(); return; }
    if (!initialSnippetId) {
      setShowEditor(false);
      setActiveId(null);
      setActiveIsCustom(false);
      setIsNewBlank(false);
      // Only switch to library if there's no saved param and not on the /saved/ route
      if (!searchParams.get('id') && !searchParams.get('saved') && initialView !== 'saved') setSidebarTab('library');
    } else {
      if (SNIPPET_META.has(initialSnippetId)) {
        if (initialSnippetId !== shownLibIdRef.current || activeIsCustom) openLibSnippet(initialSnippetId);
        setShowEditor(true); setIsNewBlank(false);
      }
    }
  }, [initialSnippetId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { cdnUrlsRef.current = cdnUrls; }, [cdnUrls]);

  useEffect(() => { setConsoleLogs([]); }, [activeId]);

  // Nothing to show (cleared, or a fresh run): collapse, since an empty console can't be toggled.
  useEffect(() => { if (consoleLogs.length === 0) setConsoleOpen(false); }, [consoleLogs.length]);

  // Keep the preview hidden behind a loading screen on every snippet load,
  // auto-clicking Refresh at 500ms, then reveal it in one instant flash —
  // no fade, just a hard show.
  useEffect(() => {
    if (!showEditor) return;
    setPreviewVisible(false);
    const timer = setTimeout(() => {
      setPreviewKey(k => k + 1);
      setPreviewVisible(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [activeId, showEditor]);

  useEffect(() => {
    function handler(e) {
      if (e.data?._uisnip !== 'console') return;
      setConsoleLogs(prev => [...prev, { id: Date.now() + Math.random(), level: e.data.level, args: e.data.args }]);
    }
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  useEffect(() => {
    if (consoleOpen) consoleEndRef.current?.scrollIntoView({ block: 'nearest' });
  }, [consoleLogs, consoleOpen]);

  /* — Init — */
  useEffect(() => {
    loadCustomSnippets();
    try { const saved = localStorage.getItem('uis_sort'); if (saved) setSortOrder(saved); } catch {}
    // Keep in sync with saves/deletes made elsewhere (e.g. the Sidebar's My Code
    // list has its own delete button) — uiSnippetsDb dispatches this on every write.
    window.addEventListener('uis-custom-snippets-changed', loadCustomSnippets);
    return () => window.removeEventListener('uis-custom-snippets-changed', loadCustomSnippets);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* — Mobile — */
  useEffect(() => {
    // Tablet widths: collapse the code panel to give the preview room. Only on entering the
    // tablet range (or first load there), so a manual reopen isn't undone on every resize.
    let wasTablet = false;
    const check = (initial = false) => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      const tablet = !mobile && window.innerWidth <= 1100;
      setIsTablet(tablet);
      if (tablet && !wasTablet) { setEditorVisible(false); setPreviewMode(m => (m === 'desktop' ? 'tablet' : m)); }
      wasTablet = tablet;
      if (mobile) {
        if (initial) {
          setHtmlCollapsed(true);
          setCssCollapsed(true);
          setJsCollapsed(true);
        }
      }
    };
    check(true);
    const onResize = () => check(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* — Close popovers on outside click — */
  useEffect(() => {
    function handler(e) {
      if (showSave && savePopRef.current && !savePopRef.current.contains(e.target)) setShowSave(false);
      if (showCdn    && cdnPopRef.current    && !cdnPopRef.current.contains(e.target))    setShowCdn(false);
      if (showCdnCss && cdnCssPopRef.current && !cdnCssPopRef.current.contains(e.target)) setShowCdnCss(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showSave, showCdn, showCdnCss]);

  /* — IndexedDB helpers — */
  async function loadCustomSnippets() {
    try {
      const all = await dbGetAll();
      setCustomSnippets(all.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
    } catch {}
    setCustomSnippetsLoaded(true);
  }

  /* — Preview — */
  function clearJsCountdown() {
    clearInterval(jsCountdownRef.current);
    clearTimeout(jsDebounceRef.current);
    setJsCountdown(null);
  }

  function runPreview(html, css, js) {
    clearTimeout(debounceRef.current);
    clearJsCountdown();
    setConsoleLogs([]);
    setSrcDoc(buildSrcdoc(html, css, js, cdnUrlsRef.current, isGameRef.current));
    // An unchanged srcDoc string wouldn't reload the iframe, so Run would do
    // nothing on unedited code: remount it so the JS really executes again.
    setPreviewKey(k => k + 1);
  }

  function queuePreview(html, css, js, jsChanged = false) {
    clearTimeout(debounceRef.current);
    if (jsChanged) {
      clearJsCountdown();
      const SECS = 5;
      setJsCountdown(SECS);
      let remaining = SECS;
      jsCountdownRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearInterval(jsCountdownRef.current);
          setJsCountdown(null);
          setConsoleLogs([]);
          setSrcDoc(buildSrcdoc(html, css, js, cdnUrlsRef.current, isGameRef.current));
        } else {
          setJsCountdown(remaining);
        }
      }, 1000);
    } else {
      debounceRef.current = setTimeout(() => { setConsoleLogs([]); setSrcDoc(buildSrcdoc(html, css, js, cdnUrlsRef.current, isGameRef.current)); }, 200);
    }
  }

  /* — Load snippet — */
  function loadSnippet(id, isCustom = false) {
    if (!isCustom) { if (SNIPPET_META.has(id)) openLibSnippet(id); return; }
    const sn = customSnippets.find(x => x.id === id);
    if (!sn) return;
    setActiveId(id);
    setActiveIsCustom(isCustom);
    htmlRef.current = sn.html; cssRef.current = sn.css; jsRef.current = sn.js;
    setHtmlCode(sn.html); setCssCode(sn.css); setJsCode(sn.js); fitPanelsTo(sn);
    const snUrls = sn.cdnUrls || []; setCdnUrls(snUrls); cdnUrlsRef.current = snUrls;
    isGameRef.current = false;
    setSrcDoc(buildSrcdoc(sn.html, sn.css, sn.js, snUrls));
  }

  /* — Reset helpers — */
  function getOriginal() {
    return activeIsCustom
      ? customSnippets.find(x => x.id === activeId)
      : getLoadedSnippet(activeId);
  }
  function resetHtml() {
    const sn = getOriginal(); if (!sn) return;
    htmlRef.current = sn.html; setHtmlCode(sn.html);
    queuePreview(sn.html, cssRef.current, jsRef.current);
    showToast('HTML reset');
  }
  function resetCss() {
    const sn = getOriginal(); if (!sn) return;
    cssRef.current = sn.css; setCssCode(sn.css);
    queuePreview(htmlRef.current, sn.css, jsRef.current);
    showToast('CSS reset');
  }
  function resetJs() {
    const sn = getOriginal(); if (!sn) return;
    jsRef.current = sn.js; setJsCode(sn.js);
    queuePreview(htmlRef.current, cssRef.current, sn.js);
    showToast('JS reset');
  }

  /* — Code change handlers — */
  const onHtml = useCallback(val => {
    htmlRef.current = val; setHtmlCode(val);
    queuePreview(val, cssRef.current, jsRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const onCss = useCallback(val => {
    cssRef.current = val; setCssCode(val);
    queuePreview(htmlRef.current, val, jsRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const onJs = useCallback(val => {
    jsRef.current = val; setJsCode(val);
    queuePreview(htmlRef.current, cssRef.current, val, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* — Update existing saved snippet — */
  async function updateSnippet() {
    const sn = customSnippets.find(x => x.id === activeId);
    if (!sn) return;
    const record = { ...sn, html: htmlRef.current, css: cssRef.current, js: jsRef.current, cdnUrls: cdnUrlsRef.current, updatedAt: new Date().toISOString() };
    try {
      await dbPut(record);
      await loadCustomSnippets();
      showToast(`Saved "${sn.name}"`);
      syncRef.current?.forcePush();
    } catch {
      showToast('Save failed');
    }
  }

  /* — Save to IndexedDB — */
  async function saveSnippet() {
    if (!saveName.trim()) return;
    setSaveStatus('saving');
    const now = new Date().toISOString();
    const pendingTag = saveTagInput.trim().toLowerCase();
    const finalTags = pendingTag && !saveTags.includes(pendingTag)
      ? [...saveTags, pendingTag]
      : saveTags;
    const record = {
      id: uuid(),
      name: saveName.trim(),
      tags: finalTags,
      cdnUrls: cdnUrlsRef.current,
      html: htmlRef.current,
      css:  cssRef.current,
      js:   jsRef.current,
      createdAt: now,
      updatedAt: now,
    };
    try {
      await dbPut(record);
      await loadCustomSnippets();
      setSaveStatus('saved');
      showToast(`Forked "${record.name}"`);
      syncRef.current?.forcePush();
      setTimeout(() => {
        setShowSave(false); setSaveName(''); setSaveTags([]); setSaveTagInput(''); setSaveStatus(''); setIsNewBlank(false);
        // Open the saved copy so the user lands on it instead of the original
        router.push(`/ui-snippets/mycode/?id=${record.id}`, { scroll: false });
      }, 900);
    } catch {
      setSaveStatus('');
      showToast('Fork failed');
    }
  }

  /* — Delete custom snippet — */
  async function deleteCustomSnippet(id) {
    try {
      trackDeletion(id);
      await dbDelete(id);
      await loadCustomSnippets();
      if (activeId === id) loadSnippet(SNIPPETS[0].id, false);
      syncRef.current?.forcePush();
      showToast('Snippet deleted');
    } catch {}
  }

  /* — Framework exports — all delegate to the shared converters in
     src/lib/snippet-exporters.js so the toolbar, the Test Exports lightbox,
     and the on-page code tabs always emit identical code. — */
  function currentSn() {
    return { html: htmlRef.current, css: cssRef.current, js: jsRef.current, title: activeSn?.title, id: activeId || 'snippet', cdnUrls: cdnUrlsRef.current };
  }
  function downloadText(content, filename, type = 'text/plain') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function exportReact() {
    const sn = currentSn();
    downloadText(toReactComponent(sn), componentName(sn) + '.jsx');
    showToast('React component downloaded!');
  }

  function exportTailwind() {
    const sn = currentSn();
    downloadText(toTailwindComponent(sn), componentName(sn) + '.tailwind.jsx');
    showToast('React + Tailwind downloaded!');
  }

  function exportTailwindHtml() {
    const sn = currentSn();
    downloadText(toTailwindHtml(sn), sn.id + '.tailwind.html', 'text/html');
    showToast('Tailwind downloaded!');
  }

  function exportVue() {
    const sn = currentSn();
    downloadText(toVueSfc(sn), componentName(sn) + '.vue');
    showToast('Vue SFC downloaded!');
  }

  function exportAngular() {
    const sn = currentSn();
    downloadText(toAngularComponent(sn), angularSelector(componentName(sn)) + '.component.ts');
    showToast('Angular component downloaded!');
  }

  /* — Download standalone HTML file (shared toHtmlFile converter) — */
  function downloadSnippet() {
    downloadText(toHtmlFile(currentSn()), `${activeId}.html`, 'text/html');
    showToast('Downloaded!');
  }

  // Games: the code, the exports and Fork are for supporters (the game itself stays playable, Embed stays free)
  const codeLocked = !activeIsCustom && isPatreonGame(activeId) && !premiumUnlocked;

  /* — Options for the single Export dropdown (labels + what each produces) — */
  const exportOptionsAll = [
    // Test Exports needs room for its side-by-side lightbox — desktop only.
    ...(!isMobile && !isTablet ? [{ label: 'Test Exports', sub: 'Preview & try every format live', onClick: () => setTesterOpen(true) }] : []),
    { label: 'HTML',            sub: 'Standalone .html file',                onClick: downloadSnippet },
    { label: 'HTML + Tailwind',  sub: 'Standalone file via Tailwind CDN',     onClick: exportTailwindHtml },
    { label: 'React',            sub: 'JSX component (.jsx) with useEffect',   onClick: exportReact },
    { label: 'React + Tailwind', sub: 'JSX with Tailwind utility classes',     onClick: exportTailwind },
    { label: 'Vue',              sub: 'Vue 3 single-file component (.vue)',    onClick: exportVue },
    { label: 'Angular',          sub: 'Standalone component (.component.ts)',  onClick: exportAngular },
    // Embed only exists for library snippets — a custom/MyCode snippet has no
    // canonical /ui-snippets/[slug]/ page for the embed iframe to point back to.
    ...(!activeIsCustom ? [{ label: 'Embed', sub: 'Live-preview <iframe> for WordPress & other sites', onClick: () => setEmbedModalOpen(true) }] : []),
  ];
  const exportOptions = codeLocked
    ? exportOptionsAll.map(o => (o.label === 'Embed' ? o : { ...o, locked: true, sub: 'For Patreon supporters', onClick: () => setUnlockOpen(true) }))
    : exportOptionsAll;

  /* — Toast — */
  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2000); }

  async function getLocalData() {
    const all = await dbGetAll();
    return { snippets: all, deleted: getDeletedMap() };
  }

  async function onPullData(remote) {
    const remoteSnippets = remote.snippets || [];
    const remoteDeleted = remote.deleted || {};
    const local = await dbGetAll();
    const localDeleted = getDeletedMap();
    const mergedDeleted = { ...remoteDeleted, ...localDeleted };
    const map = new Map();
    [...local, ...remoteSnippets].forEach(r => {
      const deletedAt = mergedDeleted[r.id];
      if (deletedAt && new Date(deletedAt) >= new Date(r.updatedAt)) return;
      const ex = map.get(r.id);
      if (!ex || new Date(r.updatedAt) > new Date(ex.updatedAt)) map.set(r.id, r);
    });
    const merged = [...map.values()];
    try { localStorage.setItem(LS_DELETED, JSON.stringify(mergedDeleted)); } catch {}
    await dbClear();
    await Promise.all(merged.map(r => dbPut(r)));
    await loadCustomSnippets();
  }

  /* — Maximize preview — also collapses the site-wide left Sidebar (a
     separate component under the root layout) via a window event, since
     there's no shared state between them. */
  function toggleMaximize() {
    if (!isMaximized) {
      setEditorVisible(false);
      setIsMaximized(true);
      try { window.dispatchEvent(new CustomEvent('sidebar-collapse-request', { detail: true })); } catch {}
    } else {
      setEditorVisible(!codeHiddenPref());
      setIsMaximized(false);
      try { window.dispatchEvent(new CustomEvent('sidebar-collapse-request', { detail: false })); } catch {}
    }
  }

  /* — Drag handlers — */
  function onSplitDragStart(e) {
    e.preventDefault();
    document.body.style.userSelect = 'none';
    document.querySelectorAll('iframe').forEach(f => { f.style.pointerEvents = 'none'; });

    function move(ev) {
      if (!bodyRef.current) return;
      const rect  = bodyRef.current.getBoundingClientRect();
      const avail = rect.width - 4;
      // Measure from whichever side the editor is docked to.
      const editorPx = codeRight ? rect.right - ev.clientX : ev.clientX - rect.left;
      if (editorPx < 300) {
        showCode(false);
      } else {
        showCode(true);
        setEditorWidth(Math.min(avail * 0.75, editorPx));
      }
    }

    function up() {
      document.body.style.userSelect = '';
      document.querySelectorAll('iframe').forEach(f => { f.style.pointerEvents = ''; });
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    }

    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }

  function onHtmlCssDragStart(e) {
    e.preventDefault();
    if (!editorRef.current) return;
    const startY    = e.clientY;
    const htmlEl    = editorRef.current.querySelector('[data-panel="html"]');
    const cssEl     = editorRef.current.querySelector('[data-panel="css"]');
    const startHtmlH = htmlEl.getBoundingClientRect().height;
    const startCssH  = cssEl.getBoundingClientRect().height;
    const combinedH  = startHtmlH + startCssH;
    const combinedFlex = htmlFlex + cssFlex;
    startDrag(ev => {
      const newHtmlH = Math.max(44, Math.min(combinedH - 44, startHtmlH + (ev.clientY - startY)));
      setHtmlFlex(newHtmlH / combinedH * combinedFlex);
      setCssFlex((combinedH - newHtmlH) / combinedH * combinedFlex);
    });
  }

  function onCssJsDragStart(e) {
    e.preventDefault();
    if (!editorRef.current) return;
    const startY    = e.clientY;
    const cssEl     = editorRef.current.querySelector('[data-panel="css"]');
    const jsEl      = editorRef.current.querySelector('[data-panel="js"]');
    const startCssH  = cssEl.getBoundingClientRect().height;
    const startJsH   = jsEl.getBoundingClientRect().height;
    const combinedH  = startCssH + startJsH;
    const combinedFlex = cssFlex + jsFlex;
    startDrag(ev => {
      const newCssH = Math.max(44, Math.min(combinedH - 44, startCssH + (ev.clientY - startY)));
      setCssFlex(newCssH / combinedH * combinedFlex);
      setJsFlex((combinedH - newCssH) / combinedH * combinedFlex);
    });
  }

  // Library: the index row ({id, title, category}) — nothing here needs the code.
  const activeSn = activeIsCustom
    ? customSnippets.find(x => x.id === activeId)
    : SNIPPET_META.get(activeId);

  const cssHeaderExtra = (
    <div style={{ position: 'static' }} ref={cdnCssPopRef} onClick={e => e.stopPropagation()}>
      <button className={`${s.panelBtn} ${showCdnCss ? s.panelBtnActive : ''}`} onClick={e => { e.stopPropagation(); setShowCdnCss(v => !v); }} title="Add external CSS libraries" style={{ position: 'relative' }}>
        CDN{cdnUrls.filter(u => /\.css(\?.*)?$/.test(u)).length > 0 && <span className={s.cdnCount}>({cdnUrls.filter(u => /\.css(\?.*)?$/.test(u)).length})</span>}
      </button>
      {showCdnCss && (
        <div className={s.cdnPopover}>
          <p className={s.savePopTitle}>CSS Libraries</p>
          <p className={s.cdnDesc}>Paste a CSS CDN URL. Press Enter to add.</p>
          <input className={s.saveInput} value={cdnCssInput} onChange={e => setCdnCssInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { const url = cdnCssInput.trim(); if (url && !cdnUrls.includes(url)) { const next = [...cdnUrls, url]; setCdnUrls(next); cdnUrlsRef.current = next; queuePreview(htmlRef.current, cssRef.current, jsRef.current); } setCdnCssInput(''); } }}
            placeholder="https://cdn.jsdelivr.net/..." autoFocus />
          {cdnUrls.filter(u => /\.css(\?.*)?$/.test(u)).length > 0 && (
            <div className={s.cdnList}>
              {cdnUrls.map((url, i) => /\.css(\?.*)?$/.test(url) ? (
                <div key={i} className={s.cdnItem}>
                  <span className={s.cdnUrl}>{url}</span>
                  <button className={s.cdnCopyBtn} onClick={() => { navigator.clipboard.writeText(url).catch(() => {}); setCopiedCdnUrl(url); setTimeout(() => setCopiedCdnUrl(c => c === url ? null : c), 1200); }} title="Copy URL">
                    {copiedCdnUrl === url ? '✓' : '⧉'}
                  </button>
                  <button className={s.cdnRemoveBtn} onClick={() => { const next = cdnUrls.filter((_,j)=>j!==i); setCdnUrls(next); cdnUrlsRef.current=next; queuePreview(htmlRef.current,cssRef.current,jsRef.current); }} title="Remove">×</button>
                </div>
              ) : null)}
            </div>
          )}
          <div className={s.cdnSuggestions}>
            {[
              { label: 'Bootstrap', url: 'https://cdn.jsdelivr.net/npm/bootstrap@5/dist/css/bootstrap.min.css' },
              { label: 'Font Awesome', url: 'https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6/css/all.min.css' },
              { label: 'Tailwind', url: 'https://cdn.jsdelivr.net/npm/tailwindcss@3/dist/tailwind.min.css' },
              { label: 'Animate.css', url: 'https://cdn.jsdelivr.net/npm/animate.css@4/animate.min.css' },
              { label: 'Bulma', url: 'https://cdn.jsdelivr.net/npm/bulma@0.9/css/bulma.min.css' },
              { label: 'normalize', url: 'https://cdn.jsdelivr.net/npm/normalize.css@8/normalize.min.css' },
            ].filter(x => !cdnUrls.includes(x.url)).map(({ label, url }) => (
              <button key={label} className={s.cdnSuggestBtn} onClick={() => { const next=[...cdnUrls,url]; setCdnUrls(next); cdnUrlsRef.current=next; queuePreview(htmlRef.current,cssRef.current,jsRef.current); }}>{label}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const jsHeaderExtra = (
    <div style={{ position: 'static', display: 'flex', alignItems: 'center', gap: 4 }} ref={cdnPopRef} onClick={e => e.stopPropagation()}>
      <button className={`${s.panelBtn} ${jsCountdown !== null ? s.panelBtnActive : ''}`} onClick={e => { e.stopPropagation(); runPreview(htmlRef.current, cssRef.current, jsRef.current); }} title="Run JS now">
        {jsCountdown !== null ? `▶ ${jsCountdown}s` : '▶ Run'}
      </button>
      <button className={`${s.panelBtn} ${showCdn ? s.panelBtnActive : ''}`} onClick={e => { e.stopPropagation(); setShowCdn(v => !v); }} title="Add external libraries">
        CDN{cdnUrls.length > 0 && <span className={s.cdnCount}>({cdnUrls.length})</span>}
      </button>
      {showCdn && (
        <div className={s.cdnPopover}>
          <p className={s.savePopTitle}>External Libraries</p>
          <p className={s.cdnDesc}>Paste a CDN URL (JS or CSS). Press Enter to add.</p>
          <input className={s.saveInput} value={cdnInput} onChange={e => setCdnInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { const url = cdnInput.trim(); if (url && !cdnUrls.includes(url)) { const next = [...cdnUrls, url]; setCdnUrls(next); cdnUrlsRef.current = next; queuePreview(htmlRef.current, cssRef.current, jsRef.current); } setCdnInput(''); } }}
            placeholder="https://cdn.jsdelivr.net/..." autoFocus />
          {cdnUrls.length > 0 && <div className={s.cdnList}>{cdnUrls.map((url, i) => (
            <div key={i} className={s.cdnItem}>
              <span className={s.cdnUrl}>{url}</span>
              <button className={s.cdnCopyBtn} onClick={() => { navigator.clipboard.writeText(url).catch(() => {}); setCopiedCdnUrl(url); setTimeout(() => setCopiedCdnUrl(c => c === url ? null : c), 1200); }} title="Copy URL">
                {copiedCdnUrl === url ? '✓' : '⧉'}
              </button>
              <button className={s.cdnRemoveBtn} onClick={() => { const next = cdnUrls.filter((_,j)=>j!==i); setCdnUrls(next); cdnUrlsRef.current=next; queuePreview(htmlRef.current,cssRef.current,jsRef.current); }} title="Remove">×</button>
            </div>
          ))}</div>}
          <div className={s.cdnSuggestions}>
            {[{label:'jQuery',url:'https://cdn.jsdelivr.net/npm/jquery@3/dist/jquery.min.js'},{label:'GSAP',url:'https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js'},{label:'Alpine.js',url:'https://cdn.jsdelivr.net/npm/alpinejs@3/dist/cdn.min.js'},{label:'Anime.js',url:'https://cdn.jsdelivr.net/npm/animejs@3/lib/anime.min.js'},{label:'React',urls:['https://cdn.jsdelivr.net/npm/react@18/umd/react.production.min.js','https://cdn.jsdelivr.net/npm/react-dom@18/umd/react-dom.production.min.js','https://cdn.jsdelivr.net/npm/@babel/standalone/babel.min.js']},{label:'Lodash',url:'https://cdn.jsdelivr.net/npm/lodash@4/lodash.min.js'},{label:'Chart.js',url:'https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js'},{label:'Three.js',url:'https://cdn.jsdelivr.net/npm/three@0.160/build/three.min.js'},{label:'D3',url:'https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js'}]
              .filter(x => x.urls ? !x.urls.every(u => cdnUrls.includes(u)) : !cdnUrls.includes(x.url))
              .map(({label,url,urls}) => (
              <button key={label} className={s.cdnSuggestBtn} title={urls ? 'Adds React, ReactDOM & Babel (for JSX)' : undefined} onClick={() => { const add=(urls||[url]).filter(u=>!cdnUrls.includes(u)); const next=[...cdnUrls,...add]; setCdnUrls(next); cdnUrlsRef.current=next; queuePreview(htmlRef.current,cssRef.current,jsRef.current); }}>{label}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Prev / Next / Random in the preview toolbar, spanning the whole library.
  // Mirrors the gallery's own
  // sortOrder so "Next" always advances in the same direction the gallery
  // cards are shown — when sortOrder is 'newest' the gallery reverses
  // VISIBLE_SNIPPETS, so this must reverse the same way or Next/Prev end up
  // backwards from what's on screen.
  //
  // They always follow the sidebar's own list when it contains the open
  // snippet: search, category, tag, Related and sort all applied, exactly as
  // shown there (a filter restored from storage counts too).
  // Otherwise, while "Related" is on, they stay inside the active snippet's
  // category in the sidebar's sort order.
  const sidebarStack = (!activeIsCustom && activeSn && sidebarNav.ids?.includes(activeId))
    ? sidebarNav.ids.map(id => SNIPPET_BY_ID.get(id)).filter(Boolean)
    : null;
  const relatedNavOn = sidebarNav.related && !activeIsCustom && !!activeSn?.category;
  const catSnippets  = (!activeIsCustom && activeSn)
    ? (() => {
        if (sidebarStack) return sidebarStack;
        if (relatedNavOn) {
          const cat = VISIBLE_SNIPPETS.filter(sn => sn.category === activeSn.category);
          return sidebarNav.sort === 'newest' ? freshestFirst(cat) : cat;
        }
        const base = VISIBLE_SNIPPETS;
        return sortOrder === 'newest' ? freshestFirst(base) : base;
      })()
    : [];
  const randomLabel  = relatedNavOn ? 'Random related snippet'
    : (sidebarStack && sidebarStack.length < VISIBLE_SNIPPETS.length) ? 'Random from this filter'
    : 'Random snippet';
  const catIdx       = catSnippets.findIndex(s => s.id === activeId);
  const prevCatSn    = catIdx > 0 ? catSnippets[catIdx - 1] : null;
  const nextCatSn    = catIdx < catSnippets.length - 1 ? catSnippets[catIdx + 1] : null;

  // Prev / Next across all My Code snippets
  const customSorted  = useMemo(() =>
    savedSortOrder === 'newest'
      ? [...customSnippets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      : [...customSnippets].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
  [customSnippets, savedSortOrder]);
  const customIdx     = customSorted.findIndex(s => s.id === activeId);
  const prevCustomSn  = customIdx > 0 ? customSorted[customIdx - 1] : null;
  const nextCustomSn  = customIdx < customSorted.length - 1 ? customSorted[customIdx + 1] : null;

  /* — Render — */
  // Gallery routes (bare /ui-snippets/, a category, a tag) show a grid, not
  // the editor — let the page's own scroll carry it instead of boxing it
  // into a fixed-viewport inner scroll pane on top of the main page scroll.
  // Gallery layout (page scrolls, no fixed-height inner pane) for every grid view:
  // the library gallery / categories / tags AND the My Code saved-snippet grid.
  const galleryMode = !showEditor;

  // AdSense writes "height: auto !important" (inline) on every parent of the gallery's responsive top ad. The gallery and the
  // editor share those elements, so opening a snippet from a grid (My Code, the library) kept that inline height and the
  // editor shrank to its content (about 360px) until a reload. In editor mode, strip those forced heights and restore the
  // section's viewport height, and keep doing it if AdSense writes them again.
  const wrapRef = useRef(null);
  const wasGallery = useRef(galleryMode);
  useEffect(() => {
    // Leaving a grid for the editor: start at the top, or a grid scrolled down leaves the editor's header off-screen
    if (wasGallery.current && !galleryMode && window.scrollY > 0) window.scrollTo(0, 0);
    wasGallery.current = galleryMode;
    if (galleryMode) return undefined;
    const wrap = wrapRef.current;
    if (!wrap || typeof MutationObserver === 'undefined') return undefined;
    const chain = [];
    for (let el = wrap; el && el !== document.body; el = el.parentElement) chain.push(el);
    const fix = () => {
      chain.forEach(el => {
        ['height', 'min-height', 'max-height'].forEach(prop => {
          if (el.style.getPropertyPriority(prop) === 'important') el.style.removeProperty(prop);
        });
        if (el.hasAttribute('data-uis-tool-section')) {
          const h = 'calc(100dvh - var(--pnav-h, 25px))';
          if (el.style.height !== h) el.style.height = h;
        }
      });
    };
    fix();
    const mo = new MutationObserver(fix);
    chain.forEach(el => mo.observe(el, { attributes: true, attributeFilter: ['style'] }));
    return () => mo.disconnect();
  }, [galleryMode]);
  // Which header section is current: My Code (its gallery, its snippets, a new blank one) or the library.
  const inMyCode = initialView === 'saved' || activeIsCustom || isNewBlank || wantsNew;
  // Whether the related-snippets overlay over the code is showing (the "Related" button is active while it is)
  const [relatedOpen, setRelatedOpen] = useState(false);
  useEffect(() => {
    const on = e => setRelatedOpen(!!e.detail);
    window.addEventListener(RELATED_STATE_EVENT, on);
    return () => window.removeEventListener(RELATED_STATE_EVENT, on);
  }, []);
  // Code panel stays on the left everywhere, same as My Code.
  const codeRight = false;

  // Snippet / My Code editor on desktop: the header moves into the top of the code
  // column so the preview column (toolbar, ad, preview) starts at the very top.
  // Also while the code panel is collapsed: the header then hides with the column
  // instead of reappearing as a full-width bar, so the layout stays the same.
  const headerInCode = !isMobile && showEditor;
  // Save / Fork / Export / sync. Rendered in the header normally, or in the preview
  // toolbar (left of the device buttons) when the header sits in the code column.
  const forkPos = useScrollToolbarMenu(showSave, setShowSave, savePopRef);
  // Refresh sits first in the centred Search / Prev / Next group; when that group is not shown
  // (new blank snippet, nothing saved yet) it falls back to the right-hand buttons.
  const hasPreviewNav = (activeIsCustom && customSorted.length > 0) || (!activeIsCustom && !!activeSn);
  const refreshBtn = (
    <button
      className={`${s.navBtn} ${s.navBtnLabeled} ${s.refreshBtn}`}
      style={{ padding: '0 10px' }}
      onClick={() => setPreviewKey(k => k + 1)}
      title="Refresh preview — click if nothing appears"
      aria-label="Refresh preview"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
    </button>
  );
  const headerRightEl = (
        <div className={s.headerRight}>
          {/* Save — update existing or open dialog for new blank */}
          {showEditor && (activeIsCustom || isNewBlank) && (
            <button
              className={`${s.iconBtn} ${s.iconBtnAccent}`}
              onClick={() => isNewBlank ? (setSaveName(''), setShowSave(v => !v), setSaveStatus('')) : updateSnippet()}
              title={isNewBlank ? 'Name and save this snippet' : 'Save changes to this snippet'}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              Save
            </button>
          )}
          {showEditor && !isMobile && !hasPreviewNav && refreshBtn}
          {showEditor && !isMobile && (
            <DeviceMenu
              mode={previewMode}
              onChange={setPreviewMode}
              allowDesktop={!isTablet}
              onPopOut={() => {
                const blob = new Blob([srcDoc], { type: 'text/html' });
                const url = URL.createObjectURL(blob);
                const win = window.open(url, '_blank', 'width=' + screen.width + ',height=' + screen.height);
                if (win) { win.addEventListener('load', () => URL.revokeObjectURL(url)); }
              }}
            />
          )}
          {showEditor && !isMobile && <FullscreenButton />}
          {/* Fork & Edit — save your own editable copy, only when a snippet is open */}
          {showEditor && <div className={`${s.popoverAnchor} ${s.forkAnchor}`} ref={savePopRef}>
            <button
              className={s.iconBtn}
              onClick={() => { if (codeLocked) { setUnlockOpen(true); return; } setSaveName(activeSn?.title || activeSn?.name || ''); setShowSave(v => !v); setSaveStatus(''); }}
              title={codeLocked ? 'Fork is for Patreon supporters: click to enter the passcode' : 'Fork this snippet into your own editable copy'}
              aria-label="Fork this snippet"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="12" cy="19" r="2.5"/><path d="M6 7.5v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2"/><line x1="12" y1="11.5" x2="12" y2="16.5"/></svg>
            </button>
            {showSave && (
              <div className={s.savePopover} style={forkPos || undefined}>
                <p className={s.savePopTitle}>Fork &amp; Edit</p>
                <input
                  className={s.saveInput}
                  value={saveName}
                  onChange={e => setSaveName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && saveSnippet()}
                  placeholder="Name your fork..."
                  ref={el => { if (el) el.focus({ preventScroll: true }); }} /* plain autoFocus scrolled the preview pane and threw the popover's position off */
                />
                <div className={s.tagLabel}>Tags <span className={s.tagHint}>(optional · Enter to add)</span></div>
                <div className={s.tagInputWrap} onClick={e => e.currentTarget.querySelector('input')?.focus()}>
                  {saveTags.map(tag => (
                    <span key={tag} className={s.tagChip}>
                      {tag}
                      <button className={s.tagChipX} type="button" onClick={() => setSaveTags(t => t.filter(x => x !== tag))}>×</button>
                    </span>
                  ))}
                  <input
                    className={s.tagTextInput}
                    value={saveTagInput}
                    onChange={e => setSaveTagInput(e.target.value)}
                    onKeyDown={e => {
                      if ((e.key === 'Enter' || e.key === ',') && saveTagInput.trim()) {
                        e.preventDefault();
                        const tag = saveTagInput.trim().toLowerCase().replace(/,/g, '');
                        if (tag && !saveTags.includes(tag)) setSaveTags(t => [...t, tag]);
                        setSaveTagInput('');
                      }
                      if (e.key === 'Backspace' && !saveTagInput && saveTags.length) {
                        setSaveTags(t => t.slice(0, -1));
                      }
                    }}
                    placeholder={saveTags.length ? '' : 'e.g. dark, form, work...'}
                  />
                </div>
                <div className={s.saveActions}>
                  <button className={s.saveCancelBtn} onClick={() => { setShowSave(false); setSaveTags([]); setSaveTagInput(''); }}>Cancel</button>
                  <button
                    className={s.saveConfirmBtn}
                    onClick={saveSnippet}
                    disabled={!saveName.trim() || saveStatus === 'saving'}
                  >
                    {saveStatus === 'saving' ? 'Forking...' : saveStatus === 'saved' ? '✓ Forked' : 'Fork'}
                  </button>
                </div>
              </div>
            )}
          </div>}

          {showEditor && !isMobile && !activeIsCustom && libAiPrompt && libAiPrompt.id === activeId && (
            <AiPromptButton
              prompt={libAiPrompt.prompt}
              title={activeSn?.title || activeSn?.name}
              locked={(LOCK_SNIPPET_AI || isPatreonGame(activeId)) && !premiumUnlocked}
              onUnlock={() => setUnlockOpen(true)}
            />
          )}
          <PremiumUnlockDialog open={unlockOpen} onClose={() => setUnlockOpen(false)} />

          {!isMobile && showEditor && (
            <>
              <ExportMenu options={exportOptions} />
            </>
          )}

          {/* GitHub sync is shown in My Code only. Kept mounted (just hidden) elsewhere so a save
              started from the library (Fork & Edit etc.) still reaches syncRef.forcePush(). */}
          <span style={{ display: inMyCode ? 'contents' : 'none' }}>
            <GistSyncButton ref={syncRef} toolKey="us" fileName="fwd-ui-snippets.json" description="webdevpuneet.com — UI Snippets" getLocalData={getLocalData} onPullData={onPullData} />
          </span>

          {toast && <span className={s.toast}>{toast}</span>}
        </div>
  );

  const headerEl = (
      <header className={`${s.header} ${headerInCode ? s.headerInCode : ''} ${!activeIsCustom && !isNewBlank ? s.headerHideMobile : ''}`}>
        <div className={s.headerLeft}>
          <a href="/ui-snippets/" className={`${s.headerBrand} ${!inMyCode ? s.headerBrandActive : ''}`}>
            <img src="/icons/ui-snippets.svg" width="20" height="20" alt="" />
            <span className={s.headerTitle}>UI Snippets</span>
          </a>
          <a href="/ui-snippets/mycode/" className={`${s.headerBrand} ${inMyCode ? s.headerBrandActive : ''}`}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
            <span className={s.headerTitle}>My Code</span>
            {customSnippets.length > 0 && <span className={s.savedCount}>{customSnippets.length}</span>}
          </a>
          {headerInCode && (
            <button
              className={s.codeCollapseBtn}
              onClick={() => showCode(false)}
              title="Collapse code panel"
              aria-label="Collapse code panel"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
          )}
          <div className={s.createRow}>
          {/* Create is hidden on library snippets (the Related / View Code button takes the whole row); My Code keeps it */}
          {!(headerInCode && !inMyCode && activeSn?.category) && (
          <button
            className={s.headerBrand}
            onClick={() => {
              // navStart()'s loading pill only ever hides itself on a pathname
              // change (see NavPill in layout.js) — already being on
              // /ui-snippets/mycode/ means router.push below is a same-URL
              // no-op, so the pill would show and then never get told to hide.
              // Always land on the blank editor, from a snippet, the gallery or My Code:
              // ?new=1 replaces any ?id= so a reload does not reopen the old snippet.
              // navStart()'s pill only hides on a pathname change, so skip it when staying on /mycode/.
              const onMycode = typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/ui-snippets/mycode';
              const onNew = onMycode && new URLSearchParams(window.location.search).get('new') === '1';
              if (!onMycode) {
                // Coming from another page: a full page load, not a client-side push, so the
                // AdSense loader that page started is gone (My Code runs without ads).
                window.location.assign('/ui-snippets/mycode/?new=1');
                return;
              }
              applyBlank();
              if (!onNew) router.push('/ui-snippets/mycode/?new=1', { scroll: false });
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span className={s.headerTitle}>Create</span>
          </button>
          )}
          {/* Toggles the related-snippets overlay over the code (library snippets, desktop); active while it shows */}
          {headerInCode && !inMyCode && activeSn?.category && (
            <button
              type="button"
              className={`${s.headerBrand} ${s.relatedOpenBtn} ${relatedOpen ? s.relatedOpenBtnOn : ''}`}
              onClick={() => window.dispatchEvent(new Event(TOGGLE_RELATED_EVENT))}
              aria-pressed={relatedOpen}
              title={relatedOpen ? 'Hide the snippet list and view the code' : 'Show related, all and saved snippets'}
              aria-label={relatedOpen ? 'View / edit code' : 'Related, all and saved snippets'}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
              <span className={s.headerTitle}>{relatedOpen ? 'View / Edit Code' : 'Related / All / Saved - Snippets'}</span>
            </button>
          )}
          </div>
        </div>
        {/* One row of categories; hover opens a two-column Categories | Tags panel.
            Hidden on the library gallery / category / tag pages, which show their own
            Categories | Tags panel, and when the header sits in the narrow code column.
            An empty slot keeps the header layout unchanged. */}
        <div className={s.headerCats} />{/* the category strip was replaced by the playgrounds' top nav above the header */}
        {!headerInCode && headerRightEl}
      </header>
  );

  return (
    <div ref={wrapRef} className={`${s.wrap} ${galleryMode ? s.wrapGallery : ''}`} data-uis-gallery={galleryMode ? '' : undefined}>

      {/* — Header — on editor pages (desktop) it sits at the top of the code column instead */}
      {!headerInCode && headerEl}

      {/* Gallery pages (library, category, tag; NOT the My Code grid, removed 2026-11-20): a fully responsive ad just below the UI Snippets / My Code /
          Create bar. Keyed per view so each gallery view requests a fresh ad. Editor pages keep the fixed-size leaderboard. */}
      {galleryMode && sidebarTab !== 'saved' && SNIPPET_TOP_AD_ENABLED && !adFree && (
        <GalleryTopAd key={(initialCategory || '') + '|' + (initialTag || '') + '|' + sidebarTab} />
      )}

      {/* — Body — */}
      <div className={`${s.body} ${galleryMode ? s.bodyGallery : ''} ${codeRight ? s.bodyCodeRight : ''}`} ref={bodyRef}>

        {/* — Editor pane — hidden on home — */}
        {!isMobile && showEditor && (
          <>
            {!editorVisible && (
              <button className={s.editorTab} onClick={() => showCode(true)} title="Show code editor">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points={codeRight ? '15 18 9 12 15 6' : '9 18 15 12 9 6'}/></svg>
                <span className={s.editorTabLabel}>Code</span>
              </button>
            )}
            <div
              className={s.editorPane}
              ref={editorRef}
              style={{ position: 'relative', flex: editorVisible ? `0 0 ${editorWidth}px` : undefined, minWidth: editorVisible ? 300 : undefined, display: editorVisible ? 'flex' : 'none' }}
            >
              {headerInCode && headerEl}
              <EditorPanel lang="html" data-panel="html" locked={codeLocked} onUnlock={() => setUnlockOpen(true)} code={htmlCode} highlight={highlightHTML} onChange={onHtml} onReset={resetHtml} collapsed={htmlCollapsed} onToggle={toggleHtmlPanel} className={`${sidebarTab === 'saved' ? s.panelTopBorder : ''} ${htmlCollapsed ? '' : s.panelFlex}`} flexVal={htmlCollapsed ? undefined : htmlFlex} />
              {!htmlCollapsed && !cssCollapsed && <div className={s.vDragHandle} onMouseDown={onHtmlCssDragStart} title="Drag to resize" />}
              <EditorPanel lang="css"  data-panel="css"  locked={codeLocked} onUnlock={() => setUnlockOpen(true)} code={cssCode}  highlight={highlightCSS}  onChange={onCss}  onReset={resetCss} collapsed={cssCollapsed}  onToggle={toggleCssPanel}  className={cssCollapsed  ? '' : s.panelFlex} flexVal={cssCollapsed  ? undefined : cssFlex} headerExtra={cssHeaderExtra} />
              {!cssCollapsed && !jsCollapsed && <div className={s.vDragHandle} onMouseDown={onCssJsDragStart} title="Drag to resize" />}
              <EditorPanel lang="js"   data-panel="js"   locked={codeLocked} onUnlock={() => setUnlockOpen(true)} code={jsCode}   highlight={highlightJS}   onChange={onJs}   onReset={resetJs} collapsed={jsCollapsed}   onToggle={toggleJsPanel}   className={jsCollapsed   ? '' : s.panelFlex} flexVal={jsCollapsed   ? undefined : jsFlex} headerExtra={jsHeaderExtra} />
              {editorVisible && !inMyCode && activeSn?.category && <RelatedCodeOverlay key={activeId} activeId={activeId} category={activeSn.category} paneRef={editorRef} />}
            </div>
            {editorVisible && <div className={s.dragHandle} onMouseDown={onSplitDragStart} title="Drag to resize" />}
          </>
        )}

        {/* — Preview pane / Gallery — */}
        <div className={s.previewPane} style={isMobile ? {} : galleryMode ? { overflow: 'visible', height: 'auto' } : { flex: 1, overflowY: showEditor ? 'hidden' : 'auto' }}>
          {!showEditor && sidebarTab === 'library' && <UiSnippetsGallery initialCategory={initialCategory} initialTag={initialTag} />}
          {!showEditor && sidebarTab === 'saved' && (
            <SavedGallery
              snippets={customSnippets}
              loaded={customSnippetsLoaded}
              activeId={activeId}
              activeIsCustom={activeIsCustom}
              onSelect={sn => {
                htmlRef.current = sn.html; cssRef.current = sn.css; jsRef.current = sn.js;
                setActiveId(sn.id); setActiveIsCustom(true); setIsNewBlank(false);
                setHtmlCode(sn.html); setCssCode(sn.css); setJsCode(sn.js); fitPanelsTo(sn);
                const u2 = sn.cdnUrls||[]; setCdnUrls(u2); cdnUrlsRef.current=u2;
                isGameRef.current = false;
                setSrcDoc(buildSrcdoc(sn.html, sn.css, sn.js, u2));
                setShowEditor(true);
                router.push(`/ui-snippets/mycode/?id=${sn.id}`, { scroll: false });
              }}
              onDelete={sn => setConfirmDelete({ id: sn.id, name: sn.name })}
              onCreateNew={() => {
                htmlRef.current = ''; cssRef.current = ''; jsRef.current = '';
                setHtmlCode(''); setCssCode(''); setJsCode('');
                isGameRef.current = false; setSrcDoc(buildSrcdoc('', '', ''));
                setActiveId(null); setActiveIsCustom(false);
                setIsNewBlank(true); setShowEditor(true);
              }}
              onExploreLibrary={() => {
                setSidebarTab('library');
                router.push('/ui-snippets/', { scroll: false });
              }}
            />
          )}
          {showEditor && isMobile && (
            <div className={s.mobileEditors}>
              <EditorPanel lang="html" locked={codeLocked} onUnlock={() => setUnlockOpen(true)} code={htmlCode} highlight={highlightHTML} onChange={onHtml} onReset={resetHtml} collapsed={htmlCollapsed} onToggle={toggleHtmlPanel} className={sidebarTab === 'saved' ? s.panelTopBorder : ''} />
              <EditorPanel lang="css"  locked={codeLocked} onUnlock={() => setUnlockOpen(true)} code={cssCode}  highlight={highlightCSS}  onChange={onCss}  onReset={resetCss}  collapsed={cssCollapsed}  onToggle={toggleCssPanel} headerExtra={cssHeaderExtra} />
              <EditorPanel lang="js"   locked={codeLocked} onUnlock={() => setUnlockOpen(true)} code={jsCode}   highlight={highlightJS}   onChange={onJs}   onReset={resetJs}   collapsed={jsCollapsed}   onToggle={toggleJsPanel} headerExtra={jsHeaderExtra} />
            </div>
          )}
          {/* Phones: mount point for the console bar, last in the layout (order 5), under the HTML / CSS / JS panels */}
          {showEditor && isMobile && <div ref={setConsoleHost} className={s.mobileConsole} />}
          {/* The shared leaderboard (components/PlaygroundTopAd, slot 7360198340, the same component every other page
              uses) directly ABOVE the Preview toolbar (moved back above 2026-11-22; it was below it from 2026-11-20), on library snippets only (My Code snippets, saved or new, have none since 2026-11-20; they had one from 2026-11-09).
              The My Code gallery has no editor, so no leaderboard either. Keyed by snippet id so each snippet
              view mounts a fresh ad (AdSense forbids refreshing one without new content). Collapses itself when
              unfilled; shown on phones too (320x50). Switched off with SNIPPET_TOP_AD_ENABLED in lib/ads-config.js. */}
          {showEditor && !activeIsCustom && !isNewBlank && !wantsNew && SNIPPET_TOP_AD_ENABLED && !adFree && (
            <PlaygroundTopAd key={activeId || 'none'} className={s.topAdSlot} />
          )}
          {showEditor && <div ref={previewHdrRef} className={`${s.previewHeader} ${navCentered ? s.previewHeaderCentered : ''} ${navCentered === null ? s.previewHeaderMeasuring : ''}`} data-scroll-toolbar>
            {/* Everything but the action menus scrolls sideways in one row when space is
                short; Fork / Export stay pinned outside so their menus aren't clipped. */}
            <div className={s.previewScroll}>
            {/* Bookmark, just before the title — library snippets only; shows in the gallery's Bookmarked view and the sidebar */}
            {showEditor && !activeIsCustom && activeSn && <BookmarkButton id={activeId} className={s.iconBtn} size={12} />}
            {(activeSn?.title || activeSn?.name) && (() => {
              // When Prev / Next / Random are centred on the bar, leave them room (about 115px each side of centre)
              const maxW = navCentered ? Math.floor(hdrW / 2 - navW / 2 - 20) : 170;
              return maxW >= 50 ? (
                <span className={s.previewTitle} style={{ maxWidth: maxW }} title={activeSn.title || activeSn.name}>{activeSn.title || activeSn.name}</span>
              ) : null;
            })()}

            {/* — My Code prev / next — */}
            {activeIsCustom && customSorted.length > 0 && (
              <div className={s.previewNav}>
                {refreshBtn}
                <a
                  className={s.navBtn}
                  href="/ui-snippets/mycode/"
                  aria-label="All My Code snippets"
                  title="All My Code snippets"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                </a>
                {prevCustomSn ? (
                  <a
                    className={`${s.navBtn} ${s.navBtnLabeled}`}
                    href={`/ui-snippets/mycode/?id=${prevCustomSn.id}`}
                    aria-label={`Previous: ${prevCustomSn.name}`}
                    title={prevCustomSn.name}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
                    <span className={s.navBtnText}>Prev</span>
                  </a>
                ) : (
                  <button className={`${s.navBtn} ${s.navBtnLabeled}`} disabled aria-label="No previous" title="No previous">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
                    <span className={s.navBtnText}>Prev</span>
                  </button>
                )}
                {customIdx >= 0 && customSorted.length > 1 && (
                  <span
                    className={s.navCount}
                    title={`Snippet ${customIdx + 1} of ${customSorted.length}`}
                    aria-label={`Snippet ${customIdx + 1} of ${customSorted.length}`}
                  >
                    <span className={s.navCountCur}>{customIdx + 1}</span>
                    <i className={s.navCountSep} aria-hidden="true" />
                    <span className={s.navCountOf}>{shortCount(customSorted.length)}</span>
                    <i className={s.navCountBar} style={{ width: `${((customIdx + 1) / customSorted.length) * 100}%` }} aria-hidden="true" />
                  </span>
                )}
                {nextCustomSn ? (
                  <a
                    className={`${s.navBtn} ${s.navBtnLabeled}`}
                    href={`/ui-snippets/mycode/?id=${nextCustomSn.id}`}
                    aria-label={`Next: ${nextCustomSn.name}`}
                    title={nextCustomSn.name}
                  >
                    <span className={s.navBtnText}>Next</span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </a>
                ) : (
                  <button className={`${s.navBtn} ${s.navBtnLabeled}`} disabled aria-label="No next" title="No next">
                    <span className={s.navBtnText}>Next</span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                )}
              </div>
            )}

            {/* — Library prev / next — */}
            {!activeIsCustom && activeSn && (
              <div className={s.previewNav}>
                {refreshBtn}
                <SnippetSearch
                  snippets={sortOrder === 'newest' ? VISIBLE_SNIPPETS_NEWEST : VISIBLE_SNIPPETS}
                  categoryLabels={CATEGORY_LABELS}
                  activeId={activeId}
                  activeCategory={activeSn?.category}
                  onNavigate={navStart}
                />
                <a
                  className={s.navBtn}
                  href="/ui-snippets/"
                  aria-label="All UI snippets"
                  title="All UI snippets"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                </a>
                {catSnippets.length > 1 && prevCatSn ? (
                  <a
                    className={`${s.navBtn} ${s.navBtnLabeled}`}
                    href={`/ui-snippets/${prevCatSn.id}/`}
                    aria-label={`Previous: ${prevCatSn.title}`}
                    title={prevCatSn.title}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
                    <span className={s.navBtnText}>Prev</span>
                  </a>
                ) : (
                  <button className={`${s.navBtn} ${s.navBtnLabeled}`} disabled aria-label="No previous" title="No previous">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
                    <span className={s.navBtnText}>Prev</span>
                  </button>
                )}
                {/* Position pill, short form "1500/2088": where the open snippet sits in the list Prev / Next walk
                    (the whole library, or the sidebar's filtered / sorted list), with a progress line along the bottom */}
                {catIdx >= 0 && catSnippets.length > 1 && (
                  <span
                    className={s.navCount}
                    title={`Snippet ${catIdx + 1} of ${catSnippets.length}`}
                    aria-label={`Snippet ${catIdx + 1} of ${catSnippets.length}`}
                  >
                    <span className={s.navCountCur}>{catIdx + 1}</span>
                    <i className={s.navCountSep} aria-hidden="true" />
                    <span className={s.navCountOf}>{shortCount(catSnippets.length)}</span>
                    <i className={s.navCountBar} style={{ width: `${((catIdx + 1) / catSnippets.length) * 100}%` }} aria-hidden="true" />
                  </span>
                )}
                {nextCatSn ? (
                  <a
                    className={`${s.navBtn} ${s.navBtnLabeled}`}
                    href={`/ui-snippets/${nextCatSn.id}/`}
                    aria-label={`Next: ${nextCatSn.title}`}
                    title={nextCatSn.title}
                  >
                    <span className={s.navBtnText}>Next</span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </a>
                ) : (
                  <button className={`${s.navBtn} ${s.navBtnLabeled}`} disabled aria-label="No next" title="No next">
                    <span className={s.navBtnText}>Next</span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                )}
                <button
                  className={`${s.navBtn} ${s.navBtnLabeled}`}
                  onClick={() => {
                    if (!catSnippets.length) return;
                    const others = catSnippets.filter(sn => sn.id !== activeId);
                    const pool = others.length ? others : catSnippets;
                    const pick = pool[Math.floor(Math.random() * pool.length)];
                    window.location.href = `/ui-snippets/${pick.id}/`;
                  }}
                  aria-label={randomLabel}
                  title={randomLabel}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>
                </button>
              </div>
            )}

            </div>
            {headerInCode && <div className={s.previewActions}>{headerRightEl}</div>}
            <div className={s.previewBtns}>
              <ExportMenu options={exportOptions} />
            </div>
          </div>}
          {/* Phones: the toolbar has no room for the title, so it gets its own strip under it */}
          {showEditor && (activeSn?.title || activeSn?.name) && (
            <div className={s.mobileTitle} title={activeSn.title || activeSn.name}>{activeSn.title || activeSn.name}</div>
          )}
          {showEditor && <div ref={stageRef} className={s.previewStage}>
          <div className={s.iframeWrap}>
            {!previewVisible && (
              <div className={s.previewLoading}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: 'spinCCW 0.6s linear infinite' }}>
                  <path d="M4.5 9A8 8 0 0 1 19 8"/>
                  <path d="M19.5 15A8 8 0 0 1 5 16"/>
                  <path d="M19 5v4h-4"/>
                  <path d="M5 19v-4h4"/>
                </svg>
                <span>Loading preview…</span>
              </div>
            )}
            <iframe
              key={previewKey}
              className={s.iframe}
              srcDoc={srcDoc}
              title="Preview"
              sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
              allow="clipboard-write *; web-share *"
              style={{
                ...(previewMode === 'mobile' ? { width: '375px' } : previewMode === 'tablet' ? { width: '768px' } : {}),
                visibility: previewVisible ? 'visible' : 'hidden',
              }}
            />
          </div>
          {/* Console: a vertical tab in the strip right of the preview (a pill inside the preview when there
              is no room). Clicking it docks the output panel along the bottom of the preview. */}
          {(() => {
            const n = consoleLogs.length;
            const level = consoleLogs.some(l => l.level === 'error') ? 'error' : consoleLogs.some(l => l.level === 'warn') ? 'warn' : n ? 'log' : undefined;
            const open = consoleOpen && n > 0;
            const outside = sideLeft !== null && !isMobile;
            const content = (
              <>
                {open && (
                  <div className={s.consoleDock}>
                    <div className={s.consoleDockHead} onClick={() => setConsoleOpen(false)} title="Hide console">
                      <span className={s.consoleBarRight} data-level={level}>
                        <span className={s.consoleDot} aria-hidden="true" />
                        <span className={s.consoleBarLabel}>Console</span>
                        <span className={s.consoleBadge}>{n}</span>
                      </span>
                      <button className={s.consoleClearBtn} onClick={e => { e.stopPropagation(); setConsoleLogs([]); }} title="Clear console">Clear</button>
                      <span className={s.consoleBarChevron}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>
                      </span>
                    </div>
                    <div className={s.consoleOutput}>
                      {consoleLogs.map(entry => (
                        <div key={entry.id} className={`${s.consoleLine} ${s['consoleLevel_' + entry.level]}`}>
                          <span className={s.consolePrefix}>{entry.level === 'error' ? '✕' : entry.level === 'warn' ? '⚠' : entry.level === 'info' ? 'ℹ' : '›'}</span>
                          <span className={s.consoleText}>{entry.args.join(' ')}</span>
                        </div>
                      ))}
                      <div ref={consoleEndRef} />
                    </div>
                  </div>
                )}
                {!(open && !outside) && !(outside && sideTop === null) && (btn => (outside ? createPortal(btn, document.body) : btn))(
                  <button
                    type="button"
                    className={`${outside ? s.consoleTab : s.consoleFab} ${n === 0 ? s.consoleFabEmpty : ''} ${open ? s.consoleTabOn : ''}`}
                    style={outside ? { left: sideLeft, top: sideTop, bottom: 'auto' } : undefined}
                    onClick={n > 0 ? () => setConsoleOpen(v => !v) : undefined}
                    aria-disabled={n === 0}
                    aria-expanded={open}
                    title={n > 0 ? `Console: ${n} message${n === 1 ? '' : 's'}, click to ${open ? 'hide' : 'view'}` : 'Console: no output yet'}
                  >
                    <span className={s.consoleBarRight} data-level={level}>
                      <span className={s.consoleDot} aria-hidden="true" />
                      <span className={s.consoleBarLabel}>Console</span>
                      {n > 0 && <span className={s.consoleBadge}>{n}</span>}
                    </span>
                  </button>
                )}
              </>
            );
            // On phones the console goes to the mount node under the code editors instead of under the preview
            return isMobile && consoleHost ? createPortal(content, consoleHost) : content;
          })()}
          </div>}
          {/* Related snippets bar under the preview: removed 2026-11-04 (the carousel below the editor shows them) */}
        </div>

      </div>

      {/* — Confirm delete dialog — */}
      {confirmDelete && (
        <ConfirmDialog
          message={`Delete "${confirmDelete.name}"?`}
          onConfirm={() => { deleteCustomSnippet(confirmDelete.id); setConfirmDelete(null); }}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {/* — Test Exports lightbox opened from the Export dropdown — */}
      {showEditor && (
        <ExportTester hideButton open={testerOpen} onOpenChange={setTesterOpen} html={htmlCode} css={cssCode} js={jsCode} title={activeSn?.title || activeSn?.name || 'Snippet'} cdnUrls={cdnUrls} />
      )}

      {/* — Embed modal — only ever opened for library snippets (see exportOptions) — */}
      {embedModalOpen && !activeIsCustom && activeSn && (
        <EmbedModal
          slug={activeId}
          title={activeSn.title || activeSn.name || 'Snippet'}
          onClose={() => setEmbedModalOpen(false)}
        />
      )}

    </div>
  );
}

