import { LuArrowUpRight, LuBookOpen, LuCodeXml, LuDownload } from 'react-icons/lu';
import LessonCode from './lesson-code';
import LessonDiagram from './lesson-diagram';
import Link from 'next/link';
import projects from '@/data/projects.json';
import labs from '@/data/labs.json';
import assets from '@/data/learning-assets.json';
import sources from '@/data/sources.json';

export default function LessonBody({content,locale,lessonId}) {
 const vi=locale==='vi';const paragraphs=items=>(items||[]).map((p,i)=><p key={i}>{p[locale]}</p>);
 const implementation=(example,index)=>example&&<div className="reading-implementation"><div className="example-heading"><LuCodeXml aria-hidden="true"/><h3>{vi?'Triển khai từng bước':'Implementation walkthrough'}</h3></div><LessonCode example={example} locale={locale} codeId={`${lessonId}-code-${index}`}/></div>;
 return <div className="reading-body longform-reader">
   <div className="lesson-introduction"><p className="lesson-lead">{content.summary[locale]}</p><div className="lesson-context-grid"><div><h2>{vi?'Ứng dụng':'Application'}</h2><p>{content.application[locale]}</p></div><div><h2>{vi?'Kiến thức trước bài':'Before you begin'}</h2><p>{content.prerequisite[locale]}</p></div></div></div>
   {content.sections.map((section,i)=><section className="reading-chapter" key={section.title.en}>
     <div className="chapter-heading"><span>{String(i+1).padStart(2,'0')}</span><h2>{section.title[locale]}</h2></div>
     <p className="chapter-definition">{section.definition[locale]}</p>
     {section.purpose&&<p>{section.purpose[locale]}</p>}
     {section.paragraphs.map((paragraph,j)=><div className="chapter-passage" key={j}><p>{paragraph[locale]}</p>{j===0&&<LessonDiagram lessonId={lessonId} locale={locale} sectionIndex={i}/>}</div>)}
     {section.workedExample?.length>0&&<div className="worked-example"><div className="example-heading"><LuBookOpen aria-hidden="true"/><h3>{vi?'Theo dấu ví dụ':'Follow the example'}</h3></div>{paragraphs(section.workedExample)}</div>}
     {implementation(section.implementation,i)}
   </section>)}
   <section className="reading-chapter application-chapter"><div className="chapter-heading"><span><LuCodeXml aria-hidden="true" size={21}/></span><h2>{content.scenario.title[locale]}</h2></div>{paragraphs(content.scenario.paragraphs)}{implementation(content.scenario.implementation,"scenario")}{content.scenario.result&&<div className="scenario-result"><h3>{vi?'Đọc kết quả và hiểu giới hạn':'Interpret the result and its limits'}</h3><p>{content.scenario.result[locale]}</p></div>}</section>
   <section className="lesson-practice"><h2>{vi?'Đưa kiến thức vào thực hành':'Put the knowledge to work'}</h2>{assets.lessons[lessonId]&&<a className="button secondary" href={assets.lessons[lessonId].url} download><LuDownload aria-hidden="true"/>{vi?'Tải code & hướng dẫn':'Download code & instructions'}</a>}<div className="related-links">{projects.filter(p=>p.prerequisites.includes(lessonId)).map(p=><Link key={p.id} href={`/${locale}/projects/${p.id}`}>{p.title[locale]}</Link>)}{labs.filter(l=>l.lessons.includes(lessonId)).map(l=><Link key={l.id} href={`/${locale}/labs/${l.id}`}>{l.title[locale]}</Link>)}</div></section>
   <section className="lesson-references"><h2>{vi?'Tài liệu đối chiếu':'Further reading'}</h2><ul>{content.sources.map(id=><li key={id}><a href={sources[id].url} target="_blank" rel="noreferrer">{sources[id].title}<LuArrowUpRight aria-hidden="true" size={16}/></a></li>)}</ul></section>
 </div>;
}
