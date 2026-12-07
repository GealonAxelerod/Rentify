import { useState, useMemo, Fragment } from 'react'
import PropTypes from 'prop-types'
import {
  Search,
  Download,
  Star,
  Eye,
  Flag,
  EyeOff,
  ShieldCheck,
  Trash2,
  Clock,
  ChevronRight,
} from 'lucide-react'
import './AdminReviews.css'

// ── Sample Data ─────────────────────────────────────────────
const REVIEWS = [
  {
    id: 'RV-101',
    customer: 'Mia Reyes',
    item: 'Sony Alpha 7 III',
    rating: 5,
    date: 'Oct 28, 2026',
    state: 'published',
    excerpt: 'Excellent camera, very well maintained. Pickup and return were smooth.',
  },
  {
    id: 'RV-102',
    customer: 'Ana Lim',
    item: 'Fujifilm X-T4',
    rating: 5,
    date: 'Oct 27, 2026',
    state: 'published',
    excerpt: 'Great condition, owner was responsive. Highly recommended.',
  },
  {
    id: 'RV-103',
    customer: 'Luis Tan',
    item: 'Canon EOS R5',
    rating: 3,
    date: 'Oct 25, 2026',
    state: 'flagged',
    excerpt: 'Camera was fine but the listed battery count was not accurate.',
  },
  {
    id: 'RV-104',
    customer: 'Erwin Tuffo',
    item: 'Epson Printer L3110',
    rating: 2,
    date: 'Oct 22, 2026',
    state: 'hidden',
    excerpt: 'Arrived later than expected and included no spare cartridge.',
  },
  {
    id: 'RV-105',
    customer: 'John Doe',
    item: 'Hexlit Tripod Stand',
    rating: 1,
    date: 'Oct 20, 2026',
    state: 'hidden',
    excerpt: 'One of the legs was loose out of the box.',
  },
  {
    id: 'RV-106',
    customer: 'Chinkie Tan',
    item: 'Neo GT Smartphone',
    rating: 2,
    date: 'Oct 18, 2026',
    state: 'hidden',
    excerpt: 'Screen showed minor scratches not mentioned in the listing.',
  },
  {
    id: 'RV-107',
    customer: 'Chinkie Tan',
    item: 'Neo GT Smartphone',
    rating: 2,
    date: 'Oct 12, 2026',
    state: 'removed',
    excerpt: 'Removed by the customer after the dispute was resolved.',
  },
  {
    id: 'RV-108',
    customer: 'Chinkie Tan',
    item: 'Neo GT Smartphone',
    rating: 2,
    date: 'Oct 6, 2026',
    state: 'removed',
    excerpt: 'Removed after a moderation report was confirmed.',
  },
]

const PAGE_SIZE = 4
const TABS = [
  { key: 'all',       label: 'All reviews' },
  { key: 'published', label: 'Published' },
  { key: 'flagged',   label: 'Flagged' },
  { key: 'hidden',    label: 'Hidden' },
  { key: 'removed',   label: 'Removed' },
  { key: 'pending',   label: 'Pending' },
]

// ── CSV helpers (mirrors AdminOverview) ─────────────────────
function escapeCsvField(field) {
  if (field === null || field === undefined) return ''
  const str = String(field)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"'
  }
  return str
}
function buildCsv(headers, rows) {
  const headerLine = headers.map(escapeCsvField).join(',')
  const rowLines = rows.map((row) => row.map(escapeCsvField).join(','))
  return [headerLine, ...rowLines].join('\n')
}
function downloadCsv(csvContent, filename) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// ── Small components ───────────────────────────────────────
function Stars({ rating }) {
  return (
    <span className="an-stars" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={13}
          className={i <= rating ? 'an-star-on' : 'an-star-off'}
          fill={i <= rating ? 'currentColor' : 'none'}
        />
      ))}
    </span>
  )
}

Stars.propTypes = { rating: PropTypes.number.isRequired }

const STATE_META = {
  published: { label: 'Published', icon: ShieldCheck },
  flagged:   { label: 'Flagged',   icon: Flag },
  hidden:    { label: 'Hidden',    icon: EyeOff },
  removed:   { label: 'Removed',   icon: Trash2 },
  pending:   { label: 'Pending',   icon: Clock },
}
// An unknown review state must not break rendering — fall back to the raw
// state text with no icon.
const stateMetaOf = state => STATE_META[state] || { label: state || 'Unknown', icon: null }

// ── Main Component ───────────────────────────────────────────
export default function AdminReviews() {
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [viewing, setViewing] = useState(null)
  const [exportDone, setExportDone] = useState(false)

  const counts = useMemo(() => ({
    all: REVIEWS.length,
    published: REVIEWS.filter(r => r.state === 'published').length,
    flagged:   REVIEWS.filter(r => r.state === 'flagged').length,
    hidden:    REVIEWS.filter(r => r.state === 'hidden').length,
    removed:   REVIEWS.filter(r => r.state === 'removed').length,
    pending:   REVIEWS.filter(r => r.state === 'pending').length,
  }), [])

  const filtered = useMemo(() => {
    return REVIEWS.filter(r => {
      const matchTab = activeTab === 'all' ? true : r.state === activeTab
      const q = search.trim().toLowerCase()
      const matchSearch = q === '' ||
        r.customer.toLowerCase().includes(q) ||
        r.item.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      return matchTab && matchSearch
    })
  }, [activeTab, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const pageReviews = filtered.slice(startIndex, startIndex + PAGE_SIZE)
  const endIndex = Math.min(startIndex + PAGE_SIZE, filtered.length)

  function handleExport() {
    const rows = filtered.map(r => [r.id, r.customer, r.item, r.rating + '/5', r.date, stateMetaOf(r.state).label, r.excerpt])
    const csv = buildCsv(['Review ID', 'Customer', 'Item', 'Rating', 'Date', 'State', 'Customer text'], rows)
    downloadCsv(csv, `rentify-reviews-${activeTab}.csv`)
    setExportDone(true)
    setTimeout(() => setExportDone(false), 2200)
  }

  return (
    <div className="an-root">

      {/* ── Page Header ── */}
      <div className="an-page-header">
        <div>
          <h1 className="an-page-title">Reviews</h1>
          <p className="an-page-subtitle">
            Moderate customer reviews fairly and preserve original customer-authored text.
          </p>
        </div>
        <div className="an-header-controls">
          <div className="an-search-wrap">
            <Search size={15} className="an-search-icon" />
            <input
              className="an-search"
              placeholder="Search customer, item or review ID"
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setCurrentPage(1)
              }}
            />
          </div>
        </div>
      </div>

      {/* ── Moderation queue card ── */}
      <div className="an-queue-card">
        <div className="an-queue-left">
          <div className="an-queue-icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="an-queue-title">Moderation queue</h2>
            <p className="an-queue-sub">
              Marketplace average: <strong>4.8</strong> · {counts.flagged} review needs attention
            </p>
          </div>
        </div>
        <button
          className={`an-export-btn${exportDone ? ' an-export-done' : ''}`}
          onClick={handleExport}
        >
          <Download size={15} />
          {exportDone ? 'Exported' : 'Export'}
        </button>
      </div>

      {/* ── Main card ── */}
      <div className="an-main-card">
        <div className="an-card-header">
          <div>
            <h2 className="an-card-title">Customer reviews</h2>
            <p className="an-card-subtitle">Original customer text is preserved — moderation only changes visibility.</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="an-tabs-bar">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`an-tab${activeTab === t.key ? ' an-tab-active' : ''}`}
              onClick={() => {
                setActiveTab(t.key)
                setCurrentPage(1)
              }}
            >
              {t.label}
              <span className="an-tab-count">{counts[t.key]}</span>
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="an-table-wrap">
          <table className="an-table">
            <thead>
              <tr>
                <th>Customer / Item</th>
                <th>Rating</th>
                <th>Date</th>
                <th>State</th>
                <th className="an-col-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr className="an-empty-row">
                  <td colSpan={5}>
                    <div className="an-empty">
                      <ShieldCheck size={30} color="#CBD5E1" />
                      <p>No {activeTab === 'all' ? '' : activeTab + ' '}reviews found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                pageReviews.map(r => {
                  const meta = stateMetaOf(r.state)
                  const StateIcon = meta.icon
                  return (
                    <Fragment key={r.id}>
                    <tr className="an-row">
                      <td>
                        <div className="an-customer-cell">
                          <strong>{r.customer}</strong>
                          <span>{r.item} · {r.id}</span>
                        </div>
                      </td>
                      <td>
                        <div className="an-rating-cell">
                          <Stars rating={r.rating} />
                          <span className="an-rating-num">{r.rating}/5</span>
                        </div>
                      </td>
                      <td className="an-date-cell">{r.date}</td>
                      <td>
                        <span className={`an-pill an-pill-${r.state || 'pending'}`}>
                          {StateIcon && <StateIcon size={11} />}
                          {meta.label}
                        </span>
                      </td>
                      <td>
                        <div className="an-actions">
                          {r.state === 'flagged' || r.state === 'hidden' ? (
                            <button className="an-btn-review" onClick={() => setViewing(viewing === r.id ? null : r.id)}>
                              Review
                              <ChevronRight size={13} />
                            </button>
                          ) : null}
                          <button className="an-btn-view" onClick={() => setViewing(viewing === r.id ? null : r.id)}>
                            <Eye size={13} />
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                    {viewing === r.id && (
                      <tr key={r.id + '-detail'} className="an-detail-row">
                        <td colSpan={5}>
                          <div className="an-detail">
                            <span className="an-detail-label">Customer-authored text (original)</span>
                            <p className="an-detail-text">"{r.excerpt}"</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="an-pagination">
          <span className="an-pagination-label">
            Showing {filtered.length === 0 ? 0 : startIndex + 1}
            {filtered.length > 0 && `–${endIndex}`} of {filtered.length} reviews
          </span>
          <div className="an-pagination-controls">
            <button
              className="an-page-btn"
              onClick={() => setCurrentPage(page => Math.max(1, page - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="an-page-num">{currentPage}</span>
            <button
              className="an-page-btn"
              onClick={() => setCurrentPage(page => Math.min(totalPages, page + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
