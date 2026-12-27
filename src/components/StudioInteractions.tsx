import { useEffect, useId, useRef, type RefObject } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './studio-interactions.css';

type Props = { root: RefObject<HTMLDivElement>; blocked: boolean; contactHref?: string };

export function StudioInteractions({ root, blocked, contactHref = "#contact" }: Props) {
  const navigate = useNavigate();
  const pointer = useRef<HTMLDivElement>(null);
  const shortcut = useRef<HTMLAnchorElement>(null);
  const circleId = 'contact-circle-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');

  useEffect(() => {
    const el = root.current, marker = pointer.current;
    if (!el || !marker || blocked) return;
    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0, x = 0, y = 0, targetX = 0, targetY = 0, active = false;
    let spotlight: HTMLElement | null = null;
    const clear = () => {
      cancelAnimationFrame(frame); frame = 0; active = false;
      marker.removeAttribute('data-mode');
      el.removeAttribute('data-custom-pointer');
      spotlight?.removeAttribute('data-lit'); spotlight = null;
    };
    const draw = () => {
      frame = 0;
      x += (targetX - x) * .29; y += (targetY - y) * .29;
      marker.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (Math.abs(targetX-x) + Math.abs(targetY-y) > .5) frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element) ||
        event.buttons || event.target.closest('input, textarea, select, label, [contenteditable], dialog, .studio-opening')) {
        clear(); return;
      }
      const art = event.target.closest<HTMLButtonElement>('[data-cursor="explore"]:not(:disabled)');
      const interactive = event.target.closest('a[href], button:not(:disabled), summary');
      const lit = event.target.closest<HTMLElement>('[data-spotlight]');
      if (spotlight !== lit) { spotlight?.removeAttribute('data-lit'); spotlight = lit; }
      if (spotlight) {
        const rect = spotlight.getBoundingClientRect();
        if (rect.width && rect.height) {
          spotlight.style.setProperty('--light-x', ((event.clientX-rect.left)/rect.width*100)+'%');
          spotlight.style.setProperty('--light-y', ((event.clientY-rect.top)/rect.height*100)+'%');
          spotlight.setAttribute('data-lit','true');
        }
      }
      targetX = event.clientX; targetY = event.clientY;
      // Keep the standard pointer on ordinary controls and editable text.
      const mode = art ? 'explore' : interactive ? 'link' : 'idle';
      if (!active || marker.dataset.mode !== mode) {
        x = targetX; y = targetY; marker.style.transform = `translate3d(${x}px,${y}px,0)`;
        active = true;
      }
      marker.dataset.mode = mode;
      if (art) el.setAttribute('data-custom-pointer','explore');
      else el.removeAttribute('data-custom-pointer');
      if (!frame) frame = requestAnimationFrame(draw);
    };
    el.addEventListener('pointermove',move,{passive:true});
    el.addEventListener('pointerleave',clear);
    window.addEventListener('scroll',clear,{passive:true});
    window.addEventListener('blur',clear);
    window.addEventListener('keydown',clear);
    media.addEventListener('change',clear);
    return () => {
      clear();
      el.removeEventListener('pointermove',move); el.removeEventListener('pointerleave',clear);
      window.removeEventListener('scroll',clear); window.removeEventListener('blur',clear);
      window.removeEventListener('keydown',clear); media.removeEventListener('change',clear);
    };
  }, [root, blocked]);

  useEffect(() => {
    const link = shortcut.current, page = root.current;
    if (!link || !page || blocked) return;
    const contact = page.querySelector('#contact, [data-contact-end]');
    const transition = page.querySelector('.liquid-transition') ?? contact;
    const hero = page.querySelector('#top');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const draw = () => {
      frame = 0;
      const beforeContact = transition && transition.getBoundingClientRect().top > innerHeight * .85;
      const afterHero = hero && hero.getBoundingClientRect().bottom < innerHeight * .72;
      const stage = page.querySelector<HTMLElement>('.showcase-stage');
      const gallery = stage?.closest('[data-cinematic="true"]');
      const stageRect = stage?.getBoundingClientRect();
      const galleryActive = gallery && stageRect && stageRect.top < innerHeight * .3 && stageRect.bottom > innerHeight * .65;
      const visible = Boolean(afterHero && beforeContact && !galleryActive);
      link.toggleAttribute('data-visible',visible);
      link.tabIndex = visible ? 0 : -1;
      link.setAttribute('aria-hidden', String(!visible));
      if (!reduced.matches) link.style.setProperty('--contact-rotation', (scrollY * .085 % 360) + 'deg');
      else link.style.removeProperty('--contact-rotation');
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    reduced.addEventListener('change',schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',schedule); window.removeEventListener('resize',schedule);
      reduced.removeEventListener('change',schedule);
      link.removeAttribute('data-visible'); link.tabIndex = -1; link.setAttribute('aria-hidden','true');
    };
  }, [root, blocked]);

  return <>
    <div className="signature-pointer" ref={pointer} aria-hidden="true">
      <div className="signature-pointer-centre"><span className="signature-pointer-explore"><ArrowUpRight size={24} strokeWidth={1.8}/>Explore</span></div>
    </div>
    <a className="contact-orbit" href={contactHref} onClick={event=>{if(contactHref.startsWith("/") && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button===0){event.preventDefault();navigate(contactHref);}}} ref={shortcut} aria-label="Let's talk about your project" aria-hidden="true" tabIndex={-1}>
      <svg viewBox="0 0 112 112" className="contact-orbit-lettering" aria-hidden="true" focusable="false">
        <defs><path id={circleId} d="M 56,56 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0"/></defs>
        <text><textPath href={'#'+circleId} textLength="249">BUILT TO WORK • MADE TO FEEL •  </textPath></text>
      </svg>
      <span className="contact-orbit-core" aria-hidden="true"><svg width="28" height="28" viewBox="-2 -3 102 108" fill="currentColor"><path d="M6 36C6 15 21 3 44 3H91V55C91 83 73 99 45 99C22 99 6 85 6 66L50 37V61L32 73Q37 78 46 78C59 78 67 70 67 55V25H44Q31 25 31 36Z"/></svg><ArrowUpRight size={24} strokeWidth={1.8}/></span>
    </a>
  </>;
}
