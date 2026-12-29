'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ADS_ENABLED, SIDEBAR_AD_ENABLED, adsAllowedOnPath } from '@/lib/ads-config';
import { useAdFreeOnLoad } from '@/lib/use-ad-free';
import { useIsNotFound, getNotFound } from '@/lib/not-found-state';
import { isEmbedRoute } from '@/lib/is-embed-route';
import s from './styles.module.css';

/* — The site-wide right column ad (AdSense unit "right-sidebar-300x600", slot 1706097084), sticky while the page
   scrolls. Desktop only (RAIL_MIN_WIDTH and up, matching styles.module.css): narrower screens have no column and make
   no request. The <ins> is keyed by pathname so each page view gets its own ad. It sits BESIDE the page column, never
   inside it, so AdSense's height rewrites on ancestors cannot collapse the full-height editors. — */
export const RAIL_MIN_WIDTH = 1200;

function RailIns() {
  useEffect(() => {
    const id = setTimeout(() => {
      if (getNotFound()) return;
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (_) {}
    }, 300);
    return () => clearTimeout(id);
  }, []);
  return (
    <ins
      className="adsbygoogle"
      style={{ display: 'block' }}
      data-ad-client="ca-pub-2762737943861458"
      data-ad-slot="1706097084"
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}

export default function RightRailAd() {
  const pathname = usePathname();
  const notFound = useIsNotFound();
  const adFree = useAdFreeOnLoad();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${RAIL_MIN_WIDTH}px)`);
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (!ADS_ENABLED || !SIDEBAR_AD_ENABLED || adFree || notFound || isEmbedRoute(pathname) || !adsAllowedOnPath(pathname)) return null;

  return (
    <aside className={s.rail} aria-label="Advertisement">
      <div className={s.sticky}>
        {wide && <RailIns key={pathname} />}
      </div>
    </aside>
  );
}
