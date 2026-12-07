import { useState, useMemo } from 'react'
import PropTypes from 'prop-types'
import {
  Wallet,
  Download,
  TrendingUp,
  Eye,
  MessageCircle,
  Percent,
} from 'lucide-react'
import './AdminEarnings.css'

// ── Sample data (mirrors AdminOverview EARNINGS_DATA) ───────
const EARNINGS_DATA = {
  '7days': [
    { label: 'Mon', value: 4200 },
    { label: 'Tue', value: 6800 },
    { label: 'Wed', value: 3900 },
    { label: 'Thu', value: 7200 },
    { label: 'Fri', value: 8900 },
    { label: 'Sat', value: 5600 },
    { label: 'Sun', value: 5750 },
  ],
  '30days': [
    { label: 'W1', value: 9400 },
    { label: 'W2', value: 11200 },
    { label: 'W3', value: 8700 },
    { label: 'W4', value: 13050 },
  ],
  '90days': [
    { label: 'Oct', value: 32000 },
    { label: 'Nov', value: 38500 },
    { label: 'Dec', value: 42350 },
  ],
}

const RANGE_TABS = [
  { key: '7days',  label: '7 days' },
  { key: '30days', label: '30 days' },
  { key: '90days', label: '90 days' },
]

const VERIFIED_STORE_REVENUE = []

const CATEGORIES = [
  { label: 'Cameras',  pct: 60, color: 'var(--primary)' },
  { label: 'Outdoor',  pct: 25, color: 'var(--highlight)' },
  { label: 'Drones',   pct: 15, color: 'var(--navy)' },
]

const SNAPSHOT = [
  { label: 'Total views',    value: '1,247', Icon: Eye },
  { label: 'Inquiries',      value: '34',    Icon: MessageCircle },
  { label: 'Conversion',     value: '8.2%',  Icon: Percent },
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

function formatPHP(n) {
  return '₱' + n.toLocaleString()
}

// ── Bar chart (mirrors AdminOverview) ───────────────────────
function EarningsBarChart({ data }) {
  const max = Math.max(...data.map((d) => d.value))
  return (
    <div className="ae-bar-chart">
      {data.map((d) => (
        <div key={d.label} className="ae-bar-col">
          <div className="ae-bar-wrap">
            <div
              className="ae-bar-fill"
              style={{ height: `${Math.round((d.value / max) * 100)}%` }}
              title={formatPHP(d.value)}
            />
          </div>
          <span className="ae-bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

EarningsBarChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string,
    value: PropTypes.number,
  })).isRequired,
}// ── Main Component ───────────────────────────────────────────
export default function AdminEarnings() {
  const [range, setRange] = useState('7days')
  const [exportDone, setExportDone] = useState(false)

  const earningsData = EARNINGS_DATA[range]
  const rangeTotal = useMemo(
    () => earningsData.reduce((sum, d) => sum + d.value, 0),
    [earningsData]
  )
  const allTimeTotal = 42350

  function handleExport() {
    const rows = VERIFIED_STORE_REVENUE.map((record) => [
      record.id,
      record.item,
      formatPHP(record.amount),
      record.date,
      record.state,
    ])
    const csv = buildCsv(
      ['Transaction ID', 'Item', 'Revenue Amount', 'Date', 'Status'],
      rows
    )
    downloadCsv(csv, `rentify-earnings-${range}.csv`)
    setExportDone(true)
    setTimeout(() => setExportDone(false), 2200)
  }

  return (
    <div className="ae-root">

      {/* ── Page Header ── */}
      <div className="ae-page-header">
        <div>
          <h1 className="ae-page-title">Earnings &amp; Payments</h1>
          <p className="ae-page-subtitle">
            Rentify Store revenue and category performance.
          </p>
          <p className="ae-page-subtitle">
            Demo data only—not actual Rentify Store revenue.
          </p>
        </div>
        <button
          className={`ae-export-btn${exportDone ? ' ae-export-done' : ''}`}
          onClick={handleExport}
        >
          <Download size={15} />
          {exportDone ? 'Exported' : 'Export'}
        </button>
      </div>

      {/* ── Total earnings card ── */}
      <div className="ae-summary-card">
        <div className="ae-summary-left">
          <div className="ae-summary-icon">
            <Wallet size={20} />
          </div>
          <div>
            <h2 className="ae-summary-title">Total earnings (demo)</h2>
            <p className="ae-summary-sub">Sample figure—not verified store revenue</p>
          </div>
        </div>
        <div className="ae-summary-value-group">
          <span className="ae-summary-value">{formatPHP(allTimeTotal)}</span>
          <span className="ae-summary-trend">
            <TrendingUp size={14} />
            Sample trend: 12% increase in October
          </span>
        </div>
      </div>

      {/* ── Revenue card ── */}
      <div className="ae-revenue-card">
        <div className="ae-card-header">
          <div>
            <h2 className="ae-card-title">Revenue</h2>
            <p className="ae-card-subtitle">
              {formatPHP(rangeTotal)} demo total for the selected period
            </p>
          </div>
          <div className="ae-range-tabs">
            {RANGE_TABS.map((t) => (
              <button
                key={t.key}
                className={`ae-range-tab${range === t.key ? ' ae-range-tab-active' : ''}`}
                onClick={() => setRange(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ae-chart-area">
          <EarningsBarChart data={earningsData} />
        </div>

        {/* Performance snapshot */}
        <div className="ae-snapshot">
          {SNAPSHOT.map(({ label, value, Icon }) => (
            <div key={label} className="ae-snapshot-item">
              <Icon size={16} className="ae-snapshot-icon" />
              <div>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Revenue by category */}
        <div className="ae-categories">
          <h3 className="ae-section-title">Revenue by category</h3>
          {CATEGORIES.map((c) => (
            <div key={c.label} className="ae-category-row">
              <div className="ae-category-head">
                <span>{c.label}</span>
                <span>{c.pct}%</span>
              </div>
              <div className="ae-category-track">
                <div
                  className="ae-category-fill"
                  style={{ width: `${c.pct}%`, background: c.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Store revenue card ── */}
      <div className="ae-payouts-card">
        <div className="ae-card-header">
          <div>
            <h2 className="ae-card-title">Rentify Store revenue</h2>
            <p className="ae-card-subtitle">Verified store revenue transactions</p>
          </div>
        </div>

        <div className="ae-table-wrap">
          <table className="ae-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Item</th>
                <th>Revenue</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {VERIFIED_STORE_REVENUE.length === 0 ? (
                <tr>
                  <td colSpan="5" className="ae-muted" style={{ textAlign: 'center', padding: '24px' }}>
                    No verified Rentify Store revenue records are available yet.
                  </td>
                </tr>
              ) : VERIFIED_STORE_REVENUE.map((record) => (
                  <tr key={record.id} className="ae-row">
                    <td className="ae-payout-id">{record.id}</td>
                    <td className="ae-muted">{record.item}</td>
                    <td className="ae-amount">{formatPHP(record.amount)}</td>
                    <td className="ae-muted">{record.date}</td>
                    <td>{record.state}</td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="ae-pagination">
          <span className="ae-pagination-label">
            Showing {VERIFIED_STORE_REVENUE.length} of {VERIFIED_STORE_REVENUE.length} store revenue records
          </span>
          <div className="ae-pagination-controls">
            <button className="ae-page-btn" disabled>Previous</button>
            <span className="ae-page-num">1</span>
            <button className="ae-page-btn" disabled>Next</button>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <p className="ae-footer">
        Rentify · Admin workspace · All dates and times in Philippine Standard Time (UTC+8)
      </p>
    </div>
  )
}
