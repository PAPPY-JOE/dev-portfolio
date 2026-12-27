import { useState } from 'react';

const two =
  'M0 36C0 13 16 -2 40 -2C65 -2 79 11 79 31C79 47 69 57 58 64L39 76H79V100H0V81C0 73 4 67 13 61L41 42C48 37 51 34 51 29C51 23 46 20 40 20C32 20 28 26 28 36Z';

export function Monogram() {
  return (
    <svg aria-hidden="true" viewBox="0 -2 245 104" className="j22-type" fill="currentColor">
      <path d="M47 0H77V62C77 88 61 102 38 102C14 102 0 87 0 64V56H28V65Q28 77 38 77Q47 77 47 65Z" />
      <path transform="translate(82)" d={two} />
      <path transform="translate(166)" d={two} />
    </svg>
  );
}

export function StudioMascot() {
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
      <svg viewBox="0 0 232 168" aria-hidden="true">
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
