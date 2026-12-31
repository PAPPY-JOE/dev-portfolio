const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const p = clamp(value);
  return p * p * (3 - 2 * p);
};

// All progress is measured from an untransformed wrapper in the normal document.
export function archFrame(
  progress: number,
  origin: { x: number; y: number; width: number },
  viewport: { width: number; height: number },
) {
  const p = clamp(progress);
  const centre = smooth(p / .47);
  const grow = smooth(p / .58);
  const spread = smooth((p - .48) / .44);
  const { width, height } = viewport;
  const size = Math.min(width * .95, Math.max(origin.width, height * .78));
  const side = origin.width + (size - origin.width) * grow;
  const w = side + (width - side) * spread;
  // A portrait screen has room to reveal more of the photograph below the curved cap.
  const rise = side * .99 + Math.max(0, height * .68 - size * .99) * grow;
  const h = rise + (height - rise) * spread;
  // Move the centre of the window independently from the size of the aperture.
  const x = (width / 2 - origin.x - origin.width / 2) * centre;
  const y = (height / 2 - origin.y - origin.width * .495) * centre;
  return {
    x: x - (w - origin.width) / 2,
    y: y - (h - origin.width * .99) / 2,
    width: w,
    height: h,
    copy: smooth(p / .26),
    controls: smooth(p / .14),
    seal: smooth((p - .26) / .28),
    corners: smooth((p - .58) / .34),
    spread,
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

