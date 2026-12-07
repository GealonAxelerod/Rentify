# Design Document

## Overview

This feature adds image upload to the "Add New Listing" modal in
`Rentals.jsx`, a new `POST /api/listings/{id}/images` backend endpoint, image
display in the listings table and review panel, and mock-mode compatibility.

The backend stores files on disk under `wwwroot/uploads/listings/` and serves
them as static files. The frontend uploads images after the listing is created,
using the returned listing ID. Demo mode intercepts the upload call in the
existing `mockApiFetch` switch and returns a synthetic `ListingImage` object.

---

## Architecture

```mermaid
sequenceDiagram
    actor Staff
    participant Rentals.jsx
    participant api.js (mock or real)
    participant ListingsController
    participant wwwroot/uploads

    Staff->>Rentals.jsx: Fill form + pick images
    Rentals.jsx->>api.js: POST /api/admin/items (create listing)
    api.js-->>Rentals.jsx: { id, ... }
    loop each image file
        Rentals.jsx->>api.js: POST /api/listings/{id}/images (multipart)
        api.js->>ListingsController: IFormFile upload
        ListingsController->>wwwroot/uploads: Save file (GUID filename)
        ListingsController-->>api.js: 201 ListingImage
        api.js-->>Rentals.jsx: ListingImage { imageUrl }
    end
    Rentals.jsx->>Rentals.jsx: fetchItems() — refresh table
```

---

## Components and Interfaces

### 1. Frontend — `Rentals.jsx`

**State additions**
```js
const [imageFiles, setImageFiles]       = useState([])   // File[] selected by user
const [imagePreviews, setImagePreviews] = useState([])   // string[] object URLs
const [imageError, setImageError]       = useState('')   // validation message
```

**`handleImageChange(e)`** — called on `<input type="file">` change:
- Reads `e.target.files`, filters by MIME type and size (≤ 5 MB).
- Calls `URL.createObjectURL` for each valid file, sets `imagePreviews`.
- Sets `imageError` if any file was rejected.

**`uploadImages(listingId)`** — called after the listing POST succeeds:
- Loops over `imageFiles`, sends one `FormData` request per file to
  `POST /api/listings/{listingId}/images`.
- Runs in sequence (simple loop, no Promise.all needed for this volume).

**`handleAddListing(e)` — updated flow**:
1. POST to `/api/admin/items` → get `id`.
2. Call `uploadImages(id)`.
3. Reset `imageFiles`, `imagePreviews`, `imageError`.
4. Close modal, call `fetchItems()`.

**Form additions** (inside the existing `<form>`):
```jsx
<label>Images <span style={{fontWeight:400,color:'var(--ink-3)'}}>optional</span></label>
<input
  type="file"
  accept="image/jpeg,image/png,image/webp,image/gif"
  multiple
  onChange={handleImageChange}
/>
{imageError && <p className="rentals-img-error">{imageError}</p>}
{imagePreviews.length > 0 && (
  <div className="rentals-img-preview-strip">
    {imagePreviews.map((src, i) => (
      <img key={i} src={src} alt={`Preview ${i + 1}`} className="rentals-img-thumb" />
    ))}
  </div>
)}
```

**Table column addition** — add an "Image" `<th>` as the first column; each
`<td>` renders:
```jsx
{row[5] /* imageUrl */ ? (
  <img src={row[5]} alt={row[1]} className="rentals-table-thumb" />
) : (
  <span className="rentals-table-thumb-placeholder" aria-label="No image">📷</span>
)}
```
Row array expands from `[id, title, owner, price, status]` to
`[id, title, owner, price, status, imageUrl]`.

**Review panel addition** — inside the review panel div:
```jsx
<div className="rentals-review-images">
  {selectedListing[6] /* images array */
    ? selectedListing[6].map((url, i) => (
        <img key={i} src={url} alt={`Image ${i+1}`} className="rentals-review-img" />
      ))
    : <p className="rentals-review-no-images">No images uploaded</p>
  }
</div>
```
`selectedListing` stores the full item object on review click so images are
accessible.

---

### 2. Frontend — `api.js` (mock additions)

**`POST /api/listings/{id}/images`** handler in `mockApiFetch`:
```js
const uploadMatch = requestUrl.pathname.match(/^\/api\/listings\/(\d+)\/images$/)
if (uploadMatch && method === 'POST') {
  return jsonResponse({
    imageId: Date.now(),
    listingId: Number(uploadMatch[1]),
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=300&fit=crop',
    uploadedAt: new Date().toISOString(),
  }, 201)
}
```

**`GET /api/admin/items`** mock — ensure item id `1` already has an `images`
array with one entry so the display paths render in demo without uploading.
The existing mock maps items from `mockItems`; `mockItems[0]` already has an
`images` array — the mapping just needs to pass `images[0]` through as
`imageUrl`.

---

### 3. Backend — `ListingsController.cs`

**New action: `POST /api/listings/{id}/images`**

```csharp
[Authorize]
[HttpPost("{id}/images")]
[Consumes("multipart/form-data")]
public async Task<IActionResult> UploadImages(int id, IFormFileCollection files)
```

Logic:
1. Look up listing by `id` — return `404` if not found.
2. If `files` is null or empty — return `400 Bad Request`.
3. For each file:
   - Check MIME: `image/jpeg`, `image/png`, `image/webp`, `image/gif` — skip
     with `400` if invalid.
   - Build save path: `wwwroot/uploads/listings/{Guid.NewGuid()}{ext}`.
   - Create directory if it doesn't exist (`Directory.CreateDirectory`).
   - Copy stream to disk (`IFormFile.CopyToAsync`).
   - Insert `ListingImage` row: `ListingId = id`, `ImageUrl = /uploads/listings/{filename}`, `UploadedAt = DateTime.UtcNow`.
4. `SaveChangesAsync()` once after all files are processed.
5. Return `201 Created` with the saved `ListingImage` list.

`wwwroot` path is resolved with `IWebHostEnvironment.WebRootPath`.
Register `IWebHostEnvironment` via constructor injection alongside
the existing `AppDbContext`.

---

### 4. Backend — `Program.cs`

Add `app.UseStaticFiles()` immediately before `app.UseCors(...)`:

```csharp
app.UseStaticFiles();   // serves wwwroot — needed for /uploads/listings/*
app.UseCors("Web");
```

No other changes to `Program.cs`.

---

## Data Models

No schema changes. The existing `ListingImages` table and `ListingImage` model
are used as-is:

| Column | Type | Notes |
|--------|------|-------|
| `ImageId` | int PK | identity |
| `ListingId` | int FK | links to `Listings` |
| `ImageUrl` | nvarchar(255) | relative path e.g. `/uploads/listings/abc.jpg` |
| `UploadedAt` | datetime2 | set server-side |

The `Listing` model already has `ICollection<ListingImage>? Images` navigation
property. `GET /api/listings/{id}` already includes it via `.Include(l => l.Images)`.

---

## Error Handling

| Scenario | Backend response | Frontend behaviour |
|----------|-----------------|-------------------|
| Listing not found | 404 Not Found | `imageError` set to "Listing not found" |
| No files in request | 400 Bad Request | prevented client-side before request is sent |
| Invalid MIME type | 400 Bad Request | filtered client-side; backend also rejects |
| File > 5 MB | (client-only) | `imageError` shows which file was rejected; file not sent |
| Upload network error | — | `imageError` set to error message; listing already created |
| `wwwroot` not writable | 500 (global handler) | user sees generic error toast |

Client-side validation runs first so the backend is a secondary safety net,
not the primary UX gate.

---

## CSS additions (`Rentals.css`)

```css
/* Image upload preview strip */
.rentals-img-preview-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}
.rentals-img-thumb {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid var(--border);
}
.rentals-img-error {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--danger);
}

/* Table thumbnail */
.rentals-table-thumb {
  width: 44px;
  height: 44px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid var(--border);
  display: block;
}
.rentals-table-thumb-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 6px;
  background: var(--surface-2, #f1f5f9);
  font-size: 20px;
  color: var(--ink-4);
}

/* Review panel image strip */
.rentals-review-images {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 14px 0 6px;
}
.rentals-review-img {
  width: 100%;
  max-width: 220px;
  height: 140px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--border);
}
.rentals-review-no-images {
  font-size: 13px;
  color: var(--ink-4);
  font-style: italic;
}
```

---

## Correctness Properties

### Property 1: Images optional
Submitting the "Add New Listing" form with no image selected must still create
the listing. Verify: submit with empty `imageFiles`; listing appears in the
table and no upload request is sent.
**Validates: Requirements 1.4**

### Property 2: MIME filtering
Selecting a non-image file (e.g. `.txt`) must set `imageError` and prevent any
upload request. Verify: pick a `.txt` file; error message appears, no
`POST /api/listings/{id}/images` is made.
**Validates: Requirements 1.5, 2.4**

### Property 3: Size limit
A file exceeding 5 MB must be excluded and named in `imageError` while valid
files in the same selection still upload. Verify: select one 6 MB and one
1 MB file; error names the large file; only the small one is sent.
**Validates: Requirements 1.5**

### Property 4: Persistence
After a successful upload, one `ListingImage` row per file must exist in the
database. Verify: upload 2 images;
`SELECT COUNT(*) FROM ListingImages WHERE ListingId = ?` returns 2.
**Validates: Requirements 1.3, 2.1**

### Property 5: Static serving
The saved file must be accessible at its stored URL. Verify:
`GET /uploads/listings/{filename}` returns `200 OK` with an image content-type.
**Validates: Requirements 2.6**

### Property 6: Review panel completeness
The review panel must display every image stored for the selected listing.
Verify: create a listing with 2 images; click Review; panel shows 2 images.
**Validates: Requirements 3.2**

### Property 7: Placeholder display
A listing with no images must render the placeholder cell, not a broken image
tag. Verify: create a listing with no images; table row shows the placeholder
icon.
**Validates: Requirements 3.3**

### Property 8: Demo mode upload
Posting to `/api/listings/{id}/images` in demo mode must return a synthetic
`ListingImage` with a valid `imageUrl`. Verify: enable demo mode, add listing
with an image, no network error, preview renders.
**Validates: Requirements 4.1**

## Testing Strategy

Manual smoke testing covers all correctness properties above. For each:

1. **P1–P3** — test via the UI in demo mode (no backend needed).
2. **P4–P5** — test with the real backend running; inspect the DB and browser
   network tab.
3. **P6–P7** — test via the UI with both seeded and freshly created listings.
4. **P8** — toggle demo mode via `/dev`, repeat the upload flow.

A future Playwright end-to-end suite could automate P1–P3 and P6–P8 entirely
in demo mode. P4–P5 require integration test infrastructure and are out of
scope for this sprint.

---

## Glossary

| Term | Definition |
|------|------------|
| `wwwroot` | ASP.NET Core static files root; files inside are served over HTTP via `UseStaticFiles()` |
| `IFormFileCollection` | ASP.NET Core abstraction for one or more uploaded multipart files |
| `ListingImage` | DB row linking an image URL to a listing (`ListingImages` table) |
| Object URL | Browser-side temporary URL created by `URL.createObjectURL()` for file preview |
| Demo mode | Frontend runs against `mockApiFetch` with no real server; controlled by `isDemoMode` |
