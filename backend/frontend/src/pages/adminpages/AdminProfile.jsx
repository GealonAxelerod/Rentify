import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ShieldCheck,
  Mail,
  User,
  BadgeCheck,
  KeyRound,
  Calendar,
} from 'lucide-react'
import { useAdmin } from '../../contexts/AdminContext'
import './AdminProfile.css'

export default function AdminProfile() {
  const { admin } = useAdmin()
  const navigate = useNavigate()

  if (!admin) return null

  const joined = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  const fields = [
    { label: 'Admin ID', value: admin.id, Icon: KeyRound },
    { label: 'Full name', value: admin.name, Icon: User },
    { label: 'Email address', value: admin.email, Icon: Mail },
    { label: 'Role', value: admin.role === 'admin' ? 'Administrator' : admin.role, Icon: ShieldCheck },
    { label: 'Account status', value: 'Active', Icon: BadgeCheck },
    { label: 'Member since', value: joined, Icon: Calendar },
  ]

  return (
    <div className="ap-root">
      <div className="ap-header">
        <div>
          <h1 className="ap-title">Admin Profile</h1>
          <p className="ap-subtitle">Your account credentials and details.</p>
        </div>
        <button className="ap-back-btn" onClick={() => navigate('/admin')}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>

      <div className="ap-card">
        {/* ── Profile identity ── */}
        <div className="ap-identity">
          <div className="ap-avatar">{admin.avatar}</div>
          <div className="ap-identity-meta">
            <h2 className="ap-name">{admin.name}</h2>
            <p className="ap-email">{admin.email}</p>
            <span className="ap-role-badge">
              <ShieldCheck size={13} /> Administrator
            </span>
          </div>
        </div>

        <div className="ap-divider" />

        {/* ── Credential fields ── */}
        <div className="ap-fields">
          {fields.map(({ label, value, Icon }) => (
            <div className="ap-field" key={label}>
              <span className="ap-field-icon"><Icon size={16} /></span>
              <div className="ap-field-body">
                <span className="ap-field-label">{label}</span>
                <span className="ap-field-value">{value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
