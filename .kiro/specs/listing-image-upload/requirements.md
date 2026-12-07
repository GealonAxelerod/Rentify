# Requirements Document

## Introduction

The "Add New Listing" modal in the Staff / Rental Listings view has no way to
attach images to a listing. The database already has a `ListingImages` table
(`ImageId`, `ListingId`, `ImageUrl`, `UploadedAt`), and the existing
`GET /api/listings/{id}` endpoint already includes images in its response.
This feature closes the gap by letting staff upload one or more images when
creating a listing, and by displaying those images wherever a listing is shown.

---

## Requirements

### 1. Image Upload on Listing Creation

**1.1** WHEN a staff member opens the "Add New Listing" modal, THEN the form
SHALL include an image upload field that accepts one or more image files
(JPEG, PNG, WebP, GIF) of up to 5 MB each.

**1.2** WHEN the staff member selects one or more image files, THEN the form
SHALL display a thumbnail preview of each selected file before the listing is
saved.

**1.3** WHEN the staff member submits the listing form with at least one image
attached, THEN the system SHALL:
- Create the listing record via `POST /api/listings`
- Upload each image file to the server via `POST /api/listings/{id}/images`
- Store a row in `ListingImages` with the resulting URL and `UploadedAt`
  timestamp for each uploaded file

**1.4** WHEN the staff member submits the form without attaching any image,
THEN the system SHALL still create the listing successfully (images remain
optional).

**1.5** WHEN an uploaded file exceeds 5 MB or is not an accepted image type,
THEN the system SHALL reject that file and display an inline validation error
message; the remaining valid files and the form data SHALL be unaffected.

---

### 2. Backend Image Upload Endpoint

**2.1** WHEN the backend receives `POST /api/listings/{id}/images` with a
valid multipart/form-data request containing one or more image files, THEN it
SHALL save each file to the server's local `wwwroot/uploads/listings/` folder
with a unique filename and insert a `ListingImage` row (`ListingId`, `ImageUrl`,
`UploadedAt`) for each file.

**2.2** WHEN the requested listing `{id}` does not exist, THEN the endpoint
SHALL return `404 Not Found`.

**2.3** WHEN no file is included in the request body, THEN the endpoint SHALL
return `400 Bad Request` with a descriptive message.

**2.4** WHEN the uploaded file is not an accepted MIME type
(`image/jpeg`, `image/png`, `image/webp`, `image/gif`), THEN the endpoint
SHALL return `400 Bad Request` and not persist the file.

**2.5** WHEN the upload succeeds, THEN the endpoint SHALL return `201 Created`
with the new `ListingImage` record(s) in the response body.

**2.6** WHEN static file serving is not already configured in `Program.cs`,
THEN the application SHALL serve files from `wwwroot` via `UseStaticFiles()`
so uploaded images are reachable at `/uploads/listings/{filename}`.

---

### 3. Image Display in the Listings Table and Review Panel

**3.1** WHEN the staff listings table renders a row for a listing that has at
least one image, THEN it SHALL display the first image as a small thumbnail
(≤ 48 × 48 px) in the row.

**3.2** WHEN the staff member clicks "Review" on a listing, THEN the review
panel SHALL show all available images for that listing in a horizontal strip.

**3.3** WHEN a listing has no images, THEN the thumbnail cell in the table
SHALL display a placeholder icon instead of an image, and the review panel
SHALL show a "No images uploaded" notice.

---

### 4. Demo / Mock Mode Compatibility

**4.1** WHEN the frontend is running in demo mode (`isDemoMode === true`),
THEN `POST /api/listings/{id}/images` SHALL be handled by the mock API layer,
returning a synthetic `ListingImage` object with a placeholder `imageUrl` so
the UI can be exercised without a real backend.

**4.2** WHEN demo mode is active, THEN `GET /api/listings/{id}` mock data
SHALL include at least one listing with pre-populated images so the image
display paths (thumbnail, review panel) can be tested in the demo.

---

## Glossary

| Term | Definition |
|------|------------|
| Listing | A rentable item record stored in the `Listings` table |
| ListingImage | A row in `ListingImages` linking an image URL to a listing |
| Add New Listing modal | The overlay form in the Staff / Rental Listings view used to create a listing |
| Demo mode | Frontend-only operation using mock data; controlled by `isDemoMode` in `src/lib/api.js` |
| wwwroot | The ASP.NET Core static files root directory; files inside are served over HTTP |
