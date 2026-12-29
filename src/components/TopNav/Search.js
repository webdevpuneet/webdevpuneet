'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { loadContentIndex, searchContent, GROUP_META } from '@/lib/site-search';
import { LIVE_TOOLS } from '@/lib/tools-registry';
import { CATEGORIES } from '@/components/UiSnippetsTool/categories';
import { VISIBLE_SNIPPET_INDEX } from '@/lib/snippet-index';
import { navStart } from '@/lib/navStart';
import s from './search.module.css';

/* — The one site search (the snippet toolbar's own search icon was folded into it on 2026-12-29).
   Focus on a snippet or category page lists the related snippets; typing searches UI snippets, templates and tools.
   Arrow keys + Enter pick a result, the hovered row shows its preview image, more snippets load on scroll. — */

const PAGE_SIZE = 10;
const OTHER_PER_GROUP = 5;
const LABELS = new Map(CATEGORIES.map(c => [c.id, c.label]));
const snippetItem = sn => ({ href: `/ui-snippets/${sn.id}/`, name: sn.title, cat: LABELS.get(sn.category) || sn.category, thumb: `/images/ui-snippets/previews/${sn.id}.png` });

// The category of the snippet or category page that is open, if any
function categoryOf(pathname) {
  const [root, slug] = pathname.split('/').filter(Boolean);
  if (root !== 'ui-snippets' || !slug) return null;
  if (LABELS.has(slug) && slug !== 'all') return slug;
  return VISIBLE_SNIPPET_INDEX.find(sn => sn.id === slug)?.category || null;
}

export default function Search() {
  const pathname = usePathname() || '/';
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [hi, setHi] = useState(-1);   // highlighted row (hover or arrows)
  const [peekTop, setPeekTop] = useState(0);
  const loading = useRef(false);
  const wrapRef = useRef(null);
  const listRef = useRef(null);
  const q = query.trim().toLowerCase();
  const category = useMemo(() => categoryOf(pathname), [pathname]);

  useEffect(() => {
    if (!q || loading.current) return;
    loading.current = true;
    loadContentIndex().then(setIndex).catch(() => { loading.current = false; });
  }, [q]);

  // Groups to draw, and the same rows as one flat list for the keyboard
  const { groups, rows, hasMore } = useMemo(() => {
    let list = [];
    let more = false;
    const add = (title, items, total = items.length, all) => { if (items.length) list.push({ title, items, total, all }); };
    if (!q) {
      const pool = category ? VISIBLE_SNIPPET_INDEX.filter(sn => sn.category === category) : VISIBLE_SNIPPET_INDEX;
      more = pool.length > limit;
      add(category ? `Related in ${LABELS.get(category)}` : 'UI snippets', pool.slice(0, limit).map(snippetItem), pool.length);
    } else {
      const found = searchContent(index, q, Infinity);
      const snippets = found.find(g => g.lib === 'UI snippets');
      if (snippets) {
        more = snippets.total > limit;
        add('UI snippets', snippets.items.slice(0, limit), snippets.total);
      }
      for (const g of found) {
        if (g.lib !== 'UI snippets') add(g.lib, g.items.slice(0, OTHER_PER_GROUP), g.total, g.total > OTHER_PER_GROUP ? GROUP_META[g.lib].all : null);
      }
      add('Tools', LIVE_TOOLS.filter(t => `${t.name} ${t.sub || ''} ${t.slug}`.toLowerCase().includes(q)).slice(0, 6)
        .map(t => ({ href: `/${t.slug}/`, name: t.name, cat: 'Tool', thumb: `/icons/${t.slug}.svg`, icon: true })));
    }
    let n = 0;
    list = list.map(g => ({ ...g, items: g.items.map(it => ({ ...it, row: n++ })) }));
    return { groups: list, rows: list.flatMap(g => g.items), hasMore: more };
  }, [q, index, category, limit]);

  useEffect(() => { setHi(-1); setLimit(PAGE_SIZE); listRef.current?.scrollTo(0, 0); }, [q]);
  useEffect(() => { setOpen(false); setQuery(''); }, [pathname]);

  // Close on an outside click; clicks inside a preview iframe only blur the window
  useEffect(() => {
    if (!open) return;
    const onDown = e => { if (!wrapRef.current?.contains(e.target)) setOpen(false); };
    const close = () => setOpen(false);
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('blur', close);
    return () => { document.removeEventListener('pointerdown', onDown, true); window.removeEventListener('blur', close); };
  }, [open]);

  // The preview follows the highlighted row, kept within the list's height
  const measure = () => {
    const list = listRef.current;
    const row = list?.querySelector(`[data-row="${hi}"]`);
    if (!row) return;
    const r = row.getBoundingClientRect(), l = list.getBoundingClientRect();
    setPeekTop(Math.max(0, Math.min(r.top - l.top + r.height / 2 - 100, l.height - 200)));
  };
  useLayoutEffect(() => { if (open) measure(); }, [hi, open]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = it => {
    setOpen(false);
    if (it.href === pathname) return;
    if (it.href.startsWith('/ui-snippets/')) navStart();
    window.location.href = it.href;
  };

  const onKeyDown = e => {
    if (e.key === 'Escape') { setOpen(false); setQuery(''); e.currentTarget.blur(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      if (e.key === 'ArrowDown' && hi >= rows.length - 2 && hasMore) setLimit(n => n + PAGE_SIZE);
      const next = Math.max(0, Math.min(rows.length - 1, hi + (e.key === 'ArrowDown' ? 1 : -1)));
      setHi(next);
      listRef.current?.querySelector(`[data-row="${next}"]`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      const it = rows[hi] || (q ? rows[0] : null);
      if (it) { e.preventDefault(); go(it); }
    }
  };

  const peek = open ? rows[hi] : null;

  return (
    <div className={s.search} ref={wrapRef}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.2" y2="16.2" /></svg>
      <input
        type="search"
        value={query}
        onChange={e => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search UI snippets, components…"
        aria-label="Search UI snippets, templates and tools"
        aria-expanded={open}
      />
      {open && (
        <div className={s.pop}>
          {peek?.thumb && !peek.icon && (
            <div className={s.peek} style={{ top: peekTop }} aria-hidden="true">
              <img key={peek.thumb} src={peek.thumb} alt="" onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />
            </div>
          )}
          <div
            className={s.results}
            ref={listRef}
            onMouseLeave={() => setHi(-1)}
            onScroll={e => {
              measure();
              const el = e.currentTarget;
              if (hasMore && el.scrollTop + el.clientHeight >= el.scrollHeight - 40) setLimit(n => n + PAGE_SIZE);
            }}
          >
            {groups.map(g => (
              <div key={g.title}>
                <div className={s.head}>{g.title} ({g.total.toLocaleString('en-US')})</div>
                {g.items.map(it => (
                  <a
                    key={it.href}
                    href={it.href}
                    data-row={it.row}
                    className={`${s.item} ${it.row === hi ? s.itemHi : ''} ${it.href === pathname ? s.itemCurrent : ''}`}
                    onMouseEnter={() => setHi(it.row)}
                    onClick={e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(it); }}
                  >
                    <span className={s.thumb}>
                      {it.thumb && <img src={it.thumb} alt="" loading="lazy" className={it.icon ? s.icon : ''} onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />}
                    </span>
                    <span className={s.text}>
                      <span className={s.title}>{it.name}</span>
                      <span className={s.cat}>{it.cat}</span>
                    </span>
                  </a>
                ))}
                {g.all && <a href={g.all} className={s.all}>See all {g.title.toLowerCase()} →</a>}
              </div>
            ))}
            {!rows.length && <div className={s.head}>{q && !index ? 'Searching…' : 'Nothing matches'}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
