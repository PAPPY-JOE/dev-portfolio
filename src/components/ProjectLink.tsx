import { flushSync } from 'react-dom';
import { Link, useNavigate, type LinkProps } from 'react-router-dom';

// Animate explicit project opens only. Deep links, browser history and modifier clicks stay native.
export function ProjectLink({ to, ...props }: Omit<LinkProps, 'onClick'>) {
  const navigate = useNavigate();
  return (
    <Link
      {...props}
      to={to}
      onClick={(event) => {
        const doc = document as Document & {
          startViewTransition?: (change: () => void) => { finished: Promise<void> };
        };
        const html = doc.documentElement;
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.currentTarget.target ||
          !doc.startViewTransition ||
          matchMedia('(prefers-reduced-motion: reduce)').matches ||
          !CSS.supports('mask-composite', 'subtract') ||
          html.classList.contains('studio-theme-transition')
        )
          return;
        const clear = () => html.classList.remove('j22-opening-project');
        html.classList.add('j22-opening-project');
        try {
          const transition = doc.startViewTransition(() => flushSync(() => navigate(to, { state: props.state })));
          event.preventDefault();
          void transition.finished.then(clear, clear);
        } catch {
          clear();
        }
      }}
    />
  );
}
