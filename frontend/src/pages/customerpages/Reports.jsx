import { Construction, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Reports() {
  const navigate = useNavigate()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 14, color: 'var(--ink-4)', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Construction size={40} strokeWidth={1.5} />
      <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink-2)' }}>Reports &amp; Analytics</h2>
      <p style={{ fontSize: 14, maxWidth: 320, textAlign: 'center', lineHeight: 1.6 }}>
        Analytics and export tools are not yet implemented.
      </p>
      <button
        onClick={() => navigate('/admin')}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 999, fontSize: 14, background: 'var(--surface-1)', color: 'var(--ink-2)', border: '1.5px solid var(--line-1)', cursor: 'pointer' }}
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>
    </div>
  )
}
