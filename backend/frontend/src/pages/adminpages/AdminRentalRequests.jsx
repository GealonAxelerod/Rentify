import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  Search,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Package,
  Tag,
  User,
  CalendarCheck,
  Navigation,
  RefreshCw,
} from 'lucide-react'
import { apiFetch } from '../../lib/api'
import './AdminRentalRequests.css'

// Map DB status → UI tab
function toTab(status) {
  if (status === 'submitted' || status === 'under_review') return 'pending'
  if (status === 'ready' || status === 'active' || status === 'completed') return 'accepted'
  if (status === 'cancelled') return 'declined'
  return 'pending'
}

function formatPHP(n) {
  return '₱' + Number(n).toLocaleString()
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}

function initials(name) {
  return (name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

export default function AdminRentalRequests() {
  const [activeTab, setActiveTab] = useState('pending')
  const [search, setSearch]       = useState('')
  const [bookings, setBookings]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [updating, setUpdating]   = useState(null)

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiFetch('/api/admin/bookings')
      if (!res.ok) throw new Error('Failed to load bookings')
      setBookings(await res.json())
    } catch (err) {
      setError(err.message || 'Could not load bookings')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  async function updateStatus(id, newStatus) {
    setUpdating(id)
    try {
      const csrf = await apiFetch('/api/auth/csrf')
      const { token } = await csrf.json()
      const res = await apiFetch(`/api/admin/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error('Update failed')
      const updated = await res.json()
      setBookings(prev => prev.map(b => b.id === id ? updated : b))
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdating(null)
    }
  }

  const filtered = useMemo(() => bookings.filter(b => {
    if (toTab(b.status) !== activeTab) return false
    const q = search.toLowerCase()
    return !q ||
      b.renterName?.toLowerCase().includes(q) ||
      b.itemTitle?.toLowerCase().includes(q) ||
      b.paymentMethod?.toLowerCase().includes(q)
  }), [bookings, activeTab, search])

  const counts = {
    pending:  bookings.filter(b => toTab(b.status) === 'pending').length,
    accepted: bookings.filter(b => toTab(b.status) === 'accepted').length,
    declined: bookings.filter(b => toTab(b.status) === 'declined').length,
  }

  return (
    <div className="rr-root">

      {/* Page Header */}
      <div className="rr-page-header">
        <div>
          <h1 className="rr-page-title">Rental Requests</h1>
          <p className="rr-page-subtitle">Review and manage incoming rental requests from customers.</p>
        </div>
        <div className="rr-header-controls">
          <div className="rr-search-wrap">
            <Search size={15} className="rr-search-icon" />
            <input
              className="rr-search"
              placeholder="Search by customer, item, or payment…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="rr-filter-btn" onClick={fetchBookings}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="rr-summary-cards">
        <div className="rr-summary-card rr-sc-pending">
          <span className="rr-sc-icon"><Clock size={20} /></span>
          <div><p className="rr-sc-label">Pending</p><p className="rr-sc-value">{counts.pending}</p></div>
        </div>
        <div className="rr-summary-card rr-sc-accepted">
          <span className="rr-sc-icon"><CheckCircle2 size={20} /></span>
          <div><p className="rr-sc-label">Accepted</p><p className="rr-sc-value">{counts.accepted}</p></div>
        </div>
        <div className="rr-summary-card rr-sc-declined">
          <span className="rr-sc-icon"><XCircle size={20} /></span>
          <div><p className="rr-sc-label">Declined</p><p className="rr-sc-value">{counts.declined}</p></div>
        </div>
        <div className="rr-summary-card rr-sc-total">
          <span className="rr-sc-icon"><Package size={20} /></span>
          <div><p className="rr-sc-label">Total Requests</p><p className="rr-sc-value">{bookings.length}</p></div>
        </div>
      </div>

      {/* Main Card */}
      <div className="rr-main-card">
        <div className="rr-card-header">
          <div>
            <h2 className="rr-card-title">Rental Requests Management</h2>
            <p className="rr-card-subtitle">Review customer requests and take action.</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="rr-tabs-bar">
          {[
            { key: 'pending',  label: 'Pending',  color: 'orange' },
            { key: 'accepted', label: 'Accepted', color: 'green'  },
            { key: 'declined', label: 'Declined', color: 'red'    },
          ].map(t => (
            <button
              key={t.key}
              className={`rr-tab ${activeTab === t.key ? 'rr-tab-active' : ''}`}
              onClick={() => setActiveTab(t.key)}
              data-color={t.color}
            >
              {t.label}
              <span className={`rr-tab-count rr-tc-${t.color}`}>{counts[t.key]}</span>
            </button>
          ))}
        </div>

        {error && <div className="auth-error" style={{ margin: '12px 20px' }}>{error}</div>}

        {loading ? (
          <div className="rr-empty"><Clock size={28} color="#CBD5E1" /><p>Loading bookings…</p></div>
        ) : (
          <div className="rr-list">
            {filtered.length === 0 ? (
              <div className="rr-empty">
                <CheckCircle2 size={36} color="#CBD5E1" />
                <p>No {activeTab} requests</p>
              </div>
            ) : filtered.map(b => (
              <div key={b.id} className="rr-request-card">

                {/* Top row */}
                <div className="rr-item-top">
                  <div className="rr-customer">
                    <span className="rr-avatar" style={{ background: '#6366F1' }}>
                      {initials(b.renterName)}
                    </span>
                    <div className="rr-customer-info">
                      <p className="rr-customer-name">{b.renterName}</p>
                      <p className="rr-item-name">{b.itemTitle}</p>
                    </div>
                  </div>
                  <div className="rr-meta-right">
                    <span className="rr-price">{formatPHP(b.total)}</span>
                    <span className={`rr-status-badge rr-status-${toTab(b.status)}`}>
                      {b.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                {/* Chips */}
                <div className="rr-chips">
                  <span className="rr-chip rr-chip-blue">
                    <Calendar size={12} />
                    {formatDate(b.startDate)} – {formatDate(b.endDate)}
                  </span>
                  <span className="rr-chip rr-chip-blue">
                    <Tag size={12} />
                    {b.paymentMethod?.toUpperCase()}
                  </span>
                  <span className="rr-chip rr-chip-blue">
                    <User size={12} />
                    {b.renterEmail}
                  </span>
                </div>

                {/* Actions */}
                {toTab(b.status) === 'pending' && (
                  <div className="rr-actions">
                    <button className="rr-btn-decline" disabled={updating === b.id}
                      onClick={() => updateStatus(b.id, 'cancelled')}>
                      <XCircle size={14} /> Decline
                    </button>
                    <button className="rr-btn-approve" disabled={updating === b.id}
                      onClick={() => updateStatus(b.id, 'active')}>
                      <CheckCircle2 size={14} />
                      {updating === b.id ? 'Updating…' : 'Approve'}
                    </button>
                  </div>
                )}
                {toTab(b.status) === 'accepted' && (
                  <div className="rr-actions">
                    <span className="rr-accepted-note">
                      <CheckCircle2 size={14} color="#059669" /> Booking confirmed
                    </span>
                  </div>
                )}
                {toTab(b.status) === 'declined' && (
                  <div className="rr-actions">
                    <span className="rr-declined-note">
                      <XCircle size={14} color="#DC2626" /> Request declined
                    </span>
                  </div>
                )}

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom panels */}
      <div className="rr-bottom-grid">
        <div className="rr-info-card">
          <div className="rr-info-header">
            <div className="rr-info-icon rr-info-blue"><CalendarCheck size={18} /></div>
            <div>
              <h3 className="rr-info-title">Bookings</h3>
              <p className="rr-info-sub">Confirmed rentals in progress</p>
            </div>
          </div>
          <div className="rr-info-stats">
            <div className="rr-info-stat">
              <span className="rr-info-stat-value">{bookings.filter(b => b.status === 'active').length}</span>
              <span className="rr-info-stat-label">Active</span>
            </div>
            <div className="rr-info-stat-div" />
            <div className="rr-info-stat">
              <span className="rr-info-stat-value">{bookings.filter(b => b.status === 'submitted').length}</span>
              <span className="rr-info-stat-label">Pending</span>
            </div>
            <div className="rr-info-stat-div" />
            <div className="rr-info-stat">
              <span className="rr-info-stat-value">{bookings.filter(b => b.status === 'completed').length}</span>
              <span className="rr-info-stat-label">Completed</span>
            </div>
          </div>
        </div>

        <div className="rr-info-card">
          <div className="rr-info-header">
            <div className="rr-info-icon rr-info-violet"><Navigation size={18} /></div>
            <div>
              <h3 className="rr-info-title">Active Tracking</h3>
              <p className="rr-info-sub">Items currently on rental</p>
            </div>
          </div>
          <div className="rr-tracking-list">
            {bookings.filter(b => b.status === 'active').slice(0, 3).map(b => (
              <div key={b.id} className="rr-tracking-item">
                <span className="rr-tracking-dot" style={{ background: '#6366F1' }} />
                <div className="rr-tracking-info">
                  <p className="rr-tracking-name">{b.itemTitle}</p>
                  <p className="rr-tracking-due">Due: {formatDate(b.endDate)}</p>
                </div>
              </div>
            ))}
            {bookings.filter(b => b.status === 'active').length === 0 && (
              <p style={{ color: 'var(--ink-3)', fontSize: 13 }}>No active rentals</p>
            )}
          </div>
        </div>
      </div>

    </div>
  )
}
