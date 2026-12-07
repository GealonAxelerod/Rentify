# Implementation Plan: Staff Applications Layout Fix

## Overview

One line change — add a missing CSS import — then verify visually across
light/dark mode and confirm no regressions on adjacent pages and modals.

## Tasks

- [x] 1. Add the missing CSS import to `AdminStaffApplications.jsx`
  - Open `src/pages/adminpages/AdminStaffApplications.jsx`
  - Add `import './AdminRentalRequests.css'` on the line immediately before
    the existing `import './AdminStaffApplications.css'` line
  - Save the file
  - _Fixes: Bug Analysis 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 2. Smoke-test the fix in light mode
  - Start the dev server and navigate to `/admin/applications`
  - Verify the four stat cards render as gradient tiles with icon circles and
    bold count values (Expected Behavior 2.1, 2.2)
  - Verify the tab bar shows the accent underline on the active tab, count
    pills, and hover effects (Expected Behavior 2.3)
  - Verify at least one application card shows border, shadow, avatar circle,
    chips, and styled action buttons (Expected Behavior 2.4)
  - _Validates: Bug Analysis 2.1–2.4_

- [x] 3. Smoke-test dark mode
  - Toggle to dark mode and confirm the Applications page uses the dark
    palette matching other admin pages (Expected Behavior 2.5)
  - _Validates: Bug Analysis 2.5_

- [x] 4. Regression — Rental Requests page
  - Navigate to `/admin/rental-requests` and confirm all `rr-*` styles display
    identically to before the fix (Unchanged Behavior 3.1)

- [x] 5. Regression — Staff-specific modals
  - Approve a pending application to trigger the "Staff Code Sent!" modal and
    confirm `rr-app-code-panel`, `rr-app-code-box`, and `rr-app-view-email`
    styles are intact (Unchanged Behavior 3.2, 3.3)
  - Open the approval email view and confirm `rr-app-email-*` styles render
    correctly (Unchanged Behavior 3.3)

## Notes

Task 1 is the only code change. Tasks 2–5 are verification steps that can
be done in any order after Task 1 is applied. The fix carries no JavaScript
changes and therefore cannot affect the approve/reject business logic.
