import { notFound } from "next/navigation";
import data from "@/data/curriculum.json";
import projects from "@/data/projects.json";
import labs from "@/data/labs.json";
import content from "@/data/lesson-content.json";
import { absoluteUrl, languageAlternates, site, siteName } from "./site.mjs";

export const labels = {
  en: {
    projects: "Practical AI projects", labs: "Interactive AI labs", glossary: "AI Engineering glossary", search: "Search AI Engineering",
    projectsDescription: "Build and test ticket classification, retrieval, approval workflows, and a cloud deployment starter with downloadable code and synthetic datasets.",
    labsDescription: "Explore classification thresholds, cosine similarity, learning curves, capacity planning, and Python in your browser.",
    glossaryDescription: "Understand AI Engineering terminology through definitions, practical examples, and related lessons.",
    searchDescription: "Search the complete lesson content, projects, and AI Engineering terminology.",
    home: "Learn AI Engineering: from foundations to production",
    roadmap: "AI Engineering learning roadmap",
    resources: "AI Engineering documentation & learning resources",
    profile: "My profile", progress: "My progress",
    homeDescription: `Learn AI Engineering through ${data.lessons.length} lessons: Python OOP, ML, deep learning, LLMs, RAG, agents, cloud, system design, and production. English and Vietnamese.`,
    roadmapDescription: `Follow ${data.phases.length} stages from Python OOP, machine learning and deep learning to LLMs, RAG, cloud, system design, and production, with practical examples.`,
    resourcesDescription: "Explore official documentation, courses, and engineering references for Python, machine learning, LLMs, RAG, agents, and AI production systems.",
    profileDescription: "Manage your browser-local learning progress and backups.",
  },
  vi: {
    projects: "Projects AI thực hành", labs: "Lab AI tương tác", glossary: "Thuật ngữ AI Engineering", search: "Tìm kiếm kiến thức AI",
    projectsDescription: "Thực hành phân loại ticket, retrieval, approval workflow và triển khai cloud với starter code tải về và dữ liệu tổng hợp.",
    labsDescription: "Khám phá classification threshold, cosine similarity, learning curve, capacity planning và Python trên trình duyệt.",
    glossaryDescription: "Hiểu thuật ngữ AI Engineering qua định nghĩa, ví dụ thực tế và các bài học liên quan.",
    searchDescription: "Tìm trong toàn bộ nội dung bài học, projects và thuật ngữ AI Engineering.",
    home: "Học AI Engineering: từ nền tảng đến production",
    roadmap: "Lộ trình học AI Engineering",
    resources: "Tài liệu & nguồn học AI Engineering",
    profile: "Cá nhân", progress: "Tiến độ học",
    homeDescription: `Học AI Engineering qua ${data.lessons.length} bài: Python OOP, Machine Learning, Deep Learning, LLM, RAG, Cloud, System Design và Production. Song ngữ Việt–Anh.`,
    roadmapDescription: `Lộ trình ${data.phases.length} giai đoạn từ Python OOP, ML, Deep Learning đến LLM, RAG, Cloud, System Design và CI/CD, kèm code và ứng dụng doanh nghiệp.`,
    resourcesDescription: "Tổng hợp docs chính thức, khóa học và nguồn kỹ thuật về Python, machine learning, LLM, RAG, Agents và vận hành hệ thống AI.",
    profileDescription: "Quản lý tiến độ học và bản sao lưu được lưu trên trình duyệt của bạn.",
  },
};

export function pageInfo({ locale, phase, lesson, project, lab }, view) {
  if (!labels[locale]) notFound();
  const t = labels[locale];
  const selectedPhase = data.phases.find(p => p.slug === phase);
  const selectedLesson = data.lessons.find(l => l.slug === lesson && l.phase === phase);
  if ((phase && !selectedPhase) || (lesson && !selectedLesson)) notFound();
  const extra = project ? projects.find(p=>p.id===project) : lab ? labs.find(l=>l.id===lab) : null;
  if ((project || lab) && !extra) notFound();
  const path = extra ? `/${project ? "projects" : "labs"}/${extra.id}` : view === 'home' ? '' : view === 'phase' ? `/phases/${phase}` : view === 'lesson' ? `/phases/${phase}/lessons/${lesson}` : `/${view}`;
  const title = extra?.title[locale] || selectedLesson?.title[locale] || selectedPhase?.title[locale] || t[view];
  const phaseLessons = data.lessons.filter(l => l.phase === phase);
  const description = extra ? (extra.summary || extra.description)[locale] : selectedLesson ? content[selectedLesson.id].summary[locale] : selectedPhase
    ? (locale === 'vi' ? `Học ${title} qua ${phaseLessons.length} bài: ${selectedPhase.tags.join(', ')}. Ứng dụng: ${selectedPhase.project.vi}.` : `Learn ${title} in ${phaseLessons.length} lessons: ${selectedPhase.tags.join(', ')}. Build: ${selectedPhase.project.en}.`)
    : t[`${view}Description`] || t.profileDescription;
  return { locale, path, title, description, url: absoluteUrl(`/${locale}${path}`), phase: selectedPhase, lesson: selectedLesson, phaseLessons };
}

export async function pageMetadata(params, view) {
  const info = pageInfo(await params, view);
  const privatePage = ['profile', 'progress', 'search'].includes(view);
  const index = site.indexable && !privatePage;
  const image = { url: absoluteUrl(`/social/${info.locale}.png`), width: 1200, height: 630, alt: siteName + ' — ' + labels[info.locale].home };
  return {
    title: info.title,
    description: info.description,
    alternates: { canonical: info.url, ...(privatePage ? {} : { languages: languageAlternates(info.path) }) },
    robots: { index, follow: true, ...(index ? { googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } } : {}) },
    openGraph: { type: 'website', title: `${info.title} | ${siteName}`, description: info.description, url: info.url, siteName, locale: info.locale === 'vi' ? 'vi_VN' : 'en_US', alternateLocale: [info.locale === 'vi' ? 'en_US' : 'vi_VN'], images: [image] },
    twitter: { card: 'summary_large_image', title: `${info.title} | ${siteName}`, description: info.description, images: [image] },
  };
}

export function pageStructuredData(info, view) {
  if (['profile', 'progress'].includes(view)) return null;
  const { locale, url, title, description, phase, lesson, phaseLessons } = info;
  const websiteId = absoluteUrl('/#website');
  const page = { '@type': lesson ? ['Article', 'LearningResource'] : view === 'home' ? 'WebPage' : 'CollectionPage', '@id': `${url}#page`, url, name: title, description, inLanguage: locale, isPartOf: { '@id': websiteId }, isAccessibleForFree: true };
  if (lesson) Object.assign(page, {
    headline: title,
    learningResourceType: 'Lesson',
    teaches: content[lesson.id].summary[locale],
    competencyRequired: content[lesson.id].prerequisite[locale],
    image: absoluteUrl(`/social/${locale}.png`),
  });
  const crumbs = [{ name: siteName, item: absoluteUrl(`/${locale}`) }];
  if (phase) crumbs.push({ name: phase.title[locale], item: absoluteUrl(`/${locale}/phases/${phase.slug}`) });
  if (lesson || ['resources'].includes(view)) crumbs.push({ name: title, item: url });
  if (['projects','project','labs','lab','glossary'].includes(view)) {
    crumbs.splice(1);
    if (view === 'project' || view === 'lab') crumbs.push({name: labels[locale][view === 'project' ? 'projects' : 'labs'], item: absoluteUrl('/'+locale+'/'+(view === 'project' ? 'projects' : 'labs'))});
    crumbs.push({name: title, item: url});
    if (view === 'project' || view === 'lab') page['@type'] = ['WebPage', 'LearningResource'];
  }
  const graph = [page];
  if (view === 'home') graph.push({ '@type': 'WebSite', '@id': websiteId, url: absoluteUrl('/en'), name: siteName, inLanguage: ['en', 'vi'] });
  if (view !== 'home') graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumbs`, itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb })) });
  const items = view === 'phase' ? phaseLessons.map(l => ({ name: l.title[locale], url: absoluteUrl(`/${locale}/phases/${l.phase}/lessons/${l.slug}`) })) : view === 'home' ? data.phases.map(p => ({ name: p.title[locale], url: absoluteUrl(`/${locale}/phases/${p.slug}`) })) : [];
  if (items.length) graph.push({ '@type': 'ItemList', '@id': `${url}#curriculum`, numberOfItems: items.length, itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, ...item })) });
  return { '@context': 'https://schema.org', '@graph': graph };
}
