// Shared stub component for admin pages not yet fully implemented.
// Import and use: <AdminStub title="Page Name" />
import { Construction, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function AdminStub({ title = 'Coming Soon' }) {
  const navigate = useNavigate()

  return (
    <div
      className="admin-stub"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        gap: '14px',
        color: 'var(--ink-4)',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <Construction size={40} strokeWidth={1.5} />
      <h2 className="admin-stub-title" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--ink-2)' }}>{title}</h2>
      <p className="admin-stub-desc" style={{ fontSize: '14px', maxWidth: '320px', textAlign: 'center', lineHeight: 1.6 }}>
        This page is under construction. Check back soon.
      </p>
      <button
        className="btn-outline"
        onClick={() => navigate('/admin')}
        style={{
          width: 'auto',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 20px',
          borderRadius: 999,
          fontSize: 14,
          background: 'var(--surface-1)',
          color: 'var(--ink-2)',
          border: '1.5px solid var(--line-1)',
          cursor: 'pointer',
          transition: 'all 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-line)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.color = ''; e.currentTarget.style.transform = ''; }}
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>
    </div>
  )
}
