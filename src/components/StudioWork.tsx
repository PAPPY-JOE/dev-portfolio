import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Asterisk, Moon, Sun } from 'lucide-react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { orderedProjects, projectKey, projectNotes } from '../data/portfolio';
import { casePath, findPublicCase, getWorkProfile, workCategories } from '../data/work';
import type { Project } from '../types';
import { StudioInteractions } from './StudioInteractions';
import { useWorkPageMetadata } from './useWorkPageMetadata';
import { useStudioHeader } from './StudioMotion';
import './studio.css';
import './studio-motion.css';
import './studio-work.css';

const arrow = <ArrowUpRight size={19} strokeWidth={1.6} aria-hidden="true"/>;
const safeLink = (url: string) => /^https?:\/\//i.test(url);

export function PageFrame({ children, title, description, path }: { children: ReactNode; title: string; description: string; path: string }) {
  const { content } = useContent();
  const root = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLElement>(null);
  const [theme,setTheme] = useState<'dark'|'light'>(()=>{try{return localStorage.getItem('jf-portfolio-theme')==='light'?'light':'dark';}catch{return 'dark';}});
  useStudioHeader(header);
  useEffect(()=>{try{localStorage.setItem('jf-portfolio-theme',theme);}catch{}},[theme]);
  useLayoutEffect(()=>{
    window.scrollTo({top:0,behavior:'instant'});
    heading.current?.focus({preventScroll:true});
  },[path]);
  useWorkPageMetadata(title,description,path);
  const [first,...rest] = content.hero.name.split(' ');
  return <div ref={root} className="studio engineer combined work-pages" data-theme={theme}>
    <a className="skip" href="#main">Skip to content</a>
    <div className="studio-header-shell" ref={header}><header className="header wrap">
      <Link to="/#top" className="wordmark">{first}<span>.</span>{rest.length>0 && <> <span className="surname">{rest.join(' ')}</span></>}</Link>
      <nav aria-label="Main navigation"><Link to="/work" aria-current={path==='/work'?'page':undefined}>Work</Link><Link to="/#services">Services</Link><Link to="/#about">About</Link><Link className="nav-contact" to="/#contact">Let’s talk {arrow}</Link></nav>
      <button type="button" className="theme-toggle" onClick={()=>setTheme(theme==='dark'?'light':'dark')} aria-label={'Switch to '+(theme==='dark'?'light':'dark')+' mode'}>{theme==='dark'?<Sun size={19} aria-hidden="true"/>:<Moon size={19} aria-hidden="true"/>}<span className="theme-text">{theme==='dark'?'Light':'Dark'}</span></button>
    </header></div>
    <main id="main" tabIndex={-1} ref={heading}>{children}</main>
    <footer className="wrap work-footer"><Link to="/#top" className="wordmark">{first}<span>.</span>{rest.length>0 && <> <span className="surname">{rest.join(' ')}</span></>}</Link><p>Independent creative practice.<br/>Design, engineering and everything in between.</p><div className="work-footer-links"><Link to="/plan" className="textlink">Project planner {arrow}</Link><Link to="/#contact" className="textlink">Get in touch {arrow}</Link></div></footer>
    <StudioInteractions root={root} blocked={path==='/plan'} contactHref="/#contact"/>
  </div>;
}

function WorkCard({ project, index }: {project:Project;index:number}) {
  const profile=getWorkProfile(project), notes=projectNotes[projectKey(project.title)];
  return <article className="archive-card">
    <Link className={'archive-art showcase-art-button archive-'+profile.tone} to={casePath(project)} style={{backgroundColor:profile.colour}} data-cursor="explore" aria-label={'Explore '+profile.name+' case study'}>
      {project.image ? <img src={project.image} alt={profile.name+' interface'} loading={index<2?'eager':'lazy'}/> : <span className="archive-art-placeholder">{profile.name}<span>.</span></span>}
      <span className="archive-art-index">{String(index+1).padStart(2,'0')} / CASE STUDY</span>
    </Link>
    <div className="archive-card-copy"><p className="eyebrow">{profile.label}{notes?.status && ' / '+notes.status}</p><Link to={casePath(project)} className="archive-card-title"><h2>{profile.name}</h2><ArrowUpRight size={25} strokeWidth={1.5} aria-hidden="true"/></Link><p>{project.description}</p></div>
  </article>;
}

export function StudioWorkArchive() {
  const {content}=useContent();
  const [params,setParams]=useSearchParams();
  const projects=orderedProjects(content.projects);
  const categories=workCategories.filter(([key])=>key==='all'||projects.some(project=>getWorkProfile(project).category===key));
  const requested=params.get('category');
  const filter=categories.some(([key])=>key===requested)?requested:'all';
  const visible=projects.filter(project=>filter==='all'||getWorkProfile(project).category===filter);
  return <PageFrame title="Selected work" description="Explore client websites, digital products and applied AI case studies by Joseph Fatoye." path="/work">
    <section className="wrap archive-intro" id="top">
      <div><Link className="textlink work-back" to="/#work"><ArrowLeft size={17} aria-hidden="true"/> Home / selected work</Link><p className="eyebrow">THE WORK ARCHIVE / 01</p><h1>Good ideas.<br/><em>Made real.</em></h1></div>
      <div className="archive-intro-side"><Asterisk size={64} strokeWidth={1} aria-hidden="true"/><p>From the first spark of an idea to the systems behind it. A collection of projects, experiments and the decisions that brought them to life.</p><span className="eyebrow">{String(projects.length).padStart(2,'0')} PUBLISHED PROJECTS</span></div>
    </section>
    <section className="wrap archive-list" aria-label="Project archive">
      <div className="archive-filter-row"><div className="work-filter" role="group" aria-label="Filter work">{categories.map(([key,label])=><button type="button" key={key} aria-pressed={filter===key} onClick={()=>setParams(key==='all'?{}:{category:key},{replace:true})}>{label}</button>)}</div><p className="eyebrow" role="status">{visible.length} {visible.length===1?'project':'projects'}</p></div>
      <div className="archive-grid">{visible.map((project,index)=><WorkCard key={project.id} project={project} index={index}/>)}</div>
      {visible.length===0 && <p>No published projects in this category yet.</p>}
    </section>
    <WorkContact/>
  </PageFrame>;
}

function WorkContact() {
  return <section className="work-contact" data-contact-end><div className="wrap"><div><p className="eyebrow">HAVE SOMETHING SIMILAR IN MIND?</p><h2>Let’s make<br/><em>something good.</em></h2></div><Link to="/plan" className="work-contact-button" aria-label="Start a project"><ArrowUpRight size={42} strokeWidth={1.4} aria-hidden="true"/><span>Start a project</span></Link></div></section>;
}

export function StudioWorkCase() {
  const { slug }=useParams();
  const {content,isLoading}=useContent();
  const location=useLocation();
  const projects=orderedProjects(content.projects);
  const project=findPublicCase(content.projects,slug);
  if(!project) return <PageFrame title={isLoading?'Loading project':'Project unavailable'} description="Explore published work by Joseph Fatoye." path={location.pathname}><section className="wrap archive-empty"><p className="eyebrow">SELECTED WORK</p><h1>{isLoading?'Finding the project…':'This project isn’t available.'}</h1>{!isLoading&&<p>Explore the published work in the archive.</p>}<Link className="pill" to="/work"><ArrowLeft size={18} aria-hidden="true"/> All work</Link></section></PageFrame>;
  const profile=getWorkProfile(project), notes=projectNotes[projectKey(project.title)];
  const next=projects.length>1?projects[(projects.findIndex(item=>item.id===project.id)+1)%projects.length]:undefined;
  return <PageFrame title={profile.name+' – Case study'} description={project.description} path={casePath(project)}>
    <article className="work-case">
      <div className="wrap work-case-intro" id="top">
        <Link to="/work" className="textlink work-back"><ArrowLeft size={17} aria-hidden="true"/> All work</Link>
        <div className="case-intro-grid"><div><p className="eyebrow">{profile.label} / CASE STUDY</p><h1>{profile.name}<span>.</span></h1><p className="work-case-lead">{profile.headline}</p></div>
        <dl className="case-facts"><div><dt>My role</dt><dd>{notes?.role??'Project contribution'}</dd></div><div><dt>Project status</dt><dd>{notes?.status??'Published work'}</dd></div><div><dt>Focus</dt><dd>{profile.label}</dd></div></dl></div>
        <div className="work-case-actions">{safeLink(project.links.demo)&&<a className="pill" href={project.links.demo} target="_blank" rel="noopener noreferrer">Visit project {arrow}</a>}{safeLink(project.links.repo)&&<a className="textlink" href={project.links.repo} target="_blank" rel="noopener noreferrer">Source code {arrow}</a>}<a className="textlink" href="#case-story">Explore the story <ArrowDown size={18} aria-hidden="true"/></a></div>
      </div>
      {project.image&&<figure className={'work-case-art archive-'+profile.tone} style={{backgroundColor:profile.colour}}><img src={project.image} alt={profile.name+' interface'}/><figcaption>01 / PROJECT INTERFACE <span>{profile.name}</span></figcaption></figure>}
      <section className="wrap case-story" id="case-story"><div><p className="eyebrow">01 / THE CHALLENGE</p><h2>Start with<br/><em>the problem.</em></h2></div><div><p className="case-story-copy">{profile.context}</p>{profile.scope&&<p className="case-scope"><span className="eyebrow">PROJECT SCOPE</span><br/>{profile.scope}</p>}</div></section>
      <section className="work-case-decisions"><div className="wrap"><div className="case-section-heading"><div><p className="eyebrow">02 / DESIGN & ENGINEERING</p><h2>Making it <em>real.</em></h2></div><p>Decisions that shaped the experience.</p></div><div className="case-decision-list">{profile.approach.map((step,index)=><div key={step.title} className="case-decision"><span className="eyebrow">{String(index+1).padStart(2,'0')} /</span><h3>{step.title}</h3><p>{step.description}</p></div>)}</div></div></section>
      {profile.flow.length>0&&<section className="wrap case-flow"><div className="case-section-heading"><div><p className="eyebrow">03 / HOW IT FITS TOGETHER</p><h2>{profile.flowTitle}</h2></div><p>A simplified view of the project’s interaction or system flow.</p></div><ol className="case-flow-grid">{profile.flow.map((step,index)=><li key={step.title}><span className="eyebrow">STEP {String(index+1).padStart(2,'0')}</span><strong>{step.title}<span>.</span></strong><p>{step.description}</p>{index<profile.flow.length-1&&<ArrowRight className="flow-arrow" size={24} aria-hidden="true"/>}</li>)}</ol></section>}
      <section className="wrap case-story case-results"><div><p className="eyebrow">04 / THE OUTCOME</p><h2>Where it<br/><em>stands.</em></h2></div><div><p className="case-story-copy">{profile.result||project.fullDescription}</p><p className="eyebrow case-stack-label">TOOLS & TECHNOLOGY</p><div className="service-tags">{project.tech.map(tech=><span key={tech}>{tech}</span>)}</div></div></section>
    </article>
    {next&&<div className="next-case"><Link className="wrap next-case-link" to={casePath(next)}><div><p className="eyebrow">UP NEXT / CONTINUE EXPLORING</p><h2>{getWorkProfile(next).name}<span>.</span></h2><p>{next.description}</p></div><ArrowUpRight size={48} strokeWidth={1.3} aria-hidden="true"/></Link></div>}
    <WorkContact/>
  </PageFrame>;
}
