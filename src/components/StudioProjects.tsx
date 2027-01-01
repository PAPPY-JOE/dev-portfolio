import { ProjectLink } from './ProjectLink';
import { useState } from 'react';
import { ArrowUpRight, ArrowRight, Check, Image, RotateCcw, Send } from 'lucide-react';
import { casePath, getWorkProfile } from '../data/work';
import type { Project } from '../types';
import { StudioMascot } from './StudioBrand';
import { Action } from './StudioFrame';
import { artwork } from '../data/studio';

const stories = {
  citi: {
    caption: 'From a property search to a viewing request',
    tags: ['Website', 'Business tools'],
    heading: 'Follow an enquiry.',
    description:
      'See how a visitor’s interest in a property turns into a lead the CitiCompass team can follow up.',
    steps: ['View the property', 'Request a viewing', 'New lead in the dashboard'],
  },
  mission: {
    caption: 'Giving a charity control of its stories',
    tags: ['Web design', 'Publishing'],
    heading: 'Publish a story.',
    description:
      'Try the publishing flow behind Missions Aid International. Staff can take an update from a draft to a live news story.',
    steps: ['Preview the story', 'Publish story', 'Published on the website'],
  },
  valet: {
    caption: 'A wardrobe planner for the week ahead',
    tags: ['Independent product', 'UX & UI'],
    heading: 'Plan an outfit.',
    description:
      'Valet is Joseph’s independent product. Pick a look from a digital wardrobe and put it on the calendar.',
    steps: ['Build an outfit', 'Wear on Monday', 'Monday’s outfit is ready'],
  },
};

type Story = keyof typeof stories;
const storyKeys = Object.keys(stories) as Story[];

const cards = {
  ...stories,
  ebb: {
    tags: ['Hospitality', 'Independent concept'],
    caption: 'A house built around the light on Lagos Lagoon',
  },
  ori: {
    tags: ['Brand identity', 'Independent concept'],
    caption: 'A shea body care range in the last light of day',
  },
};

function Feature({ project, tone }: { project: Project; tone: keyof typeof cards }) {
  const { name } = getWorkProfile(project);
  const image = tone === 'ori' ? '/brand/ori/light.jpg' : tone === 'ebb' ? '/brand/ebb/lagoon.webp' : artwork[tone];
  return (
    <ProjectLink to={casePath(project)} className={'jf-feature feature-' + tone} data-cursor="explore">
      <div className="jf-art">
        <img src={image} alt="" loading="lazy" />
        {tone === 'ebb' && <img className="ebb-lockup" src="/brand/ebb/Signature-Ivory.svg" alt="" />}
        {tone === 'citi' && (
          <img className="jf-screen" src="/brand/j22-citicompass-home.webp" loading="lazy" alt="" />
        )}
        {tone === 'valet' && <img className="valet-phone" src={project.image} loading="lazy" alt="" />}
        <div>
          {cards[tone].tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
      <div className="jf-caption">
        <div>
          <p>{name}</p>
          <h3>{cards[tone].caption}</h3>
        </div>
        <ArrowUpRight />
      </div>
    </ProjectLink>
  );
}

function DemoScreen({
  tone,
  step,
  shirt,
  onSwap,
}: {
  tone: Story;
  step: number;
  shirt: boolean;
  onSwap: () => void;
}) {
  if (tone === 'valet')
    return (
      <div className="jf-outfit">
        <strong>{['Wardrobe', 'Today’s look', 'Monday'][step]}</strong>
        <div className="jf-clothes">
          {['Shirt', 'Jeans', 'Sneakers'].map((label, i) => (
            <span
              key={label}
              style={{ backgroundPositionX: [shirt ? '87.8%' : '12.4%', '37.7%', '63.2%'][i] }}
              role="img"
              aria-label={label}
            />
          ))}
        </div>
        {step === 1 && (
          <button type="button" className="jf-swap" onClick={onSwap}>
            Switch to the {shirt ? 'white' : 'green'} shirt
          </button>
        )}
      </div>
    );
  if (tone === 'mission')
    return (
      <div className={'jf-news step-' + step}>
        <small>{['Draft', 'Story preview', 'Latest news'][step]}</small>
        <img src={artwork.mission} alt="" loading="lazy" />
        <strong>A new school year begins</strong>
        {step === 0 && (
          <span>
            <Image size={15} /> Cover photo added
          </span>
        )}
      </div>
    );
  return step === 2 ? (
    <div className="jf-lead">
      <small>Enquiries &nbsp; / &nbsp; New (1)</small>
      <strong>Alex Morgan</strong>
      <span>BNB Hostels · Abuja</span>
      <span>Viewing requested</span>
    </div>
  ) : (
    <div className="jf-property">
      <img src="/brand/j22-citicompass-site.webp" alt="" loading="lazy" />
      {step === 1 && (
        <>
          <small>Viewing request</small>
          <strong>Alex Morgan</strong>
          <span>alex@example.com</span>
        </>
      )}
    </div>
  );
}

function Walkthrough({ tone }: { tone: Story }) {
  const [step, setStep] = useState(0);
  const story = stories[tone];
  const [shirt, setShirt] = useState(false);
  return (
    <div className={'jf-walk walk-' + tone}>
      <div>
        <p className="jf-label">Interactive demo</p>
        <h2>{story.heading}</h2>
        <p>{story.description}</p>
        <small>Sample data · No changes are sent</small>
      </div>
      <div className="jf-demo">
        <div className="jf-ui" key={step}>
          <DemoScreen tone={tone} step={step} shirt={shirt} onSwap={() => setShirt(!shirt)} />
          {step === 2 && (
            <p role="status">
              <Check size={19} /> {story.steps[2]}
            </p>
          )}
        </div>
        <button
          onClick={() => {
            if (step === 2) setShirt(false);
            setStep((step + 1) % 3);
          }}
        >
          {step === 2 ? 'Try again' : story.steps[step]}{' '}
          {step === 2 ? <RotateCcw size={18} /> : step === 1 ? <Send size={18} /> : <ArrowRight size={18} />}
        </button>
      </div>
    </div>
  );
}

export function StudioProjects({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState<Story>('citi');
  const demos = storyKeys.flatMap((tone) => {
    const project = projects.find((item) => getWorkProfile(item).tone === tone);
    return project ? [{ project, tone }] : [];
  });
  const current = demos.find((item) => item.tone === selected) ?? demos[0];
  const ori = projects.find((item) => getWorkProfile(item).tone === 'ori');
  const ebb = projects.find((item) => getWorkProfile(item).tone === 'ebb');
  const featured = ori
    ? [{ project: ori, tone: 'ori' as const }, ...(ebb ? [{ project: ebb, tone: 'ebb' as const }] : []),
        ...demos.filter(({ tone }) => tone !== 'mission')]
    : demos;
  return (
    <>
      <section className="jf-bound jf-work" id="work">
        <div className="jf-work-title">
          <p className="jf-label">Selected work</p>
          <h2>
            Made by <span className="sr-only">J22.</span>
          </h2>
          <StudioMascot wordmark />
          <Action to="/work">View all work</Action>
        </div>
        {featured.map(({ project, tone }) => (
          <Feature key={project.id} project={project} tone={tone} />
        ))}
      </section>
      {current && (
        <section className="jf-bound jf-examples" aria-label="Project demonstrations">
          <div className="demo-title">
            <h2>
              Try it <em>yourself.</em>
            </h2>
            <div className="jf-picker" role="group" aria-label="Choose a demo">
              {demos.map(({ project, tone }) => (
                <button key={tone} aria-pressed={current.tone === tone} onClick={() => setSelected(tone)}>
                  {getWorkProfile(project).name}
                </button>
              ))}
            </div>
          </div>
          <Walkthrough key={current.tone} tone={current.tone} />
        </section>
      )}
    </>
  );
}
