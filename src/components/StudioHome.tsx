import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { orderedProjects, researchUrl } from '../data/portfolio';
import { founderDescription, founderEmail, services } from '../data/studio';
import { plannerHref } from '../data/planner';
import { isFirebaseConfigured, submitContactMessage } from '../services/firebase';
import { Action, ActionContent, PageFrame } from './StudioFrame';
import { ProjectReel } from './ProjectReel';
import { StudioProjects } from './StudioProjects';
import { ExperienceTimeline } from './ExperienceTimeline';
import { StudioFaq } from './StudioFaq';

const stages = [
  [
    'Discover',
    'We talk about the people you want to reach and agree on what the project needs to do for them.',
  ],
  ['Design', 'You see an early visual direction and try the key screens before we build.'],
  ['Build', 'We develop the site, connect your tools and test the details across devices.'],
  ['Launch', 'We go live together and show you how to make updates on your own.'],
];

function Expertise() {
  return (
    <>
      <section className="jf-services" id="services">
        <div className="jf-bound">
          <div>
            <p className="jf-label">Our services</p>
            <h2>What we do.</h2>
            <Action to="/plan" lime>
              Start a project
            </Action>
          </div>
          <div>
            {services.map(({ id, name, text }, i) => (
              <details id={id} key={id} open={i === 0}>
                <summary>
                  {name} <Plus />
                </summary>
                <p>{text}</p>
                <Link className="jf-quiet" to={plannerHref(name)}>
                  Enquire about {name.toLowerCase()} <ArrowUpRight />
                </Link>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="jf-bound jf-process" id="process">
        <p className="jf-label">Our process</p>
        <h2>From first call to launch.</h2>
        <ol>
          {stages.map(([title, text], index) => (
            <li key={title}>
              <span>0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function Founder({ full = false }: { full?: boolean }) {
  const {
    content: { about },
  } = useContent();
  return (
    <section id={full ? 'top' : 'about'} className="jf-bound jf-founder">
      <img
        src={about.profileImage}
        loading={full ? 'eager' : 'lazy'}
        alt="Portrait of Joseph Fatoye"
        width="1254"
        height="1254"
      />
      <div>
        <p className="jf-label">Founder of J22 Studios</p>
        {full ? (
          <>
            <h1>
              Joseph <em>Fatoye.</em>
            </h1>
            {about.bio.split('\n\n').map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="jf-links founder-actions">
              <Action to="/plan" lime>
                Discuss your project
              </Action>
              <Link className="jf-quiet" to="/work">
                See our work <ArrowUpRight aria-hidden />
              </Link>
            </div>
          </>
        ) : (
          <>
            <h2>
              Meet <em>Joseph.</em>
            </h2>
            <p>
              I lead every project at J22. From our first conversation to launch, you’ll work directly with
              me on the decisions that shape your brand and website.
            </p>
            <Action to="/joseph">More about Joseph</Action>
          </>
        )}
      </div>
    </section>
  );
}

export function StudioFounder() {
  const { content } = useContent();
  return (
    <PageFrame path="/joseph" title="Joseph Fatoye, Founder" description={founderDescription}>
      <Founder full />
      <div className="jf-bound jf-background" id="research">
        <h2>Beyond the studio.</h2>
        <p>
          I’m a mechatronics engineer. My research explores robotics, computer vision and applied AI. I also
          build products of my own, including Valet, a wardrobe planner.
        </p>
        <div className="jf-links founder-socials">
          <a className="jf-quiet" href={'mailto:' + founderEmail}>
            {founderEmail} <ArrowUpRight aria-hidden />
          </a>
          <a className="jf-quiet" href={researchUrl}>
            Engineering research <ArrowUpRight />
          </a>
          <a href={content.social.linkedin}>
            LinkedIn <ArrowUpRight size="1em" aria-hidden />
          </a>
          <a href={content.social.github}>
            GitHub <ArrowUpRight size="1em" aria-hidden />
          </a>
          <a href="https://www.instagram.com/fatoyejoseph/">
            Instagram <ArrowUpRight size="1em" aria-hidden />
          </a>
        </div>
        <section className="wrap studio-background">
          <details className="studio-details">
            <summary>
              Education, experience &amp; technical toolkit{' '}
              <span aria-hidden="true">
                <Plus size="1em" />
              </span>
            </summary>
            <div className="academic-summary">
              <h3>{content.about.education.school}</h3>
              <p>
                {content.about.education.degree} · CGPA {content.about.education.gpa} ·{' '}
                {content.about.education.rank}
              </p>
            </div>
            <div className="studio-experience">
              <ExperienceTimeline />
            </div>
            <div className="studio-skills">
              {content.skills.map((group) => (
                <div key={group.id}>
                  <h3>{group.name}</h3>
                  <p>{group.items.map((item) => item.name).join(' · ')}</p>
                </div>
              ))}
            </div>
          </details>
        </section>
      </div>
      <EnquiryForm />
    </PageFrame>
  );
}

function EnquiryForm() {
  const { content } = useContent();
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [preview, setPreview] = useState(false);
  const isPreview =
    /--[^.]+\.netlify\.app$/.test(window.location.hostname) ||
    ['localhost', '127.0.0.1'].includes(window.location.hostname);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const data = new FormData(event.currentTarget);
    if (data.get('website') || !String(data.get('name')).trim() || !String(data.get('message')).trim()) {
      setStatus('error');
      return;
    }
    if (isPreview) {
      setPreview(true);
      setStatus('success');
      return;
    }
    setStatus('sending');
    try {
      if (!isFirebaseConfigured()) throw new Error('Contact service unavailable');
      // Keep the existing Firestore message schema and admin inbox unchanged.
      const message = [
        'QUICK MESSAGE',
        data.get('topic') ? 'Topic: ' + data.get('topic') : '',
        String(data.get('message')).trim(),
      ]
        .filter(Boolean)
        .join('\n\n');
      await submitContactMessage({
        name: String(data.get('name')).trim(),
        email: String(data.get('email')).trim(),
        message,
      });
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }
  return (
    <section id="contact" className="jf-contact">
      <div className="jf-bound">
        <p className="jf-label">Get in touch</p>
        <h2>
          What’s on <em>your mind?</em>
        </h2>
        <div className="jf-links">
          <Action to="/plan">Start a project</Action>
          <a className="jf-quiet" href={'mailto:' + content.social.email}>
            {content.social.email} <ArrowUpRight />
          </a>
        </div>
        <Link className="jf-quiet jf-careers-link" to="/careers">
          Freelance with J22 <ArrowUpRight aria-hidden />
        </Link>
        <details id="say-hello">
          <summary>
            Just want to say hello? <Plus />
          </summary>
          <div className="form-shell">
            {status === 'success' ? (
              <div className="studio-success" role="status">
                <h4>{preview ? 'Enquiry checked.' : 'Thank you. Message sent.'}</h4>
                <p>
                  {preview
                    ? 'Test complete. No message was sent or saved.'
                    : 'Your message has been saved. I’ll be in touch.'}
                </p>
                <button
                  type="button"
                  className="jf-action lime enquiry-button"
                  onClick={() => {
                    setStatus('idle');
                    setPreview(false);
                  }}
                >
                  <ActionContent>Write another message</ActionContent>
                </button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <div hidden aria-hidden="true">
                  <label>
                    Leave blank
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <div className="form-row">
                  <label>
                    Your name{' '}
                    <input
                      name="name"
                      autoComplete="name"
                      placeholder="Jane Doe"
                      required
                      maxLength={150}
                      disabled={status === 'sending'}
                    />
                  </label>
                  <label>
                    Email address{' '}
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="jane@example.com"
                      required
                      maxLength={254}
                      disabled={status === 'sending'}
                    />
                  </label>
                </div>
                <label>
                  What’s on your mind? <span>(optional)</span>
                  <select name="topic" disabled={status === 'sending'}>
                    <option value="">Choose a topic</option>
                    {[
                      'A project enquiry',
                      'Collaboration',
                      'Research',
                      'General conversation',
                      'Something else',
                    ].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Your message
                  <textarea
                    name="message"
                    rows={4}
                    required
                    maxLength={3000}
                    placeholder="Tell me what’s on your mind."
                    disabled={status === 'sending'}
                  />
                </label>
                {status === 'error' && (
                  <p className="studio-error" role="alert">
                    Your message could not be sent. Your details are still here. Try again or email me
                    directly.
                  </p>
                )}
                <button
                  className="jf-action lime enquiry-button"
                  type="submit"
                  disabled={status === 'sending'}
                >
                  <ActionContent>{status === 'sending' ? 'Sending…' : 'Send message'}</ActionContent>
                </button>
                {isPreview && <p className="form-note">Test mode · No message will be sent or saved.</p>}
              </form>
            )}
          </div>
        </details>
      </div>
    </section>
  );
}

export function StudioHome() {
  const { content } = useContent();
  const projects = orderedProjects(content.projects);
  return (
    <PageFrame>
      <ProjectReel projects={projects} />
      <StudioProjects projects={projects} />
      <Expertise />
      <Founder />
      <StudioFaq />
      <EnquiryForm />
    </PageFrame>
  );
}
