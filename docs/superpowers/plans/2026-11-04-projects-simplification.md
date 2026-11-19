# Projects Simplification Implementation Plan

> **For agentic workers:** Execute the authorized changes inline in this session.

**Goal:** Simplify Persona homepage Projects and preview locally.

**Architecture:** Preserve shared content and original routes. Remove redundant markup in the existing Persona card transform and edit component-owned CSS.

**Tech Stack:** Existing static HTML, CSS and JavaScript renderer.

**Spec:** User-approved first-round list in this chat, 2026-11-04.

## Global Constraints

- Only Persona Projects; preserve Skills, Contact, original routes and palette values.
- Preserve Play stickers, project information and links, filtering and live count announcements.
- Local preview only; no commit, push or deployment.

## Review Focus

- Card metadata must retain its association when FILE labels disappear.
- Technology labels must wrap without clipping on phones.
- Hover and keyboard focus must remain legible on the selected filter.
- Count remains available to assistive technology while visually hidden.
- Original output and palette must match baseline hashes.

### Task 1: Simplify Persona Projects

- [x] Modify `templates/persona/redesign.mjs`: strip FILE tags while inserting metadata; omit the redundant follower technology label only in Persona output.
- [x] Modify `assets/themes/persona/project-cards.css`, `redesign.css`, `section-backgrounds.css`: remove panel shadows/movement, chip fills and field stripes; display technologies as separated text.
- [x] Modify `assets/themes/persona/project-categories.css`: transparent bar and idle buttons, black/yellow selected button, visible focus, visually hidden live count.
- [x] Run existing `npm test` and `npm run build`; compare original/palette hashes.
- [x] Serve `_site` on localhost, inspect desktop and mobile, verify filtering and focus, then update HANDOFF.

## Execution decisions

The user already approved scope and asked for implementation and localhost preview. Continue without another approval gate. Existing tests plus browser checks cover this reversible visual change; no new implementation-mirroring tests or separate agent workflow.

**Result:** 192 tests pass; production build succeeds; original/token hashes unchanged. Browser checks at 1280×720 and 390×844 pass. Preview: http://localhost:8026/#projects.

### Follow-up: Summary-only card content (authorized 2026-11-04)

- [x] Remove role/date rows and standalone technologies; highlight three existing phrases per summary.
- [x] Preserve both game entry points; shorten buttons to Play and repository labels to Source.
- [x] Present collaborator credits as plain text below the summary.
- [x] Update affected existing test; 192 tests, build, original/token hashes and desktop/mobile preview pass.

### Follow-up: Stable preview framing and compact layout (authorized 2026-11-04)

- [ ] Fix all Persona project media frames to 4:3 with contained full source imagery; remove viewport-height overrides.
- [ ] Use consistent desktop image/copy rows, content-height centered panels and links following the summary; stack on mobile.
- [ ] Run tests/build and check resize framing, filtering, desktop/mobile screenshots and original/token hashes.
