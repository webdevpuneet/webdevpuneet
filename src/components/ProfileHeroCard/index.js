'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './styles.module.css';
import { PremiumUnlockDialog } from '@/components/PremiumGate';
import { useAdFree } from '@/lib/use-ad-free';

// Author card for the home hero — a quiet, flat card (no photo) so it does not compete
// with the hero title and search. "Email me" opens a small popover with the
// address and a copy button instead of a mailto: link.
const EMAIL = 'puneet438@gmail.com';
const UPWORK = 'https://www.upwork.com/freelancers/~017de423dd2d0e2767';

export default function ProfileHeroCard() {
  const [emailOpen, setEmailOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const supporter = useAdFree(); // Patreon supporters do not see the support button
  const [patreonOpen, setPatreonOpen] = useState(false); // the Patreon modal (same one as the sidebar line)
  const emailRef = useRef(null);

  // Close the email popover on an outside click or Escape.
  useEffect(() => {
    if (!emailOpen) return;
    const onDown = e => { if (!emailRef.current?.contains(e.target)) setEmailOpen(false); };
    const onKey = e => { if (e.key === 'Escape') setEmailOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [emailOpen]);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch (_) {}
  }

  return (
    <section className={styles.card} aria-label="About Puneet Sharma">
      <div className={styles.head}>
        <span className={styles.avatar} aria-hidden="true">PS</span>
        <div className={styles.who}>
          <p className={styles.name}>Puneet Sharma</p>
          <p className={styles.role}>Frontend Dev &amp; UI Engineer</p>
        </div>
        <span className={styles.available}><i aria-hidden="true" /> Open to freelance work</span>
      </div>
      <p className={styles.tagline}><strong>Need it built for you?</strong> I make the templates on this site and take on client projects: Figma to HTML, React and WordPress.</p>
      <div className={styles.buttons}>
        <a className={styles.primary} href={UPWORK} target="_blank" rel="noopener noreferrer">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.561 13.158c-1.102 0-2.135-.467-3.074-1.227l.228-1.076.008-.042c.207-1.143.849-3.06 2.839-3.06 1.492 0 2.703 1.212 2.703 2.703-.001 1.489-1.212 2.702-2.704 2.702zm0-8.14c-2.539 0-4.51 1.649-5.31 4.366-1.22-1.834-2.148-4.036-2.687-5.892H7.828v7.112c-.002 1.406-1.141 2.546-2.547 2.548-1.405-.002-2.543-1.143-2.545-2.548V3.492H0v7.112c0 2.914 2.37 5.303 5.281 5.303 2.913 0 5.283-2.389 5.283-5.303v-1.19c.529 1.107 1.182 2.229 1.974 3.221l-1.673 7.873h2.797l1.213-5.71c1.063.679 2.285 1.109 3.686 1.109 3 0 5.439-2.452 5.439-5.45 0-3-2.439-5.439-5.439-5.439z" /></svg>
          Hire on Upwork
        </a>
        <div className={styles.emailWrap} ref={emailRef}>
          <button
            type="button"
            className={styles.secondary}
            aria-expanded={emailOpen}
            onClick={() => setEmailOpen(v => !v)}
          >
            &#9993; Email me
          </button>
          {emailOpen && (
            <div className={styles.emailPop}>
              <span className={styles.emailAddr}>{EMAIL}</span>
              <button type="button" className={`${styles.copy} ${copied ? styles.copied : ''}`} onClick={copyEmail}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          )}
        </div>
        {!supporter && (
          <button type="button" className={`${styles.secondary} ${styles.support}`} onClick={() => setPatreonOpen(true)}>
            <span aria-hidden="true">&#9829;</span> Support
          </button>
        )}
      </div>
      <PremiumUnlockDialog open={patreonOpen} onClose={() => setPatreonOpen(false)} />
    </section>
  );
}
