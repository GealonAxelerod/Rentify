# Design Document

## Overview

The entire visual regression on the Applications page is caused by a single
missing CSS import. `AdminStaffApplications.jsx` uses `rr-*` classes defined
in `AdminRentalRequests.css`, but only imports its own supplementary
stylesheet (`AdminStaffApplications.css`). Adding the missing import restores
full styling with zero risk — no HTML structure, no logic, and no existing
rules change.

## Bug Details

Navigating to `/admin/applications` renders a completely unstyled page. The
four stat blocks (Pending, Approved, Rejected, Total Applications) appear as
raw stacked text. The tab bar ("Pending / Approved / Rejected") shows as
plain buttons with no underline, count pills, or hover effects. Application
cards have no border, shadow, padding, avatar circle, or left accent stripe.
Dark-mode overrides are also absent because they live in the same missing file.

The visual result matches the screenshot provided: icons are dumped inline
next to labels, counts appear as plain numbers beneath them, and the entire
content is an unstyled vertical list.

## Expected Behavior

The Applications page should look identical in structure to the Rental
Requests page (`/admin/rental-requests`): a padded container with a page
header, four gradient stat cards, a main card containing a tab bar and a list
of styled application cards. Approve/Reject buttons, avatar circles, status
badges, count pills, and all dark-mode variants should render correctly.

## Hypothesized Root Cause

`AdminStaffApplications.jsx` imports only `'./AdminStaffApplications.css'`.
That file's own header comment explicitly states:

> _"Page chrome … reuses the rr-* classes from AdminRentalRequests.css —
> this file only adds the staff-specific pieces."_

The import of `AdminRentalRequests.css` — the file that defines every `rr-*`
class used by the component — was never added to the JSX file. Because Vite
processes CSS on a per-import basis, those class definitions are simply absent
from the Applications page's style bundle.

## Fix Implementation

Add one import line to `AdminStaffApplications.jsx`, immediately before the
existing supplementary-stylesheet import:

```jsx
// Before (line ~17 in AdminStaffApplications.jsx):
import './AdminStaffApplications.css'

// After:
import './AdminRentalRequests.css'
import './AdminStaffApplications.css'
```

No other files change. Vite deduplicates CSS: when both
`AdminRentalRequests.jsx` and `AdminStaffApplications.jsx` import the same
file, the browser receives the rules only once.

## Architecture

```mermaid
graph LR
    A[AdminStaffApplications.jsx] -->|import| B[AdminRentalRequests.css]
    A -->|import| C[AdminStaffApplications.css]
    D[AdminRentalRequests.jsx]   -->|import| B
```

## Components and Interfaces

Only one file changes:

| File | Change |
|------|--------|
| `src/pages/adminpages/AdminStaffApplications.jsx` | Add `import './AdminRentalRequests.css'` before the existing `import './AdminStaffApplications.css'` |

## Data Models

No data model changes. This is a presentation-layer fix only.

## Error Handling

No new error paths are introduced. The fix cannot break the approve/reject
flows because it touches only CSS imports.

## Testing Strategy

This is a pure CSS-import fix; the most suitable test strategy is **visual /
smoke testing** rather than property-based tests:

1. **Exploration (unfixed):** Navigate to `/admin/applications` and confirm
   the broken layout (defect clauses 1.1–1.5 in `bugfix.md`).
2. **Fix verification:** Apply the import, reload, and confirm the page
   matches expected-behavior clauses 2.1–2.5 in both light and dark mode.
3. **Regression — Rental Requests:** Navigate to `/admin/rental-requests` and
   confirm it continues to display correctly (preservation clause 3.1).
4. **Modal regression:** Trigger "Staff Code Sent!" and "Approval Email"
   modals and confirm `rr-app-*` styles are intact (clauses 3.2–3.3).

## Glossary

| Term | Definition |
|------|------------|
| `rr-*` classes | CSS utility classes prefixed `rr-` defined in `AdminRentalRequests.css` and shared across admin pages |
| `rr-app-*` classes | Staff-application-specific supplementary classes defined in `AdminStaffApplications.css` |
| Vite CSS deduplication | Vite injects an imported stylesheet once per unique path, regardless of how many JS modules import it |
