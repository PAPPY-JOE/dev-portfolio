# Selected Work: full-screen liquid showcase

Date: 21 December 2026

Alternative to PR #10, based on its exact commit. The original two-column motion study stays available on its separate branch.

The wide-screen, fine-pointer experience is a single sticky viewport containing the forthcoming anonymous teaser and each matching released project. Normal vertical scroll drives a settled presentation, then an asymmetric pearlescent liquid mask across the entire scene with the next composition growing behind it. The first project grows as it enters; each subsequent project grows during the transition. The last project releases back into normal page flow. No wheel interception, autoplay, WebGL or extra dependencies. The contact and paint-pour changes from PR #10 are preserved.

The desktop showcase has a project counter and previous, next, browse-list and skip controls. Filtering occurs before the gallery. Small screens, touch input, short viewports and reduced motion render ordinary project cards with no sticky or melt behavior. The same case study and external links are used; the anonymous teaser still has no link or client-identifying information.

Validation: TypeScript, production Vite build, focused ESLint, gallery progression and liquid geometry checks, and the existing forthcoming-project privacy regression passed. For visual review: scroll slowly through the gallery, reverse direction, test next/previous, list view and the existing contact section. Review light/dark and mobile.
