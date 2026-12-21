# Portfolio motion study: liquid project exits and contact arrival

Date: 21 December 2026

## Intent

Make the selected-work imagery feel as if it grows into the viewport, pauses at natural size, and dissolves into glossy translucent resin as the next project comes into view. Preserve the two-column layout, project descriptions, filters, case studies and links. Keep the existing signature paint pour, then carry the contact content in from the left while continuing normal vertical scrolling.

## Design decisions

- Desktop with a fine pointer: scroll-linked artwork expansion from 72% to 100%, a full-size interval around the viewport centre, then an organic SVG clip with a translucent lime/pearl/mint gradient ribbon, reflective rim and tiny flecks. No WebGL, videos or new dependencies.
- Phones, touch devices and short viewports: 94% to 100% expansion without the melt, preserving the full project artwork and natural browsing. Contact travel is 24px rather than a large horizontal movement.
- Reduced motion: normal static artwork and contact layout. Keyboard focus restores project artwork and the contact panel; direct contact anchor navigation immediately restores its settled layout.
- Scroll updates use requestAnimationFrame and IntersectionObserver; there is no scroll locking or extra scroll runway. The form and privacy controls retain their existing behavior.

## Validation

- Production build and TypeScript check on a reconstructed checkout of the main source.
- Focused lint on the new scene code and geometry regression tests.
- Geometry checks across desktop/mobile viewport sizes, including bounded progress, full-size midpoint, monotonic movement, and valid SVG path coordinates.
- Existing forthcoming-project privacy regression passed. The older portfolio test already expects the obsolete “Software Engineer” hero title; it fails on the unchanged content baseline, outside this motion change.
- Visual quality, scroll feel, browser SVG clipping, keyboard navigation, filters, and contact layout should be reviewed in the deploy preview. The local browser executable was unavailable.

## Review

Recommended: scroll slowly through Selected Work at 100% zoom, then faster and in reverse. Check light and dark mode. Compare at approximately 1440 × 900 and 390 × 844; try contact links, keyboard navigation and reduced motion. This is an experimental PR; merge after visual approval.
