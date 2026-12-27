import { ProjectLink } from './ProjectLink';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { casePath, getWorkProfile } from '../data/work';
import type { Project } from '../types';
import { Action } from './StudioFrame';

import { artwork } from '../data/studio';

function ProjectFilm({ projects }: { projects: Project[] }) {
  const holder = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [running, setRunning] = useState(
    () =>
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  );
  const [visible, setVisible] = useState(true);
  const index = current % projects.length;
  const project = projects[index];
  const { tone, name } = getWorkProfile(project);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (holder.current) observer.observe(holder.current);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      if (motion.matches) setRunning(false);
    };
    motion.addEventListener('change', stop);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', stop);
    };
  }, []);
  useEffect(() => {
    if (!running || !visible || projects.length < 2) return;
    const timer = setInterval(() => {
      if (!document.hidden) setCurrent((i) => i + 1);
    }, 10500);
    return () => clearInterval(timer);
  }, [running, visible, projects.length]);
  return (
    <div className="jf-film" ref={holder} data-playing={running && visible}>
      <ProjectLink
        key={project.id}
        onFocus={() => setRunning(false)}
        to={casePath(project)}
        className={'jf-scene scene-' + tone}
        aria-label={'View ' + name + ' project'}
      >
        <img src={artwork[tone]} alt="" fetchPriority="high" />
        {tone === 'citi' && <img className="jf-site" src="/brand/j22-citicompass-home.webp" alt="" />}
        {tone === 'mission' && (
          <span className="jf-missions">
            Missions Aid
            <br />
            International
          </span>
        )}
        {tone === 'valet' && <span className="jf-valet">Valet</span>}
      </ProjectLink>
      <div className="jf-controls">
        <button
          aria-label={running ? 'Pause showcase' : 'Play showcase'}
          onClick={() => setRunning(!running)}
        >
          {running ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
        </button>
        {projects.map((item, i) => (
          <button
            key={item.id}
            aria-label={'Show ' + getWorkProfile(item).name}
            aria-pressed={index === i}
            onClick={() => {
              setCurrent(i);
              setRunning(false);
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function ProjectReel({ projects }: { projects: Project[] }) {
  const { content } = useContent();
  const featured = Object.keys(artwork).flatMap((tone) =>
    projects.filter((p) => getWorkProfile(p).tone === tone)
  );
  return (
    <section className="jf-hero" id="top" aria-label="Studio introduction">
      {featured.length > 0 && <ProjectFilm projects={featured} />}
      {/* Both cutouts share the same coordinate system as their type, in hundredths of the stage width. */}
      <svg className="jf-cut" viewBox="0 0 1000 285" aria-hidden="true">
        <path d="M-1 -1H501 Q481 0 481 20 V77 Q481 92 466 92 H425 Q410 92 410 107 V143 Q410 155 398 155 Q386 155 386 170 V247 Q386 265 368 265 H90 Q72 265 72 247 V163 Q72 144 53 144 H19 Q0 144 -1 163Z" />
      </svg>
      <svg className="jf-cut mobile-cut" viewBox="0 0 1000 680" aria-hidden="true">
        <path d="M-1 -1H1001V300Q1000 260 960 260H770Q730 260 730 300V368Q730 405 693 405H540Q500 405 500 445V550Q500 590 460 590H40Q0 590 -1 630Z" />
      </svg>
      <div className="jf-copy">
        <p className="jf-label">
          Hey, we’re J22 Studios <span className="jf-wave">👋</span>
        </p>
        <h1>
          <span>A brand and web</span> <span>design studio</span> <span>in Lagos.</span>
        </h1>
        <div className="jf-links">
          <Action to="/#work">View our work</Action>
          <Link className="jf-quiet" to="/#about">
            Our studio <ArrowUpRight />
          </Link>
        </div>
      </div>
      <Link className="jf-bio" to="/joseph">
        <img src={content.hero.profileImage} width="54" height="54" alt="" />
        <span>
          Meet Joseph<small>Founder of J22 Studios</small>
        </span>
        <ArrowUpRight size={17} />
      </Link>
    </section>
  );
}
