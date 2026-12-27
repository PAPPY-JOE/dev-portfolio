import { useEffect, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';

// Shared by the homepage and every public subpage. The animation origin is
// the actual toggle so it works at any viewport size.
export function useStudioTheme() {
  const [theme, setTheme] = useState<'dark'|'light'>(() => { try { return localStorage.getItem('jf-portfolio-theme') === 'dark' ? 'dark' : 'light'; } catch { return 'light'; } });
  useEffect(() => { try { localStorage.setItem('jf-portfolio-theme', theme); } catch {} }, [theme]);
  function switchTheme(button: HTMLButtonElement) {
    const next = theme === 'dark' ? 'light' : 'dark';
    const doc = document as Document & { startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> } };
    if (document.documentElement.classList.contains('studio-theme-transition')) return;
    if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTheme(next);
      return;
    }
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
    const html = document.documentElement;
    html.classList.add('studio-theme-transition');
    html.style.setProperty('--theme-x', x+'px'); html.style.setProperty('--theme-y', y+'px');
    html.style.setProperty('--theme-radius', radius+'px');
    const cleanup = () => { html.classList.remove('studio-theme-transition'); ['--theme-x','--theme-y','--theme-radius'].forEach(key=>html.style.removeProperty(key)); };
    try {
      const transition = doc.startViewTransition(() => flushSync(() => setTheme(next)));
      void transition.ready.catch(() => {});
      void transition.finished.then(cleanup, cleanup);
    } catch { cleanup(); setTheme(next); }
  }
  return { theme, switchTheme };
}

export function useStudioHeader(ref: RefObject<HTMLDivElement>) {
  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let frame = 0;
    let last = Math.max(0, window.scrollY);
    let travel = 0;
    const show = () => {header.removeAttribute('data-hidden');travel=0;};
    const update = () => {
      frame=0;
      const y = Math.max(0, window.scrollY);
      const delta = y-last;
      last=y;
      header.toggleAttribute('data-compact', y > 32);
      if (y < Math.max(220, header.offsetHeight * 2) || header.dataset.open === 'true' ||
          header.querySelector(':focus-visible')) {
        show();
        return;
      }
      if (!delta) return;
      travel = Math.sign(delta) === Math.sign(travel) ? travel+delta : delta;
      if (travel > 20) header.setAttribute('data-hidden','true');
      if (travel < -10) show();
    };
    const schedule = () => {if (!frame) frame=requestAnimationFrame(update);};
    update();
    // Keyboard navigation always brings the controls back into view.
    header.addEventListener('focusin',show);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('hashchange',show);
    return () => {cancelAnimationFrame(frame);header.removeEventListener('focusin',show);window.removeEventListener('scroll',schedule);window.removeEventListener('hashchange',show);};
  },[ref]);
}

let openedDuringVisit = false;
export function StudioOpening({name}:{name:string}) {
  const [visible,setVisible] = useState(() => {
    if (openedDuringVisit || window.location.hash || window.scrollY > 100 || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {return sessionStorage.getItem('jf-studio-opening') !== 'seen';} catch {return true;}
  });
  useEffect(() => {
    if (!visible) return;
    openedDuringVisit=true;
    try {sessionStorage.setItem('jf-studio-opening','seen');} catch {}
    const stop = () => setVisible(false);
    const timer=window.setTimeout(stop,1200);
    const key=(event:KeyboardEvent)=>{if(event.key==='Tab'||event.key==='Escape')stop();};
    window.addEventListener('keydown',key);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>{if(reduced.matches)stop();};
    reduced.addEventListener('change',change);
    return()=>{clearTimeout(timer);window.removeEventListener('keydown',key);reduced.removeEventListener('change',change);};
  },[visible]);
  return visible ? <div className="studio-opening" aria-hidden="true"><div className="opening-mark">{name}<span>.</span><small>DESIGN / ENGINEERING / PRODUCTS</small></div><div className="opening-rule"/></div> : null;
}

export function useStudioReveals(ref: RefObject<HTMLDivElement>, content: unknown) {
  useEffect(() => {
    const root=ref.current;
    if(!root || !('IntersectionObserver' in window))return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let observer:IntersectionObserver|undefined;
    const selectors='[data-frame-reveal], [data-process-step]';
    const reset=()=>{observer?.disconnect();observer=undefined;root.querySelectorAll(selectors).forEach(el=>el.classList.remove('is-revealing'));root.querySelector('.process-rail')?.classList.remove('is-drawn');};
    const configure=()=>{
      reset();
      if(reduced.matches)return;
      observer=new IntersectionObserver(entries=>{
        for(const entry of entries){
          const target=entry.target;
          const rail=root.querySelector('.process-rail');
          if(!entry.isIntersecting){
            target.classList.remove('is-revealing');
            if(target===root.querySelector('[data-process-step]'))rail?.classList.remove('is-drawn');
          }else if(entry.intersectionRatio>=.32 && !target.contains(document.activeElement)){
            target.classList.add('is-revealing');
            if(target===root.querySelector('[data-process-step]'))rail?.classList.add('is-drawn');
          }
        }
      },{threshold:[0,.32,.6]});
      root.querySelectorAll(selectors).forEach(el=>observer?.observe(el));
    };
    const grid=root.querySelector('.engine-work');
    const mutation=new MutationObserver(configure);
    if(grid)mutation.observe(grid,{childList:true});
    const focus=(event:FocusEvent)=>{if(event.target instanceof Element)event.target.closest(selectors)?.classList.remove('is-revealing');};
    configure();
    root.addEventListener('focusin',focus);
    reduced.addEventListener('change',configure);
    return()=>{reset();mutation.disconnect();reduced.removeEventListener('change',configure);root.removeEventListener('focusin',focus);};
  },[ref,content]);
}

export function useHeadlineMotion(ref: RefObject<HTMLDivElement>) {
  useEffect(()=>{
    const root=ref.current;
    if(!root)return;
    const media=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame=0;
    let heading:HTMLElement|null=null;
    let x=0,y=0;
    const clear=()=>{cancelAnimationFrame(frame);frame=0;heading?.removeAttribute('data-reacting');heading=null;};
    const move=(event:PointerEvent)=>{
      const target=event.target instanceof Element?event.target.closest<HTMLElement>('[data-interactive-type]'):null;
      if(!target||!media.matches||event.pointerType==='touch'){clear();return;}
      if(heading!==target){clear();heading=target;}
      const rect=target.getBoundingClientRect();
      x=(event.clientX-rect.left)/rect.width-.5;y=(event.clientY-rect.top)/rect.height-.5;
      if(!frame)frame=requestAnimationFrame(()=>{
        frame=0;
        heading?.style.setProperty('--type-x',x*13+'px');
        heading?.style.setProperty('--type-y',y*8+'px');
        heading?.style.setProperty('--type-x-inverse',x*-8.45+'px');
        heading?.style.setProperty('--type-y-inverse',y*-5.2+'px');
        heading?.style.setProperty('--star-turn',x*70+'deg');
        heading?.setAttribute('data-reacting','true');
      });
    };
    root.addEventListener('pointermove',move,{passive:true});
    root.addEventListener('pointerleave',clear);
    media.addEventListener('change',clear);
    window.addEventListener('scroll',clear,{passive:true});
    return()=>{clear();root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',clear);media.removeEventListener('change',clear);window.removeEventListener('scroll',clear);};
  },[ref]);
}
