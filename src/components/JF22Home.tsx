import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useContent } from '../context/ContentContext';
import { findPublicCase } from '../data/work';
import { plannerHref } from '../data/planner';
import { personalDescription } from '../data/siteBrand';
import { researchUrl } from '../data/portfolio';
import { isFirebaseConfigured, submitContactMessage } from '../services/firebase';
import { useWorkPageMetadata } from './useWorkPageMetadata';
import { JF22Footer, JF22Header } from './JF22Chrome';
import './jf22-home.css';

const arrow = <ArrowUpRight size={20} strokeWidth={1.6} aria-hidden="true" />;

const cases = [
  { slug: 'citicompass', name: 'CitiCompass', scope: 'Property website and staff tools', description: 'A public property site connected to the team’s listings, content and enquiries.' },
  { slug: 'missions-aid-international', name: 'Missions Aid International', scope: 'Website and publishing tools', description: 'An organisation site with a publishing workflow the staff can use themselves.' },
];

function QuickEnquiry() {
  const details = useRef<HTMLDetailsElement>(null);
  const { hash } = useLocation();
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const isPreview = /--[^.]+\.netlify\.app$/.test(window.location.hostname) || ['localhost', '127.0.0.1'].includes(window.location.hostname);

  useEffect(() => {
    if (hash === '#say-hello' && details.current) details.current.open = true;
  }, [hash]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (data.get('website') || !name || !email || !message) {
      setStatus('error');
      return;
    }
    if (isPreview) {
      setStatus('success');
      return;
    }
    setStatus('sending');
    try {
      if (!isFirebaseConfigured()) throw new Error('Contact service unavailable');
      await submitContactMessage({ name, email, message: 'QUICK MESSAGE\n\n' + message });
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  return (
    <details id="say-hello" className="jf22-quick" ref={details}>
      <summary>Send a quick note</summary>
      {status === 'success' ? (
        <p role="status">{isPreview ? 'Test complete. No message was sent or saved.' : 'Thanks for getting in touch. I’ll reply by email.'}</p>
      ) : (
        <form onSubmit={send}>
          <label>Your name<input name="name" required autoComplete="name" maxLength={150} /></label>
          <label>Email address<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
          <label>Your message<textarea name="message" required rows={4} maxLength={3000} /></label>
          <div hidden aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          {status === 'error' && <p role="alert">Your details are still here. Check them and try again, or email me directly.</p>}
          <button className="jf22-button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'} {arrow}</button>
          {isPreview && <p className="jf22-form-note">Test mode. Messages from this preview are disabled.</p>}
        </form>
      )}
    </details>
  );
}

function Contact({ email }: { email: string }) {
  return (
    <section className="jf22-contact" id="contact">
      <div className="jf22-wrap jf22-contact-inner">
        <div><h2>What are you<br />working on?</h2><p>Tell me what’s changing and who you need to reach.</p></div>
        <div className="jf22-contact-actions">
          <Link className="jf22-button" to="/plan">Start a project {arrow}</Link>
          <a className="jf22-contact-email" href={`mailto:${email}`}>{email}</a>
          <QuickEnquiry />
        </div>
      </div>
    </section>
  );
}

function usePageArrival() {
  const { hash, pathname } = useLocation();
  useLayoutEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [hash, pathname]);
}

export function JF22Home() {
  const { content } = useContent();
  const { isAuthenticated } = useAuth();
  const featured = cases.filter(item => findPublicCase(content.projects, item.slug));
  const citi = featured.find(item => item.slug === 'citicompass');
  const featuredProject = citi ?? featured[0];
  useWorkPageMetadata();
  usePageArrival();

  return (
    <div className="jf22" id="top">
      <a className="jf22-skip" href="#main">Skip to content</a>
      <JF22Header />
      <main id="main">
        <section className="jf22-wrap jf22-hero">
          <div className="jf22-hero-copy">
            <p className="jf22-kicker">Independent design studio in Lagos</p>
            <h1>Brand and web design <em>for specialist firms.</em></h1>
            <p>I help consultants and specialist teams translate the work they do into a brand and website people can understand, trust and recommend.</p>
            <div className="jf22-hero-actions">
              <Link className="jf22-button" to="/plan">Start a project {arrow}</Link>
              <a className="jf22-textlink" href="#work">See the work <ArrowDown size={17} aria-hidden="true" /></a>
            </div>
          </div>
          {featuredProject && (
            <Link className="jf22-hero-feature" to={`/work/${featuredProject.slug}`} aria-label={`Read the ${featuredProject.name} case study`}>
              <img src={citi ? '/brand/jf22-citicompass-property.webp' : '/brand/jf22-missions-aid.webp'}
                alt={citi ? 'Architectural rendering for a CitiCompass property' : 'Missions Aid International’s public website'}
                width={citi ? 1200 : 1080} height={citi ? 1000 : 700} fetchPriority="high" />
              <div className="jf22-feature-credit"><div><strong>{featuredProject.name}</strong><span>{featuredProject.scope}</span></div>{arrow}</div>
            </Link>
          )}
        </section>

        <section className="jf22-wrap jf22-work" id="work" aria-labelledby="work-heading">
          <div className="jf22-section-heading"><h2 id="work-heading">Selected work</h2><Link className="jf22-textlink" to="/work">Work archive {arrow}</Link></div>
          <div className="jf22-projects">
            {featured.map(item => (
              <Link className="jf22-project" key={item.slug} to={`/work/${item.slug}`}>
                <img src={item.slug === 'citicompass' ? '/brand/jf22-citicompass-site.webp' : '/brand/jf22-missions-aid.webp'}
                  alt={`${item.name} public website`} width={1080} height={700} loading="lazy" />
                <div><div><span>{item.scope}</span><h3>{item.name}</h3><p>{item.description}</p></div>{arrow}</div>
              </Link>
            ))}
          </div>
        </section>

        <section className="jf22-services" id="services" aria-labelledby="services-heading">
          <div className="jf22-wrap jf22-services-grid">
            <div><h2 id="services-heading">How I can help</h2><p>For a new practice, a new service or a website you’ve outgrown.</p></div>
            <div className="jf22-services-list">
              <article><h3>Brand strategy &amp; identity</h3><p>Define who you help and what makes your work worth choosing, then give it a visual identity that carries across the places clients meet you.</p></article>
              <article><h3>Website design &amp; development</h3><p>Give prospective clients a clear path from understanding your offer to getting in touch, and give your team a site it can work with after launch.</p></article>
              <Link className="jf22-textlink" to={plannerHref('Brand & digital presence')}>Tell me about your project {arrow}</Link>
            </div>
          </div>
        </section>

        <section className="jf22-wrap jf22-about" id="about" aria-labelledby="founder-heading">
          <div><h2 id="founder-heading">You’ll work<br />with me directly.</h2></div>
          <div><p>I’m Joseph Fatoye, a creative engineer and the founder of JF22 Studios. I take the brand and the website through from the first conversation to launch.</p><Link className="jf22-textlink" to="/joseph">More about Joseph {arrow}</Link></div>
        </section>
        <Contact email={content.social.email} />
      </main>
      <JF22Footer email={content.social.email} admin={isAuthenticated} />
    </div>
  );
}

export function JF22Founder() {
  const { content } = useContent();
  const { isAuthenticated } = useAuth();
  useWorkPageMetadata(undefined, personalDescription, '/joseph');
  usePageArrival();

  return (
    <div className="jf22" id="top">
      <a className="jf22-skip" href="#main">Skip to content</a>
      <JF22Header path="/joseph" />
      <main id="main">
        <section className="jf22-wrap jf22-founder">
          <div><p className="jf22-kicker">Founder of JF22 Studios</p><h1>Joseph Fatoye.</h1>
            {content.about.bio.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <a className="jf22-textlink" href={researchUrl}>Explore my engineering work {arrow}</a>
          </div>
          {content.hero.profileImage && <img src={content.hero.profileImage} width={600} height={720} alt="Joseph Fatoye" />}
        </section>
        <Contact email={content.social.email} />
      </main>
      <JF22Footer email={content.social.email} admin={isAuthenticated} />
    </div>
  );
}
