# Guided project planner

The quick enquiry form is useful for short messages, but larger projects need a clearer starting brief. This PR adds a dedicated /plan route with five steps: project interests and stage, goals and audience, timing and budget, contact details, and a final review.

- Choose multiple services and describe an existing or early-stage idea.
- Give a timeline and budget in any currency, or indicate that these are still open.
- Edit previous answers, review and copy the completed brief before sending.
- Send through the existing Firebase contact inbox in production; preview submissions are simulated and never persisted.
- Inherit the existing visual language, theme preference, keyboard navigation and responsive layout.
- Add entry points from the homepage contact area, approach section, footer, archive and case studies.
- Add route-specific page and social metadata.

No new infrastructure or dependencies. The existing quick form, contact schema and prelaunch project protection are preserved.

## Validation

- TypeScript type check and production build
- Planner validation, brief formatting and route metadata
- Existing work archive, gallery and forthcoming-project regression checks
