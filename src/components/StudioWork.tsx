import { ProjectLink } from './ProjectLink';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { orderedProjects, projectKey, projectNotes } from '../data/portfolio';
import { casePath, findPublicCase, getWorkProfile } from '../data/work';
import { artwork } from '../data/studio';
import { ActionContent, PageFrame } from './StudioFrame';
import { StudioNotFound } from './StudioNotFound';
import { EbbStudy } from './EbbStudy';
import { OriStudy } from './OriStudy';
import './studio-work.css';

const arrow = <ArrowUpRight size={19} strokeWidth={1.6} aria-hidden="true"/>;
const safeLink = (url: string) => /^https?:\/\//i.test(url);

export function WorkContact() {
  return <section className="work-contact" data-contact-end><div className="wrap"><div><p className="eyebrow">HAVE SOMETHING SIMILAR IN MIND?</p><h2>Let’s work together.</h2></div><Link to="/plan" className="work-contact-button" aria-label="Start a project"><ArrowUpRight size={42} strokeWidth={1.4} aria-hidden="true"/><span>Start a project</span></Link></div></section>;
}

export function StudioWorkCase() {
  const { slug }=useParams();
  const {content,isLoading}=useContent();
  const location=useLocation();
  const archive = { pathname: '/work', search: location.state?.archiveSearch || '' };
  const projects=orderedProjects(content.projects);
  const project=findPublicCase(content.projects,slug);
  if (!project) {
    if (!isLoading) return <StudioNotFound project />;
    return <PageFrame title="Loading project" path={location.pathname}>
      <section className="wrap archive-empty">
        <h1 role="status">Finding the project…</h1>
        <Link className="pill" to="/work"><ArrowLeft size={18} aria-hidden="true"/> All work</Link>
      </section>
    </PageFrame>;
  }
  const profile=getWorkProfile(project), notes=projectNotes[projectKey(project.title)];
  const next=projects.length>1?projects[(projects.findIndex(item=>item.id===project.id)+1)%projects.length]:undefined;
  return <PageFrame title={profile.name+' – Case study'} description={project.description} path={casePath(project)}>
    {profile.tone === 'ebb' ? (
      <EbbStudy archive={archive} />
    ) : profile.tone === 'ori' ? (
      <OriStudy archive={archive} />
    ) : (
    <article className="work-case">
      <div className="wrap work-case-intro" id="top">
        <Link to={archive} className="textlink work-back"><ArrowLeft size={17} aria-hidden="true"/> All work</Link>
        <div className="case-intro-grid"><div><p className="eyebrow">{profile.label} / CASE STUDY</p><h1>{profile.name}<span>.</span></h1><p className="work-case-lead">{profile.headline}</p></div>
        <dl className="case-facts"><div><dt>Joseph’s role</dt><dd>{notes?.role??'Project contribution'}</dd></div><div><dt>Project status</dt><dd>{notes?.status??'Published work'}</dd></div><div><dt>Focus</dt><dd>{profile.label}</dd></div></dl></div>
        <div className="work-case-actions">{safeLink(project.links.demo)&&<a className="jf-action lime" href={project.links.demo} target="_blank" rel="noopener noreferrer"><ActionContent>Visit project</ActionContent></a>}{safeLink(project.links.repo)&&<a className="textlink" href={project.links.repo} target="_blank" rel="noopener noreferrer">Source code {arrow}</a>}<a className="textlink" href="#case-story">Explore the story <ArrowDown size={18} aria-hidden="true"/></a></div>
      </div>
      {project.image && (profile.tone === 'valet' ? (
        <figure className="jf-bound valet-showcase">
          <img className="valet-backdrop" src={artwork.valet} alt="" />
          <img className="valet-phone" src={project.image} alt="Valet’s Today screen with a sample wardrobe and outfit suggestion" />
        </figure>
      ) : (
        <figure className={'work-case-art archive-'+profile.tone} style={{backgroundColor:profile.colour}}>
          <img src={project.image} alt={profile.name+' interface'}/>
          <figcaption>01 / PROJECT INTERFACE <span>{profile.name}</span></figcaption>
        </figure>
      ))}
      <section className="wrap case-story" id="case-story"><div><p className="eyebrow">01 / THE CHALLENGE</p><h2>The brief.</h2></div><div><p className="case-story-copy">{profile.context}</p>{profile.scope&&<p className="case-scope"><span className="eyebrow">PROJECT SCOPE</span><br/>{profile.scope}</p>}</div></section>
      <section className="work-case-decisions"><div className="wrap"><div className="case-section-heading"><div><p className="eyebrow">02 / DESIGN & ENGINEERING</p><h2>The approach.</h2></div><p>Decisions that shaped the experience.</p></div><div className="case-decision-list">{profile.approach.map((step,index)=><div key={step.title} className="case-decision"><span className="eyebrow">{String(index+1).padStart(2,'0')} /</span><h3>{step.title}</h3><p>{step.description}</p></div>)}</div></div></section>
      {profile.flow.length>0&&<section className="wrap case-flow"><div className="case-section-heading"><div><p className="eyebrow">03 / HOW IT FITS TOGETHER</p><h2>{profile.flowTitle}</h2></div><p>A simplified view of the project’s interaction or system flow.</p></div><ol className="case-flow-grid">{profile.flow.map((step,index)=><li key={step.title}><span className="eyebrow">STEP {String(index+1).padStart(2,'0')}</span><strong>{step.title}<span>.</span></strong><p>{step.description}</p>{index<profile.flow.length-1&&<ArrowRight className="flow-arrow" size={24} aria-hidden="true"/>}</li>)}</ol></section>}
      <section className="wrap case-story case-results"><div><p className="eyebrow">04 / THE OUTCOME</p><h2>The result.</h2></div><div><p className="case-story-copy">{profile.result||project.fullDescription}</p><p className="eyebrow case-stack-label">TOOLS & TECHNOLOGY</p><div className="service-tags">{project.tech.map(tech=><span key={tech}>{tech}</span>)}</div></div></section>
    </article>
    )}
    {next&&<div className="next-case"><ProjectLink className="wrap next-case-link" to={casePath(next)} state={location.state}><div><p className="eyebrow">UP NEXT / CONTINUE EXPLORING</p><h2>{getWorkProfile(next).name}<span>.</span></h2><p>{next.description}</p></div><ArrowUpRight size={48} strokeWidth={1.3} aria-hidden="true"/></ProjectLink></div>}
    <WorkContact/>
  </PageFrame>;
}
