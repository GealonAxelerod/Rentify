import "./Rentals.css";
import { useState, useEffect } from "react";
import { apiFetch } from "../../lib/api";

export default function Rentals() {
  const [rows, setRows] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageFiles, setImageFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [imageError, setImageError] = useState('')

  const [newListing, setNewListing] = useState({
    item: "",
    owner: "",
    price: "",
    status: "Pending",
    features: "",
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiFetch("/api/admin/items");
      if (response.ok) {
        const items = await response.json();
        // Convert API responses to table row format: [ID, Item, Owner, Price, Status, ImageUrl]
        const rowItems = items.map((item) => [
          item.id.toString(),
          item.title,
          item.owner,
          item.pricePeriod || '₱0/day',
          item.isActive ? (item.isFeatured ? 'Active' : 'Pending') : 'Rejected',
          item.images?.[0]?.imageUrl || item.imageUrl || '',
        ]);
        setRows(rowItems);
      } else {
        const err = await response.json();
        setError(err.error || "Failed to load listings");
        setRows([]);
      }
    } catch (e) {
      setError(e.message || "Failed to load listings");
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRows = rows.filter((row) => {
    const matchesSearch = row
      .slice(0, 3)
      .some((value) =>
        value.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesStatus =
      statusFilter === "All statuses" || row[4] === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleImageChange = (e) => {
    const selected = Array.from(e.target.files || [])
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    const maxSize = 5 * 1024 * 1024 // 5 MB

    const valid = []
    const rejected = []

    selected.forEach((file) => {
      if (!allowedTypes.includes(file.type) || file.size > maxSize) {
        rejected.push(file.name)
      } else {
        valid.push(file)
      }
    })

    setImageFiles(valid)
    setImagePreviews(valid.map((f) => URL.createObjectURL(f)))
    setImageError(
      rejected.length > 0
        ? `Skipped (invalid type or over 5 MB): ${rejected.join(', ')}`
        : ''
    )
  }

  const uploadImages = async (listingId) => {
    for (const file of imageFiles) {
      const formData = new FormData()
      formData.append('files', file)
      try {
        await apiFetch(`/api/listings/${listingId}/images`, {
          method: 'POST',
          body: formData,
        })
      } catch (err) {
        setImageError(`Image upload failed: ${err.message}`)
      }
    }
  }

  const handleAddListing = async (e) => {
    e.preventDefault()

    let createdId = null
    try {
      const response = await apiFetch('/api/admin/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newListing.item.trim(),
          owner: newListing.owner.trim(),
          price: newListing.price.trim(),
          pricePeriod: '/day',
          isFeatured: false,
          isActive: true,
          features: newListing.features
            .split(',')
            .map((f) => f.trim())
            .filter(Boolean)
            .slice(0, 4),
        }),
      })
      if (!response.ok) {
        const err = await response.json()
        setError(err.error || 'Failed to create listing')
        return
      }
      const created = await response.json()
      createdId = created.id
    } catch (e) {
      setError(e.message || 'Failed to create listing')
      return
    }

    if (createdId && imageFiles.length > 0) {
      await uploadImages(createdId)
    }

    setNewListing({ item: '', owner: '', price: '', status: 'Pending', features: '' })
    setImageFiles([])
    setImagePreviews([])
    setImageError('')
    setShowAddForm(false)
    await fetchItems()
  }

  const handleReview = (row) => {
    setSelectedListing(row)
  }

  const handleUpdateStatus = (newStatus) => {
    setRows((prev) =>
      prev.map((row) =>
        row[0] === selectedListing?.[0]
          ? [...row.slice(0, 4), newStatus, row[5] || '']
          : row
      )
    );

    setSelectedListing(null);
  };

  if (isLoading) {
    return (
      <section className="page">
        <div className="page-title">
          <div>
            <h1>Rental Listings</h1>
            <p>Review and manage items listed for rent.</p>
          </div>
        </div>
        <div className="loading">Loading listings...</div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page">
        <div className="page-title">
          <div>
            <h1>Rental Listings</h1>
            <p>Review and manage items listed for rent.</p>
          </div>
        </div>
        <div className="error">{error}</div>
      </section>
    );
  }

  return (
    <section className="page">

      <div className="page-title">
        <div>
          <h1>Rental Listings</h1>
          <p>Review and manage items listed for rent.</p>
        </div>
      </div>

      <button className="primary" onClick={() => setShowAddForm(true)}>
        + Add listing
      </button>

      {showAddForm && (
      <div className="rentals-modal-overlay">
        <div className="rentals-form-panel">
          <h2>Add New Listing</h2>

          <form onSubmit={handleAddListing}>
            <label>Item Name</label>
            <input
              type="text"
              placeholder="Enter item name"
              value={newListing.item}
              onChange={(e) =>
                setNewListing({ ...newListing, item: e.target.value })
              }
              required
            />

            <label>Owner Name</label>
            <input
              type="text"
              placeholder="Enter owner name"
              value={newListing.owner}
              onChange={(e) =>
                setNewListing({ ...newListing, owner: e.target.value })
              }
              required
            />

            <label>Rental Price</label>
            <input
              type="text"
              placeholder="Example: ₱500/day"
              value={newListing.price}
              onChange={(e) =>
                setNewListing({ ...newListing, price: e.target.value })
              }
              required
            />

            <label>Status</label>
            <select
              value={newListing.status}
              onChange={(e) =>
                setNewListing({ ...newListing, status: e.target.value })
              }
            >
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
            </select>

            <label>Features <span style={{ fontWeight: 400, color: 'var(--ink-3)', fontSize: '12px' }}>optional</span></label>
            <input
              type="text"
              placeholder="Comma separated, e.g. High quality, Good condition, Available now"
              value={newListing.features}
              onChange={(e) =>
                setNewListing({ ...newListing, features: e.target.value })
              }
            />
            <p style={{ fontSize: '12px', color: 'var(--ink-3)', marginTop: 4, marginBottom: 0 }}>
              Up to 4 features are shown on the listing card.
            </p>

            <label>Images <span style={{ fontWeight: 400, color: 'var(--ink-3)', fontSize: '12px' }}>optional</span></label>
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

            <div className="rentals-form-actions">
              <button type="submit" className="rentals-save-btn">
                Save Listing
              </button>

              <button
                type="button"
                className="rentals-cancel-btn"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {selectedListing ? (
      <div className="rentals-modal-overlay">
        <div className="rentals-review-panel">
          <h2>Review Listing</h2>

          <p><strong>Listing ID:</strong> {selectedListing[0]}</p>
          <p><strong>Item:</strong> {selectedListing[1]}</p>
          <p><strong>Owner:</strong> {selectedListing[2]}</p>
          <p><strong>Rental Price:</strong> {selectedListing[3]}</p>
          <p><strong>Status:</strong> {selectedListing[4]}</p>

          <div className="rentals-review-images">
            {selectedListing[5] ? (
              <img src={selectedListing[5]} alt={selectedListing[1]} className="rentals-review-img" />
            ) : (
              <p className="rentals-review-no-images">No images uploaded</p>
            )}
          </div>

          <div className="rentals-review-actions">
            <button
              className="rentals-approve-btn"
              onClick={() => handleUpdateStatus('Approved')}
            >
              Approve
            </button>
            <button
              className="rentals-reject-btn"
              onClick={() => handleUpdateStatus('Rejected')}
            >
              Reject
            </button>
            <button
              className="rentals-close-btn"
              onClick={() => setSelectedListing(null)}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    ) : null}

      <div className="panel table-panel">
        <div className="toolbar">
          <input
            type="text"
            placeholder="Search listings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All statuses</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
        </div>

        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>ID</th>
              <th>Item</th>
              <th>Owner</th>
              <th>Price</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredRows.length > 0 ? (
              filteredRows.map((row, _index) => (
                <tr key={row[0]}>
                  <td>
                    {row[5] ? (
                      <img src={row[5]} alt={row[1]} className="rentals-table-thumb" />
                    ) : (
                      <span className="rentals-table-thumb-placeholder" aria-label="No image">📷</span>
                    )}
                  </td>
                  {row.slice(0, 5).map((value, columnIndex) => (
                    <td key={columnIndex}>
                      {columnIndex === 4 ? (
                        <span className={`status ${value.toLowerCase()}`}>{value}</span>
                      ) : (
                        value
                      )}
                    </td>
                  ))}
                  <td>
                    <button
                      className="textbtn"
                      onClick={() => handleReview(row)}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '25px' }}>
                  No listings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
