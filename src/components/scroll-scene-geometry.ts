const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const p = clamp(value);
  return p * p * (3 - 2 * p);
};

// All progress is measured from an untransformed wrapper in the normal document.
export function archProgress(top: number, height: number, scroll: number, viewport: number) {
  // On a stacked layout let the reel come into view before opening the arch.
  const start = Math.min(top + scroll, viewport * .45);
  // Complete the lift while the foreground is still visible above the ribbon.
  const progress = clamp((start - top) / Math.max(1, start + height * .16));
  return {
    drift: 1 - (1 - progress) ** 2,
    opening: smooth((progress - .25) / .35),
    lift: smooth((progress - .6) / .25),
  };
}

export function projectProgress(top: number, height: number, viewport: number) {
  return {
    enter: smooth((viewport * 1.06 - (top + height * .5)) / (viewport * .53)),
    melt: smooth((viewport * .43 - (top + height * .5)) / (viewport * .38)),
  };
}

export function contactProgress(top: number, viewport: number) {
  return smooth((viewport * .94 - top) / (viewport * .68));
}

// A handful of broad, rounded drips, alternating in length like falling wet resin.
// Coordinates are shared by the image clip and the translucent paint ribbon.
const stops = [0, 125, 260, 395, 542, 687, 825, 1000];
const lengths = [72, 148, 94, 182, 76, 135, 108];
function edge(base: number, strength: number, reverse = false) {
  const indices = lengths.map((_, i) => i);
  if (reverse) indices.reverse();
  let d = '';
  for (const i of indices) {
    const a = stops[reverse ? i + 1 : i], b = stops[reverse ? i : i + 1];
    const w = b - a, depth = lengths[i] * strength;
    d += ` C ${a + w * .23} ${base} ${a + w * .26} ${base + depth * .11} ${a + w * .32} ${base + depth * .49}`;
    d += ` C ${a + w * .37} ${base + depth * 1.13} ${a + w * .63} ${base + depth * 1.13} ${a + w * .68} ${base + depth * .49}`;
    d += ` C ${a + w * .74} ${base + depth * .11} ${a + w * .77} ${base} ${b} ${base}`;
  }
  return d;
}

export function meltPaths(progress: number) {
  const p = clamp(progress);
  const base = -220 + p * 920;
  const strength = .38 + .62 * Math.sin(p * Math.PI);
  const clipBase = base - 28;
  return {
    // Unpainted artwork is left below the falling, irregular edge.
    clip: `M 0 ${clipBase}${edge(clipBase, strength * .72)} L 1000 720 H 0 Z`,
    ribbon: `M 0 ${base - 62}${edge(base - 62, strength * .34)} L 1000 ${base}${edge(base, strength, true)} Z`,
    rim: `M 0 ${base}${edge(base, strength)}`,
  };
}

