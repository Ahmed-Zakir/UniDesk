# UniDesk UI audit

The production build was exercised in headless Edge with temporary browser profiles, fixture data, and a simulated Open Library failure. Both themes passed the document overflow check at 375, 768, 1280, and 1440 CSS pixels. Wide tables scroll within the dashboard panel.

## Component state matrix

Each row describes the intended state behavior. Static containers have no pressed or disabled state. Loading, failure, and empty feedback belong to the data region unless an individual control owns that operation.

| Component | Default, hover and active | Keyboard focus | Disabled | Loading, error and empty |
| --- | --- | --- | --- | --- |
| Buttons and preview triggers | Token colors, hover treatment, pressed inset | Offset ring | Muted native disabled controls | Parent section handles requests and feedback |
| Inputs and selects | Bordered surface, stronger hover border, accent on focus | Explicit label and ring | Muted style | Placeholder or default choice, field errors, draft feedback |
| Resource cards | Hairline surface, hover elevation, enrollment status | Focus within and individual action rings | Actions own availability | Skeleton, monogram fallback, retry banner, clear search |
| Sidebar and navigation | Active route pill and hover feedback | Labeled links and controls | All student routes available | Unknown routes link back to Explore |
| Course table | Sticky headers, direction indicator and row highlights | Sort buttons and scrollable region | Pagination limits | No enrollments and no filter matches have separate messages |
| Dialogs and drawers | Backdrop, close control and selected result | Native modal containment, Escape and opener restoration | Background inert while open | Preview skeleton, unavailable description, no search matches |
| Course tabs and modules | Selected tab, expanded section and checked tasks | Arrow keys, Home, End and labeled checkboxes | Available for self-study | Description skeleton, missing metadata and fetch error |

## Repeat the checks

1. Run `npm run lint`, `npm run build`, and `npm run preview`. Use an isolated profile with at least nine enrollments, a dated note, and an empty profile for comparison.
2. At each width and theme, open Explore, Dashboard, all three course tabs and an unknown route. Compare document scroll width with client width. Switch course views and densities. Check horizontal scrolling within the table and sticky headings.
3. Open the menu, palette and preview with the keyboard. Press Escape and check that focus returns to the opener. Check form labels, blank submissions, disabled pagination, search with no matches, and an interrupted catalog request.
4. Switch themes while controls are visible. Check text against its rendered surface and inspect the focus outline. Enable reduced motion and confirm skeletons stop shimmering.

## Verification limits

The browser checks sampled rendered text colors against opaque backgrounds. Hover, pressed and focus-visible states were forced on the catalog and dashboard table at 1280px in both themes. Reduced motion was emulated for the dark-theme runs. External fonts and live API calls were excluded. These checks do not constitute WCAG certification or screen-reader and physical-device testing.
