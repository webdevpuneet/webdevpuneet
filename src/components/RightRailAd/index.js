'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ADS_ENABLED, SIDEBAR_AD_ENABLED, adsAllowedOnPath } from '@/lib/ads-config';
import { useAdFreeOnLoad } from '@/lib/use-ad-free';
import { useIsNotFound, getNotFound } from '@/lib/not-found-state';
import { isEmbedRoute } from '@/lib/is-embed-route';
import UpworkPromo from './UpworkPromo';
import GamePromo, { GAME_PATH } from './GamePromo';
import s from './styles.module.css';

/* — The site-wide right column ad (AdSense unit "right-sidebar-300x600", slot 1706097084), sticky while the page
   scrolls. Desktop only (RAIL_MIN_WIDTH and up, matching styles.module.css): narrower screens have no column and make
   no request. The <ins> is keyed by pathname so each page view gets its own ad. It sits BESIDE the page column, never
   inside it, so AdSense's height rewrites on ancestors cannot collapse the full-height editors.
   When there is no ad (unfilled, blocked, offline, a supporter, or the sidebar ad switched off) the column shows GamePromo (UpworkPromo on the game's own page). — */
export const RAIL_MIN_WIDTH = 1200;
const NO_AD_AFTER = 5000; // ms without a filled ad (blocked, offline, localhost) before the house card shows

function RailIns({ onEmpty }) {
  const ref = useRef(null);
  useEffect(() => {
    // AdSense marks the slot data-ad-status="filled" or "unfilled"; a late fill replaces the house card
    const status = () => ref.current?.getAttribute('data-ad-status');
    const watch = new MutationObserver(() => { if (status()) onEmpty(status() !== 'filled'); });
    watch.observe(ref.current, { attributes: true, attributeFilter: ['data-ad-status'] });
    const giveUp = setTimeout(() => { if (status() !== 'filled') onEmpty(true); }, NO_AD_AFTER);
    const id = setTimeout(() => {
      if (getNotFound()) return;
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (_) {}
    }, 300);
    return () => { clearTimeout(id); clearTimeout(giveUp); watch.disconnect(); };
  }, [onEmpty]);
  return (
    <ins
      ref={ref}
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
  const [emptyPath, setEmptyPath] = useState(null); // the page whose slot got no ad; the next page tries again
  const onEmpty = useCallback(empty => setEmptyPath(empty ? pathname : null), [pathname]);
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${RAIL_MIN_WIDTH}px)`);
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (notFound || isEmbedRoute(pathname)) return null;

  const adsOn = ADS_ENABLED && SIDEBAR_AD_ENABLED && !adFree && adsAllowedOnPath(pathname); // supporters get the card, never AdSense
  const promo = !adsOn || emptyPath === pathname;
  const onGame = `${pathname}/`.startsWith(GAME_PATH);
  const Promo = onGame ? UpworkPromo : GamePromo;

  return (
    <aside className={s.rail} aria-label={promo ? (onGame ? 'Hire me' : 'Play Pocket Artillery') : 'Advertisement'}>
      <div className={s.sticky}>
        {/* The slot stays mounted while the card shows, so a late ad can still fill it */}
        {wide && adsOn && (
          <div className={promo ? s.hidden : undefined}>
            <RailIns key={pathname} onEmpty={onEmpty} />
          </div>
        )}
        {wide && promo && <Promo />}
      </div>
    </aside>
  );
}
