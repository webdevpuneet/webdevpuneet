/* ─────────────────────────────────────────────────────────────
   Tracking toggles — flip a flag and redeploy.
   When a flag is false, the layout never renders that tracker, so
   its script tag and code never reach any production page.
───────────────────────────────────────────────────────────── */

// Microsoft Clarity (heatmaps and session recordings). Disabled 2026-10-20, enabled again 2026-12-05.
export const CLARITY_ENABLED = true;

// Statcounter (project 13361076, invisible counter). Enabled 2026-10-20, disabled 2026-10-29, enabled again, disabled 2026-11-07.
export const STATCOUNTER_ENABLED = false;

// Ahrefs Web Analytics (data-key hOlu…, for the Site Audit / Web Analytics projects). Enabled 2026-11-07.
export const AHREFS_ANALYTICS_ENABLED = true;

/* Analytics services that are currently on, for policy pages and the cookie
   banner, so the wording always matches what actually runs */
export const ANALYTICS_NAMES = [
  'Google Analytics',
  ...(CLARITY_ENABLED ? ['Microsoft Clarity'] : []),
  ...(STATCOUNTER_ENABLED ? ['Statcounter'] : []),
  ...(AHREFS_ANALYTICS_ENABLED ? ['Ahrefs Web Analytics'] : []),
];
/** "A", "A and B", "A, B and C" */
export const joinNames = list => (list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}` : list[0] || '');
