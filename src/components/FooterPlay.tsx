import { useRef, useState, type PointerEvent } from 'react';
import { letterJ, two } from './studioGlyphs';
import { StudioSpark } from './StudioBrand';
import './footer-play.css';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function FooterPlay() {
  const [taps, setTaps] = useState(0);
  const twins = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  function look(event: PointerEvent<HTMLDivElement>) {
    if (reduced() || event.pointerType === 'touch') return;
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--gaze-x', ((event.clientX - rect.x) / rect.width) * 16 - 8 + 'px');
    node.style.setProperty('--gaze-y', ((event.clientY - rect.y) / rect.height) * 14 - 7 + 'px');
  }

  function bounce() {
    setTaps((value) => (value % 22) + 1);
    if (reduced()) return;
    twins.current?.querySelectorAll('.foot-glyph').forEach((glyph, i) => {
      glyph.getAnimations().forEach((a) => a.cancel());
      glyph.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.06,.86)', offset: 0.16 },
          {
            transform: 'translateY(-15%) rotate(' + (i === 1 ? '-6' : '5') + 'deg) scale(.94,1.06)',
            offset: 0.46,
          },
          { transform: 'scale(1.05,.91)', offset: 0.78 },
          { transform: 'scale(1)' },
        ],
        { duration: 610, delay: i * 75, easing: 'ease-in-out' }
      );
    });
  }

  function stretch(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || event.pointerId !== start.id) return;
    const el = event.currentTarget;
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y;
    const limit = el.offsetWidth * 0.17;
    const x = limit * Math.tanh(dx / limit),
      y = limit * Math.tanh(dy / limit);
    el.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (x / limit) * 10 + 'deg)';
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    const el = event.currentTarget;
    el.style.removeProperty('transform');
    el.removeAttribute('data-grabbed');
  }

  return (
    <div
      className="foot-play"
      ref={twins}
      onPointerMove={look}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty('--gaze-x');
        e.currentTarget.style.removeProperty('--gaze-y');
      }}
    >
      <div className="foot-hint">
        <span aria-live="polite">
          {taps === 0 ? 'Tap the 2s' : taps === 22 ? 'You found 22!' : taps + ' / 22'}
        </span>
        <svg
          viewBox="0 0 63 38"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 5C6 31 39 32 34 12C31 2 16 9 25 21Q35 35 60 22M49 20L61 21L55 33" />
        </svg>
      </div>
      <svg className="foot-glyph" viewBox="0 -2 79 104" aria-hidden="true">
        <path d={letterJ} />
      </svg>
      {['left', 'right'].map((name, i) => (
        <button
          type="button"
          key={name}
          aria-label={'Bounce the ' + name + ' 2'}
          onClick={bounce}
          onPointerDown={(event) => {
            if (reduced() || !event.isPrimary || event.button !== 0 || drag.current) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.setAttribute('data-grabbed', '');
          }}
          onPointerMove={stretch}
          onLostPointerCapture={release}
          onPointerCancel={release}
        >
          <svg className="foot-glyph" viewBox="0 -2 79 104" aria-hidden="true">
            <path d={two} />
            <g className="foot-eye">
              <circle cx="45" cy="26" r="18.8" fill="#fafaf7" stroke="#141512" strokeWidth="1.3" />
              <g className="foot-pupil">
                <circle cx={i ? 43 : 47} cy="26" r="9.5" fill="#141512" />
                <circle cx={i ? 46 : 50} cy="22" r="2.3" fill="white" />
              </g>
            </g>
          </svg>
        </button>
      ))}
      {taps === 22 && (
        <div className="foot-confetti" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <span
              key={i}
              style={{ left: ((i + 0.5) * 100) / 22 + '%', animationDelay: ((i * 7) % 11) * 0.045 + 's' }}
            >
              {i % 2 ? <StudioSpark /> : '2'}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
