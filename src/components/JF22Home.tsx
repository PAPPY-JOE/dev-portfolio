import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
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
  { slug: 'citicompass', name: 'CitiCompass', scope: 'Property website and staff tools', description: 'A public property site connected to the team’s listings, content and enquiries.', still: '/brand/jf22-citicompass-property.webp', screen: '/brand/jf22-citicompass-home.webp', cover: '/brand/jf22-citicompass-site.webp' },
  { slug: 'missions-aid-international', name: 'Missions Aid International', scope: 'Website and publishing tools', description: 'An organisation site with a publishing workflow the staff can use themselves.', still: null, screen: '/brand/jf22-missions-aid.webp', cover: '/brand/jf22-missions-aid.webp' },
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
  const [featureIndex, setFeatureIndex] = useState(0);
  const featuredProject = featured[featureIndex] ?? featured[0];
  useWorkPageMetadata();
  usePageArrival();

  return (
    <div className="jf22" id="top">
      <a className="jf22-skip" href="#main">Skip to content</a>
      <JF22Header />
      <main id="main">
        <section className="jf22-wrap jf22-hero" aria-labelledby="studio-heading">
          <div className="jf22-stage">
            <div className="jf22-hero-copy">
              <p className="jf22-kicker">Independent design studio in Lagos</p>
              <h1 id="studio-heading">Brand and web<br className="jf22-desktop-break" /> design for<br className="jf22-desktop-break" /> specialist firms.</h1>
              <p>Positioning, identity and websites for people with expertise worth sharing.</p>
              <div className="jf22-hero-actions">
                <a className="jf22-button" href="#work">Explore the work <ArrowDown size={16} aria-hidden="true" /></a>
                <Link className="jf22-textlink" to="/joseph">Meet Joseph {arrow}</Link>
              </div>
            </div>
            {featuredProject && (
              <div className={'jf22-feature-media' + (featuredProject.still ? '' : ' jf22-feature-media-single')}>
                {featuredProject.still && <img className="jf22-stage-backdrop" src={featuredProject.still} alt=""
                  width={1200} height={1000} fetchPriority="high" />}
                <div className="jf22-stage-frame">
                  <img className="jf22-stage-image" src={featuredProject.screen} alt={`${featuredProject.name} public website`}
                    width={1160} height={685} fetchPriority={featuredProject.still ? 'auto' : 'high'} />
                </div>
                <div className="jf22-feature-credit">
                  <div aria-live="polite">
                    <Link to={`/work/${featuredProject.slug}`} aria-label={`Read the ${featuredProject.name} case study`}>
                      <strong>{featuredProject.name}</strong><span>{featuredProject.scope}</span>
                    </Link>
                  </div>
                  {featured.length > 1 && <div className="jf22-feature-controls" aria-label="Featured work">
                    <button type="button" aria-label="Previous project"
                      onClick={() => setFeatureIndex((featureIndex - 1 + featured.length) % featured.length)}><ArrowLeft size={17} aria-hidden="true" /></button>
                    <button type="button" aria-label="Next project"
                      onClick={() => setFeatureIndex((featureIndex + 1) % featured.length)}><ArrowRight size={17} aria-hidden="true" /></button>
                  </div>}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="jf22-wrap jf22-intro" aria-labelledby="introduction-heading">
          <p className="jf22-kicker">The studio</p>
          <div>
            <h2 id="introduction-heading">I help specialist businesses show what they do and why it matters.</h2>
            <p>From the first conversation to launch, you work directly with me. I’m Joseph Fatoye, a creative engineer and the founder of JF22 Studios.</p>
            <Link className="jf22-textlink" to="/joseph">More about the studio {arrow}</Link>
          </div>
        </section>

        <section className="jf22-wrap jf22-work" id="work" aria-labelledby="work-heading">
          <div className="jf22-section-heading"><h2 id="work-heading">Selected work</h2><Link className="jf22-textlink" to="/work">Work archive {arrow}</Link></div>
          <div className="jf22-projects">
            {featured.map(item => (
              <Link className="jf22-project" key={item.slug} to={`/work/${item.slug}`}>
                <img src={item.cover} alt={`${item.name} public website`} width={1080} height={700} loading="lazy" />
                <div><div><span>{item.scope}</span><h3>{item.name}</h3><p>{item.description}</p></div>{arrow}</div>
              </Link>
            ))}
          </div>
          <div className="jf22-work-invite">
            <p>Have a site in mind?</p><Link className="jf22-textlink" to="/plan">Tell me about it {arrow}</Link>
          </div>
        </section>

        <section className="jf22-services" id="services" aria-labelledby="services-heading">
          <div className="jf22-wrap jf22-services-grid">
            <div><p className="jf22-kicker">Services</p><h2 id="services-heading">What I can help with.</h2><p>For a new practice, a new service or a site you’ve outgrown.</p></div>
            <div className="jf22-services-list">
              <details open><summary>Positioning <Plus size={22} aria-hidden="true" /></summary><p>Clarify who you help, why someone should choose you and how to explain the work in plain language.</p></details>
              <details><summary>Visual identity <Plus size={22} aria-hidden="true" /></summary><p>Build an identity that carries from your website to proposals, presentations and social profiles.</p></details>
              <details><summary>Websites <Plus size={22} aria-hidden="true" /></summary><p>Make your work easy to understand and your site easy for your team to use after launch.</p></details>
              <Link className="jf22-textlink" to={plannerHref('Brand & digital presence')}>Tell me about your project {arrow}</Link>
            </div>
          </div>
        </section>

        <section className="jf22-wrap jf22-about" id="about" aria-labelledby="founder-heading">
          {content.hero.profileImage && <img src={content.hero.profileImage} alt="Joseph Fatoye" width={500} height={580} loading="lazy" />}
          <div><p className="jf22-kicker">Meet the founder</p><h2 id="founder-heading">Joseph Fatoye</h2>
            <p>I’m a creative engineer working across brand strategy, design and development. The projects I enjoy most are the ones where getting the story clear changes what we build.</p>
            <Link className="jf22-textlink" to="/joseph">More about Joseph {arrow}</Link>
          </div>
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
