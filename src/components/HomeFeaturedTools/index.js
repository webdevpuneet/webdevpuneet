import fs from 'fs';
import path from 'path';
import { LIVE_TOOLS } from '@/lib/tools-registry';
// Same card look as the Latest UI Snippets and Latest From the Blog strips on the home page
import s from '../HeroSnippetPreview/styles.module.css';
import f from './styles.module.css';

/* Featured Tools (home page, above Latest From the Blog, added 2026-12-05).
   Picks the 6 freshest LIVE tools, where freshness is the later of `created` and `lastmod` in tools-registry.js.
   Order: newly created tools first (newest created in front), then older tools that were updated recently.
   Test-mode tools are not live, so they appear only once their status is 'live'. Bump a tool's lastmod on a real
   update to bring it back here. Ties keep the later registry position first (newer entries are added lower down). */
const fmt = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function latestTools(count) {
  const items = LIVE_TOOLS
    .map((t, i) => {
      const created = t.created || t.lastmod || '';
      const updated = t.lastmod && t.lastmod > created ? t.lastmod : null;
      return { t, i, created, updated, fresh: updated || created };
    })
    .filter(x => x.t.slug !== 'ui-snippets' && x.fresh);
  const picked = items.sort((a, b) => b.fresh.localeCompare(a.fresh) || b.i - a.i).slice(0, count);
  // Newly created tools in front, then updated ones
  const isNew = x => !x.updated;
  picked.sort((a, b) => (isNew(b) - isNew(a)) || b.fresh.localeCompare(a.fresh) || b.i - a.i);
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
