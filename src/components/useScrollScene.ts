import { useEffect, type RefObject } from 'react';

const motionQuery = '(prefers-reduced-motion: no-preference)';
const wideQuery = '(min-width: 851px) and (min-height: 540px) and (pointer: fine)';

// Only scenes in or near the viewport get scroll-frame updates. No scroll
// interception, timers, layout-height changes or perpetual animation loops.
export function useScrollScene(
  ref: RefObject<HTMLElement> | null,
  render: (element: HTMLElement, wide: boolean) => void,
  clear: (element: HTMLElement) => void,
) {
  useEffect(() => {
    const element = ref?.current;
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
