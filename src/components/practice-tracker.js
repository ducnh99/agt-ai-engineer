"use client";
import { useState } from 'react';
import Link from 'next/link';
import { LuCheck, LuExternalLink, LuRotateCcw } from 'react-icons/lu';
import { useProgress, updateProgress } from '@/lib/progress-store';
import { safeArtifactUrl } from '@/lib/learning.mjs';
import catalog from '@/data/progress-catalog.json';

export function ProjectTracker({ project, locale }) {
  const { data, ready } = useProgress();
  const vi = locale === 'vi';
  const [url, setUrl] = useState(''), [message, setMessage] = useState('');
  const entry = data.practice?.[project.id] || { completed: {}, artifactUrl: '' };
  const count = project.milestones.filter(m => entry.completed[m.id]).length;
  function update(changes) {
    updateProgress(state => ({ ...state, practice: { ...state.practice, [project.id]: { completed: {}, artifactUrl: '', ...state.practice?.[project.id], ...changes } } }));
  }
  return <div className="project-work">
    <div className="practice-heading"><h2>{vi ? 'Thực hành project' : 'Project milestones'}</h2><span>{count}/{project.milestones.length}</span></div>
    <p className="small-copy">{vi ? 'Trạng thái do bạn cập nhật trên máy này, tách khỏi bài đã đọc; không phải chứng nhận tự động.' : 'Self-reported on this device, separate from read progress; not an automatic certification.'}</p>
    {project.milestones.map((milestone,i) => <section className="milestone" key={milestone.id}>
      <div className="milestone-title"><span>{String(i+1).padStart(2,'0')}</span><h3>{milestone.title[locale]}</h3></div>
      <ol>{milestone.steps.map((step,j)=><li key={j}>{step[locale]}</li>)}</ol>
      <p className="milestone-output"><strong>{vi ? 'Kết quả mong đợi: ' : 'Expected outcome: '}</strong>{milestone.expected[locale]}</p>
      <button className={`button ${entry.completed[milestone.id] ? 'completed-button' : 'secondary'}`} aria-pressed={Boolean(entry.completed[milestone.id])} disabled={!ready} onClick={()=>update({completed:{...entry.completed,[milestone.id]:!entry.completed[milestone.id]}})}><LuCheck aria-hidden="true"/>{entry.completed[milestone.id] ? (vi?'Đã thực hiện · Bỏ đánh dấu':'Completed · Undo') : (vi?'Đánh dấu đã thực hiện':'Mark as completed')}</button>
    </section>)}
    <form className="artifact-form" onSubmit={event=>{event.preventDefault();const safe=safeArtifactUrl(url);if(!safe){setMessage(vi?'Nhập URL HTTP(S) hợp lệ, không kèm credentials.':'Enter an HTTP(S) URL without credentials.');return;}update({artifactUrl:safe});setUrl('');setMessage(vi?'Đã lưu liên kết artifact.':'Artifact link saved.');}}>
      <label htmlFor="artifact-url">{vi?'Liên kết repository hoặc báo cáo của bạn':'Your repository or report URL'}</label>
      <div><input id="artifact-url" type="url" value={url} placeholder="https://github.com/..." onChange={e=>setUrl(e.target.value)} maxLength={2000}/><button className="button primary" disabled={!ready}>{vi?'Lưu liên kết':'Save link'}</button></div>
      <p role="status">{message}</p>
      {entry.artifactUrl && <a href={entry.artifactUrl} target="_blank" rel="noreferrer" className="text-link">{vi?'Mở artifact đã lưu':'Open saved artifact'}<LuExternalLink aria-hidden="true"/></a>}
      {entry.artifactUrl && <button className="button secondary" type="button" onClick={()=>update({artifactUrl:""})}>{vi?"Xóa liên kết":"Remove link"}</button>}
    </form>
    <button className="button secondary" disabled={!ready} onClick={()=>{if(window.confirm(vi?'Đặt lại các mốc thực hành project này? Liên kết artifact được giữ.':'Reset this project’s milestones? The artifact link will remain.'))update({completed:{}});}}><LuRotateCcw aria-hidden="true"/>{vi?'Đặt lại mốc thực hành':'Reset milestones'}</button>
  </div>;
}

export function PracticeSummary({ locale }) {
  const { data } = useProgress();const vi=locale==='vi';
  return <section className="profile-practice"><div className="practice-heading"><h2>{vi?'Tiến độ thực hành':'Practice progress'}</h2><Link href={`/${locale}/projects`} className="text-link">{vi?'Mở projects':'Open projects'}</Link></div>
    <div className="practice-summary-grid">{catalog.projects.map(project=>{const count=project.milestoneIds.filter(id=>data.practice?.[project.id]?.completed?.[id]).length;return <Link className="practice-summary-card" href={`/${locale}/projects/${project.id}`} key={project.id}><strong>{project.title[locale]}</strong><span>{count}/{project.milestoneIds.length} {vi?'mốc tự cập nhật':'self-reported milestones'}</span></Link>;})}</div>
  </section>;
}
