import s from './styles.module.css';

/* — Shown in the right rail when AdSense has no ad for it: a 300x300 card for the Pocket Artillery game. — */
export const GAME_PATH = '/ui-snippets/pocket-artillery-game/';

export default function GamePromo() {
  return (
    <a className={s.game} href={GAME_PATH}>
      <svg className={s.gameArt} viewBox="0 0 300 300" aria-hidden="true">
        <defs>
          <linearGradient id="pa-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd9a0" />
            <stop offset="1" stopColor="#fff0d2" />
          </linearGradient>
          <linearGradient id="pa-sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9bb6c" />
            <stop offset="1" stopColor="#c98f45" />
          </linearGradient>
        </defs>
        <rect width="300" height="300" fill="url(#pa-sky)" />
        <circle cx="262" cy="118" r="20" fill="#ffe9a8" />
        <path d="M0 190C30 184 58 186 80 200S125 250 160 248 205 205 236 198 275 176 300 180V300H0Z" fill="url(#pa-sand)" />
        <path d="M0 190C30 184 58 186 80 200S125 250 160 248 205 205 236 198 275 176 300 180" fill="none" stroke="#d9a24e" strokeWidth="6" />
        {/* shot arc and blast */}
        <path d="M62 166Q150 78 236 164" fill="none" stroke="#1f2a3d" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9" />
        <path d="M250 158l6 12 13-5-6 13 12 7-13 3 3 13-12-7-8 11-2-14-14 1 10-10-9-10 14 1z" fill="#ff8a2b" />
        <circle cx="251" cy="182" r="7" fill="#ffe14d" />
        {/* tanks */}
        <path d="M46 180L66 160" stroke="#b7392a" strokeWidth="6" strokeLinecap="round" />
        <path d="M32 186a15 14 0 0 1 30 0z" fill="#e8513b" />
        <rect x="27" y="183" width="40" height="11" rx="5.5" fill="#3d4658" />
        <path d="M272 172L254 154" stroke="#2744a8" strokeWidth="6" strokeLinecap="round" />
        <path d="M262 178a15 14 0 0 1 30 0z" fill="#3b63d9" />
        <rect x="257" y="175" width="40" height="11" rx="5.5" fill="#3d4658" />
      </svg>
      <span className={s.gameTitle}>Pocket Artillery</span>
      <span className={s.gameText}>Aim, fire, outblast the CPU or a friend.</span>
      <span className={s.gameButton}>Play free <span aria-hidden="true">→</span></span>
    </a>
  );
}
