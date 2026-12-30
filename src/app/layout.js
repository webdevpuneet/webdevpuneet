import './globals.css';
import Footer from '@/components/Footer';
import TopNav from '@/components/TopNav';
import RightRailAd from '@/components/RightRailAd';
import RouteLoader from '@/components/RouteLoader';
import CookieConsent from '@/components/CookieConsent';
import ShareThisWidget from '@/components/ShareThisWidget';
import styles from './layout.module.css';
import AdSenseScript from '@/components/AdSenseScript';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import MicrosoftClarity from '@/components/MicrosoftClarity';
import Statcounter from '@/components/Statcounter';
import AhrefsAnalytics from '@/components/AhrefsAnalytics';
import { CLARITY_ENABLED, STATCOUNTER_ENABLED, AHREFS_ANALYTICS_ENABLED } from '@/lib/tracking-config';
import { PASSCODE_SHA256 } from '@/lib/premium';
import SupportPrompt from '@/components/SupportPrompt';
import { publishedTags } from '@/lib/snippet-tags';
import { VISIBLE_SNIPPET_INDEX } from '@/lib/snippet-index';

// Worked out here (server) so the large tag map never ships to the browser with the top bar
const NAV_TAGS = publishedTags(VISIBLE_SNIPPET_INDEX).map(({ id, label }) => ({ id, label }));

export const metadata = {
  title: {
    default: 'webdevpuneet.com — Free Online Developer Tools',
    template: '%s',
  },
  description: 'Free browser-based tools for web developers — JSON formatter, CSS generator, flexbox builder, regex tester, gradient maker, diff checker, and more. No install, no sign-up.',
  metadataBase: new URL('https://webdevpuneet.com'),
  authors: [{ name: 'Puneet Sharma', url: 'https://www.webdevpuneet.com/' }],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    url: 'https://webdevpuneet.com',
    siteName: 'webdevpuneet.com',
    title: 'webdevpuneet.com — Free Online Developer Tools',
    description: 'Free browser-based tools for web developers — JSON formatter, CSS generator, flexbox builder, regex tester, gradient maker, and more.',
    images: [{ url: 'https://webdevpuneet.com/images/dev-tools.png', width: 1200, height: 630, alt: 'webdevpuneet.com — Free Online Developer Tools' }],
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@webdevpuneet',
    title: 'webdevpuneet.com — Free Online Developer Tools',
    description: 'Free browser-based tools for web developers — JSON formatter, CSS generator, flexbox builder, regex tester, gradient maker, and more.',
    images: ['https://webdevpuneet.com/images/dev-tools.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: { url: '/icons/apple-touch-icon.png', sizes: '180x180' },
  },
  manifest: '/manifest.json',
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
    'apple-mobile-web-app-title': 'webdevpuneet.com',
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'webdevpuneet.com',
  url: 'https://webdevpuneet.com',
  sameAs: ['https://www.webdevpuneet.com/', 'https://twitter.com/webdevpuneet'],
  description: 'Free browser-based developer tools — JSON formatter, CSS generators, converters, and more.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/*
          Google Consent Mode v2 — must run BEFORE AdSense and GA so the
          consent state is the first thing in the dataLayer. The site uses a
          notice-only cookie banner (continued use = agreement), so every
          signal defaults to 'granted' and ads/analytics run from first load.
        */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});})();` }} />
        <meta name="yandex-verification" content="01596500f0ee9b03" />
        <meta name="yandex-verification" content="194d6f96fd8997fc" />
        <AdSenseScript />
      </head>
      <body>
        <meta name="theme-color" content="#dde0e8" />
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark')document.documentElement.setAttribute('data-theme','dark');}catch(e){}})();` }} />
        {/* Patreon supporters (the passcode is stored in this browser) get no ads: the class hides every ad before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{if(localStorage.getItem('wdp_premium_unlock_v1')==='${PASSCODE_SHA256}')document.documentElement.classList.add('ad-free');}catch(e){}})();` }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
        <GoogleAnalytics />
        {CLARITY_ENABLED && <MicrosoftClarity />}
        {STATCOUNTER_ENABLED && <Statcounter />}
        {AHREFS_ANALYTICS_ENABLED && <AhrefsAnalytics />}
        <RouteLoader />
        <SupportPrompt />
        <div className={styles.appLayout}>
          <TopNav tags={NAV_TAGS} />
          <div className={styles.appRow}>
            <div className={styles.mainWrap}>
              <main className={styles.main}>{children}</main>
              <Footer />
            </div>
            <RightRailAd />
            <div className={styles.rightSpace} aria-hidden="true" />
          </div>
        </div>
        <CookieConsent />
        <ShareThisWidget />
        {/* Floating "Design your website" button removed again 2026-11-12 on request; the component is kept in components/DesignWebsiteButton */}
      </body>
    </html>
  );
}
