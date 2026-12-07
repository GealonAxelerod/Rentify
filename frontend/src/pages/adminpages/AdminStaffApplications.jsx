import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  RefreshCw,
  Mail,
  KeyRound,
  SendHorizonal,
  FileText,
  Copy,
  Check,
} from 'lucide-react'
import { getAdminStaffApplications, reviewStaffApplication } from '../../lib/staffApplications'
import { useApp } from '../../contexts/AppContext'
import RentifyModal from '../../components/RentifyModal'
import './AdminRentalRequests.css'
import './AdminStaffApplications.css'

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}

function initials(name) {
  return (name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

// Map application status → the rr-* badge/tab keys defined in AdminRentalRequests.css
const STATUS_TABS = [
  { key: 'pending',  label: 'Pending',  color: 'orange', badge: 'pending'  },
  { key: 'approved', label: 'Approved', color: 'green',  badge: 'accepted' },
  { key: 'rejected', label: 'Rejected', color: 'red',    badge: 'declined' },
]

export default function AdminStaffApplications() {
  const { addNotification } = useApp()
  const [applications, setApplications] = useState([])
  const [activeTab, setActiveTab]       = useState('pending')
  const [updating, setUpdating]         = useState(null)
  const [error, setError]              = useState('')
  const [codeSentApplication, setCodeSentApplication] = useState(null)
  const [emailView, setEmailView]       = useState(null)
  const [copied, setCopied]             = useState(false)

  const loadApplications = useCallback(() => {
    setError('')
    try {
      setApplications(getAdminStaffApplications())
    } catch (err) {
      setError(err.message || 'Could not load staff applications')
    }
  }, [])

  useEffect(() => { loadApplications() }, [loadApplications])

  // Live updates: cross-tab storage events + same-tab writes from the
  // sign-up form's staff application flow.
  useEffect(() => {
    const handleStorage = event => {
      if (event.key === 'rentify_demo_staff_applications') loadApplications()
    }
    const handleUpdated = () => loadApplications()
    window.addEventListener('storage', handleStorage)
    window.addEventListener('rentify:staff-applications-updated', handleUpdated)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('rentify:staff-applications-updated', handleUpdated)
    }
  }, [loadApplications])

  const counts = useMemo(() => ({
    pending:  applications.filter(a => a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  }), [applications])

  const visible = applications.filter(a => a.status === activeTab)
  const activeTabDef = STATUS_TABS.find(tab => tab.key === activeTab)

  function approveApplication(application) {
    setUpdating(application.id)
    setError('')
    try {
      const updated = reviewStaffApplication(application.id, 'approved')
      loadApplications()
      setCodeSentApplication(updated)
      addNotification({
        type: 'staff_application_approved',
        customerId: updated.email,
        title: 'Staff application approved',
        message: `A staff code was issued to ${updated.name} (${updated.email}). They can now sign in on the shared login form.`,
      })
    } catch (err) {
      setError(err.message || 'Unable to approve this application')
    } finally {
      setUpdating(null)
    }
  }

  function rejectApplication(application) {
    setUpdating(application.id)
    setError('')
    try {
      const updated = reviewStaffApplication(application.id, 'rejected')
      loadApplications()
      addNotification({
        type: 'staff_application_rejected',
        customerId: updated.email,
        title: updated.customerNotification.title,
        message: updated.customerNotification.message,
      })
    } catch (err) {
      setError(err.message || 'Unable to reject this application')
    } finally {
      setUpdating(null)
    }
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch { /* clipboard unavailable — the code stays visible to read */ }
  }

  return (
    <div className="rr-root">

      {/* Page Header */}
      <div className="rr-page-header">
        <div>
          <h1 className="rr-page-title">Applications</h1>
          <p className="rr-page-subtitle">Review and manage staff account applications from the shared sign-up form.</p>
        </div>
        <div className="rr-header-controls">
          <button className="rr-filter-btn" onClick={loadApplications}>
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
          <div><p className="rr-sc-label">Approved</p><p className="rr-sc-value">{counts.approved}</p></div>
        </div>
        <div className="rr-summary-card rr-sc-declined">
          <span className="rr-sc-icon"><XCircle size={20} /></span>
          <div><p className="rr-sc-label">Rejected</p><p className="rr-sc-value">{counts.rejected}</p></div>
        </div>
        <div className="rr-summary-card rr-sc-total">
          <span className="rr-sc-icon"><Users size={20} /></span>
          <div><p className="rr-sc-label">Total Applications</p><p className="rr-sc-value">{applications.length}</p></div>
        </div>
      </div>

      {/* Main Card */}
      <div className="rr-main-card">
        <div className="rr-card-header">
          <div>
            <h2 className="rr-card-title">Staff Applications</h2>
            <p className="rr-card-subtitle">Approve to issue a staff code, or reject the application.</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="rr-tabs-bar">
          {STATUS_TABS.map(tab => (
            <button
              key={tab.key}
              className={`rr-tab ${activeTab === tab.key ? 'rr-tab-active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
              data-color={tab.color}
            >
              {tab.label}
              <span className={`rr-tab-count rr-tc-${tab.color}`}>{counts[tab.key]}</span>
            </button>
          ))}
        </div>

        {error && <div className="auth-error" style={{ margin: '12px 20px' }} role="alert">{error}</div>}

        <div className="rr-list">
          {visible.length === 0 ? (
            <div className="rr-empty">
              <CheckCircle2 size={36} color="#CBD5E1" />
              <p>No {activeTabDef ? activeTabDef.label.toLowerCase() : ''} applications</p>
            </div>
          ) : visible.map(application => (
            <article className="rr-request-card" key={application.id}>

              {/* Top row: Name | Status */}
              <div className="rr-item-top">
                <div className="rr-customer">
                  <span className="rr-avatar" style={{ background: '#6366F1' }}>
                    {initials(application.name)}
                  </span>
                  <div className="rr-customer-info">
                    <p className="rr-customer-name">{application.name}</p>
                    <p className="rr-item-name">{application.email}</p>
                  </div>
                </div>
                <div className="rr-meta-right">
                  <span className="rr-time-ago">Applied {formatDate(application.createdAt)}</span>
                  <span className={`rr-status-badge rr-status-${activeTabDef.badge}`}>
                    {activeTabDef.label}
                  </span>
                </div>
              </div>

              {/* Chips */}
              <div className="rr-chips">
                <span className="rr-chip rr-chip-blue">
                  <Mail size={12} />
                  {application.email}
                </span>
                {application.status === 'approved' && (
                  <span className="rr-chip rr-chip-blue">
                    <KeyRound size={12} />
                    Code issued
                  </span>
                )}
              </div>

              {/* Actions */}
              {application.status === 'pending' && (
                <div className="rr-actions">
                  <button className="rr-btn-decline" disabled={updating === application.id}
                    onClick={() => rejectApplication(application)}>
                    <XCircle size={14} />
                    {updating === application.id ? 'Updating…' : 'Reject'}
                  </button>
                  <button className="rr-btn-approve" disabled={updating === application.id}
                    onClick={() => approveApplication(application)}>
                    <CheckCircle2 size={14} />
                    {updating === application.id ? 'Updating…' : 'Approve'}
                  </button>
                </div>
              )}
              {application.status === 'approved' && (
                <div className="rr-actions">
                  <span className="rr-accepted-note">
                    <CheckCircle2 size={14} color="#059669" /> Staff code issued
                  </span>
                  <button className="rr-app-view-email"
                    onClick={() => { setEmailView(application); setCopied(false) }}>
                    <Mail size={14} /> View approval email
                  </button>
                </div>
              )}
              {application.status === 'rejected' && (
                <div className="rr-actions">
                  <span className="rr-declined-note">
                    <XCircle size={14} color="#DC2626" /> Application rejected
                  </span>
                </div>
              )}

            </article>
          ))}
        </div>
      </div>

      {/* "Staff Code Sent!" confirmation after approving */}
      {codeSentApplication && (
        <RentifyModal
          title="Staff Code Sent!"
          subtitle="Approval email delivered"
          icon={SendHorizonal}
          onClose={() => setCodeSentApplication(null)}
          closeLabel="Close code confirmation"
        >
          <div className="rr-app-code-panel">
            <p>
              A unique staff code has been sent to <strong>{codeSentApplication.email}</strong>.
              The applicant can now log in using the shared login form.
            </p>
            <div className="rr-app-code-box">
              <span className="rr-app-code-label"><KeyRound size={14} /> Staff code</span>
              <strong className="rr-app-code-value">{codeSentApplication.code}</strong>
            </div>
            <button
              className="rr-app-view-email"
              onClick={() => { setEmailView(codeSentApplication); setCodeSentApplication(null); setCopied(false) }}
            >
              <FileText size={14} /> View approval email
            </button>
          </div>
        </RentifyModal>
      )}

      {/* Viewable approval-email artifact */}
      {emailView && emailView.approvalEmail && (
        <RentifyModal
          title="Approval Email"
          subtitle={emailView.approvalEmail.subject}
          icon={FileText}
          onClose={() => setEmailView(null)}
          closeLabel="Close email preview"
          maxWidth="520px"
        >
          <div className="rr-app-email">
            <div className="rr-app-email-meta">
              <p><span>From</span>{emailView.approvalEmail.from}</p>
              <p><span>To</span>{emailView.approvalEmail.to}</p>
              <p><span>Sent</span>{formatDate(emailView.approvalEmail.sentAt)}</p>
            </div>
            <div className="rr-app-email-code">
              <KeyRound size={15} aria-hidden="true" />
              <strong>{emailView.code}</strong>
              <button type="button" className="rr-app-email-copy" onClick={() => copyCode(emailView.code)}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy code'}
              </button>
            </div>
            <pre className="rr-app-email-body">{emailView.approvalEmail.body}</pre>
          </div>
        </RentifyModal>
      )}

    </div>
  )
}
