import { useLayoutEffect } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useContent } from '../context/ContentContext';
import { findPublicCase } from '../data/work';
import { plannerHref } from '../data/planner';
import { studioInstagram, studioName } from '../data/siteBrand';
import { useWorkPageMetadata } from './useWorkPageMetadata';
import './jf22-home.css';

const arrow = <ArrowUpRight size={20} strokeWidth={1.7} aria-hidden="true" />;

const services = [
  { title: 'Positioning', description: 'Explain what you do, who it helps and why someone should choose you.' },
  { title: 'Visual identity', description: 'Build a visual language you can carry from your website to a proposal or a presentation.' },
  { title: 'Website design & build', description: 'Make your work easy to understand, your site easy to update and your enquiries easy to follow up.' },
];

export function JF22Home() {
  const { content } = useContent();
  const { isAuthenticated } = useAuth();
  const { hash } = useLocation();
  const citiCompass = findPublicCase(content.projects, 'citicompass');
  const missionsAid = findPublicCase(content.projects, 'missions-aid-international');
  const feature = citiCompass ?? missionsAid;
  const featurePath = citiCompass ? '/work/citicompass' : '/work/missions-aid-international';
  const featureName = citiCompass ? 'CitiCompass' : 'Missions Aid International';
  const featureAlt = citiCompass ? 'CitiCompass’s public property website' : 'Missions Aid International’s public website';

  useWorkPageMetadata();
  useLayoutEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);

  return (
    <div className="jf22" id="top">
      <a className="jf22-skip" href="#main">Skip to content</a>
      <header className="jf22-header jf22-wrap">
        <a className="jf22-wordmark" href="#top">JF22<span>Studios</span></a>
        <nav aria-label="Main navigation">
          <a href="#work">Work</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <Link className="jf22-nav-cta" to="/plan">Start a project {arrow}</Link>
        </nav>
      </header>

      <main id="main">
        <section className="jf22-hero jf22-wrap" aria-labelledby="studio-title">
          <div className="jf22-hero-copy">
            <p className="jf22-label"><span className="jf22-dot" /> Independent studio in Lagos</p>
            <h1 id="studio-title">Brand and web <em>for specialist firms.</em></h1>
            <p className="jf22-lead">I help consultants and specialist teams explain what they do, show their best work and turn referrals into enquiries.</p>
            <div className="jf22-actions">
              <Link className="jf22-button" to="/plan">Start a project {arrow}</Link>
              <a className="jf22-textlink" href="#work">See the work <ArrowDown size={17} aria-hidden="true" /></a>
            </div>
          </div>
          {feature && (
            <Link className={'jf22-feature' + (citiCompass ? '' : ' jf22-feature-missions')} to={featurePath} aria-label={`Read the ${featureName} case study`}>
              <div className="jf22-feature-image">
                {feature.image && <img src={feature.image} alt={featureAlt} fetchPriority="high" />}
              </div>
              <div className="jf22-feature-caption">
                <span><strong>{featureName}</strong><small>{citiCompass ? 'Property website & staff tools' : 'Website & publishing tools'}</small></span>
                {arrow}
              </div>
            </Link>
          )}
        </section>

        <section className="jf22-work jf22-wrap" id="work" aria-labelledby="work-title">
          <div className="jf22-section-heading">
            <h2 id="work-title">Selected work</h2>
            <Link className="jf22-textlink" to="/work">Work archive {arrow}</Link>
          </div>
          <div className="jf22-work-grid">
            {citiCompass && (
              <article className="jf22-work-lead">
                <p className="jf22-label">CitiCompass</p>
                <h3>A property site with tools to manage enquiries.</h3>
                <p>I built the public property website and the workspace the team received for listings, content and enquiries.</p>
                <Link className="jf22-textlink" to="/work/citicompass">Read the CitiCompass case study {arrow}</Link>
              </article>
            )}
            {missionsAid && (
              <article className="jf22-work-card">
                {missionsAid.image && <Link className="jf22-work-image" to="/work/missions-aid-international" aria-label="Read the Missions Aid International case study">
                  <img src={missionsAid.image} alt="Missions Aid International’s public website" loading="lazy" />
                </Link>}
                <p className="jf22-label">Missions Aid International</p>
                <h3>A site staff can update themselves.</h3>
                <Link className="jf22-textlink" to="/work/missions-aid-international">Read the Missions Aid case study {arrow}</Link>
              </article>
            )}
          </div>
        </section>

        <section className="jf22-services" id="services" aria-labelledby="services-title">
          <div className="jf22-wrap">
            <h2 id="services-title">How I can help</h2>
            <p className="jf22-lead">For a new practice, a new service or a business that has outgrown its website.</p>
            <div className="jf22-services-grid">
              {services.map(service => (
                <article key={service.title}>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </article>
              ))}
            </div>
            <Link className="jf22-textlink" to={plannerHref('Brand & digital presence')}>Tell me what’s changing {arrow}</Link>
          </div>
        </section>

        <section className="jf22-founder jf22-wrap" id="about" aria-labelledby="about-title">
          <h2 id="about-title">Hi, I’m Joseph.</h2>
          <div>
            <p>I’m a Lagos-based creative engineer and the founder of JF22 Studios. I work directly with you on the brand, the site and the systems that make it useful after launch.</p>
            <Link className="jf22-textlink" to="/joseph">More about me {arrow}</Link>
          </div>
        </section>

        <section className="jf22-contact" id="contact" aria-labelledby="contact-title">
          <div className="jf22-wrap">
            <h2 id="contact-title">Have a project<br /> in mind?</h2>
            <div>
              <Link className="jf22-button" to="/plan">Start a project {arrow}</Link>
              <p id="say-hello">Or email <a href={`mailto:${content.social.email}`}>{content.social.email}</a></p>
            </div>
          </div>
        </section>
      </main>

      <footer className="jf22-footer jf22-wrap">
        <a className="jf22-wordmark" href="#top">JF22<span>Studios</span></a>
        <a href={studioInstagram}>@jf22studios {arrow}</a>
        <span>© {new Date().getFullYear()} {studioName}</span>
        {isAuthenticated && <Link to="/admin">Admin</Link>}
      </footer>
    </div>
  );
}
