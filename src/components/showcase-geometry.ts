const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p); };

// Each project gets a settled interval before the liquid transition starts.
export const dwell = .47;
export const stepHeight = .88;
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
    active: next >= 0 && melt >= .72 ? next : current,
    enter: ease(1 - top / Math.max(1, height * .75)),
    incomingScale: .82 + .18 * ease(melt),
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
  const base = -300+p*1110;
  const strength = .44 + .56*Math.sin(Math.PI*p);
  const rim = `M 0 ${base}${liquidEdge(base, strength)}`;
  const top = base - 94;
  // A translucent film overlaps the unmasked scene; deeper liquid sits in
  // the lobes below it, with the outgoing project still visible through it.
  return {
    clip: `M 0 ${base-44}${liquidEdge(base-44,strength*.82)} L 1000 860 H 0 Z`,
    film: `M 0 ${top}${liquidEdge(top,strength*.32)} L 1000 ${base}${liquidEdge(base,strength,true)} Z`,
    rim,
    inner: `M 0 ${base-10}${liquidEdge(base-10,strength*.95)}`,
  };
}
