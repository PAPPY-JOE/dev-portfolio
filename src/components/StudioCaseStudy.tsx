import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { casePath } from '../data/work';
import type { Project } from '../types';
import { projectKey, projectNotes } from '../data/portfolio';

const palettes: Record<string, string> = {
  citicompassdevelopmentsplatform: '#bfcbd2',
  missionsaidinternational: '#e4c9ae',
  valet: '#bdbdb6',
  nursenaija: '#d2d7bf',
};
const safeLink = (url: string) => /^https?:\/\//i.test(url) ? url : undefined;

export function StudioCaseStudy({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const key = projectKey(project.title);
  const notes = projectNotes[key];
  const accent = palettes[key] ?? '#d2d7bf';
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus({preventScroll:true});
    return () => {
      element.close();
      document.body.style.overflow = oldOverflow;
      if (previous?.isConnected) previous.focus({preventScroll:true});
    };
  }, []);
  function dismiss() {
    const element = dialog.current;
    if (!element || element.dataset.closing === 'true') return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !element.animate) {onClose(); return;}
    element.dataset.closing = 'true';
    const animation = element.animate([{opacity:1},{opacity:0,transform:'translateY(18px)'}], {duration:210,easing:'ease-in',fill:'forwards'});
    void animation.finished.then(onClose,onClose);
  }
  return <dialog ref={dialog} className="studio-case" aria-labelledby="case-title" onCancel={event => {event.preventDefault();dismiss();}}>
    <div className="case-top"><span className="eyebrow">JOSEPH. / SELECTED WORK</span><button ref={closeButton} className="case-close" type="button" onClick={dismiss}>Back to work <X size={20}/></button></div>
    <div className="case-intro">
      <p className="eyebrow">{notes ? notes.role + ' / ' + notes.status : 'Brand direction / Digital experience'}</p>
      <h2 id="case-title">{project.title}<span>.</span></h2>
      <p>{project.description}</p>
      <Link className="textlink case-read-full" to={casePath(project)}>Read full case study <ArrowUpRight size={19} aria-hidden="true"/></Link>
    </div>
    {project.image && <figure className={'case-art case-art-'+key} style={{backgroundColor:accent}}><img src={project.image} alt={project.title + ' interface'}/></figure>}
    <div className="case-content">
      <div><p className="eyebrow">01 / OVERVIEW</p><h3>The idea.</h3><p>{notes?.problem ?? project.fullDescription}</p></div>
      <div><p className="eyebrow">02 / THE WORK</p><h3>Making it real.</h3><ul>{(notes?.decisions ?? project.features).map((item,i)=><li key={i}>{item}</li>)}</ul></div>
      {notes && <div><p className="eyebrow">03 / OUTCOME</p><h3>Where it stands.</h3><p>{notes.outcome}</p></div>}
      <div><p className="eyebrow">TOOLS &amp; TECHNOLOGY</p><p>{project.tech.join(' · ')}</p><div className="case-actions"><Link className="pill" to={casePath(project)}>Read full case study <ArrowUpRight size={19} aria-hidden="true"/></Link>{safeLink(project.links.demo) && <a className="textlink" href={project.links.demo} target="_blank" rel="noopener noreferrer">Visit project <ArrowUpRight size={19}/></a>}{safeLink(project.links.repo) && <a className="textlink" href={project.links.repo} target="_blank" rel="noopener noreferrer">Source code <ArrowUpRight size={19}/></a>}</div></div>
    </div>
    <div className="case-end"><button className="case-close" type="button" onClick={dismiss}>Back to selected work <X size={19}/></button></div>
    <div className="case-wipe" aria-hidden="true"/>
  </dialog>;
}
