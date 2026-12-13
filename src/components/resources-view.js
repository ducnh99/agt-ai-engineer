"use client";
import { useState } from 'react';
import { LuBookOpen, LuArrowUpRight } from 'react-icons/lu';
import sourceCatalog from '@/data/sources.json';
const copy={vi:{title:'Tài nguyên',filter:'Loại tài nguyên',all:'Tất cả',docs:'Tài liệu',course:'Khóa học',engineering:'Bài kỹ thuật',reference:'Đọc thêm từ nguồn chính thức'},en:{title:'Resources',filter:'Resource type',all:'All sources',docs:'Documentation',course:'Courses',engineering:'Engineering',reference:'Read the official source'}};
export default function ResourcesView({locale}) {
 const [kind,setKind]=useState('all');const t=copy[locale];
 return <><div className="page-heading"><h1>{t.title}</h1></div><div className="resource-filters" aria-label={t.filter}>{['all','docs','course','engineering'].map(value=><button key={value} className={kind===value?'active':''} aria-pressed={kind===value} onClick={()=>setKind(value)}>{t[value]}</button>)}</div><div className="resources-grid">{Object.values(sourceCatalog).filter(source=>kind==='all'||source.kind===kind).map((source,i)=><a className={`resource-card color-${i%6+1}`} key={source.id} href={source.url} target="_blank" rel="noreferrer"><span className="phase-icon"><LuBookOpen aria-hidden="true" size={20}/></span><span className="resource-type">{t[source.kind]}</span><h2>{source.title}</h2><span className="text-link">{t.reference}<LuArrowUpRight aria-hidden="true" size={17}/></span></a>)}</div></>;
}
