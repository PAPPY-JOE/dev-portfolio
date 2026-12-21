const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p); };

// Each project gets a settled interval before the liquid transition starts.
export const dwell = .41;
export const stepHeight = 1.02;
export const lastHold = .38;

export function galleryFrame(top: number, height: number, count: number) {
  const step = Math.max(1, height * stepHeight);
  const cursor = Math.max(0, -top / step);
  const current = Math.min(Math.max(0, count - 1), Math.floor(cursor));
  const fraction = cursor - current;
  const next = current + 1 < count && fraction > dwell ? current + 1 : -1;
  const melt = next >= 0 ? clamp((fraction - dwell) / (1 - dwell)) : 0;
  return {
    current, next, melt,
    active: next >= 0 && melt >= .48 ? next : current,
    enter: ease(1 - top / Math.max(1, height * .75)),
    incomingScale: .82 + .18 * ease(melt / .82),
  };
}

// The two edges share the same irregular lobes so the paint appears to cling
// to the disappearing surface. Wider, weightier drops alternate with narrow
// threads; the highlights follow the silhouette instead of a static texture.
const lands = [0, 88, 214, 285, 470, 569, 646, 801, 894, 1000];
const depths = [96, 218, 75, 156, 272, 81, 177, 112, 207];
const lean = [.35, .56, .42, .58, .41, .64, .44, .53, .37];
function liquidEdge(base: number, strength: number, reverse = false) {
  const chunks = depths.map((_, i) => i);
  if (reverse) chunks.reverse();
  return chunks.map(i => {
    const a = lands[reverse ? i+1 : i], b = lands[reverse ? i : i+1];
    const w = b-a, mid = reverse ? 1-lean[i] : lean[i], d = depths[i]*strength;
    return ` C ${a+w*.19} ${base} ${a+w*(mid-.17)} ${base+d*.03} ${a+w*(mid-.13)} ${base+d*.46} C ${a+w*(mid-.095)} ${base+d*1.11} ${a+w*(mid+.10)} ${base+d*1.11} ${a+w*(mid+.15)} ${base+d*.49} C ${a+w*(mid+.22)} ${base+d*.06} ${b-w*.14} ${base} ${b} ${base}`;
  }).join('');
}

export function galleryLiquid(progress: number) {
  const p = clamp(progress);
  // The leading edge pours down first. The trailing edge remains above the
  // viewport until the film has covered the entire scene, then follows it.
  // Both edges are off screen at the endpoints, so the next scene settles cleanly.
  const pour = clamp(p / .54);
  const drain = clamp((p - .52) / .48);
  const front = -300 + 1180 * ease(pour);
  const back = -360 + 1190 * ease(drain);
  const frontStrength = .44 + .56*Math.sin(Math.PI*pour);
  const backStrength = .32 + .58*Math.sin(Math.PI*drain);
  const rim = `M 0 ${front}${liquidEdge(front, frontStrength)}`;
  const tail = `M 0 ${back}${liquidEdge(back, backStrength)}`;
  return {
    // The outgoing scene recedes under the advancing liquid; the incoming
    // scene is visible through the full translucent sheet before it drains.
    clip: `M 0 ${front-18}${liquidEdge(front-18,frontStrength*.88)} L 1000 1120 H 0 Z`,
    film: `${tail} L 1000 ${front}${liquidEdge(front,frontStrength,true)} Z`,
    rim,
    inner: `M 0 ${front-12}${liquidEdge(front-12,frontStrength*.96)}`,
    tail,
  };
}
