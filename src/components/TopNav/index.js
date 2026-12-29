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
  { href: '/website-section-templates/', label: 'Website Sections' },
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

export default function TopNav() {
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
  const isTemplates = slug === 'website-builder' || slug === 'email-templates' || slug === 'social-post-templates';
  const menu = { open, setOpen };

  return (
    <header className={s.bar} ref={navRef}>
      <div className={s.inner}>
        <a href="/" className={s.brand}>
          <img src="/icons/brand-logo.png" alt="" width={24} height={24} />
          <span>webdevpuneet.com</span>
        </a>

        <nav className={`${s.nav} ${drawer ? s.navShown : ''}`} aria-label="Main">
          <ul className={s.menu}>
            <Menu id="snippets" label="UI Snippets" href="/ui-snippets/" active={slug === 'ui-snippets'} wide {...menu}>
              <LinkList links={SNIPPET_LINKS} pathname={pathname} />
            </Menu>
            <li className={s.item}>
              <span className={`${s.pill} ${slug === 'website-section-templates' ? s.active : ''}`}><a href="/website-section-templates/" className={s.pillLink}>Components</a></span>
            </li>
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

        <Search />

        <ul className={s.actions}>
          <Menu id="mine" label="My stuff" count={myTotal} {...menu}>
            <ul className={s.list}>
              {myLinks.map(([href, label, n]) => <li key={href}><a href={href}>{label}{n > 0 && <b>{n}</b>}</a></li>)}
            </ul>
          </Menu>
        </ul>
        <Socials className={`${s.socials} ${s.barSocials}`} supporter={supporter} onSupport={() => setUnlockOpen(true)} />
        <span className={s.theme}><ThemeToggle /></span>
        <a href="/puneet/" className={s.hire} title="Contact Puneet Sharma - UI Engineer (10 yrs exp)">Contact</a>
        <button type="button" className={s.burger} onClick={() => setDrawer(v => !v)} aria-expanded={drawer} aria-label="Menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></svg>
        </button>
      </div>
      <PremiumUnlockDialog open={unlockOpen} onClose={() => setUnlockOpen(false)} />
    </header>
  );
}
