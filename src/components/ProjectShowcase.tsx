import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, List } from 'lucide-react';
import type { Project } from '../types';
import { galleryFrame, galleryLiquid, lastHold, stepHeight } from './showcase-geometry';
import './project-showcase.css';

export type ShowcaseItem = {
  id: string;
  title: string;
  label: string;
  description: string;
  image?: string;
  tone: string;
  project?: Project;
  href?: string;
};

const mediaQuery = '(min-width: 851px) and (min-height: 620px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const format = (value: number) => String(value).padStart(2,'0');

export function ProjectShowcase({ items, onOpen }: { items: ShowcaseItem[]; onOpen: (project: Project) => void }) {
  const [cinematic, setCinematic] = useState(() => matchMedia(mediaQuery).matches);
  const [list, setList] = useState(false);
  const [active, setActive] = useState(0);
  const runway = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const modeControl = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLDivElement>(null);
  const returnToMode = useRef(false);
  const uid = 'showcase-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clip = useRef<SVGPathElement>(null);
  const film = useRef<SVGPathElement>(null);
  const rim = useRef<SVGPathElement>(null);
  const inner = useRef<SVGPathElement>(null);
  const tail = useRef<SVGPathElement>(null);
  const enabled = cinematic && !list && items.length > 0;
  const itemKeys = JSON.stringify(items.map(item=>item.id));

  useLayoutEffect(() => {
    const media = matchMedia(mediaQuery);
    const update = () => setCinematic(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    const region = runway.current, surface = stage.current;
    if (!region || !surface) return;
    const panels = Array.from(surface.querySelectorAll<HTMLElement>('[data-showcase-panel]'));
    const reset = () => {
      surface.removeAttribute('data-liquid');
      panels.forEach(panel => {
        panel.removeAttribute('data-layer');
        panel.removeAttribute('aria-hidden');
        panel.removeAttribute('inert');
        panel.style.removeProperty('--art-scale');
      });
    };
    reset();
    if (returnToMode.current) {
      returnToMode.current = false;
      modeControl.current?.scrollIntoView({block:'center',behavior:'instant'});
      modeControl.current?.focus({preventScroll:true});
    }
    if (!enabled) {setActive(0); return;}
    let frame = 0, currentActive = -1, visible = true;
    let observer: IntersectionObserver | undefined;
    const draw = () => {
      frame = 0;
      if (!visible) return;
      const state = galleryFrame(region.getBoundingClientRect().top, surface.offsetHeight, panels.length);
      const transitioning = state.next >= 0;
      if (transitioning) {
        const paths = galleryLiquid(state.melt);
        clip.current?.setAttribute('d', paths.clip);
        film.current?.setAttribute('d', paths.film);
        rim.current?.setAttribute('d', paths.rim);
        inner.current?.setAttribute('d', paths.inner);
        tail.current?.setAttribute('d', paths.tail);
      }
      surface.toggleAttribute('data-liquid', transitioning);
      if (currentActive !== state.active) {
        if (currentActive >= 0 && panels[currentActive]?.contains(document.activeElement)) {
          navigation.current?.focus({ preventScroll:true });
        }
        currentActive = state.active;
        setActive(state.active);
      }
      panels.forEach((panel, i) => {
        const layer = i === state.current ? (transitioning ? 'outgoing' : 'current') : i === state.next ? 'incoming' : 'off';
        if (panel.dataset.layer !== layer) panel.dataset.layer = layer;
        const inactive = i !== state.active;
        panel.toggleAttribute('inert', inactive);
        if (inactive) panel.setAttribute('aria-hidden','true');
        else panel.removeAttribute('aria-hidden');
        const scale = i === state.next ? state.incomingScale : i === 0 && state.current === 0 && !transitioning ? .79 + .21*state.enter : 1;
        panel.style.setProperty('--art-scale', String(scale));
      });
    };
    const schedule = () => { if (visible && !frame) frame = requestAnimationFrame(draw); };
    draw();
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; if (visible) schedule();}, {rootMargin:'15% 0px'});
      observer.observe(region);
    }
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame); observer?.disconnect();
      window.removeEventListener('scroll',schedule); window.removeEventListener('resize',schedule);
      reset();
    };
  }, [enabled, itemKeys]);

  function go(index: number) {
    const region = runway.current, surface = stage.current;
    if (!region || !surface) return;
    const target = Math.max(0,Math.min(items.length-1,index));
    window.scrollTo({top:window.scrollY+region.getBoundingClientRect().top+target*surface.offsetHeight*stepHeight+1,behavior:'smooth'});
  }
  function browseList() {
    returnToMode.current = true;
    setList(true);
  }
  const open = (project?: Project) => { if (project) onOpen(project); };
  const initial = galleryLiquid(0);

  return <div className="project-showcase" data-cinematic={enabled ? 'true' : undefined}>
    {cinematic && <div className="wrap showcase-mode"><span>{enabled ? 'SCROLL TO EXPLORE / ONE PROJECT AT A TIME' : 'SELECTED WORK / LIST VIEW'}</span><button ref={modeControl} type="button" className="textlink" onClick={()=>setList(value=>!value)}><List size={16} aria-hidden="true"/> {list?'Cinematic view':'Browse as a list'}</button></div>}
    <div ref={runway} className="showcase-runway" style={{'--gallery-height': `${(1+Math.max(0,items.length-1)*stepHeight+lastHold)*100}svh`,'--showcase-clip':`url("#${uid}-clip")`} as CSSProperties}>
      <div ref={stage} className="showcase-stage">
        {items.map((item,index)=><article key={item.id} data-showcase-panel className={'showcase-panel showcase-'+item.tone} aria-label={item.title}>
          <div className="showcase-panel-inner">
            <div className="showcase-image">
              {item.image ? <img src={item.image} alt={item.project ? item.project.title+' interface' : 'Abstract editorial identity in progress'} loading={enabled || index<2?'eager':'lazy'} decoding="async"/> : <div className="showcase-placeholder" aria-hidden="true">{item.title}<span>.</span></div>}
            </div>
            <div className="showcase-copy">
              <div className="showcase-title"><p className="eyebrow">{format(index+1)} / {item.label}</p><h3>{item.title}</h3><p>{item.description}</p></div>
              <div className="showcase-actions">
                {item.project ? <><button className="pill" type="button" onClick={()=>open(item.project)}>View case study <ArrowUpRight size={18} aria-hidden="true"/></button>{item.href && <a className="textlink" href={item.href} target="_blank" rel="noopener noreferrer">Visit project <ArrowUpRight size={17} aria-hidden="true"/></a>}</> : <span className="showcase-coming"><i/> Coming soon.</span>}
              </div>
            </div>
          </div>
        </article>)}
        {enabled && <>
          <svg className="showcase-resin" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <defs>
              <clipPath id={uid+'-clip'} clipPathUnits="objectBoundingBox"><path ref={clip} d={initial.clip} transform="scale(.001 .0016666667)"/></clipPath>
              <path ref={film} id={uid+'-film'} d={initial.film}/>
              <linearGradient id={uid+'-glass'} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="370">
                <stop stopColor="#baf485" stopOpacity=".48"/><stop offset=".16" stopColor="#ddffbd" stopOpacity=".64"/><stop offset=".31" stopColor="#86bd9b" stopOpacity=".34"/><stop offset=".46" stopColor="#efffdc" stopOpacity=".61"/><stop offset=".64" stopColor="#a9ee71" stopOpacity=".48"/><stop offset=".82" stopColor="#72aa91" stopOpacity=".29"/><stop offset="1" stopColor="#d8ffbd" stopOpacity=".54"/>
              </linearGradient>
              <linearGradient id={uid+'-gloss'} gradientUnits="userSpaceOnUse" x1="460" y1="-180" x2="680" y2="750">
                <stop stopColor="#ffffff" stopOpacity=".08"/><stop offset=".18" stopColor="#ffffff" stopOpacity=".32"/><stop offset=".28" stopColor="#ffffff" stopOpacity=".04"/><stop offset=".43" stopColor="#eeffcb" stopOpacity=".24"/><stop offset=".53" stopColor="#22543a" stopOpacity=".13"/><stop offset=".67" stopColor="#ffffff" stopOpacity=".38"/><stop offset=".73" stopColor="#ffffff" stopOpacity=".09"/><stop offset="1" stopColor="#d3ffb7" stopOpacity=".2"/>
              </linearGradient>
              <radialGradient id={uid+'-sheen'} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(350 205) rotate(-25) scale(590 90)">
                <stop stopColor="#ffffff" stopOpacity=".43"/><stop offset=".38" stopColor="#f6ffe7" stopOpacity=".24"/><stop offset="1" stopColor="#ffffff" stopOpacity="0"/>
              </radialGradient>
              <pattern id={uid+'-dust'} width="173" height="127" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
                <g fill="#fff" opacity=".75"><circle cx="8" cy="24" r=".7"/><circle cx="42" cy="15" r="1.1"/><circle cx="84" cy="62" r=".8"/><circle cx="137" cy="20" r="1.3"/><circle cx="151" cy="89" r=".8"/><circle cx="97" cy="116" r="1.4"/><circle cx="27" cy="97" r=".8"/><circle cx="63" cy="49" r=".6"/><circle cx="120" cy="82" r=".65"/></g>
                <g fill="#e7ffc6" opacity=".6"><circle cx="19" cy="60" r="1"/><circle cx="119" cy="42" r=".85"/><circle cx="57" cy="103" r="1.2"/><circle cx="166" cy="12" r=".65"/></g>
                <path d="M103 27v4m-2-2h4M46 75v5m-2.5-2.5h5" stroke="#fff" strokeWidth=".8" opacity=".75"/>
              </pattern>
            </defs>
            <use href={'#'+uid+'-film'} fill={`url(#${uid}-glass)`}/>
            <use href={'#'+uid+'-film'} fill={`url(#${uid}-gloss)`}/>
            <use href={'#'+uid+'-film'} fill={`url(#${uid}-sheen)`}/>
            <use href={'#'+uid+'-film'} fill={`url(#${uid}-dust)`}/>
            <path ref={inner} d={initial.inner} fill="none" stroke="#193b2b" strokeOpacity=".21" strokeWidth="4"/>
            <path ref={rim} d={initial.rim} fill="none" stroke="#efffe4" strokeOpacity=".85" strokeWidth="1.6"/>
            <path ref={tail} d={initial.tail} fill="none" stroke="#eaffdc" strokeOpacity=".78" strokeWidth="2.2"/>
          </svg>
          <div className="showcase-navigation" ref={navigation} tabIndex={-1} role="group" aria-label="Project showcase navigation">
            <div className="showcase-count"><span>SELECTED WORK</span><strong>{format(Math.min(active,items.length-1)+1)} <span>/ {format(items.length)}</span></strong></div>
            <div className="showcase-nav-buttons">
              <button type="button" onClick={()=>go(active-1)} disabled={active<=0} aria-label="Previous project"><ArrowLeft size={19}/></button>
              <button type="button" onClick={()=>go(active+1)} disabled={active>=items.length-1} aria-label="Next project"><ArrowRight size={19}/></button>
              <button type="button" onClick={browseList} aria-label="Switch to list view"><List size={18}/></button>
              <a href="#work-end" aria-label="Skip to the end of selected work"><ArrowDown size={18}/></a>
            </div>
          </div>
        </>}
      </div>
    </div>
  </div>;
}
