import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUpRight, Sun, Moon, Search, Layout, Box, Rocket, Asterisk } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { useAuth } from '../context/AuthContext';
import { orderedProjects, projectKey, projectNotes, researchUrl } from '../data/portfolio';
import { isFirebaseConfigured, submitContactMessage } from '../services/firebase';
import { ExperienceTimeline } from './ExperienceTimeline';
import type { Project } from '../types';
import './studio.css';
import { LiquidTransition } from './LiquidTransition';
import './studio-motion.css';

const assets = '/explorations/';
const services = [
  { num: '01 / DESIGN', title: 'Brand & digital presence', description: 'Helping people and businesses find their voice, shape an identity and build a coherent digital presence through websites and content strategy.', tags: ['Positioning', 'Visual identity', 'Web design', 'Content direction'] },
  { num: '02 / BUILD', title: 'Digital products', description: 'From product strategy and interaction design to full-stack development and launch.', tags: ['Product strategy', 'UX/UI', 'Web apps', 'Integrations'] },
  { num: '03 / AUTOMATE', title: 'AI & automation', description: 'Intelligent workflows, integrations and well-designed internal tools that make work simpler.', tags: ['Workflows', 'AI features', 'Internal tools'] },
  { num: '04 / EXPLORE', title: 'Engineering & research', description: 'Exploration at the intersection of robotics, computer vision and applied intelligence.', tags: ['Robotics', 'Perception', 'Prototyping'] },
];
const steps = [
  { label: '01 / DISCOVER', title: 'Ask better questions.', description: 'Understand your goals, your audience and the problem worth solving. Agree on what success looks like.', Icon: Search },
  { label: '02 / DESIGN', title: 'Give ideas a shape.', description: 'Explore the identity, design and experience. Make the direction tangible before committing to the build.', Icon: Layout },
  { label: '03 / BUILD', title: 'Make it work.', description: 'Bring the design to life, connect the systems behind it and test the details from desktop to phone.', Icon: Box },
  { label: '04 / LAUNCH', title: 'Send it into the world.', description: 'Review together, launch with care and agree on what comes next. Make it easy to keep growing.', Icon: Rocket },
];
const faqs = [
  ['What kind of projects do you take on?', 'Personal and business brands, websites, digital products and the systems behind them. I’m particularly interested in work that brings people, creativity and technology together.'],
  ['Do I need to have everything figured out?', 'No. We can begin with a conversation about where you are, what you want to achieve and the best first step.'],
  ['How much will a project cost?', 'It depends on the scope, complexity and timing. Once I understand what you need, I’ll propose the work, milestones and fee so we can agree before starting.'],
  ['Can you help after launch?', 'Yes. We can plan for handover, ongoing support, additional features or digital brand growth as separate parts of the engagement.'],
];
const knownProjects: Record<string, {category: string; style: string; label: string; name?: string}> = {
  anuawotunde: { category: 'website', style: 'aao', label: 'Brand direction · Website' },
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
    {publicLink(project.links.repo) && <a className="textlink" href={project.links.repo} target="_blank" rel="noopener noreferrer">Source code {arrow}</a>}
  </details>;
}

function WorkSection({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState('all');
  const featured = projects.find(project => project.id === 'anu-awotunde' || projectKey(project.title) === 'anuawotunde');
  const cards = projects.filter(project => project !== featured && projectKey(project.title) !== 'bxpense');
  const earlier = projects.filter(project => projectKey(project.title) === 'bxpense');
  const visible = cards.filter(project => filter === 'all' || getProjectInfo(project).category === filter);
  return <section className="wrap section" id="work">
    <SectionHeading label="01 / Selected work" description="A selection of client platforms, products and applied AI experiments. Each starts with a problem worth solving.">Ideas into <em>systems.</em></SectionHeading>
    {featured && <article className="featured-aao" data-reveal>
      <a className="aao-image" data-frame-reveal href={publicLink(featured.links.demo)} target="_blank" rel="noopener noreferrer" data-cursor="Visit site" aria-label="Visit the Anu Awotunde website">
        <div className="aao-browser"><span/><span/><span/><small>anuawotunde.netlify.app</small>{arrow}</div>
        <img src={featured.image} width={1200} height={630} alt="Anu Awotunde's warm editorial website preview" loading="lazy"/>
      </a>
      <div className="aao-description"><span className="featured-label"><span className="dot"/> FEATURED / 2026</span><h3>{featured.title}</h3><p className="aao-subtitle">A personal brand with purpose.</p><p>{featured.description}</p><ul className="aao-scope" aria-label="Project services">{featured.features.map(feature => <li key={feature}>{feature}</li>)}</ul>{publicLink(featured.links.demo) && <a className="textlink" href={featured.links.demo} target="_blank" rel="noopener noreferrer">Visit the website {arrow}</a>}</div>
    </article>}
    <div className="work-caption"><span className="eyebrow">MORE SELECTED WORK</span><span>Products, platforms &amp; worthwhile experiments.</span></div>
    <div className="work-filter" aria-label="Filter selected work">{[['all','All'],['website','Websites'],['product','Products'],['ai','Applied AI']].map(([key,label]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}</div>
    <p className="visually-hidden" role="status">{visible.length} matching projects.</p>
    <div className="engine-work">{visible.map(project => {
      const info = getProjectInfo(project), href = publicLink(project.links.demo) ?? publicLink(project.links.repo);
      const Card = href ? 'a' : 'div';
      return <article key={project.id} data-reveal>
        <Card className={'project ' + info.style} {...(href ? {href, target:'_blank', rel:'noopener noreferrer', 'data-cursor':info.category === 'website' ? 'Visit site' : 'View project'} : {})}>
          {project.image && <figure className="project-art" data-frame-reveal><img src={project.image} alt={project.title + ' interface'} loading="lazy" width={900} height={600}/></figure>}
          <div className="project-meta"><div><p className="eyebrow">{info.label}</p><h3>{'name' in info ? info.name : project.title}</h3><p>{project.description}</p></div>{href && arrow}</div>
        </Card>
        <ProjectDetails project={project}/>
      </article>;
    })}</div>
    {!visible.length && <p className="empty-work">No projects in this category yet.</p>}
    {earlier.length > 0 && <details className="studio-details earlier-projects"><summary>Earlier work <span aria-hidden="true">+</span></summary>{earlier.map(project => <article key={project.id}><h3>{project.title}</h3><p>{project.description}</p>{publicLink(project.links.demo) && <a className="textlink" href={project.links.demo} target="_blank" rel="noopener noreferrer">View project {arrow}</a>}<ProjectDetails project={project}/></article>)}</details>}
  </section>;
}

function EnquiryForm({ service, setService }: { service: string; setService: (value: string) => void }) {
  const { content } = useContent();
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [preview, setPreview] = useState(false);
  const isPreview = /--[^.]+\.netlify\.app$/.test(window.location.hostname) || ['localhost','127.0.0.1'].includes(window.location.hostname);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const data = new FormData(event.currentTarget);
    if (!String(data.get('name')).trim() || !String(data.get('message')).trim()) { setStatus('error'); return; }
    if (isPreview) { setPreview(true); setStatus('success'); return; }
    setStatus('sending');
    try {
      if (!isFirebaseConfigured()) throw new Error('Contact service unavailable');
      // Keep the existing Firestore message schema and admin inbox unchanged.
      const message = ['Project interest: ' + service, data.get('organisation') ? 'Organisation: ' + data.get('organisation') : '', data.get('timeline') ? 'Timeline: ' + data.get('timeline') : '', '', String(data.get('message')).trim()].filter((line, index) => line || index === 3).join('\n');
      await submitContactMessage({name: String(data.get('name')).trim(), email: String(data.get('email')).trim(), message});
      setStatus('success');
      setService('');
    } catch { setStatus('error'); }
  }
  return <section id="contact" className="contact"><div className="wrap contact-grid">
    <div className="contact-intro"><p className="eyebrow">07 / The next good thing starts here.</p><h2>Let’s make<br/><em>something good.</em></h2><p>Have something in mind? I’d love to hear about it, from a little idea to an ambitious new venture.</p><div className="contact-person"><Asterisk size={55} strokeWidth={1.3} aria-hidden="true"/><div><strong>Direct to {content.hero.name.split(' ')[0]}.</strong><span>Let’s figure it out together.</span></div></div><p className="direct-contact">Prefer email? <a href={'mailto:' + content.social.email}>{content.social.email}</a></p></div>
    <div className="form-shell"><p className="eyebrow">PROJECT ENQUIRY / 01</p><h3>Tell me a little about it.</h3>
      {status === 'success' ? <div className="studio-success" role="status"><h4>{preview ? 'Your enquiry is ready.' : 'Thank you. Message sent.'}</h4><p>{preview ? 'This is a deploy preview. Nothing was sent or saved.' : 'Your message has been saved. I look forward to hearing more about your idea.'}</p><button type="button" className="pill enquiry-button" onClick={() => {setStatus('idle'); setPreview(false);}}>Write another message {arrow}</button></div> :
      <form onSubmit={submit}>
        <fieldset disabled={status === 'sending'}><legend>What are you interested in?</legend><div className="interest-options">{[...services.map(item => item.title), 'Something else'].map(item => <label key={item}><input name="service" type="radio" value={item} checked={service === item} required onChange={() => setService(item)}/><span>{item}</span></label>)}</div></fieldset>
        <div className="form-row"><label>Your name <input name="name" autoComplete="name" placeholder="Jane Doe" required maxLength={150} disabled={status === 'sending'}/></label><label>Email address <input type="email" name="email" autoComplete="email" placeholder="jane@example.com" required maxLength={254} disabled={status === 'sending'}/></label></div>
        <div className="form-row"><label>Organisation <span>(optional)</span><input name="organisation" autoComplete="organization" placeholder="Your company or brand" maxLength={150} disabled={status === 'sending'}/></label><label>Ideal timeline <span>(optional)</span><select name="timeline" disabled={status === 'sending'}><option value="">Select a timeline</option>{['As soon as possible','Within a month','Within 2–3 months','Flexible / exploring'].map(item => <option key={item}>{item}</option>)}</select></label></div>
        <label>Tell me about your project<textarea name="message" rows={4} required maxLength={3000} placeholder="What would you love to create?" disabled={status === 'sending'}/></label>
        {status === 'error' && <p className="studio-error" role="alert">Your message could not be sent. Your details are still here. Try again or email me directly.</p>}
        <button className="pill enquiry-button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : isPreview ? 'Preview my enquiry' : 'Send enquiry'} {arrow}</button>
        {isPreview && <p className="form-note">Design review only. Nothing is sent or saved.</p>}
      </form>}
    </div>
  </div></section>;
}

export function StudioHome() {
  const {content, isLoading} = useContent();
  const {isAuthenticated} = useAuth();
  const [theme, setTheme] = useState<'dark'|'light'>(() => { try { return localStorage.getItem('jf-portfolio-theme') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; } });
  const [filterService, setFilterService] = useState('');
  const [stripPaused, setStripPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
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

  // Carry over the approved motion, respecting the visitor's motion preference.
  useEffect(() => {
    const el = root.current, marker = cursor.current;
    if (!el || !marker) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    let observer: IntersectionObserver | undefined;
    const seen = new WeakSet<Element>();
    const active = new Map<Element, Animation>();
    const configure = () => {
      observer?.disconnect(); active.forEach(animation => animation.cancel()); active.clear();
      if (reduced.matches || !('IntersectionObserver' in window) || !el.animate) return;
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer?.unobserve(entry.target);
        if (seen.has(entry.target) || entry.boundingClientRect.top < 0 || entry.target.contains(document.activeElement)) return;
        seen.add(entry.target);
        if (entry.target.classList.contains('process-rail')) {
          entry.target.classList.add('is-drawn');
          return;
        }
        // The frame opens over the image without hiding it before intersection.
        for (const frame of entry.target.querySelectorAll<HTMLElement>('[data-frame-reveal]')) {
          const animation = frame.animate([{clipPath:'inset(0 0 100% 0 round 8px)'},{clipPath:'inset(0 0 0 0 round 8px)'}], {duration:720,easing:'cubic-bezier(.22,.72,.25,1)'});
          active.set(frame,animation); animation.onfinish = animation.oncancel = () => active.delete(frame);
        }
        const animation = entry.target.animate([{ opacity:.35, transform:'translateY(22px)' },{ opacity:1, transform:'translateY(0)' }],{duration:620,easing:'cubic-bezier(.2,.7,.2,1)'});
        active.set(entry.target, animation); animation.onfinish = animation.oncancel = () => active.delete(entry.target);
      }), {threshold:.07});
      el.querySelectorAll('[data-reveal]').forEach(target => observer?.observe(target));
    };
    const refresh = new MutationObserver(configure);
    refresh.observe(el.querySelector('.engine-work') ?? el, {childList:true});
    let frame = 0, x = 0, y = 0;
    let spotlight: HTMLElement | null = null;
    const hide = () => {
      cancelAnimationFrame(frame); frame = 0; marker.classList.remove('is-active');
      spotlight?.removeAttribute('data-lit'); spotlight = null;
    };
    const move = (event: PointerEvent) => {
      if (!fine.matches || reduced.matches || event.pointerType === 'touch' || !(event.target instanceof Element)) {hide(); return;}
      const target = event.target.closest<HTMLElement>('[data-cursor]');
      const lit = event.target.closest<HTMLElement>('[data-spotlight]');
      if (spotlight !== lit) {spotlight?.removeAttribute('data-lit'); spotlight = lit;}
      if (!target && !lit) {hide(); return;}
      if (target) marker.textContent = target.dataset.cursor ?? '';
      x = event.clientX; y = event.clientY;
      if (!frame) frame = requestAnimationFrame(() => {
        if (target) {
          marker.style.setProperty('--cx', Math.max(0,Math.min(x,innerWidth-105))+'px');
          marker.style.setProperty('--cy',Math.max(0,Math.min(y,innerHeight-105))+'px');
          marker.classList.add('is-active');
        } else marker.classList.remove('is-active');
        if (spotlight) {
          const rect = spotlight.getBoundingClientRect();
          spotlight.style.setProperty('--light-x', ((x-rect.left)/rect.width*100)+'%');
          spotlight.style.setProperty('--light-y', ((y-rect.top)/rect.height*100)+'%');
          spotlight.setAttribute('data-lit','true');
        }
        frame=0;
      });
    };
    const focus = (event: FocusEvent) => {const target = event.target instanceof Element ? event.target.closest('[data-reveal]') : null; if (target) {active.get(target)?.cancel(); target.querySelectorAll('[data-frame-reveal]').forEach(frame=>active.get(frame)?.cancel());}};
    configure(); reduced.addEventListener('change',configure);
    el.addEventListener('pointermove',move,{passive:true}); el.addEventListener('pointerleave',hide); el.addEventListener('focusin',focus); window.addEventListener('scroll',hide,{passive:true}); window.addEventListener('blur',hide);
    return () => {observer?.disconnect(); refresh.disconnect(); active.forEach(animation => animation.cancel()); hide(); reduced.removeEventListener('change',configure); el.removeEventListener('pointermove',move); el.removeEventListener('pointerleave',hide); el.removeEventListener('focusin',focus); window.removeEventListener('scroll',hide); window.removeEventListener('blur',hide);};
  }, [content]);

  return <div className="studio engineer combined" data-theme={theme} ref={root}>
    <a className="skip" href="#main">Skip to content</a>
    <header className="header wrap"><Wordmark name={content.hero.name}/><nav aria-label="Main navigation"><a href="#work">Work</a><a href="#services">Services</a><a href="#about">About</a><a className="nav-contact" href="#contact">Let’s talk {arrow}</a>{isAuthenticated && <Link to="/admin">Admin</Link>}</nav><button className="theme-toggle" type="button" aria-label={'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode'} onClick={event=>switchTheme(event.currentTarget)}>{theme==='dark'?<Sun size={19} aria-hidden="true"/>:<Moon size={19} aria-hidden="true"/>}<span className="theme-text">{theme==='dark'?'Light':'Dark'}</span></button></header>
    <main id="main" aria-busy={isLoading}>
      <section className="engine-hero wrap" id="top"><div className="engine-top"><span className="eyebrow"><span className="dot"/> DESIGN / ENGINEERING / PRODUCTS</span><span className="eyebrow">INDEPENDENT PRACTICE / {content.hero.location.toUpperCase()}</span></div><div className={'engine-grid'+(!valet?' solo-hero':'')}><div>
        {heroLines ? <h1 className="studio-headline"><span className="headline-phrase"><span>Built to</span>{' '}<span>work.</span></span><em className="headline-phrase"><span>Made to</span>{' '}<span>feel.</span></em><Asterisk className="signature-star" strokeWidth={1} aria-hidden="true"/></h1> : <h1 className="custom-headline">{content.hero.subtitle}</h1>}
        <p>{content.hero.bio}</p><div className="intro-person"><img src={content.hero.profileImage} alt={content.hero.name} width={56} height={56} fetchPriority="high"/><div><strong>Hi, I’m {content.hero.name.split(' ')[0]}.</strong><span>{content.hero.title} &amp; independent builder.</span></div></div><a className="pill" href="#work">Explore selected work {arrow}</a>
      </div>{valet && <div className="engine-feature" data-reveal data-spotlight><div className="engine-window"><span/><span/><span/><p>VALET / PRODUCT 001</p></div><div className="engine-device"><div className="product-detail"><span className="eyebrow">INDEPENDENT PRODUCT</span><strong>Valet<span>.</span></strong><p>Getting dressed, thoughtfully.</p><span className="feature-index">01 / PRODUCT DESIGN &amp; ENGINEERING</span></div><div className="device-stage"><img src={valet.image} width={1170} height={2532} alt="Full Valet Today interface"/></div></div><div className="engine-bottom"><span>01 / Currently building</span><strong>{valet.title}</strong>{publicLink(valet.links.demo) && <a href={valet.links.demo} target="_blank" rel="noopener noreferrer">View product {arrow}</a>}</div></div>}</div>
      <div className="engine-stack"><span>01 · DESIGN &amp; STRATEGY</span><span>02 · UX &amp; INTERFACES</span><span>03 · FULL-STACK SYSTEMS</span><span>04 · INTELLIGENT AUTOMATION</span></div></section>
      <div className={'studio-strip'+(stripPaused?' is-paused':'')}><div className="strip-track" aria-hidden="true">{[0,1].map(i=><span key={i}>MAKE IT MEAN SOMETHING <b>✳</b> DESIGN WITH INTENTION <b>✳</b> BUILD WITH CURIOSITY <b>✳</b></span>)}</div><button className="strip-toggle" type="button" onClick={()=>setStripPaused(!stripPaused)} aria-label={stripPaused?'Resume moving text':'Pause moving text'}>{stripPaused?'▶':'Ⅱ'}</button></div>
      <WorkSection projects={projects}/>
      <section className="capabilities" id="services"><div className="wrap section"><SectionHeading label="02 / Ways to work together" description="One creative and technical partner, from defining your brand to bringing it to life and building the systems behind it.">Good ideas.<br/><em>Great digital things.</em></SectionHeading><div className="capability-list">{services.map(item=><article key={item.title}><span className="num">{item.num}</span><div><h3>{item.title}</h3><p>{item.description}</p><div className="service-tags">{item.tags.map(tag=><span key={tag}>{tag}</span>)}</div></div><a href="#contact" aria-label={'Enquire about '+item.title} onClick={()=>setFilterService(item.title)}>{arrow}</a></article>)}</div></div></section>
      <section className="wrap section process" id="process"><SectionHeading label="03 / My approach" description="Good work starts with understanding. We’ll shape the idea together, make the important decisions early and keep you involved as it comes to life.">From a thought<br/>to <em>something real.</em></SectionHeading><div className="process-rail" aria-hidden="true" data-reveal><span className="process-rail-track"/><span className="process-rail-fill"/>{steps.map(({label})=><i key={label}/>)}</div><div className="process-grid">{steps.map(({label,title,description,Icon})=><article key={label} data-reveal><div className="step-top"><span>{label}</span><Icon size={88} strokeWidth={1.2} aria-hidden="true"/></div><h3>{title}</h3><p>{description}</p></article>)}</div><a className="textlink process-link" href="#contact">Let’s talk about your idea {arrow}</a></section>
      <section className="wrap section combined-about" id="about"><div className="combined-about-photos" data-reveal><figure className="portrait-main hanging left-pin"><img src={content.about.profileImage} alt={'Portrait of '+content.hero.name} width={562} height={682} loading="lazy"/><figcaption>01 / A little about me · portrait study</figcaption></figure><figure className="portrait-side hanging right-pin"><img src={assets+'portraits/joseph-workstation.webp'} width={760} height={760} alt="Illustrative creative workspace with a monitor, headphones and an open journal" loading="lazy"/><figcaption>02 / Room for ideas · workspace study</figcaption></figure></div><div className="about-copy" data-reveal><p className="eyebrow">04 / The person behind the pixels</p><h2>A little creative.<br/><em>A lot curious.</em></h2>{content.about.bio.split('\n\n').map((paragraph,i)=><p key={i}>{paragraph}</p>)}<a className="textlink" href={content.social.linkedin} target="_blank" rel="noopener noreferrer">Connect with me {arrow}</a></div></section>
      <section className="wrap section lab-section combined-lab" id="research"><div className="lab-copy"><p className="eyebrow"><span className="dot"/> 05 / Beyond the browser</p><h2>Always in<br/><em>build mode.</em></h2><p>My engineering background shapes the way I think about design. I’m interested in visual perception, robotics, intelligent systems and making ideas work in the real world.</p><a className="pill" href={researchUrl} target="_blank" rel="noopener noreferrer">Explore my engineering work {arrow}</a><div className="lab-tags"><span>Robotics</span><span>Computer vision</span><span>Applied AI</span></div></div><figure className="lab-photo hanging right-pin"><img src={assets+'portraits/joseph-robotics.webp'} width={1254} height={1254} alt="Illustrative portrait of Joseph in a robotics workspace" loading="lazy"/><figcaption>Robotics-themed portrait study · illustrative scene</figcaption></figure></section>
      <section className="wrap studio-background"><details className="studio-details"><summary>Education, experience &amp; technical toolkit <span aria-hidden="true">+</span></summary><div className="academic-summary"><h3>{content.about.education.school}</h3><p>{content.about.education.degree} · CGPA {content.about.education.gpa} · {content.about.education.rank}</p></div><div className="studio-experience"><ExperienceTimeline/></div><div className="studio-skills">{content.skills.map(group=><div key={group.id}><h3>{group.name}</h3><p>{group.items.map(item=>item.name).join(' · ')}</p></div>)}</div></details></section>
      <section className="wrap section faq" id="faq"><div><p className="eyebrow">06 / A few things you might ask</p><h2>Good to <em>know.</em></h2><p>Every project starts in a slightly different place. Here are a few things to help you get started.</p></div><div className="faq-list">{faqs.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>
      <LiquidTransition/>
      <EnquiryForm service={filterService} setService={setFilterService}/>
    </main>
    <footer className="wrap studio-footer"><div className="footer-main"><div><Wordmark name={content.hero.name}/><p>Independent creative practice.<br/>Design, engineering and everything in between.</p></div><div><p className="eyebrow">Discover</p><a href="#work">Selected work</a><a href="#services">Services</a><a href="#process">My approach</a><a href="#about">About me</a></div><div><p className="eyebrow">Find me</p><a href={content.social.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a><a href={content.social.github} target="_blank" rel="noopener noreferrer">GitHub</a><a href={researchUrl} target="_blank" rel="noopener noreferrer">Research</a><a href="#contact">Get in touch</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {content.hero.name}</span><span>Designed &amp; built with intention.</span><a href="#top">Back to top ↑</a></div></footer>
    <div className="studio-cursor" aria-hidden="true" ref={cursor}/>
  </div>;
}
