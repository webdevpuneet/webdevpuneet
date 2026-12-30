'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { isEmbedRoute } from '@/lib/is-embed-route';
import { LIVE_TOOLS, SEARCHABLE_TOOLS } from '@/lib/tools-registry';
import { CATEGORIES as SNIPPET_CATEGORIES } from '@/components/UiSnippetsTool/categories';
import FWD_SIDEBAR from '@/data/fwdtools-sidebar.json';
import { useBookmarks, BOOKMARKED_HREF } from '@/lib/snippet-bookmarks';
import ThemeToggle from '@/components/ThemeToggle';
import CookieSettingsButton from '@/components/CookieSettingsButton';
import { PremiumUnlockDialog, useSupporterThanks } from '@/components/PremiumGate';
import { useProjects } from '@/components/Sidebar/MyProjects';
import { dbGetAll as dbGetAllCustomSnippets } from '@/lib/uiSnippetsDb';
import { promptStore, loadPrompts } from '@/components/AiPromptStudioTool/storage';
import Search from './Search';
import s from './styles.module.css';

/* — The global top bar (replaced the left sidebar on 2026-12-29). Every dropdown's links stay in the page HTML
   (hidden with CSS only) so crawlers still find the categories, playgrounds and tools the sidebar used to link. — */

const TOOL_MAP = Object.fromEntries(LIVE_TOOLS.map(t => [t.slug, t]));
const LOCAL_SLUGS = new Set(SEARCHABLE_TOOLS.map(t => t.slug));
const toolHref = slug => (LOCAL_SLUGS.has(slug) ? `/${slug}/` : `https://fwdtools.com/${slug}/`);

const SNIPPET_LINKS = [
  { href: '/ui-snippets/', label: 'All snippets' },
  { href: '/ui-snippets/pocket-artillery-game/', label: 'Blast Tanks (free game)' },
  ...SNIPPET_CATEGORIES.filter(c => c.id !== 'all' && !c.devOnly).map(c => ({ href: `/ui-snippets/${c.id}/`, label: c.label })),
];
const TEMPLATE_LINKS = [
  { href: '/website-builder/', label: 'Website Builder' },
  { href: '/website-section-templates/', label: 'Website Components' },
  { href: '/email-templates/', label: 'Email Templates' },
  { href: '/social-post-templates/', label: 'Social Post Templates' },
];
const PLAYGROUND_LINKS = [
  { href: '/learn-to-code/', label: 'All playgrounds' },
  ...FWD_SIDEBAR.playgrounds
    .filter(p => p.slug !== 'ui-snippets' && p.slug !== 'ai-prompt-studio' && TOOL_MAP[p.slug])
    .map(p => ({ href: toolHref(p.slug), label: TOOL_MAP[p.slug].name })),
];
const TOOL_GROUPS = FWD_SIDEBAR.categories
  .filter(c => c.id !== 'learn' && c.id !== 'pdf')
  .map(c => ({ ...c, tools: c.tools.filter(t => TOOL_MAP[t.slug]) }))
  .filter(c => c.tools.length > 0);

function readFavs() {
  try { return JSON.parse(localStorage.getItem('fav-tools') || '[]'); } catch { return []; }
}

/* Social profiles and the cookie notice: icon buttons on the bar, and at the foot of the folded menu */
function Socials({ className, supporter, onSupport }) {
  const label = supporter ? 'Patreon supporter: thank you!' : 'Support on Patreon';
  return (
    <span className={className}>
      <button type="button" className={`${s.iconLink} ${s.support}`} onClick={onSupport} title={label} aria-label={label}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7.2-4.35-9.55-8.42C.66 9.47 1.43 5.75 4.55 4.2 7.02 2.97 9.46 3.76 12 6.32c2.54-2.56 4.98-3.35 7.45-2.12 3.12 1.55 3.89 5.27 2.1 8.38C19.2 16.65 12 21 12 21Z" /></svg>
      </button>
      <a className={s.iconLink} href="https://x.com/webdevpuneet" target="_blank" rel="noopener noreferrer" title="Follow @webdevpuneet on X" aria-label="Follow @webdevpuneet on X">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
      </a>
      <a className={s.iconLink} href="https://www.facebook.com/profile.php?id=61595046687403" target="_blank" rel="noopener noreferrer" title="Follow webdevpuneet on Facebook" aria-label="Follow webdevpuneet on Facebook">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" /></svg>
      </a>
      <CookieSettingsButton />
    </span>
  );
}

function Chevron() {
  return <svg className={s.chevron} width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>;
}

/* One nav entry with a dropdown: opens on hover and keyboard focus, and by the arrow button on touch screens. */
function Menu({ id, label, href, active, open, setOpen, wide, count, children }) {
  const isOpen = open === id;
  return (
    <li className={`${s.item} ${isOpen ? s.open : ''}`} onMouseLeave={() => isOpen && setOpen(null)}>
      <span className={`${s.pill} ${active ? s.active : ''}`}>
        {href ? <a href={href} className={s.pillLink}>{label}</a> : <button type="button" className={s.pillLink} onClick={() => setOpen(isOpen ? null : id)}>{label}{count > 0 && <span className={s.total}>{count}</span>}</button>}
        <button type="button" className={s.pillToggle} onClick={() => setOpen(isOpen ? null : id)} aria-expanded={isOpen} aria-label={`${label} menu`}><Chevron /></button>
      </span>
      <div className={`${s.panel} ${wide ? s.panelWide : ''}`}>{children}</div>
    </li>
  );
}

const LinkList = ({ links, pathname }) => (
  <ul className={s.list}>
    {links.map(l => <li key={l.href}><a href={l.href} className={pathname === l.href ? s.current : ''}>{l.label}</a></li>)}
  </ul>
);

export default function TopNav({ tags = [] }) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(null);   // the dropdown opened by click
  const [drawer, setDrawer] = useState(false); // phones
  const [unlockOpen, setUnlockOpen] = useState(false);
  const supporter = useSupporterThanks();
  const projects = useProjects();
  const bookmarks = useBookmarks();
  const [codeCount, setCodeCount] = useState(0);
  const [promptCount, setPromptCount] = useState(0);
  const [favs, setFavs] = useState([]);
  const navRef = useRef(null);
  const slug = pathname.split('/').filter(Boolean)[0] || '';

  useEffect(() => { setOpen(null); setDrawer(false); }, [pathname]);
  useEffect(() => {
    const onDown = e => { if (!navRef.current?.contains(e.target)) setOpen(null); };
    const onKey = e => { if (e.key === 'Escape') { setOpen(null); setDrawer(false); } };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(() => {
    let live = true;
    const code = () => dbGetAllCustomSnippets().then(a => { if (live) setCodeCount(a.length); }).catch(() => {});
    const prompts = () => loadPrompts().then(a => { if (live) setPromptCount(a.length); }).catch(() => {});
    const fav = () => setFavs(readFavs());
    code(); prompts(); fav();
    const off = promptStore.onDesignsChange(prompts);
    window.addEventListener('uis-custom-snippets-changed', code);
    window.addEventListener('fav-tools-changed', fav);
    return () => { live = false; off(); window.removeEventListener('uis-custom-snippets-changed', code); window.removeEventListener('fav-tools-changed', fav); };
  }, []);

  if (isEmbedRoute(pathname)) return null;

  const saved = type => projects.filter(p => p.id !== 'draft' && p.type === type).length;
  const myLinks = [
    [BOOKMARKED_HREF, 'Bookmarked snippets', bookmarks.length],
    ['/ui-snippets/mycode/', 'My Code', codeCount],
    ['/website-builder/', 'My websites', saved('website')],
    ['/website-section-templates/', 'My sections', saved('section')],
    ['/email-templates/', 'My emails', saved('email')],
    ['/social-post-templates/', 'My social posts', saved('social')],
    ['/ai-prompt-studio/', 'AI Prompts', promptCount],
  ];
  const myTotal = myLinks.reduce((sum, [, , n]) => sum + n, 0);
  const activeTool = TOOL_MAP[slug] && !['ui-snippets', 'ai-prompt-studio', 'website-builder', 'website-section-templates', 'email-templates', 'social-post-templates'].includes(slug) ? TOOL_MAP[slug] : null;
  const toggleFav = () => {
    const next = favs.includes(slug) ? favs.filter(x => x !== slug) : [...favs, slug];
    setFavs(next);
    try { localStorage.setItem('fav-tools', JSON.stringify(next)); } catch {}
    window.dispatchEvent(new Event('fav-tools-changed'));
  };
  const isPlayground = /-playground$/.test(slug) || slug === 'learn-to-code';
  const isTemplates = slug === 'website-builder' || slug === 'website-section-templates' || slug === 'email-templates' || slug === 'social-post-templates';
  const menu = { open, setOpen };

  return (
    <header className={s.bar} ref={navRef}>
      <div className={s.inner}>
        <a href="/" className={s.brand}>
          <img src="/icons/brand-logo.png" alt="" width={24} height={24} />
          <span>webdevpuneet</span>
        </a>

        <nav className={`${s.nav} ${drawer ? s.navShown : ''}`} aria-label="Main">
          <ul className={s.menu}>
            <Menu id="snippets" label="UI Snippets" href="/ui-snippets/" active={slug === 'ui-snippets'} wide {...menu}>
              <div className={s.resHead}>Categories</div>
              <LinkList links={SNIPPET_LINKS} pathname={pathname} />
              {tags.length > 0 && (
                <>
                  <div className={s.resHead}>Tags</div>
                  <ul className={s.chips}>
                    {tags.map(t => <li key={t.id}><a href={`/ui-snippets/tag/${t.id}/`} className={pathname === `/ui-snippets/tag/${t.id}/` ? s.current : ''}>{t.label}</a></li>)}
                  </ul>
                </>
              )}
            </Menu>
            <Menu id="templates" label="Templates" href="/website-builder/" active={isTemplates} {...menu}>
              <LinkList links={TEMPLATE_LINKS} pathname={pathname} />
            </Menu>
            <Menu id="playgrounds" label="Playgrounds" href="/learn-to-code/" active={isPlayground} {...menu}>
              <LinkList links={PLAYGROUND_LINKS} pathname={pathname} />
            </Menu>
            <Menu id="tools" label="Tools" active={!!activeTool && !isPlayground} wide {...menu}>
              {activeTool && (
                <button type="button" className={s.favBtn} onClick={toggleFav}>{favs.includes(slug) ? '★ Remove from favourites' : '☆ Add this tool to favourites'}</button>
              )}
              <div className={s.groups}>
                {favs.some(f => TOOL_MAP[f]) && (
                  <div>
                    <div className={s.resHead}>Favourites</div>
                    <LinkList links={favs.filter(f => TOOL_MAP[f]).map(f => ({ href: `/${f}/`, label: TOOL_MAP[f].name }))} pathname={pathname} />
                  </div>
                )}
                {TOOL_GROUPS.map(g => (
                  <div key={g.id}>
                    <div className={s.resHead}>{g.label}</div>
                    <LinkList links={g.tools.map(t => ({ href: toolHref(t.slug), label: TOOL_MAP[t.slug].name }))} pathname={pathname} />
                  </div>
                ))}
              </div>
              <a href="/tools/" className={s.resAll}>Browse all tools →</a>
            </Menu>
            <li className={s.item}>
              <span className={s.pill}><a href="/blog/" className={s.pillLink}>Blog</a></span>
            </li>
          </ul>
          <div className={s.drawerFoot}>
            <ul className={s.phoneOnly}>
              {myLinks.map(([href, label, n]) => <li key={href}><a href={href}>{label}{n > 0 && <b>{n}</b>}</a></li>)}
            </ul>
            <Socials className={s.socials} supporter={supporter} onSupport={() => { setDrawer(false); setUnlockOpen(true); }} />
            <span className={s.phoneTheme}><ThemeToggle /></span>
          </div>
        </nav>
        <ul className={s.actions}>
          <Menu id="mine" label="My stuff" count={myTotal} {...menu}>
            <ul className={s.list}>
              {myLinks.map(([href, label, n]) => <li key={href}><a href={href}>{label}{n > 0 && <b>{n}</b>}</a></li>)}
            </ul>
          </Menu>
        </ul>

        <Search />

        <Socials className={`${s.socials} ${s.barSocials}`} supporter={supporter} onSupport={() => setUnlockOpen(true)} />
        <span className={s.theme}><ThemeToggle /></span>
        <a href="https://www.upwork.com/freelancers/~017de423dd2d0e2767" target="_blank" rel="noopener noreferrer" className={s.hire} title="Hire Puneet Sharma on Upwork - UI Engineer (10 yrs exp)"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.561 13.158c-1.102 0-2.135-.467-3.074-1.227l.228-1.076.008-.042c.207-1.143.849-3.06 2.839-3.06 1.492 0 2.703 1.212 2.703 2.703-.001 1.489-1.212 2.702-2.704 2.702zm0-8.14c-2.539 0-4.51 1.649-5.31 4.366-1.22-1.834-2.148-4.036-2.687-5.892H7.828v7.112c-.002 1.406-1.141 2.546-2.547 2.548-1.405-.002-2.543-1.143-2.545-2.548V3.492H0v7.112c0 2.914 2.37 5.303 5.281 5.303 2.913 0 5.283-2.389 5.283-5.303v-1.19c.529 1.107 1.182 2.229 1.974 3.221l-1.673 7.873h2.797l1.213-5.71c1.063.679 2.285 1.109 3.686 1.109 3 0 5.439-2.452 5.439-5.45 0-3-2.439-5.439-5.439-5.439z" /></svg><span>Hire<span className={s.hireMore}> on Upwork</span></span></a>
        <button type="button" className={s.burger} onClick={() => setDrawer(v => !v)} aria-expanded={drawer} aria-label="Menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></svg>
        </button>
      </div>
      <PremiumUnlockDialog open={unlockOpen} onClose={() => setUnlockOpen(false)} />
    </header>
  );
}
