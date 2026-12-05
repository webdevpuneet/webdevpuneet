import fs from 'fs';
import path from 'path';
import { LIVE_TOOLS } from '@/lib/tools-registry';
// Same card look as the Latest UI Snippets and Latest From the Blog strips on the home page
import s from '../HeroSnippetPreview/styles.module.css';
import f from './styles.module.css';

/* Featured Tools (home page, above Latest From the Blog, added 2026-12-05): the newest and most recently
   updated live tools, picked by `lastmod` in tools-registry.js. Tools in test mode are not live, so they
   only appear here once their status is 'live'. Bump a tool's lastmod when it gets a real update and it
   moves to the front. Ties keep the later registry position first (newer entries are added lower down). */
const fmt = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function latestTools(count) {
  return LIVE_TOOLS
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.slug !== 'ui-snippets' && t.lastmod)
    .sort((a, b) => b.t.lastmod.localeCompare(a.t.lastmod) || b.i - a.i)
    .slice(0, count)
    .map(({ t }) => ({
      ...t,
      // Built at export time, so checking public/ for the tool's share image is safe here
      image: fs.existsSync(path.join(process.cwd(), 'public', 'images', `${t.slug}.png`)) ? `/images/${t.slug}.png` : null,
    }));
}

export default function HomeFeaturedTools({ count = 6, panelClass = '' }) {
  const tools = latestTools(count);
  if (!tools.length) return null;
  return (
    <div className={panelClass ? `${s.wrap} ${panelClass}` : s.wrap}>
      <div className={s.head}>
        <div className={s.headLeft}>
          <h2 className={s.label} id="h2-featured-tools" style={{ margin: 0 }}>Featured Tools</h2>
          <span className={s.sub}>Newest and recently updated, free in your browser</span>
        </div>
        <div className={s.headRight}>
          <a href="/tools/" className={s.seeAll}>All tools →</a>
        </div>
      </div>
      <div className={`${s.grid} ${f.grid}`}>
        {tools.map(t => (
          <a key={t.slug} href={`/${t.slug}/`} className={s.card} title={t.desc}>
            <div className={`${s.thumb} ${f.thumb}`} style={{ '--tool-accent': t.accent || '#6366f1' }}>
              {t.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.image} alt={`${t.name} preview`} loading="lazy" width={1200} height={630} className={f.img} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.icon} alt="" width={56} height={56} className={f.icon} />
              )}
            </div>
            <div className={`${s.footer} ${f.footer}`}>
              <span className={f.name}>{t.name}</span>
              <span className={s.badge} title={`Added or updated ${t.lastmod}`}>{fmt(t.lastmod)}</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
