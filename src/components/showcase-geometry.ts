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
    incomingScale: .86 + .14 * ease(melt / .82),
  };
}

// A single liquid silhouette reveals the incoming project without tinting
// either scene. Wider, weightier drops alternate with narrow threads.
const lands = [0, 88, 214, 285, 470, 569, 646, 801, 894, 1000];
const depths = [96, 218, 75, 156, 272, 81, 177, 112, 207];
const lean = [.35, .56, .42, .58, .41, .64, .44, .53, .37];
function liquidEdge(base: number, strength: number) {
  return depths.map((depth, i) => {
    const a = lands[i], b = lands[i+1];
    const w = b-a, mid = lean[i], d = depth*strength;
    return ` C ${a+w*.19} ${base} ${a+w*(mid-.17)} ${base+d*.03} ${a+w*(mid-.13)} ${base+d*.46} C ${a+w*(mid-.095)} ${base+d*1.11} ${a+w*(mid+.10)} ${base+d*1.11} ${a+w*(mid+.15)} ${base+d*.49} C ${a+w*(mid+.22)} ${base+d*.06} ${b-w*.14} ${base} ${b} ${base}`;
  }).join('');
}

export function galleryLiquid(progress: number) {
  const p = clamp(progress);
  // Begin with the edge at the top of the scene, so the new project is
  // revealed as soon as the viewer scrolls into the transition. The entire
  // incoming scene is rendered unobscured behind this single moving mask.
  const front = -1 + 622 * (.72*p + .28*ease(p));
  const strength = Math.sin(Math.PI*p) * (.72 + .28*p);
  return {
    clip: `M 0 ${front}${liquidEdge(front,strength)} L 1000 1120 H 0 Z`,
  };
}
