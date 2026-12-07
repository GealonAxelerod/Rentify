# Implementation Plan: Listing Image Upload

## Overview

Five work streams: static files in Program.cs, the backend upload endpoint,
CSS additions, frontend form + table + review panel changes, and mock mode
compatibility. Tasks 1 and 2 are backend-only. Tasks 3–5 are frontend-only.
Task 5 (mock) depends on Task 4 (form state) being done first so the mock
route can be exercised end-to-end in demo mode.

## Tasks

- [x] 1. Enable static file serving in `Program.cs`
  - Open `BackendApi/Program.cs`
  - Add `app.UseStaticFiles();` immediately before the existing `app.UseCors("Web");` call
  - Create the directory `BackendApi/wwwroot/uploads/listings/` so it exists at startup
  - Add `BackendApi/wwwroot/` to `.gitignore` (keep uploads out of source control) but commit a `.gitkeep` inside `wwwroot/uploads/listings/` so the folder exists in the repo
  - _Satisfies: Requirements 2.6_

- [x] 2. Add `POST /api/listings/{id}/images` endpoint to `ListingsController.cs`
  - Inject `IWebHostEnvironment` into `ListingsController` constructor alongside the existing `AppDbContext`
  - Add `[HttpPost("{id}/images")]` action `UploadImages(int id, IFormFileCollection files)` decorated with `[Authorize]` and `[Consumes("multipart/form-data")]`
  - Return `404` when listing `id` is not found
  - Return `400 Bad Request` with message `"No files provided"` when `files` is null or empty
  - For each file: validate MIME type against `image/jpeg`, `image/png`, `image/webp`, `image/gif`; return `400` with the filename if invalid
  - Build save path: `Path.Combine(env.WebRootPath, "uploads", "listings", $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}")`
  - `Directory.CreateDirectory` the target folder (idempotent)
  - Copy file stream to disk with `file.CopyToAsync`
  - Insert `ListingImage` row: `ListingId = id`, `ImageUrl = $"/uploads/listings/{filename}"`, `UploadedAt = DateTime.UtcNow`
  - `SaveChangesAsync()` once after all files processed
  - Return `201 Created` with the list of saved `ListingImage` records
  - _Satisfies: Requirements 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 3. Add image upload CSS to `Rentals.css`
  - Open `frontend/src/pages/customerpages/Rentals.css`
  - Append the following rule groups at the end of the file:
    - `.rentals-img-preview-strip` — flex row, gap 8px, margin-top 6px
    - `.rentals-img-thumb` — 64×64px, object-fit cover, border-radius 6px, border var(--border)
    - `.rentals-img-error` — font-size 12px, color var(--danger)
    - `.rentals-table-thumb` — 44×44px, object-fit cover, border-radius 6px, display block
    - `.rentals-table-thumb-placeholder` — 44×44px flex center, border-radius 6px, background var(--surface-2, #f1f5f9), font-size 20px
    - `.rentals-review-images` — flex wrap, gap 10px, margin 14px 0 6px
    - `.rentals-review-img` — max-width 220px, height 140px, object-fit cover, border-radius 8px
    - `.rentals-review-no-images` — font-size 13px, color var(--ink-4), font-style italic
  - _Satisfies: Requirements 1.2, 3.1, 3.2, 3.3_

- [x] 4. Update `Rentals.jsx` — form upload, table thumbnail, review panel images
  - **State**: add `imageFiles` (array, default `[]`), `imagePreviews` (array, default `[]`), `imageError` (string, default `''`) to component state
  - **`handleImageChange(e)`**: read `e.target.files`; for each file reject if MIME not in `['image/jpeg','image/png','image/webp','image/gif']` or size > 5×1024×1024; call `URL.createObjectURL` on each valid file; set `imagePreviews`; set `imageError` to a message listing rejected filenames or clear it
  - **`uploadImages(listingId)`**: loop over `imageFiles`; for each build a `FormData` with the file appended as `"file"`; call `apiFetch(\`/api/listings/${listingId}/images\`, { method: 'POST', body: formData })` (no Content-Type header — browser sets multipart boundary); if any call fails set `imageError`
  - **`handleAddListing(e)` — updated**: after the existing `apiFetch('/api/admin/items', ...)` call succeeds and returns the new item, extract `id` from the response JSON, call `uploadImages(id)`, then reset `imageFiles`, `imagePreviews`, `imageError` before closing the modal
  - **Form additions**: inside the existing `<form>`, add an `<label>Images</label>` field with `<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={handleImageChange} />`; below it conditionally render `.rentals-img-error` and `.rentals-img-preview-strip` with thumbnails
  - **Row mapping in `fetchItems`**: extend the row array from 5 to 6 elements — append `item.imageUrl || item.images?.[0] || ''` as `row[5]`; update `filteredRows` search to still slice columns 0–3 (not 0–5) to avoid searching image URLs; update the `colSpan` on the empty-row `<td>` from `6` to `7`
  - **Table header**: add `<th>Image</th>` as the first `<th>` in `<thead>`
  - **Table body**: add a leading `<td>` before the mapped columns that renders either `<img className="rentals-table-thumb" src={row[5]} alt={row[1]} />` when `row[5]` is truthy, or `<span className="rentals-table-thumb-placeholder">📷</span>` when not
  - **`handleReview`**: change to store the full item object from the mapped items rather than just the row array; keep backward-compatible fields for the existing review panel paragraphs
  - **Review panel**: add a `.rentals-review-images` section below the existing `<p>` fields that renders all image URLs from `selectedListing.images` as `.rentals-review-img` tags, or `.rentals-review-no-images` text when the array is empty
  - _Satisfies: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 3.1, 3.2, 3.3_

- [x] 5. Add mock API handler for `POST /api/listings/{id}/images` in `api.js`
  - Open `frontend/src/lib/api.js`
  - In `mockApiFetch`, add a handler before the final `return jsonResponse(...)` fallback:
    ```js
    const listingImgMatch = requestUrl.pathname.match(/^\/api\/listings\/(\d+)\/images$/)
    if (listingImgMatch && method === 'POST') {
      return jsonResponse({
        imageId: Date.now(),
        listingId: Number(listingImgMatch[1]),
        imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=300&fit=crop',
        uploadedAt: new Date().toISOString(),
      }, 201)
    }
    ```
  - In the existing `GET /api/admin/items` mock handler, extend the item mapping to pass through `imageUrl` from `item.images?.[0]` so at least item id 1 (Canon EOS R5) shows a thumbnail in the table in demo mode
  - _Satisfies: Requirements 4.1, 4.2_

## Notes

- Tasks 1 and 2 can be executed in parallel with Tasks 3 and 4 — they touch different layers.
- Task 5 depends on Task 4 being complete (the form must call the upload endpoint before the mock is exercised).
- Do not set `Content-Type: multipart/form-data` manually in `apiFetch` calls for the upload — let the browser derive it from the `FormData` body so the boundary is included automatically.
- The `wwwroot` folder is excluded from git via `.gitignore`; only the `.gitkeep` placeholder is committed.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2", "3"] },
    { "id": 1, "tasks": ["4"] },
    { "id": 2, "tasks": ["5"] }
  ]
}
```
