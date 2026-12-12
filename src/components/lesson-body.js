import { LuArrowUpRight } from "react-icons/lu";
import LessonCode from "./lesson-code";
import LessonDeck from "./lesson-deck";
import Link from 'next/link';
import projects from '@/data/projects.json';
import labs from '@/data/labs.json';
import assets from '@/data/learning-assets.json';
import sources from "@/data/sources.json";

export default function LessonBody({ content, locale, lessonId }) {
  const vi = locale === "vi";
  const intro = vi ? "Bài này dạy gì và dùng để làm gì?" : "What you will learn and build";
  const reference = vi ? "Nguồn tham khảo" : "References";
  const titles = [intro, ...content.sections.map(s => s.title[locale]), content.scenario.title[locale], reference];
  const paragraphs = (items) => items.map((p, i) => <p key={i}>{p[locale]}</p>);
  return (
    <div className="reading-body">
      <LessonDeck titles={titles} locale={locale}>
        <div className="lesson-overview">
          <p>{content.summary?.[locale]}</p>
          <h3>{vi ? "Áp dụng trong sản phẩm" : "Product application"}</h3>
          <p>{content.application?.[locale]}</p>
          <h3>{vi ? "Kiến thức cần có trước" : "Before this lesson"}</h3>
          <p>{content.prerequisite?.[locale]}</p>
          <h3>{vi ? "Các mục trong bài" : "Lesson sections"}</h3>
          <ol>{content.sections.map(s => <li key={s.title.en}>{s.title[locale]}</li>)}</ol>
        </div>
        {content.sections.map((section) => (
          <div className="reading-section" key={section.title.en}>
            {section.definition && <div className="concept-definition"><h3>{vi ? "Khái niệm" : "Concept"}</h3><p>{section.definition[locale]}</p></div>}
            {section.purpose && <><h3>{vi ? "Dùng để làm gì?" : "Why it matters"}</h3><p>{section.purpose[locale]}</p></>}
            <h3>{vi ? "Cách hoạt động" : "How it works"}</h3>
            {paragraphs(section.paragraphs)}
            {section.workedExample && <div className="worked-example"><h3>{vi ? "Ví dụ từng bước" : "Worked example"}</h3>{paragraphs(section.workedExample)}</div>}
            {section.implementation && <details className="reading-implementation"><summary>{vi ? "Xem code triển khai: " : "View implementation: "}{section.implementation.filename}</summary><LessonCode example={section.implementation} locale={locale} /></details>}
          </div>
        ))}
        <div className="reading-scenario">
          {paragraphs(content.scenario.paragraphs)}
          {content.scenario.implementation && <details className="reading-implementation"><summary>{vi ? "Xem code triển khai: " : "View implementation: "}{content.scenario.implementation.filename}</summary><LessonCode example={content.scenario.implementation} locale={locale} /></details>}
          {content.scenario.result && <div className="scenario-result"><h3>{vi ? "Kết quả và giới hạn" : "Result and limitations"}</h3><p>{content.scenario.result[locale]}</p></div>}
        </div>
        <div className="lesson-sources"><ul>{content.sources.map((id) => <li key={id}><a href={sources[id].url} target="_blank" rel="noreferrer">{sources[id].title}<LuArrowUpRight aria-hidden="true" /></a></li>)}</ul></div>
      </LessonDeck>
      <section className="lesson-practice"><h2>{vi ? "Thực hành kiến thức này" : "Put this lesson into practice"}</h2>
        {assets.lessons[lessonId] && <a className="button secondary" href={assets.lessons[lessonId].url} download>{vi ? "Tải code ví dụ & hướng dẫn" : "Download examples & instructions"}</a>}
        <div className="related-links">{projects.filter(p=>p.prerequisites.includes(lessonId)).map(p=><Link key={p.id} href={`/${locale}/projects/${p.id}`}>{p.title[locale]}</Link>)}{labs.filter(l=>l.lessons.includes(lessonId)).map(l=><Link key={l.id} href={`/${locale}/labs/${l.id}`}>{l.title[locale]}</Link>)}<Link href={`/${locale}/glossary`}>{vi ? "Tra thuật ngữ" : "Browse terminology"}</Link></div>
      </section>
    </div>
  );
}
