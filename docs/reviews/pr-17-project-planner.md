# Guided project planner

The quick enquiry form is useful for short messages, but larger projects need a clearer starting brief. This PR adds a dedicated /plan route with five steps: project interests and stage, goals and audience, timing and budget, contact details, and a final review.

- Choose multiple services and describe an existing or early-stage idea.
- Give a timeline and budget in any currency, or indicate that these are still open.
- Edit previous answers, review and copy the completed brief before sending.
- Send through the existing Firebase contact inbox in production; preview submissions are simulated and never persisted.
- Inherit the existing visual language, theme preference, keyboard navigation and responsive layout.
- Turn the homepage contact section into two clear paths: Start a project (guided brief) and Say hello (expandable quick message for introductions, collaboration and general enquiries).
- Link each service directly to the planner with that service preselected, with a prominent general planner CTA below the services list.
- Connect the existing header and floating contact links to the contact choices, and offer direct quick-message links from About, FAQs and the planner.
- Retain the signature paint pour and left-to-right scroll entrance; add a short contact glide for direct navigation and a subtle quick-form reveal, with reduced-motion and keyboard-focus support.
- Add planner entry points from the approach section, footer, work archive and case studies.
- Add route-specific page and social metadata.

No new infrastructure or dependencies. The existing inbox and prelaunch project protection are preserved; quick messages use a shorter form in the same inbox.

## Validation

- TypeScript type check and production build
- Planner validation, preselected services, brief formatting and route metadata
- Existing work archive, gallery and forthcoming-project regression checks
- Scroll-scene geometry regression check
