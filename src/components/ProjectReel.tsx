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
  const progress = useRef<HTMLSpanElement>(null);
  const clock = useRef<Animation | null>(null);
  const [current, setCurrent] = useState(0);
  const [running, setRunning] = useState(
    () =>
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  );
  const [visible, setVisible] = useState(true);
  const [foreground, setForeground] = useState(!document.hidden);
  const playing = running && visible && foreground && projects.length > 1;
  const index = current % projects.length;
  const project = projects[index];
  const slideId = projects.length > 1 ? project.id : null;
  const { tone, name } = getWorkProfile(project);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (holder.current) observer.observe(holder.current);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      if (motion.matches) setRunning(false);
    };
    const visibility = () => setForeground(!document.hidden);
    document.addEventListener('visibilitychange', visibility);
    motion.addEventListener('change', stop);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      motion.removeEventListener('change', stop);
    };
  }, []);
  // The active bar is the slide clock. Pausing keeps the remaining time,
  // including when the reel leaves the viewport or the tab is in the background.
  useEffect(() => {
    if (slideId === null || !progress.current) return;
    const timer = progress.current.animate(
      { transform: ['scaleX(0)', 'scaleX(1)'] },
      { duration: 10500, fill: 'both' }
    );
    timer.pause();
    timer.onfinish = () => setCurrent((i) => i + 1);
    clock.current = timer;
    return () => {
      timer.cancel();
      clock.current = null;
    };
  }, [slideId]);
  useEffect(() => {
    if (playing) clock.current?.play();
    else clock.current?.pause();
  }, [playing, slideId]);
  return (
    <div className="jf-film" ref={holder} data-playing={playing}>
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
      {projects.length > 1 && (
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
            >
              {index === i && <span ref={progress} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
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
        <path d="M-1 -1H1001V300Q1000 260 960 260H770Q730 260 730 300V368Q730 405 693 405H580Q540 405 540 445V575Q540 615 500 615H40Q0 615 -1 655Z" />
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
