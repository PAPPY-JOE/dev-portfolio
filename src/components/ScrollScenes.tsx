import { useCallback, useEffect, useId, useRef, type CSSProperties, type RefObject } from 'react';
import './scroll-scenes.css';

import { projectProgress, contactProgress, meltPaths } from './scroll-scene-geometry';

const motionQuery = '(prefers-reduced-motion: no-preference)';
const wideQuery = '(min-width: 851px) and (min-height: 540px) and (pointer: fine)';

// Only scenes in or near the viewport get scroll-frame updates. No scroll
// interception, timers, layout-height changes or perpetual animation loops.
function useScrollScene(
  ref: RefObject<HTMLElement>,
  render: (element: HTMLElement, wide: boolean) => void,
  clear: (element: HTMLElement) => void,
) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const motion = matchMedia(motionQuery);
    const wide = matchMedia(wideQuery);
    let frame = 0, visible = true;
    let observer: IntersectionObserver | undefined;
    const draw = () => {
      frame = 0;
      if (motion.matches && visible) render(element, wide.matches);
    };
    const schedule = () => {
      if (visible && motion.matches && !frame) frame = requestAnimationFrame(draw);
    };
    const configure = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      observer?.disconnect();
      clear(element);
      if (!motion.matches) return;
      visible = true;
      draw();
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) schedule();
          else clear(element);
        }, { rootMargin: '12% 0px' });
        observer.observe(element);
      }
    };
    configure();
    motion.addEventListener('change', configure);
    wide.addEventListener('change', configure);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Direct navigation and keyboard focus can change the rendered scene.
    window.addEventListener('hashchange', schedule);
    element.addEventListener('focusin', schedule);
    element.addEventListener('focusout', schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      clear(element);
      motion.removeEventListener('change', configure);
      wide.removeEventListener('change', configure);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      element.removeEventListener('focusin', schedule);
      element.removeEventListener('focusout', schedule);
    };
  }, [ref, render, clear]);
}

export function ProjectArtwork({ image, title }: { image: string; title: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const uid = 'project-liquid-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clip = useRef<SVGPathElement>(null);
  const ribbon = useRef<SVGPathElement>(null);
  const rim = useRef<SVGPathElement>(null);
  // Stable callbacks avoid re-registering the observers on CMS/filter updates.
  const render = useCallback((element: HTMLElement, wide: boolean) => {
    const rect = element.getBoundingClientRect();
    const { enter, melt } = projectProgress(rect.top, rect.height, innerHeight);
    element.style.setProperty('--scene-scale', String((wide ? .72 : .94) + (wide ? .28 : .06) * enter));
    element.dataset.scene = 'on';
    const melting = wide && melt > 0 && enter >= .97;
    element.toggleAttribute('data-melting', melting);
    if (melting) {
      const paths = meltPaths(melt);
      clip.current?.setAttribute('d', paths.clip);
      ribbon.current?.setAttribute('d', paths.ribbon);
      rim.current?.setAttribute('d', paths.rim);
    }
  }, []);
  useScrollScene(stage, render, clearProject);
  const initial = meltPaths(0);
  return <div className="project-motion-window" ref={stage} style={{ '--project-clip': `url("#${uid}-clip")` } as CSSProperties}>
    <figure className="project-art project-motion-art"><img src={image} alt={title + ' interface'} loading="lazy" width={900} height={600}/></figure>
    <svg className="project-resin" aria-hidden="true" focusable="false" viewBox="0 0 1000 600" preserveAspectRatio="none">
      <defs>
        <clipPath id={uid + '-clip'} clipPathUnits="objectBoundingBox"><path ref={clip} d={initial.clip} transform="scale(.001 .0016666667)"/></clipPath>
        <path ref={ribbon} id={uid + '-ribbon'} d={initial.ribbon}/>
        <linearGradient id={uid + '-glass'} x1="0" y1="0" x2="1" y2=".66">
          <stop stopColor="#e6ffd2" stopOpacity=".15"/>
          <stop offset=".14" stopColor="#bffc73" stopOpacity=".78"/>
          <stop offset=".32" stopColor="#cfffdb" stopOpacity=".26"/>
          <stop offset=".48" stopColor="#f6fff0" stopOpacity=".86"/>
          <stop offset=".62" stopColor="#a2dcc1" stopOpacity=".44"/>
          <stop offset=".78" stopColor="#bffc73" stopOpacity=".68"/>
          <stop offset="1" stopColor="#e5ffe1" stopOpacity=".23"/>
        </linearGradient>
        <linearGradient id={uid + '-shine'} x1="0" y1="0" x2=".22" y2="1">
          <stop stopColor="#fff" stopOpacity=".08"/>
          <stop offset=".24" stopColor="#fff" stopOpacity=".48"/>
          <stop offset=".36" stopColor="#fff" stopOpacity=".04"/>
          <stop offset=".7" stopColor="#49775d" stopOpacity=".24"/>
          <stop offset="1" stopColor="#fff" stopOpacity=".37"/>
        </linearGradient>
        <pattern id={uid + '-flecks'} width="183" height="151" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
          <g fill="#fff" opacity=".82">
            <circle cx="12" cy="19" r="1.1"/><circle cx="63" cy="44" r="1.7"/><circle cx="126" cy="16" r="1.2"/>
            <circle cx="167" cy="70" r="1.5"/><circle cx="31" cy="104" r="1.2"/><circle cx="97" cy="116" r="2"/>
            <circle cx="149" cy="139" r="1"/><circle cx="79" cy="79" r=".8"/>
          </g>
          <g fill="#ddffb3" opacity=".7"><circle cx="37" cy="50" r="1.6"/><circle cx="152" cy="37" r="1"/><circle cx="115" cy="90" r="1.4"/><circle cx="13" cy="135" r=".9"/></g>
          <path d="M113 50v8m-4-4h8M48 127v6m-3-3h6" fill="none" stroke="#fff" strokeWidth="1" opacity=".8"/>
        </pattern>
      </defs>
      <use href={'#' + uid + '-ribbon'} fill={`url(#${uid}-glass)`}/>
      <use href={'#' + uid + '-ribbon'} fill={`url(#${uid}-shine)`}/>
      <use href={'#' + uid + '-ribbon'} fill={`url(#${uid}-flecks)`}/>
      <path ref={rim} d={initial.rim} fill="none" stroke="#e6ffc9" strokeOpacity=".87" strokeWidth="2.6"/>
    </svg>
  </div>;
}

function clearProject(element: HTMLElement) {
  element.removeAttribute('data-scene');
  element.removeAttribute('data-melting');
  element.style.removeProperty('--scene-scale');
}

function renderContact(element: HTMLElement, wide: boolean) {
  const { top, bottom } = element.getBoundingClientRect();
  const focused = element.contains(document.activeElement);
  const direct = ['#contact', '#say-hello'].includes(location.hash) || focused;
  // A direct jump skips the scroll-driven travel, but still gets a short
  // arrival once the contact section is actually in the viewport.
  element.toggleAttribute('data-contact-direct', location.hash === '#contact' && top < innerHeight * .65 && bottom > 0 && !focused);
  const p = direct ? 1 : contactProgress(top, innerHeight);
  const travel = wide ? Math.min(innerWidth * .58, 780) : 24;
  element.style.setProperty('--contact-x', `${-travel * (1 - p)}px`);
  element.style.setProperty('--contact-opacity', String((wide ? .7 : .86) + (wide ? .3 : .14) * p));
  element.dataset.contactScene = 'on';
}
function clearContact(element: HTMLElement) {
  element.removeAttribute('data-contact-scene');
  element.removeAttribute('data-contact-direct');
  element.style.removeProperty('--contact-x');
  element.style.removeProperty('--contact-opacity');
}

// eslint-disable-next-line react-refresh/only-export-components -- colocated scroll scene hook
export function useContactArrival(ref: RefObject<HTMLElement>) {
  useScrollScene(ref, renderContact, clearContact);
}
