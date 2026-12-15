// Google Tag Manager + Google Consent Mode v2, *basic* mode (Anthony 2026-12-13;
// advanced mode since 2026-12-06).
//
// Anthony's own GTM container is not loaded at all until the visitor allows
// analytics or marketing cookies in the banner (CookieBanner.tsx) — before
// that no Google tag runs and nothing is sent. The choice is remembered in
// localStorage, so on later visits the container loads straight away for those
// who agreed. Consent Mode signals are still set (default denied, then the
// stored choice) so the tags inside the container (GA4, Google Ads, …), which
// are Anthony's to configure, see exactly what was allowed. Withdrawing consent
// updates the signals to denied, clears Google's cookies, and the container is
// not loaded again on the next page. The contact form never depends on any of
// this.

export const GTM_ID = "GTM-MMN5G6PX";

/** localStorage key of the visitor's choice; bump the suffix to ask everyone again. */
export const CONSENT_STORAGE_KEY = "nct-consent-v1";

/** Fired on window to reopen the banner from the footer's "Cookie settings" link. */
export const OPEN_CONSENT_EVENT = "nct:open-cookie-settings";

/** Fired on window after the banner saves a choice, so the page can react (map, tracking). */
export const CONSENT_SAVED_EVENT = "nct:consent-saved";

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

/** The standard GTM loader, as a statement both the head script and loadGtm() run. */
const GTM_LOADER = `(function(w,d,s,l,i){if(w.__nctGtm)return;w.__nctGtm=1;w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`;

/**
 * Runs synchronously in <head>, before anything else can push to dataLayer:
 * the Consent Mode default (all denied), then — only for a visitor who allowed
 * analytics or marketing on an earlier visit — their choice and the GTM loader.
 * Order matters — Google requires the default to be set before the container loads.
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
  security_storage: 'granted'
});
gtag('set', 'ads_data_redaction', true);
gtag('set', 'url_passthrough', true);
try {
  var c = JSON.parse(localStorage.getItem('${CONSENT_STORAGE_KEY}') || 'null');
  if (c && (c.analytics || c.marketing)) {
    gtag('consent', 'update', {
      analytics_storage: c.analytics ? 'granted' : 'denied',
      ad_storage: c.marketing ? 'granted' : 'denied',
      ad_user_data: c.marketing ? 'granted' : 'denied',
      ad_personalization: c.marketing ? 'granted' : 'denied'
    });
    ${GTM_LOADER}
  }
} catch (e) {}
`;

/** Whether a choice allows the container to load at all. */
export const allowsTags = (c: ConsentChoice) => c.analytics || c.marketing;

/** The stored choice, or null when the visitor has not chosen (or storage is blocked). */
export function readConsent(): ConsentChoice | null {
  try {
    return JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

/** Loads the container mid-visit, right after the visitor agrees. Runs once per page. */
export function loadGtm() {
  new Function(GTM_LOADER)();
}

/** Whether the container is running on this page (loaded by the head script or loadGtm). */
export const gtmLoaded = () => Boolean((window as Window & { __nctGtm?: number }).__nctGtm);

/**
 * Removes the cookies Google's tags set, on this host and on the parent
 * domain, so withdrawing consent leaves nothing behind: analytics (_ga,
 * _ga_<id>, _gid, _gat) and/or advertising (_gcl_*), whichever was withdrawn.
 */
export function clearGoogleCookies(which: ConsentChoice = { analytics: true, marketing: true }) {
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const pair of document.cookie.split(";")) {
    const name = pair.split("=")[0].trim();
    const analytics = /^(_ga|_gid|_gat)/.test(name);
    const marketing = name.startsWith("_gcl_");
    if (!(analytics && which.analytics) && !(marketing && which.marketing)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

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

/**
 * Pushes a tracking event (form sent, contact link clicked) only for a visitor
 * who allowed analytics or marketing. Without that check an event from before
 * the choice would wait in dataLayer and be sent the moment GTM loads after a
 * later "Accept" (Anthony 2026-12-14: tracking only after consent).
 */
export function trackEvent(entry: Record<string, unknown>) {
  const choice = readConsent();
  if (choice && allowsTags(choice)) pushDataLayer(entry);
}
