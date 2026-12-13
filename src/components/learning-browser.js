"use client";
import { useEffect, useState, useSyncExternalStore } from 'react';
import IntentLink from './intent-link';
import { LuSearch, LuArrowUpRight } from 'react-icons/lu';
import { loadSearchIndex } from '@/lib/search-loader.mjs';
import { normalizeSearch, searchContent } from '@/lib/learning.mjs';
const subscribe = listener => { window.addEventListener('popstate',listener); return ()=>window.removeEventListener('popstate',listener); };
const snapshot = () => window.location.search;
const serverSnapshot = () => '';
export default function LearningBrowser({ locale, documents = [], terms = [], searchUrl, glossary = false }) {
  const vi=locale==='vi';
  const params=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
  const [typed,setTyped]=useState(null),[kind,setKind]=useState('all'),[limit,setLimit]=useState(20);
  const initial=new URLSearchParams(params);
  const selected=terms.find(t=>t.id===initial.get('term'));
  const query=typed ?? (glossary ? selected?.term || '' : initial.get('q') || '');
  const hasQuery=Boolean(query.trim());
  const [remote,setRemote]=useState({url:null,documents:null,error:false});
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    if(glossary||!hasQuery||!searchUrl)return;
    const controller=new AbortController();let active=true;
    const timer=setTimeout(()=>controller.abort(),15000);
    loadSearchIndex(searchUrl,{signal:controller.signal}).then(loaded=>{if(active)setRemote({url:searchUrl,documents:loaded,error:false});}).catch(()=>{if(active)setRemote({url:searchUrl,documents:null,error:true});}).finally(()=>clearTimeout(timer));
    return()=>{active=false;clearTimeout(timer);controller.abort();};
  },[glossary,hasQuery,searchUrl,retry]);
  const loading=!glossary&&hasQuery&&Boolean(searchUrl)&&remote.url!==searchUrl;
  const failed=!glossary&&hasQuery&&remote.url===searchUrl&&remote.error;
  const types={all:vi?'Tất cả':'All',lesson:vi?'Bài học':'Lessons',project:'Projects',term:vi?'Thuật ngữ':'Terms'};
  const categories=[...new Set(terms.map(t=>t.category))];
  const filtered=glossary ? terms.filter(t=>(kind==='all'||t.category===kind)&&(selected&&typed===null?t.id===selected.id:true)&&normalizeSearch(t.term+' '+t.definition[locale]+' '+t.example[locale]).includes(normalizeSearch(query))) : searchContent(remote.url===searchUrl&&remote.documents ? remote.documents : documents,query).filter(d=>kind==='all'||d.type===kind);
  return <div className="learning-browser">
    <div className="page-heading"><h1>{glossary?(vi?'Thuật ngữ AI Engineering':'AI Engineering glossary'):(vi?'Tìm kiếm kiến thức':'Search the knowledge base')}</h1></div>
    <label className="field-label" htmlFor="knowledge-query">{glossary?(vi?'Tìm thuật ngữ hoặc khái niệm':'Find a term or concept'):(vi?'Tìm trong toàn bộ nội dung bài học, project và thuật ngữ':'Search full lesson content, projects, and terminology')}</label>
    <div className="knowledge-search"><LuSearch aria-hidden="true"/><input id="knowledge-query" type="search" value={query} maxLength={200} onChange={e=>{setTyped(e.target.value);setLimit(20);}} placeholder={glossary?'RAG, OOP, overfitting…':'HTTP streaming, data leakage, Python…'}/></div>
    <div className="filter-pills" role="group" aria-label={vi?'Lọc kết quả':'Filter results'}>{(glossary?['all',...categories]:Object.keys(types)).map(id=><button key={id} className={kind===id?'selected':''} aria-pressed={kind===id} onClick={()=>{setKind(id);setLimit(20);}}>{types[id]||id}</button>)}</div>
    <p role="status" className="result-count">{loading?(vi?'Đang tải dữ liệu tìm kiếm…':'Loading search data…'):failed?(vi?'Chưa tải được dữ liệu tìm kiếm.':'Search data could not be loaded.'):!glossary&&!query.trim()?(vi?'Nhập từ khóa để tìm trong nội dung, không chỉ tiêu đề.':'Enter a query to search the content, beyond lesson titles.'):`${filtered.length} ${vi?'kết quả':'results'}`}</p>
    {failed&&<button className="button secondary" onClick={()=>{setRemote({url:null,documents:null,error:false});setRetry(value=>value+1);}}>{vi?'Thử tải lại':'Retry loading'}</button>}
    <div className={glossary?'glossary-grid':'search-results'}>{(glossary?filtered:filtered.slice(0,limit)).map(item=>glossary?<article className="glossary-card" key={item.id}><span className="category-label">{item.category}</span><h2>{item.term}</h2><p>{item.definition[locale]}</p><div className="glossary-example"><strong>{vi?'Ví dụ':'Example'}</strong><p>{item.example[locale]}</p></div><div className="related-links">{item.lessons.map(id=>{const lesson=documents.find(d=>d.id===id&&d.type==='lesson');return lesson&&<IntentLink href={`/${locale}${lesson.path}`} key={id}>{lesson.title}<LuArrowUpRight aria-hidden="true"/></IntentLink>;})}</div></article>:<IntentLink className="search-result" href={`/${locale}${item.path}`} key={item.type+item.id}><span className="category-label">{types[item.type]}</span><h2>{item.title}<LuArrowUpRight aria-hidden="true"/></h2><p>{item.snippet}</p></IntentLink>)}</div>
    {!loading&&!failed&&(glossary||query.trim())&&!filtered.length&&<div className="empty-state">{vi?'Không tìm thấy kết quả. Thử từ khóa ngắn hơn hoặc dùng thuật ngữ tiếng Anh.':'No results. Try fewer words or a related technical term.'}</div>}
    {!glossary&&filtered.length>limit&&<button className="button secondary" onClick={()=>setLimit(v=>v+20)}>{vi?'Xem thêm':'Show more'}</button>}
  </div>;
}
