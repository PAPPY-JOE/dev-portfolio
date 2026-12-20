import { useEffect, useRef } from 'react';
import './liquid-transition.css';

// The SVG is a decorative paint layer. Scroll position controls its depth;
// the actual document keeps its normal scrolling, links and focus order.
const lobes = [
  { left: -90, right: 95, length: 126 },
  { left: 95, right: 230, length: 210 },
  { left: 230, right: 348, length: 85 },
  { left: 348, right: 504, length: 268 },
  { left: 504, right: 636, length: 142 },
  { left: 636, right: 785, length: 220 },
  { left: 785, right: 902, length: 97 },
  { left: 902, right: 1090, length: 185 },
];
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function paintEdge(progress: number): string {
  const p = clamp(progress);
  const base = -290 + p * 1350;
  // Drips grow from a common liquid edge, then soften into a solid surface.
  const strength = Math.sin(p * Math.PI) * .82 + .18;
  let d = 'M -100 -20 L 1100 -20 L 1100 ' + base + ' ';
  for (const lobe of [...lobes].reverse()) {
    const width = lobe.right - lobe.left;
    const mid = (lobe.left + lobe.right) / 2;
    const y = base + lobe.length * strength;
    d += `C ${lobe.right - width*.22} ${base} ${mid + width*.27} ${base + 12} ${mid + width*.24} ${base + (y-base)*.55} `;
    d += `C ${mid + width*.19} ${y + 12} ${mid - width*.19} ${y + 12} ${mid - width*.24} ${base + (y-base)*.55} `;
    d += `C ${mid - width*.27} ${base + 12} ${lobe.left + width*.22} ${base} ${lobe.left} ${base} `;
  }
  return d + 'L -100 ' + base + ' Z';
}

export function LiquidTransition() {
  const section = useRef<HTMLDivElement>(null);
  const paint = useRef<SVGPathElement>(null);
  useEffect(() => {
    const element = section.current, path = paint.current;
    if (!element || !path) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = false;
    let observer: IntersectionObserver | undefined;
    const draw = () => {
      frame = 0;
      if (!visible || preference.matches) return;
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      // Begin as the stage enters and finish before the contact section arrives.
      const progress = clamp((viewport * .2 - rect.top) / (viewport * .2 + Math.max(0, rect.height - viewport)));
      path.setAttribute('d', paintEdge(progress));
    };
    const schedule = () => { if (visible && !frame) frame = requestAnimationFrame(draw); };
    const configure = () => {
      observer?.disconnect();
      cancelAnimationFrame(frame); frame = 0;
      if (preference.matches) { element.removeAttribute('data-motion'); return; }
      element.setAttribute('data-motion', 'on');
      visible = true;
      draw();
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; if (visible) schedule();});
        observer.observe(element);
      }
    };
    configure();
    preference.addEventListener('change',configure);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    return () => {observer?.disconnect();cancelAnimationFrame(frame);preference.removeEventListener('change',configure);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
  }, []);
  return <div className="liquid-transition" ref={section} aria-hidden="true">
    <div className="liquid-stage">
      <div className="liquid-caption wrap"><span className="eyebrow">THE NEXT GOOD THING STARTS HERE</span><strong>Make it mean<br/><em>something.</em></strong></div>
      <svg className="liquid-paint" viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false">
        <path ref={paint} d={paintEdge(0)} fill="currentColor"/>
      </svg>
    </div>
  </div>;
}
