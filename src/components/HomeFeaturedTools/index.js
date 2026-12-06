import fs from 'fs';
import path from 'path';
import { LIVE_TOOLS } from '@/lib/tools-registry';
// Same card look as the Latest UI Snippets and Latest From the Blog strips on the home page
import s from '../HeroSnippetPreview/styles.module.css';
import f from './styles.module.css';

/* Featured Tools (home page, above Latest From the Blog, added 2026-12-05).
   Picks the 6 freshest LIVE tools, where freshness is the later of `created` and `lastmod` in tools-registry.js.
   Order: newest created first, so a new tool always leads; an older tool brought in by a recent update sits by its creation date.
   Test-mode tools are not live, so they appear only once their status is 'live'. Bump a tool's lastmod on a real
   update to bring it back here. Ties keep the later registry position first (newer entries are added lower down). */
const fmt = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const DAY = 86400000;
const days = (a, b) => (Date.parse(a) - Date.parse(b)) / DAY;

function latestTools(count) {
  const items = LIVE_TOOLS
    .map((t, i) => {
      const created = t.created || t.lastmod || '';
      // Counts as an update only when it came well after the launch (fixes in a tool's first two weeks don't)
      const updated = t.lastmod && created && days(t.lastmod, created) > 14 ? t.lastmod : null;
      return { t, i, created, updated, fresh: updated || created };
    })
    .filter(x => x.t.slug !== 'ui-snippets' && x.fresh);
  // The 6 freshest (newest created or updated), then shown newest-created first so a new tool always leads
  const picked = items.sort((a, b) => b.fresh.localeCompare(a.fresh) || b.i - a.i).slice(0, count);
  picked.sort((a, b) => b.created.localeCompare(a.created) || b.fresh.localeCompare(a.fresh) || b.i - a.i);
  return picked.map(({ t, created, updated }) => ({
    ...t,
    label: updated ? `Updated ${fmt(updated)}` : `Added ${fmt(created)}`,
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
              <span className={s.badge}>{t.label}</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
