import { ProjectLink } from './ProjectLink';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe2, Pause, Play } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { casePath, getWorkProfile } from '../data/work';
import type { Project } from '../types';
import { Action } from './StudioFrame';

import { artwork, services } from '../data/studio';
import { StudioMascot, StudioSeal, StudioSpark } from './StudioBrand';
import { archProgress } from './scroll-scene-geometry';
import { useScrollScene } from './useScrollScene';
import './project-reel.css';

function drawArch(film: HTMLElement, wide: boolean) {
  const { top, height } = film.getBoundingClientRect();
  const { drift, opening, lift } = archProgress(top, height, window.scrollY, window.innerHeight);
  const strength = wide ? 1 : .5;
  film.style.setProperty('--arch-drift', String(drift * strength));
  film.style.setProperty('--arch-open', String(opening * strength));
  film.style.setProperty('--arch-lift', String(lift * strength));
}

function clearArch(film: HTMLElement) {
  film.style.removeProperty('--arch-drift');
  film.style.removeProperty('--arch-open');
  film.style.removeProperty('--arch-lift');
}

function ProjectFilm({ projects, arch }: { projects: Project[]; arch: boolean }) {
  const holder = useRef<HTMLDivElement>(null);
  useScrollScene(arch ? holder : null, drawArch, clearArch);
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
  function step(direction: number) {
    setRunning(false);
    setCurrent((value) => (value + direction + projects.length) % projects.length);
  }

  return (
    <div className="jf-film" ref={holder} data-playing={playing}>
      <ProjectLink
        key={project.id}
        onFocus={() => setRunning(false)}
        to={casePath(project)}
        className={'jf-scene scene-' + tone}
        aria-label={'View ' + name + ' project'}
        data-cursor="explore"
      >
        <img src={artwork[tone]} alt="" fetchPriority="high" />
        {tone === 'citi' && <img className="jf-site" src="/brand/j22-citicompass-home.webp" alt="" />}
        {tone === 'valet' && (
          <>
            <img className="valet-phone" src={project.image} alt="" />
            <span className="jf-valet">Valet</span>
          </>
        )}
      </ProjectLink>
      <StudioSeal />
      <div className="jf-controls">
        <span className="reel-count">
          {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
        </span>
        <ProjectLink to={casePath(project)} aria-live={running ? 'off' : 'polite'}>
          {name} <ArrowUpRight size={16} aria-hidden />
        </ProjectLink>
        {projects.length > 1 && (
          <>
            <div className="reel-progress">
              <span ref={progress} aria-hidden="true" />
            </div>
            <button aria-label="Previous project" onClick={() => step(-1)}>
              <ArrowLeft size={18} />
            </button>
            <button
              aria-label={running ? 'Pause showcase' : 'Play showcase'}
              onClick={() => setRunning(!running)}
            >
              {running ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
            </button>
            <button aria-label="Next project" onClick={() => step(1)}>
              <ArrowRight size={18} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function LagosTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <p className="lagos-time">
      <Globe2 aria-hidden size={18} /> Lagos, Nigeria{' '}
      <span>
        {now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit' })}{' '}
        WAT
      </span>
    </p>
  );
}

export function ProjectReel({ projects }: { projects: Project[] }) {
  const { content } = useContent();
  const { search } = useLocation();
  const [holdingRibbon, setHoldingRibbon] = useState(false);
  const concept = new URLSearchParams(search).get('concept');
  const featured = Object.keys(artwork).flatMap((tone) =>
    projects.filter((p) => getWorkProfile(p).tone === tone)
  );
  const layout =
    !featured.length || concept === 'poster' ? 'poster' : concept === 'cinema' ? 'cinema' : 'threshold';
  return (
    <>
      <section className={'jf-hero hero-' + layout} id="top" aria-label="Studio introduction">
        <div className="jf-copy">
          <LagosTime />
          <h1>
            <span>Built to work.</span>{' '}
            <span>
              Made to{' '}
              <em>
                feel.
                <svg viewBox="0 0 210 28" aria-hidden>
                  <path
                    d="M5 22Q86 -1 201 12 Q148 10 91 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </em>
            </span>
          </h1>
          <p className="studio-deck">
            J22 Studios is an independent design studio building brands and websites with character.
          </p>
          <div className="jf-links">
            <Action to={'/' + search + '#work'} lime>
              Explore work
            </Action>
            <Link className="jf-bio" to="/joseph">
              <img src={content.hero.profileImage} width="36" height="36" alt="" />
              Meet Joseph <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
        {layout === 'poster' ? <StudioMascot /> : <ProjectFilm projects={featured} arch={layout === 'threshold'} />}
      </section>
      <nav
        className="studio-ribbon"
        aria-label="Design services"
        data-held={holdingRibbon}
        onTouchStart={() => setHoldingRibbon(true)}
        onTouchEnd={() => setHoldingRibbon(false)}
        onTouchCancel={() => setHoldingRibbon(false)}
      >
        {['primary', 'repeat'].map((group) => (
          <div className="studio-ribbon-group" key={group} aria-hidden={group === 'repeat'}>
            {services.map(({ id, name }) => (
              <Link key={id} to={'/' + search + '#' + id} tabIndex={group === 'repeat' ? -1 : undefined}>
                <StudioSpark />
                {name}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </>
  );
}
