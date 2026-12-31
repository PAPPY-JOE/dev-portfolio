import { type DOMAttributes, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { letterJ, two } from './studioGlyphs';

function Monogram() {
  return (
    <svg aria-hidden="true" viewBox="0 -2 245 104" className="j22-type" fill="currentColor">
      <path d={letterJ} />
      <path transform="translate(82)" d={two} />
      <path transform="translate(166)" d={two} />
    </svg>
  );
}

// Both silhouettes have matching path commands so an interrupted hover can reverse in place.
const threshold =
  'M15 54 A45 45 0 0 1 105 54 L105 102 C104 101.484 102 100.452 101 99.935 C100 99.419 99 98.903 98 98.387 L96 97.355 C95 96.839 94 96.323 93 95.806 C92 95.29 91 94.774 90 94.258 L87 92.71 C86 92.194 85 91.677 84 91.161 C83 90.645 82 90.129 81 89.613 L79 88.581 Q78 88.065 76 87.032 L74 86 L74 35 L46 51 L46 86 L15 102 Z';
const flow =
  'M10 56 A49 49 0 0 1 108 56 L108 81 C108 86 104 90 99 90 C94 90 90 86 90 81 L90 69 C90 66.5 88 64.5 85.5 64.5 C83 64.5 81 66.5 81 69 L81 99.5 C81 105.3 76.3 110 70.5 110 C64.7 110 60 105.3 60 99.5 L60 84 Q60 78 66 75 L71 72 L71 29 L41 46 L41 84 L10 102 Z';
const values = /[\d.]+/g;
const rest = Array.from(threshold.matchAll(values), ([n]) => Number(n));
const liquid = Array.from(flow.matchAll(values), ([n]) => Number(n));
const parts = threshold.split(values);

function useFlowMark() {
  const stroke = useRef<SVGPathElement>(null);
  const amount = useRef(0);
  const frame = useRef(0);
  const hold = useRef<number>();
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(hold.current);
    },
    []
  );
  function move(target: 0 | 1) {
    clearTimeout(hold.current);
    cancelAnimationFrame(frame.current);
    const node = stroke.current;
    if (!node) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      amount.current = 0;
      node.setAttribute('d', threshold);
      return;
    }
    const start = performance.now(),
      from = amount.current;
    const duration = Math.max(1, Math.abs(from - target) * (target ? 360 : 240));
    function draw(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      const k = from + (target - from) * t * t * (3 - 2 * t);
      amount.current = k;
      const d = rest.map((x, i) => parts[i] + (x + (liquid[i] - x) * k)).join('') + parts[rest.length];
      node?.setAttribute('d', d);
      if (t < 1) frame.current = requestAnimationFrame(draw);
    }
    frame.current = requestAnimationFrame(draw);
  }
  const events: DOMAttributes<HTMLAnchorElement> = {
    onPointerEnter(e) {
      if (e.pointerType === 'mouse') move(1);
    },
    onPointerLeave(e) {
      if (e.pointerType === 'mouse' && !e.currentTarget.matches(':focus-visible')) move(0);
    },
    onPointerDown(e) {
      if (e.pointerType !== 'mouse') {
        move(1);
        hold.current = window.setTimeout(() => move(0), 660);
      }
    },
    onFocus(e) {
      if (e.currentTarget.matches(':focus-visible')) move(1);
    },
    onBlur() {
      move(0);
    },
  };
  return { mark: <path ref={stroke} d={threshold} />, events };
}

export function Logo() {
  const { mark, events } = useFlowMark();
  return (
    <Link {...events} className="jf-logo" to="/#top" aria-label="J22 Studios home">
      <svg className="j22-symbol" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true">
        {mark}
      </svg>
      <Monogram />
      <span aria-hidden="true">Studios</span>
    </Link>
  );
}

export function StudioSeal() {
  const { mark, events } = useFlowMark();
  return (
    <Link {...events} className="studio-seal" to="/#services" aria-label="Explore our design services">
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <path id="seal-track" d="M70 70m-48 0a48 48 0 1 1 96 0a48 48 0 1 1 -96 0" />
        </defs>
        <circle cx="70" cy="70" r="68" fill="var(--lime)" />
        <g className="seal-ring">
          <text>
            <textPath href="#seal-track" startOffset="15" textLength="98">
              J22 STUDIOS
            </textPath>
            <textPath href="#seal-track" startOffset="135" textLength="160">
              BRAND &amp; WEB DESIGN
            </textPath>
          </text>
          <StudioSpark x={109} y={37} size={10} />
          <StudioSpark x={13} y={60} size={10} />
        </g>
        <g className="seal-mark">
          <g transform="translate(70 70) scale(.63) translate(-60 -56)">{mark}</g>
        </g>
      </svg>
    </Link>
  );
}

export function StudioMascot({ wordmark = false }: { wordmark?: boolean }) {
  const [guides, setGuides] = useState(false);
  return (
    <button
      type="button"
      className="j22-twins"
      aria-pressed={guides}
      aria-label="Show construction lines for the J22 mascot"
      onClick={() => setGuides(!guides)}
      onPointerMove={(event) => {
        const node = event.currentTarget;
        const rect = node.getBoundingClientRect();
        node.style.setProperty('--look-x', ((event.clientX - rect.left) / rect.width - 0.5) * 12 + 'px');
        node.style.setProperty('--look-y', ((event.clientY - rect.top) / rect.height - 0.5) * 10 + 'px');
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty('--look-x');
        event.currentTarget.style.removeProperty('--look-y');
      }}
    >
      <svg viewBox={wordmark ? '-80 0 330 168' : '0 0 232 168'} aria-hidden="true">
        {wordmark && (
          <g fill="currentColor">
            <path d={letterJ} transform="translate(-79 23)" />
            <circle cx="236" cy="113" r="12" />
          </g>
        )}
        {guides && (
          <g stroke="currentColor" strokeWidth="1" fill="none">
            <path
              strokeDasharray="4 4"
              d="M0 23H232 M0 125H232 M0 148H232 M22 0V168 M101 0V168 M131 0V168 M210 0V168"
            />
            <path d="M22 16V5M22 10H210M210 5V16" />
            {[22, 101, 131, 210].map((x) => (
              <rect key={x} x={x - 3} y="20" width="6" height="6" fill="var(--bg)" />
            ))}
          </g>
        )}
        {[22, 131].map((x, i) => (
          <g key={x} transform={'translate(' + x + ' 25)'}>
            <g className={'j22-twin twin-' + i}>
              <path
                d="M23 99V120H12 M55 99V120H66"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="7"
              />
              <path d={two} fill="var(--lime)" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
              <circle cx="45" cy="27" r="22" fill="white" stroke="#111210" strokeWidth="4" />
              <circle className="j22-pupil" cx={i ? 40 : 50} cy="28" r="10" fill="#111210" />
              {guides && (
                <path
                  d="M11 27H79M45 -5V60M-6 90L85 29"
                  fill="none"
                  stroke="#111210"
                  strokeDasharray="4 3"
                  strokeWidth="1.5"
                />
              )}
            </g>
          </g>
        ))}
      </svg>
    </button>
  );
}

export function StudioSpark({ x, y, size = '1em' }: { x?: number; y?: number; size?: number | string }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      {[0, 45, 90, 135].map((angle) => (
        <path key={angle} transform={'rotate(' + angle + ' 20 20)'} d="M17 0h6v40h-6Z" />
      ))}
    </svg>
  );
}
