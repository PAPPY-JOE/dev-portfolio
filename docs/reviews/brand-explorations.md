# Joseph Fatoye — personal brand design explorations

Date: 20 December 2026

Four alternatives for a more commercially useful portfolio that combines independent creative practice, engineering and product development. Each is a separate responsive static homepage, using the existing portfolio's genuine portrait and project screenshots. No external design builder or new dependencies are required. Existing portfolio and admin routes, Firebase content and contact workflow remain unchanged.

| Direction | Design reference | Key idea |
|---|---|---|
| Independent Studio | Stella the Studio (stellathestudio.com) | Expressive art direction, strong colour, friendly positioning and clear services |
| Quiet Craftsman | Janel Lucia (janellucia.com) | Refined editorial typography, photographs, restraint and confidence |
| Creative Engineer | Sam O'Keeffe (okeeffesam.com), Rauno Freiberg (rauno.me) | Product interfaces, engineering clarity and interaction precision |
| Modern Renaissance | House of van Schneider (vanschneider.com) | Personal identity connecting client projects, independent ventures and research |

Review at `/explorations/index.html`. The footer comparison bar links all four homepage studies. Each supports section navigation and real project links, email contact, responsive layouts and reduced motion. No demo contact submission, no duplicated CMS data writes. AAO was initially held out during client review; at Joseph’s request the combined preview now features the project and links to its public website. Confirm client approval before presenting a detailed case study or merging the redesigned portfolio.

## Decision requested

Compare the personality of the landing page, strength of the project presentation, commercial clarity, and comfort on a phone. Select a direction (or two to combine), then refine the chosen direction in the existing React application. Keep the portfolio URL and existing content controls.

## Selected direction: Creative Engineer × Independent Studio

Joseph ranked 03 first and 01 second. The new `/explorations/combined.html` is the proposed foundation: retain the dark technical palette, lime accent, bold type and product-led hero; add expressive typography, personal photography, a lighter services section and a dedicated engineering/research section. The original four remain accessible. The supplied portraits are used as design assets; the robotics scene is identified as illustrative and is not evidence of a specific lab or event. Use the existing production application for the final implementation after review, followed by dedicated motion refinement (typography reveals, interaction timing, project transitions and reduced-motion support).

The brand service also covers discovery, positioning, identity, digital presence and content strategy. A separate personal-brand growth case study can document the process and measured results once its subject approves publication.

## Refinement after review

Feature Anu Awotunde as the lead client project using the existing AAO social-share artwork and a direct website link. The hero now has a fully visible Valet device alongside project context, with bounded dimensions and overflow protection. The engineering section uses its own dark surface and legible type; the comparison controls move to the end of the page so they do not obscure the content. Original explorations remain available.

Replaced the repeated hoodie portrait in the About section with an illustrative AI-assisted workstation portrait, using Joseph’s supplied images as the identity reference. Kept the original larger portrait and overlapping composition.

Refined the workstation study into an unoccupied, photorealistic desk scene with restrained creative lighting, headphones and an open journal. It is an illustrative workspace concept rather than a photograph of Joseph’s actual office.

## Studio interaction and content pass

MadeByShape is the reference for the studio-like pacing, visual variation, contextual pointer, colour-mode control and clear project enquiry journey. The combined direction retains its own typography, colours, existing work and independent-engineer positioning. Added an animated headline and strip, section reveals, project filters, intentionally tilted portrait and workspace studies, service scope tags, a four-step process, common questions, a structured footer and a light/dark toggle with persistent preference. Motion is progressive and respects reduced-motion and touch settings.

The project enquiry form includes service selection (prefilled from the service links), name, email, optional organisation and timeline, and a project description. Review mode validates the form and shows a local confirmation without transmitting or retaining enquiry details. The eventual React implementation should connect this design to the existing contact workflow. The production site is unaffected by this design review PR.


## Approved direction: React implementation

The approved design now renders at the application’s root route, using its existing React, TypeScript, Vite and Firebase architecture. Narrow screens show the two headline phrases on separate lines. The theme preference, project filters, service selection, FAQs and baseline motion are implemented in React. The original prototypes remain available as a comparison archive.

Published projects and their existing detailed notes, education, experience, technical skills and social links are preserved through the content provider. Known old default copy and portraits are mapped to the approved content on read; bespoke CMS edits and unpublished projects are preserved, and no database migration is executed. AAO is included as a seeded project and can be unpublished through the existing project editor. The enquiry form captures the service, organisation and timeline in the existing message field so the Firebase schema and authenticated admin inbox stay compatible. Deploy previews validate locally without writing messages; the live homepage sends messages via the existing Firebase service. The existing login and admin routes are retained.

Review the root Netlify preview before merging. A dedicated animation pass will follow separately.


## Motion PR: liquid colour transition

Explore a single scroll-linked SVG paint transition into the lime contact section. The irregular edge descends over the viewport as the visitor scrolls, then joins the contact surface. It uses an ordinary document-flow section and a sticky visual stage, with an intersection-aware animation frame and no scroll interception. Reduced-motion visitors skip the decorative stage entirely. The same lime is used in both colour modes. No added dependencies, network requests or production data changes.


### Motion refinement after review

Joseph approved the liquid-paint concept and noted that the portrait and desk photos occupied too much vertical space. Corrected the erroneous root-level collage selectors in `studio.css` and restored a compact pinned composition: up to 440px overall, with the portrait and desk overlapping proportionally; down to 300px overall on phones. The portrait stays on the left and the related introduction on the right where space allows.

Added a circular theme reveal using native view transitions with an immediate fallback, a curtain opening over project imagery as cards enter the viewport, a pointer-responsive light on the Valet device, a four-step progress line and responsive service-row highlights. These effects use React and CSS plus native browser APIs, respect reduced motion, and leave the reviewed liquid transition intact.

### Studio signature motion and case-study experience

The sticky header slides away on sustained downward scrolling and returns on upward scrolling, with keyboard focus always taking precedence. The short "Joseph." opening plays once per session, bypassing anchored visits and reduced motion. Project imagery gets a more visible lime curtain sweep when meaningfully in view; the four process cards now animate their icons and top rules at all screen sizes. Both replay on re-entry without hiding content before intersection. The headline responds subtly to pointer movement on fine-pointer devices. The existing theme reveal, service interactions and paint transition remain intact.

Selecting a project enters a full-screen case study with a color wipe, project-specific artwork, documented role, challenge, decisions and outcome where available. Visitors can still visit the external project directly. The native dialog manages keyboard focus, Escape and return to the original scroll position. AAO uses the published portfolio summary and scope without invented outcomes. Footer links now include Instagram alongside LinkedIn and GitHub with labeled icons.

The contact form uses normal "Send enquiry" wording. A live production host sends through the existing Firebase message service, while deploy previews explicitly identify test mode and do not retain messages. A basic honeypot and required-field checks supplement the original validation. Verify the live message path after the approved production deploy.

Creative playground direction (future, separate route): a small collection of real interactive experiments, beginning with a controllable liquid-color surface, a magnetic typography experiment and an interactive perception visualization. Each would have a concise build note; the homepage remains focused on helping visitors understand and commission work.
