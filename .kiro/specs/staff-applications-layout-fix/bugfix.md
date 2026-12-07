# Bug Analysis

## Introduction

The Admin → Applications page (`AdminStaffApplications.jsx`) renders with no
layout, no card styling, no tabs, and no stat blocks. All visual structure
collapses into a vertical dump of raw text and icons.

The component is written entirely with `rr-*` CSS classes (e.g. `rr-root`,
`rr-summary-cards`, `rr-summary-card`, `rr-tabs-bar`, `rr-request-card`).
Those classes are defined in `AdminRentalRequests.css`, but
`AdminStaffApplications.jsx` **never imports that file**. The component's own
stylesheet (`AdminStaffApplications.css`) only adds the staff-specific
supplementary classes (`rr-app-*`) on top of the shared base — it explicitly
documents this in its header comment:

> _"Page chrome … reuses the rr-* classes from AdminRentalRequests.css —
> this file only adds the staff-specific pieces."_

That shared import was simply left out of the JSX file.

---

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a user navigates to `/admin/applications`, THEN the page renders
    without any card, grid, or tab styling — all content stacks vertically
    as unstyled text.

1.2 WHEN the summary section renders, THEN the four stat blocks (Pending,
    Approved, Rejected, Total) appear as bare text lines with icons dumped
    inline rather than as styled cards.

1.3 WHEN the tab bar renders, THEN "Pending", "Approved", and "Rejected"
    appear as unstyled buttons with no active underline, count pill, or hover
    state.

1.4 WHEN application cards render, THEN they have no border, shadow, padding,
    avatar circle, action-button styles, or left accent stripe.

1.5 WHEN the page is viewed in dark mode, THEN the dark-mode overrides for
    `rr-*` classes (defined in `AdminRentalRequests.css`) are absent, leaving
    the page with broken contrast regardless of theme.

### Expected Behavior (Correct)

2.1 WHEN a user navigates to `/admin/applications`, THEN the page SHALL render
    with the same visual structure as `/admin/rental-requests`: a padded
    `rr-root` container, a page header with a Refresh button, four gradient
    stat cards, a card with a tab bar, and a list of styled application cards.

2.2 WHEN the summary section renders, THEN each stat block SHALL display as
    a gradient card (`rr-sc-pending`, `rr-sc-accepted`, `rr-sc-declined`,
    `rr-sc-total`) with its icon circle, label, and count value.

2.3 WHEN the tab bar renders, THEN the active tab SHALL show the accent
    underline and colour, inactive tabs SHALL show muted text, and each tab
    SHALL have a coloured count pill.

2.4 WHEN application cards render, THEN each card SHALL have its border,
    box-shadow, internal padding, avatar circle, chip row, action buttons,
    and coloured left accent stripe.

2.5 WHEN the page is viewed in dark mode, THEN all `rr-*` dark-mode overrides
    SHALL apply and the page SHALL match the dark palette of other admin pages.

### Unchanged Behavior (Regression Prevention)

3.1 WHEN `AdminRentalRequests.jsx` renders, THEN it SHALL CONTINUE TO display
    all `rr-*` styles exactly as before — adding an import in
    `AdminStaffApplications.jsx` must not alter or remove any existing rules.

3.2 WHEN `AdminStaffApplications.jsx` renders, THEN all staff-specific
    `rr-app-*` classes (code box, email panel, copy button) SHALL CONTINUE TO
    apply correctly from `AdminStaffApplications.css`.

3.3 WHEN the "Staff Code Sent!" and "Approval Email" modals open, THEN they
    SHALL CONTINUE TO display their `rr-app-*` styled content without
    regression.

3.4 WHEN the approve and reject flows execute, THEN they SHALL CONTINUE TO
    function without any JavaScript change — the fix is CSS-import only.
