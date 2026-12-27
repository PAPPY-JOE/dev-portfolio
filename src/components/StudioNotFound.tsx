import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Action, PageFrame } from './StudioFrame';
import './studio-not-found.css';

const four = 'M88 0H155V119H180V163H155V200H102V163H0V122ZM102 62L61 119H102Z';

function LostMark() {
  return (
    <svg className="lost-mark" viewBox="0 0 620 250" aria-hidden="true" fill="currentColor">
      <path d={four} fillRule="evenodd" transform="translate(18 30) rotate(-6 90 100)" />
      <path d={four} fillRule="evenodd" transform="translate(429 30) rotate(6 90 100)" />
      <g transform="translate(310 130) rotate(-4)">
        <path
          fill="var(--lime)"
          stroke="#141512"
          strokeWidth="5"
          strokeLinejoin="round"
          d="M-96 96V-4A96 96 0 0 1 96-4V96L32 63V-25L-32 10V63Z"
        />
        {[-37, 37].map((x) => (
          <g key={x} transform={`translate(${x} -30)`}>
            <g className="lost-eye">
              <circle r="37" fill="#fafaf7" stroke="#141512" strokeWidth="4" />
              <g className="lost-pupil">
                <circle r="19" fill="#141512" />
                <circle r="4.5" cx="7" cy="-7" fill="white" />
              </g>
            </g>
          </g>
        ))}
      </g>
      <path
        d="M370 32l8-20m9 31 18-15m-6 30 20-4"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StudioNotFound({ project = false }: { project?: boolean }) {
  return (
    <PageFrame
      title="404 – Page not found"
      description="Return to J22 Studios or explore our work."
      path="/404"
    >
      <section
        className="jf-bound lost-page"
        onPointerMove={({ currentTarget, clientX, clientY, pointerType }) => {
          if (pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const rect = currentTarget.getBoundingClientRect();
          currentTarget.style.setProperty('--eye-x', ((clientX - rect.left) / rect.width - 0.5) * 22 + 'px');
          currentTarget.style.setProperty('--eye-y', ((clientY - rect.top) / rect.height - 0.5) * 18 + 'px');
        }}
        onPointerLeave={({ currentTarget }) => {
          currentTarget.style.removeProperty('--eye-x');
          currentTarget.style.removeProperty('--eye-y');
        }}
      >
        <LostMark />
        <h1>
          <span className="sr-only">404 – </span>
          {project ? 'Project' : 'Page'} not <em>found.</em>
        </h1>
        <p>
          {project
            ? 'This project may have moved or is no longer public.'
            : 'We looked twice. There’s nothing at this address.'}
        </p>
        <div className="jf-links">
          <Action to="/" lime>
            Back home
          </Action>
          <Link className="jf-quiet" to="/work">
            Explore work <ArrowUpRight aria-hidden />
          </Link>
        </div>
      </section>
    </PageFrame>
  );
}
