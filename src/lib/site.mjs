export const locales = ["en", "vi"];
export const siteName = "AI Engineer";

export function resolveSiteConfig(env = process.env) {
  const url = new URL(env.SITE_URL || "http://localhost:3000");
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error("SITE_URL must be an HTTP(S) origin without a path, query, or credentials.");
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || url.hostname.endsWith('.localhost');
  return {
    origin: url.origin,
    indexable: Boolean(env.SITE_URL) && !local && env.NODE_ENV === 'production' && env.VERCEL_ENV !== 'preview' && env.SEO_NOINDEX !== 'true',
    verification: env.GOOGLE_SITE_VERIFICATION || undefined,
  };
}

export const site = resolveSiteConfig();
export const absoluteUrl = (path = "/") => new URL(path, site.origin).toString();
export function languageAlternates(path = "") {
  return Object.fromEntries([...locales.map(locale => [locale, absoluteUrl(`/${locale}${path}`)]), ['x-default', absoluteUrl(`/en${path}`)]]);
}
export function serializeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
