import { notFound } from "next/navigation";
import { getCurriculum } from "./curriculum";
import Workspace from "@/components/workspace";
import content from "@/data/lesson-content.json";
import LessonBody from "@/components/lesson-body";
import { pageInfo, pageStructuredData } from "./seo";
import { serializeJsonLd } from "./site.mjs";
export async function renderPage(params, view, options = {}) {
  const resolved = await params;
  const { locale, phase, lesson } = resolved;
  const info = pageInfo(resolved, view);
  if (!["vi", "en"].includes(locale)) notFound();
  const data = await getCurriculum();
  const selectedPhase = data.phases.find((p) => p.slug === phase);
  const selectedLesson = data.lessons.find(
    (l) => l.slug === lesson && l.phase === phase,
  );
  if ((phase && !selectedPhase) || (lesson && !selectedLesson)) notFound();
  const structuredData = pageStructuredData(info, view);
  return (
    <>
    {structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />}
    <Workspace
      locale={locale}
      view={view}
      data={{ phases: data.phases.map(p => ({ ...p, title: { [locale]: p.title[locale] }, project: { [locale]: p.project[locale] } })), lessons: data.lessons.map(l => ({ ...l, title: { [locale]: l.title[locale] } })) }}
      phaseSlug={phase}
      lessonSlug={lesson}
      routePath={info.path}
    >
      {options.children}
      {selectedLesson && (
        <LessonBody key={selectedLesson.id} lessonId={selectedLesson.id} content={content[selectedLesson.id]} locale={locale} />
      )}
    </Workspace>
    </>
  );
}
