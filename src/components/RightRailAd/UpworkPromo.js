import s from './styles.module.css';

/* — Shown in the right rail when AdSense has no ad for it: a 300x250 card for the author's Upwork profile. — */
const UPWORK = 'https://www.upwork.com/freelancers/~017de423dd2d0e2767';

export default function UpworkPromo() {
  return (
    <a className={s.promo} href={UPWORK} target="_blank" rel="noopener noreferrer">
      <span className={s.badge}><i aria-hidden="true" /> Open to freelance work</span>
      <span className={s.headline}>Need it built for you?</span>
      <span className={s.text}>I'm Puneet. Figma to HTML, React and WordPress.</span>
      <img className={s.photo} src="/puneet/puneet.webp" alt="Puneet Sharma" width="135" height="196" loading="lazy" />
      <span className={s.button}>Hire me on Upwork <span aria-hidden="true">→</span></span>
    </a>
  );
}
