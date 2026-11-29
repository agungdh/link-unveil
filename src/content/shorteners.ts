/**
 * Hosts that serve an interstitial / "you must disable your adblocker" page
 * before forwarding to the real destination.
 *
 * Add new entries as you find them; `isShortenerHost` matches subdomains too.
 */
export const SHORTENER_HOSTS: readonly string[] = [
  'adf.ly',
  'ay.gy',
  'atominik.com',
  'bc.vc',
  'bitfly.io',
  'boosts.ink',
  'clicksfly.com',
  'clk.sh',
  'cpmlink.net',
  'cuty.io',
  'dlinker.net',
  'exe.io',
  'exey.io',
  'ez4short.com',
  'fc.lc',
  'festyy.com',
  'flyad.net',
  'gplinks.co',
  'gplinks.in',
  'gplink.in',
  'indianshortner.in',
  'linkfly.link',
  'linkshortify.com',
  'linkvertise.com',
  'linkvertise.net',
  'mboost.me',
  'mega4short.com',
  'omg10.com',
  'ouo.io',
  'ouo.press',
  'payskip.org',
  'rebrand.ly',
  'safeurl.io',
  'sfl.gl',
  'shorte.st',
  'shrinke.me',
  'shrinkearn.com',
  'shrinkme.io',
  'shrinkforearn.in',
  'shrinknow.net',
  'srt.am',
  'sub2get.com',
  'sub2unlock.com',
  'sub2unlock.net',
  'tei.ai',
  'tii.ai',
  'tnlink.in',
  'tnshort.net',
  'try2link.com',
  'upfiles.com',
  'urlsopen.com',
  'yoshare.net',
  'za.gl',
  'zagl.xyz',
];

const AD_HOSTS: readonly string[] = [
  '2mdn.net',
  'adservice.google.com',
  'adsterra.com',
  'amazon-adsystem.com',
  'doubleclick.net',
  'exoclick.com',
  'googlesyndication.com',
  'googletagmanager.com',
  'google-analytics.com',
  'juicyads.com',
  'mgid.com',
  'onclickads.net',
  'onclickalerts.com',
  'outbrain.com',
  'popads.net',
  'popcash.net',
  'propellerads.com',
  'revcontent.com',
  'taboola.com',
  'trafficjunky.net',
  'zergnet.com',
];

function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, '');
}

function matchesHost(hostname: string, list: readonly string[]): boolean {
  const host = normalizeHost(hostname);
  return list.some((entry) => host === entry || host.endsWith(`.${entry}`));
}

export function isShortenerHost(hostname: string): boolean {
  return matchesHost(hostname, SHORTENER_HOSTS);
}

export function isAdHost(hostname: string): boolean {
  return matchesHost(hostname, AD_HOSTS);
}
