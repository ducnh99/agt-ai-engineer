import projects from '@/data/projects.json';
import labs from '@/data/labs.json';
import data from '@/data/curriculum.json';
import { absoluteUrl, languageAlternates, locales } from '@/lib/site.mjs';

export default function sitemap() {
  const paths = ['', '/resources', '/projects', '/labs', '/glossary', ...projects.map(p=>`/projects/${p.id}`), ...labs.map(l=>`/labs/${l.id}`), ...data.phases.map(p => `/phases/${p.slug}`), ...data.lessons.map(l => `/phases/${l.phase}/lessons/${l.slug}`)];
  return paths.flatMap(path => locales.map(locale => ({
    url: absoluteUrl(`/${locale}${path}`),
    alternates: { languages: languageAlternates(path) },
  })));
}
