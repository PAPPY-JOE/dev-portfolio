import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUpRight, Sun, Moon, Search, Layout, Box, Rocket, Asterisk, Instagram, Github, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { useAuth } from '../context/AuthContext';
import { orderedProjects, projectKey, projectNotes, researchUrl } from '../data/portfolio';
import { isFirebaseConfigured, submitContactMessage } from '../services/firebase';
import { ExperienceTimeline } from './ExperienceTimeline';
import type { Project } from '../types';
import './studio.css';
import { LiquidTransition } from './LiquidTransition';
import { useContactArrival } from './ScrollScenes';
import { ProjectShowcase, type ShowcaseItem } from './ProjectShowcase';
import './studio-motion.css';
import { StudioCaseStudy } from './StudioCaseStudy';
import { StudioFaq } from './StudioFaq';
import { useStudioHeader, StudioOpening, useStudioReveals, useHeadlineMotion } from './StudioMotion';

import { StudioInteractions } from './StudioInteractions';
import { casePath } from '../data/work';
import { plannerHref } from '../data/planner';
import { useWorkPageMetadata } from './useWorkPageMetadata';
import './studio-work.css';
import './studio-planner.css';

const assets = '/explorations/';
const services = [
  { num: '01 / DESIGN', title: 'Brand & digital presence', description: 'Bring your talent, story or business to life online. We can clarify your positioning, shape a visual identity, create a distinctive website and develop a visual and content direction that helps you show up consistently.', tags: ['Brand strategy', 'Visual identity', 'Websites', 'Content direction', 'Digital presence'] },
  { num: '02 / BUILD', title: 'Digital products', description: 'Turn a promising idea or an awkward workflow into a useful digital product. From early prototypes and interaction design to web applications, dashboards and integrations, I can design and build the experience and the systems behind it.', tags: ['Product strategy', 'UX/UI', 'Web apps', 'Dashboards', 'Integrations'] },
  { num: '03 / AUTOMATE', title: 'AI & automation', description: 'Make repetitive work easier and information more useful. We can explore where automation or applied AI makes sense, build focused internal tools and integrate them with the systems you already use.', tags: ['Workflow automation', 'AI features', 'Integrations', 'Internal tools'] },
  { num: '04 / EXPLORE', title: 'Engineering & research', description: 'Collaborate on research, technical exploration and prototypes at the intersection of robotics, computer vision and applied intelligence. I’m interested in testing ideas and turning technical questions into practical experiments.', tags: ['Robotics', 'Perception', 'Prototyping'] },
];
const steps = [
  { label: '01 / DISCOVER', title: 'Ask better questions.', description: 'Understand your goals, your audience and the problem worth solving. Agree on what success looks like.', Icon: Search },
  { label: '02 / DESIGN', title: 'Give ideas a shape.', description: 'Explore the identity, design and experience. Make the direction tangible before committing to the build.', Icon: Layout },
  { label: '03 / BUILD', title: 'Make it work.', description: 'Bring the design to life, connect the systems behind it and test the details from desktop to phone.', Icon: Box },
  { label: '04 / LAUNCH', title: 'Send it into the world.', description: 'Review together, launch with care and agree on what comes next. Make it easy to keep growing.', Icon: Rocket },
];
const knownProjects: Record<string, {category: string; style: string; label: string; name?: string}> = {
  citicompassdevelopmentsplatform: { category: 'website', style: 'citi', label: 'Website · Business platform', name: 'CitiCompass' },
  missionsaidinternational: { category: 'website', style: 'mission', label: 'Website · Publishing tools' },
  valet: { category: 'product', style: 'valet', label: 'Independent product · Founder' },
  nursenaija: { category: 'ai', style: 'nurse', label: 'Applied AI · Prototype' },
  bxpense: { category: 'product', style: 'bxpense', label: 'University side project' },
};
const getProjectInfo = (project: Project) => knownProjects[projectKey(project.title)] ?? {category: 'other', style: '', label: 'Selected project'};
const publicLink = (value: string) => /^https?:\/\//i.test(value) ? value : undefined;
const arrow = <ArrowUpRight size={19} strokeWidth={1.6} aria-hidden="true" />;

function Wordmark({ name }: { name: string }) {
  const [first, ...rest] = name.split(' ');
  return <a className="wordmark" href="#top">{first}<span>.</span>{rest.length > 0 && <> <span className="surname">{rest.join(' ')}</span></>}</a>;
}

function SectionHeading({ label, children, description }: { label: string; children: ReactNode; description: string }) {
  return <div className="section-heading" data-reveal><div><p className="eyebrow">{label}</p><h2>{children}</h2></div><p>{description}</p></div>;
}

function ProjectDetails({ project }: { project: Project }) {
  const notes = projectNotes[projectKey(project.title)];
  return <details className="studio-details"><summary>Project details <span aria-hidden="true">+</span></summary>
    {notes && <><strong>{notes.role} · {notes.status}</strong><p>{notes.problem}</p></>}
    <p>{project.fullDescription}</p>
    <ul>{(notes?.decisions ?? project.features).map((text, i) => <li key={i}>{text}</li>)}</ul>
    {notes && <p>{notes.outcome}</p>}
    <p><strong>Built with:</strong> {project.tech.join(', ')}</p>
    <Link className="textlink" to={casePath(project)}>Read the full case study {arrow}</Link>
    {publicLink(project.links.repo) && <a className="textlink" href={project.links.repo} target="_blank" rel="noopener noreferrer">Source code {arrow}</a>}
  </details>;
}

function WorkSection({ projects, onOpen }: { projects: Project[]; onOpen: (project: Project) => void }) {
  const [filter, setFilter] = useState('all');
  const cards = projects.filter(project => projectKey(project.title) !== 'bxpense');
  const earlier = projects.filter(project => projectKey(project.title) === 'bxpense');
  const visible = cards.filter(project => filter === 'all' || getProjectInfo(project).category === filter);
  const items: ShowcaseItem[] = filter === 'all' ? [{
    id: 'forthcoming', title: 'A personal brand with purpose.', label: 'Forthcoming project',
    description: 'A considered digital identity, currently taking shape. Brand direction · Website · Digital presence.',
    image: assets + 'projects/forthcoming.svg', tone: 'feature',
  }] : [];
  items.push(...visible.map(project => {
    const info = getProjectInfo(project);
    return { id: project.id, title: info.name ?? project.title, label: info.label,
      description: project.description, image: project.image, tone: info.style || 'other',
      project, href: publicLink(project.links.demo) ?? publicLink(project.links.repo) };
  }));
  return <section className="section" id="work">
    <div className="wrap">
      <SectionHeading label="01 / Selected work" description="A selection of client platforms, products and applied AI experiments. Each starts with a problem worth solving.">Ideas into <em>systems.</em></SectionHeading>
      <div className="work-archive-link-row"><div className="work-filter" aria-label="Filter selected work">{[['all','All'],['website','Websites'],['product','Products'],['ai','Applied AI']].map(([key,label]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}</div><Link className="textlink" to="/work">View all work {arrow}</Link></div>
      <p className="visually-hidden" role="status">{visible.length} matching projects.</p>
    </div>
    {items.length > 0 && <ProjectShowcase items={items} onOpen={onOpen}/>}
    <div className="wrap showcase-end" id="work-end">
      <div className="work-archive-link-bottom"><Link className="pill" to="/work">Explore the work archive {arrow}</Link></div>
      {!visible.length && <p className="empty-work">No projects in this category yet.</p>}
      {earlier.length > 0 && <details className="studio-details earlier-projects"><summary>Earlier work <span aria-hidden="true">+</span></summary>{earlier.map(project => <article key={project.id}><h3>{project.title}</h3><p>{project.description}</p>{publicLink(project.links.demo) && <a className="textlink" href={project.links.demo} target="_blank" rel="noopener noreferrer">View project {arrow}</a>}<ProjectDetails project={project}/></article>)}</details>}
    </div>
  </section>;
}

function EnquiryForm() {
  const { content } = useContent();
  const contact = useRef<HTMLElement>(null);
  useContactArrival(contact);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [preview, setPreview] = useState(false);
  const hello = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const reveal = () => {
      if (window.location.hash === '#say-hello' && hello.current) hello.current.open = true;
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);
  const isPreview = /--[^.]+\.netlify\.app$/.test(window.location.hostname) || ['localhost','127.0.0.1'].includes(window.location.hostname);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const data = new FormData(event.currentTarget);
    if (data.get('website') || !String(data.get('name')).trim() || !String(data.get('message')).trim()) { setStatus('error'); return; }
    if (isPreview) { setPreview(true); setStatus('success'); return; }
    setStatus('sending');
    try {
      if (!isFirebaseConfigured()) throw new Error('Contact service unavailable');
      // Keep the existing Firestore message schema and admin inbox unchanged.
      const message = ['QUICK MESSAGE', data.get('topic') ? 'Topic: ' + data.get('topic') : '', String(data.get('message')).trim()].filter(Boolean).join('\n\n');
      await submitContactMessage({name: String(data.get('name')).trim(), email: String(data.get('email')).trim(), message});
      setStatus('success');
    } catch { setStatus('error'); }
  }
  return <section id="contact" className="contact" ref={contact}><div className="wrap contact-grid">
    <div className="contact-intro"><p className="eyebrow">07 / The next good thing starts here.</p><h2>Let’s make<br/><em>something good.</em></h2><p>Have something in mind? I’d love to hear about it, from a little idea to an ambitious new venture.</p><div className="contact-person"><Asterisk size={55} strokeWidth={1.3} aria-hidden="true"/><div><strong>Direct to {content.hero.name.split(' ')[0]}.</strong><span>Let’s figure it out together.</span></div></div><p className="direct-contact">Prefer email? <a href={'mailto:' + content.social.email}>{content.social.email}</a></p></div>
    <div className="contact-paths" aria-label="Ways to get in touch">
      <Link className="contact-path-primary" to="/plan">
        <span className="eyebrow">01 / PROJECT PLANNER · 3–5 MIN</span>
        <div><h3>Start a project<span>.</span></h3><span className="contact-path-arrow">{arrow}</span></div>
        <p>Have something you’d like to build? Let’s get clear on the idea, scope and practical details with a guided brief.</p>
        <span className="contact-path-cta">Plan your project <ArrowUpRight size={17} aria-hidden="true"/></span>
      </Link>
      <details className="quick-contact" id="say-hello" ref={hello}>
        <summary>
          <span className="eyebrow">02 / QUICK MESSAGE · 1–2 MIN</span>
          <span className="quick-contact-title"><span>Say hello<span>.</span></span><span className="contact-path-arrow" aria-hidden="true">+</span></span>
          <span className="quick-contact-description">For introductions, collaborations, questions or just a little conversation.</span>
          <span className="contact-path-cta">Send a quick message</span>
        </summary>
        <div className="form-shell quick-form-shell"><h3>Tell me a little about it.</h3>
      {status === 'success' ? <div className="studio-success" role="status"><h4>{preview ? 'Enquiry checked.' : 'Thank you. Message sent.'}</h4><p>{preview ? 'Test complete. No message was sent or saved.' : 'Your message has been saved. I’ll be in touch.'}</p><button type="button" className="pill enquiry-button" onClick={() => {setStatus('idle'); setPreview(false);}}>Write another message {arrow}</button></div> :
      <form onSubmit={submit}>
        <div hidden aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
        <div className="form-row"><label>Your name <input name="name" autoComplete="name" placeholder="Jane Doe" required maxLength={150} disabled={status === 'sending'}/></label><label>Email address <input type="email" name="email" autoComplete="email" placeholder="jane@example.com" required maxLength={254} disabled={status === 'sending'}/></label></div>
        <label>What’s on your mind? <span>(optional)</span><select name="topic" disabled={status === 'sending'}><option value="">Choose a topic</option>{['A project enquiry','Collaboration','Career or research','General conversation','Something else'].map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Your message<textarea name="message" rows={4} required maxLength={3000} placeholder="Tell me what’s on your mind." disabled={status === 'sending'}/></label>
        {status === 'error' && <p className="studio-error" role="alert">Your message could not be sent. Your details are still here. Try again or email me directly.</p>}
        <button className="pill enquiry-button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'} {arrow}</button>
        {isPreview && <p className="form-note">Test mode · No message will be sent or saved.</p>}
      </form>}
        </div>
      </details>
    </div>
  </div></section>;
}

export function StudioHome() {
  const {content, isLoading} = useContent();
  useEffect(()=>{
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const frame = requestAnimationFrame(()=>document.getElementById(hash)?.scrollIntoView({block:"start",behavior:"instant"}));
    return()=>cancelAnimationFrame(frame);
  },[]);
  useWorkPageMetadata();
  const {isAuthenticated} = useAuth();
  const [theme, setTheme] = useState<'dark'|'light'>(() => { try { return localStorage.getItem('jf-portfolio-theme') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; } });
  const [stripPaused, setStripPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const [caseProject, setCaseProject] = useState<Project | null>(null);
  useStudioHeader(header);
  useStudioReveals(root, content);
  useHeadlineMotion(root);
  const projects = orderedProjects(content.projects);
  const valet = projects.find(project => projectKey(project.title) === 'valet');
  const heroLines = content.hero.subtitle === 'Built to work. Made to feel.';
  useEffect(() => { try { localStorage.setItem('jf-portfolio-theme', theme); } catch {} }, [theme]);
  function switchTheme(button: HTMLButtonElement) {
    const next = theme === 'dark' ? 'light' : 'dark';
    const doc = document as Document & { startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> } };
    if (document.documentElement.classList.contains('studio-theme-transition')) return;
    if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTheme(next);
      return;
    }
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
    const html = document.documentElement;
    html.classList.add('studio-theme-transition');
    html.style.setProperty('--theme-x', x+'px'); html.style.setProperty('--theme-y', y+'px');
    html.style.setProperty('--theme-radius', radius+'px');
    const cleanup = () => { html.classList.remove('studio-theme-transition'); ['--theme-x','--theme-y','--theme-radius'].forEach(key=>html.style.removeProperty(key)); };
    try {
      const transition = doc.startViewTransition(() => flushSync(() => setTheme(next)));
      void transition.ready.catch(() => {});
      void transition.finished.then(cleanup, cleanup);
    } catch { cleanup(); setTheme(next); }
  }

  return <div className="studio engineer combined" data-theme={theme} ref={root}>
    <a className="skip" href="#main">Skip to content</a>
    <div className="studio-header-shell" ref={header}><header className="header wrap"><Wordmark name={content.hero.name}/><nav aria-label="Main navigation"><a href="#work">Work</a><a href="#services">Services</a><a href="#about">About</a><a className="nav-contact" href="#contact">Let’s talk {arrow}</a>{isAuthenticated && <Link to="/admin">Admin</Link>}</nav><button className="theme-toggle" type="button" aria-label={'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode'} onClick={event=>switchTheme(event.currentTarget)}>{theme==='dark'?<Sun size={19} aria-hidden="true"/>:<Moon size={19} aria-hidden="true"/>}<span className="theme-text">{theme==='dark'?'Light':'Dark'}</span></button></header></div>
    <StudioOpening name={content.hero.name.split(' ')[0]}/>
    <main id="main" aria-busy={isLoading}>
      <section className="engine-hero wrap" id="top"><div className="engine-top"><span className="eyebrow"><span className="dot"/> DESIGN / ENGINEERING / PRODUCTS</span><span className="eyebrow">INDEPENDENT PRACTICE / {content.hero.location.toUpperCase()}</span></div><div className={'engine-grid'+(!valet?' solo-hero':'')}><div>
        {heroLines ? <h1 className="studio-headline" data-interactive-type><span className="headline-phrase"><span>Built to</span>{' '}<span>work.</span></span><em className="headline-phrase"><span>Made to</span>{' '}<span>feel.</span></em><Asterisk className="signature-star" strokeWidth={1} aria-hidden="true"/></h1> : <h1 className="custom-headline">{content.hero.subtitle}</h1>}
        <p>{content.hero.bio}</p><div className="intro-person"><img src={content.hero.profileImage} alt={content.hero.name} width={56} height={56} fetchPriority="high"/><div><strong>Hi, I’m {content.hero.name.split(' ')[0]}.</strong><span>{content.hero.title} &amp; independent builder.</span></div></div><a className="pill" href="#work">Explore selected work {arrow}</a>
      </div>{valet && <div className="engine-feature" data-reveal data-spotlight><div className="engine-window"><span/><span/><span/><p>VALET / PRODUCT 001</p></div><div className="engine-device"><div className="product-detail"><span className="eyebrow">INDEPENDENT PRODUCT</span><strong>Valet<span>.</span></strong><p>Getting dressed, thoughtfully.</p><span className="feature-index">01 / PRODUCT DESIGN &amp; ENGINEERING</span></div><div className="device-stage"><img src={valet.image} width={1170} height={2532} alt="Full Valet Today interface"/></div></div><div className="engine-bottom"><span>01 / Independent product study</span><strong>{valet.title}</strong>{publicLink(valet.links.demo) && <a href={valet.links.demo} target="_blank" rel="noopener noreferrer">View product {arrow}</a>}</div></div>}</div>
      <div className="engine-stack"><span>01 · DESIGN &amp; STRATEGY</span><span>02 · UX &amp; INTERFACES</span><span>03 · FULL-STACK SYSTEMS</span><span>04 · INTELLIGENT AUTOMATION</span></div></section>
      <div className={'studio-strip'+(stripPaused?' is-paused':'')}><div className="strip-track" aria-hidden="true">{[0,1].map(i=><span key={i}>MAKE IT MEAN SOMETHING <b>✳</b> DESIGN WITH INTENTION <b>✳</b> BUILD WITH CURIOSITY <b>✳</b></span>)}</div><button className="strip-toggle" type="button" onClick={()=>setStripPaused(!stripPaused)} aria-label={stripPaused?'Resume moving text':'Pause moving text'}>{stripPaused?'▶':'Ⅱ'}</button></div>
      <WorkSection projects={projects} onOpen={setCaseProject}/>
      <section className="capabilities" id="services"><div className="wrap section"><SectionHeading label="02 / Ways to work together" description="One creative and technical partner for the way your brand looks, the experience people have with it and the technology that makes it work.">Good ideas.<br/><em>Great digital things.</em></SectionHeading><div className="capability-list">{services.map(item=><article key={item.title}><span className="num">{item.num}</span><div><h3>{item.title}</h3><p>{item.description}</p><div className="service-tags">{item.tags.map(tag=><span key={tag}>{tag}</span>)}</div></div><Link to={plannerHref(item.title)} aria-label={'Plan a project for '+item.title}>{arrow}</Link></article>)}</div><div className="services-planner-cta"><Link className="pill" to="/plan">Plan your project {arrow}</Link><p>Not sure which service fits? We can figure it out together.</p></div></div></section>
      <section className="wrap section process" id="process"><SectionHeading label="03 / My approach" description="Good work starts with understanding. We’ll shape the idea together, make the important decisions early and keep you involved as it comes to life.">From a thought<br/>to <em>something real.</em></SectionHeading><div className="process-rail" aria-hidden="true"><span className="process-rail-track"/><span className="process-rail-fill"/>{steps.map(({label})=><i key={label}/>)}</div><div className="process-grid">{steps.map(({label,title,description,Icon})=><article key={label} data-process-step><div className="step-top"><span>{label}</span><Icon size={88} strokeWidth={1.2} aria-hidden="true"/></div><h3>{title}</h3><p>{description}</p></article>)}</div><Link className="textlink process-link" to="/plan">Let’s plan your project {arrow}</Link></section>
      <section className="wrap section combined-about" id="about"><div className="combined-about-photos" data-reveal><figure className="portrait-main hanging left-pin"><img src={content.about.profileImage} alt={'Portrait of '+content.hero.name} width={562} height={682} loading="lazy"/><figcaption>01 / A little about me · portrait study</figcaption></figure><figure className="portrait-side hanging right-pin"><img src={assets+'portraits/joseph-workstation.webp'} width={760} height={760} alt="Illustrative creative workspace with a monitor, headphones and an open journal" loading="lazy"/><figcaption>02 / Room for ideas · workspace study</figcaption></figure></div><div className="about-copy" data-reveal><p className="eyebrow">04 / The person behind the pixels</p><h2>A little creative.<br/><em>A lot curious.</em></h2>{content.about.bio.split('\n\n').map((paragraph,i)=><p key={i}>{paragraph}</p>)}<a className="textlink" href="#say-hello">Let’s get to know each other {arrow}</a><div className="studio-socials about-socials" role="group" aria-label="Social profiles"><a href="https://www.instagram.com/fatoyejoseph/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><Instagram size={20} aria-hidden="true"/></a><a href={content.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><Linkedin size={20} aria-hidden="true"/></a><a href={content.social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><Github size={20} aria-hidden="true"/></a></div></div></section>
      <section className="wrap section lab-section combined-lab" id="research"><div className="lab-copy"><p className="eyebrow"><span className="dot"/> 05 / Beyond the browser</p><h2>Always in<br/><em>build mode.</em></h2><p>My engineering background shapes the way I think about design. I’m interested in visual perception, robotics, intelligent systems and making ideas work in the real world.</p><a className="pill" href={researchUrl} target="_blank" rel="noopener noreferrer">Explore my engineering work {arrow}</a><div className="lab-tags"><span>Robotics</span><span>Computer vision</span><span>Applied AI</span></div></div><figure className="lab-photo hanging right-pin"><img src={assets+'portraits/joseph-robotics.webp'} width={1254} height={1254} alt="Illustrative portrait of Joseph in a robotics workspace" loading="lazy"/><figcaption>Robotics-themed portrait study · illustrative scene</figcaption></figure></section>
      <section className="wrap studio-background"><details className="studio-details"><summary>Education, experience &amp; technical toolkit <span aria-hidden="true">+</span></summary><div className="academic-summary"><h3>{content.about.education.school}</h3><p>{content.about.education.degree} · CGPA {content.about.education.gpa} · {content.about.education.rank}</p></div><div className="studio-experience"><ExperienceTimeline/></div><div className="studio-skills">{content.skills.map(group=><div key={group.id}><h3>{group.name}</h3><p>{group.items.map(item=>item.name).join(' · ')}</p></div>)}</div></details></section>
      <StudioFaq/>
      <LiquidTransition/>
      <EnquiryForm/>
    </main>
    <footer className="wrap studio-footer"><div className="footer-main"><div><Wordmark name={content.hero.name}/><p>Independent creative practice.<br/>Design, engineering and everything in between.</p></div><div><p className="eyebrow">Discover</p><a href="#work">Selected work</a><Link to="/work">Work archive</Link><a href="#services">Services</a><a href="#process">My approach</a><a href="#about">About me</a></div><div><p className="eyebrow">Find me</p><div className="studio-socials"><a href="https://www.instagram.com/fatoyejoseph/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><Instagram size={20} aria-hidden="true"/></a><a href={content.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><Linkedin size={20} aria-hidden="true"/></a><a href={content.social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><Github size={20} aria-hidden="true"/></a></div><a href={researchUrl} target="_blank" rel="noopener noreferrer">Research</a><Link to="/plan">Project planner</Link><a href="#contact">Get in touch</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {content.hero.name}</span><span>Designed &amp; built with intention.</span><a href="#top">Back to top ↑</a></div></footer>
    <StudioInteractions root={root} blocked={Boolean(caseProject)}/>
    {caseProject && <StudioCaseStudy project={caseProject} onClose={()=>setCaseProject(null)}/>}
  </div>;
}

