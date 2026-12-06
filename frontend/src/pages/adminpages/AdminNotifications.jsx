import { useState, useMemo } from 'react'
import {
  Inbox,
  FilePlus2,
  PackageCheck,
  Flag,
  CalendarDays,
  AlertTriangle,
  Wallet,
  ArrowRight,
} from 'lucide-react'
import './AdminNotifications.css'

// ── Sample data ─────────────────────────────────────────────
const NOTIFICATIONS = [
  {
    id: 'ANN-2052',
    event: 'New request',
    detail: 'RQ-2052 · Mia Reyes',
    route: 'Rental requests',
    received: 'Today, 9:14 AM',
    state: 'unread',
    icon: 'request',
  },
  {
    id: 'ANN-2048',
    event: 'Return received',
    detail: 'RT-2048',
    route: 'Active tracking',
    received: 'Today, 7:48 AM',
    state: 'unread',
    icon: 'tracking',
  },
  {
    id: 'ANN-2047',
    event: 'Review flagged',
    detail: 'RV-106 · Luis Tan',
    route: 'Reviews',
    received: 'Yesterday, 4:47 PM',
    state: 'unread',
    icon: 'flagged',
  },
  {
    id: 'ANN-2046',
    event: 'Pickup reminder',
    detail: 'RT-2051 · Jessa Yu',
    route: 'Bookings',
    received: 'Yesterday, 9:15 AM',
    state: 'read',
    icon: 'booking',
  },
  {
    id: 'ANN-2045',
    event: 'Return overdue',
    detail: 'RT-2045',
    route: 'Active tracking',
    received: 'Mon, 6:02 AM',
    state: 'read',
    icon: 'overdue',
  },
  {
    id: 'ANN-2044',
    event: 'Payout reconciled',
    detail: 'PO-3101 · Alex Rivera · ₱12,450',
    route: 'Earnings & payments',
    received: 'Sun, 5:30 PM',
    state: 'read',
    icon: 'payout',
  },
]

const EVENT_META = {
  request:  { icon: FilePlus2,     cls: 'ann-ic-blue' },
  tracking: { icon: PackageCheck,  cls: 'ann-ic-teal' },
  flagged:  { icon: Flag,          cls: 'ann-ic-orange' },
  booking:  { icon: CalendarDays,  cls: 'ann-ic-blue' },
  overdue:  { icon: AlertTriangle, cls: 'ann-ic-red' },
  payout:   { icon: Wallet,        cls: 'ann-ic-violet' },
}

const PAGE_SIZE = 4
const TABS = [
  { key: 'all',    label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'read',   label: 'Read' },
]

// ── Main Component ───────────────────────────────────────────
export default function AdminNotifications() {
  const [activeTab, setActiveTab] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  const counts = useMemo(() => ({
    all: NOTIFICATIONS.length,
    unread: NOTIFICATIONS.filter(n => n.state === 'unread').length,
    read: NOTIFICATIONS.filter(n => n.state === 'read').length,
  }), [])

  const filtered = useMemo(() => {
    if (activeTab === 'all') return NOTIFICATIONS
    return NOTIFICATIONS.filter(n => n.state === activeTab)
  }, [activeTab])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const pageNotifications = filtered.slice(startIndex, startIndex + PAGE_SIZE)
  const endIndex = Math.min(startIndex + PAGE_SIZE, filtered.length)

  return (
    <div className="ann-root">

      {/* ── Page Header ── */}
      <div className="ann-page-header">
        <div>
          <h1 className="ann-page-title">Notifications</h1>
          <p className="ann-page-subtitle">
            Rental events, operational reminders and your admin alert preferences.
          </p>
        </div>
      </div>

      {/* ── Inbox card ── */}
      <div className="ann-inbox-card">
        <div className="ann-inbox-left">
          <div className="ann-inbox-icon">
            <Inbox size={20} />
          </div>
          <div>
            <h2 className="ann-inbox-title">Inbox</h2>
            <p className="ann-inbox-sub">
              {counts.unread} unread notifications · Most recent first
            </p>
          </div>
        </div>
      </div>

      {/* ── Main card ── */}
      <div className="ann-main-card">
        <div className="ann-card-header">
          <div>
            <h2 className="ann-card-title">Admin alerts</h2>
            <p className="ann-card-subtitle">
              Rental, review and payout events routed to their destination pages.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="ann-tabs-bar">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`ann-tab${activeTab === t.key ? ' ann-tab-active' : ''}`}
              onClick={() => {
                setActiveTab(t.key)
                setCurrentPage(1)
              }}
            >
              {t.label}
              <span className="ann-tab-count">{counts[t.key]}</span>
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="ann-table-wrap">
          <table className="ann-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Route</th>
                <th>Received</th>
                <th>State</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr className="ann-empty-row">
                  <td colSpan={4}>
                    <div className="ann-empty">
                      <Inbox size={30} color="#CBD5E1" />
                      <p>No {activeTab} notifications</p>
                    </div>
                  </td>
                </tr>
              ) : (
                pageNotifications.map(n => {
                  const meta = EVENT_META[n.icon] || EVENT_META.request
                  const Icon = meta.icon
                  const iconCls = meta.cls
                  return (
                    <tr key={n.id} className="ann-row">
                      <td>
                        <div className="ann-event-cell">
                          <span className={`ann-event-icon ${iconCls}`}>
                            <Icon size={15} />
                          </span>
                          <div className="ann-event-text">
                            <strong>{n.event}</strong>
                            <span>{n.detail}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="ann-route-chip">
                          {n.route}
                          <ArrowRight size={11} />
                        </span>
                      </td>
                      <td className="ann-received-cell">{n.received}</td>
                      <td>
                        <span className={`ann-pill ann-pill-${n.state}`}>
                          {n.state === 'unread' ? 'Unread' : 'Read'}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="ann-pagination">
          <span className="ann-pagination-label">
            Showing {filtered.length === 0 ? 0 : startIndex + 1}
            {filtered.length > 0 && `–${endIndex}`} of {filtered.length} notifications
          </span>
          <div className="ann-pagination-controls">
            <button
              className="ann-page-btn"
              onClick={() => setCurrentPage(page => Math.max(1, page - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="ann-page-num">{currentPage}</span>
            <button
              className="ann-page-btn"
              onClick={() => setCurrentPage(page => Math.min(totalPages, page + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <p className="ann-footer">
        Rentify · Admin workspace · All dates and times in Philippine Standard Time (UTC+8)
      </p>
    </div>
  )
}
