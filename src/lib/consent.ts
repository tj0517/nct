// Google Tag Manager + Google Consent Mode v2 (Anthony 2026-12-06).
//
// Anthony's own GTM container is loaded on every page, both languages. Before
// it loads, every storage type that needs consent is set to "denied"; the
// cookie banner (CookieBanner.tsx) updates it to what the visitor chose, and
// the choice is remembered in localStorage so returning visitors are not
// asked again. Tags inside the container (GA4, Google Ads, …) are Anthony's
// to configure — they read the consent state themselves.

export const GTM_ID = "GTM-MMN5G6PX";

/** localStorage key of the visitor's choice; bump the suffix to ask everyone again. */
export const CONSENT_STORAGE_KEY = "nct-consent-v1";

/** Fired on window to reopen the banner from the footer's "Cookie settings" link. */
export const OPEN_CONSENT_EVENT = "nct:open-cookie-settings";

export interface ConsentChoice {
  analytics: boolean;
  marketing: boolean;
}

/** The Consent Mode v2 signals for a choice. */
export function consentSignals({ analytics, marketing }: ConsentChoice) {
  const v = (granted: boolean) => (granted ? "granted" : "denied");
  return {
    analytics_storage: v(analytics),
    ad_storage: v(marketing),
    ad_user_data: v(marketing),
    ad_personalization: v(marketing),
  };
}

/**
 * Runs synchronously in <head>, before anything else can push to dataLayer:
 * the Consent Mode default (all denied), any choice stored on an earlier
 * visit, then the standard GTM loader. Order matters — Google requires the
 * default to be set before the container loads.
 */
export const GTM_HEAD_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
  wait_for_update: 500
});
gtag('set', 'ads_data_redaction', true);
gtag('set', 'url_passthrough', true);
try {
  var c = JSON.parse(localStorage.getItem('${CONSENT_STORAGE_KEY}') || 'null');
  if (c) {
    gtag('consent', 'update', {
      analytics_storage: c.analytics ? 'granted' : 'denied',
      ad_storage: c.marketing ? 'granted' : 'denied',
      ad_user_data: c.marketing ? 'granted' : 'denied',
      ad_personalization: c.marketing ? 'granted' : 'denied'
    });
  }
} catch (e) {}
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');
`;

type DataLayerWindow = Window & {
  dataLayer?: unknown[];
};

/** gtag() as GTM expects it: pushes the `arguments` object, not an array. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function gtag(..._args: unknown[]) {
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments);
}

/** Pushes a plain event object (`{ event: "…", … }`) to dataLayer. */
export function pushDataLayer(entry: Record<string, unknown>) {
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push(entry);
}
