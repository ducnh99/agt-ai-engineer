import { absoluteUrl, site } from '@/lib/site.mjs';

export default function robots() {
  return site.indexable
    ? { rules: { userAgent: '*', allow: '/' }, sitemap: absoluteUrl('/sitemap.xml') }
    : { rules: { userAgent: '*', disallow: '/' } };
}
