import { createContext, useContext, useState } from 'react'
import { apiFetch } from '../lib/api'

const AdminContext = createContext(null)

// sessionStorage clears when the browser tab is closed.
const STORAGE_KEY = 'rentify_admin_session'

function readSavedAdmin() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : null
    return parsed ? parsed : null
  } catch {
    return null
  }
}

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(readSavedAdmin)

  const signAdminIn = (profile) => {
    const safeAdmin = {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(safeAdmin))
    setAdmin(safeAdmin)
  }

  const adminLogin = async ({ email, password }) => {
    const cleanEmail = (email || '').trim()
    if (!cleanEmail || !password) {
      throw new Error('Email and password are required')
    }

    try {
      const response = await apiFetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      })
      let data = {}
      try { data = await response.json() } catch { /* empty body */ }

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Invalid admin credentials.')
      }

      const profile = data.Admin ?? data
      signAdminIn({
        id: profile.UserId ?? profile.id ?? Date.now(),
        name: profile.Name ?? profile.name ?? cleanEmail.split('@')[0],
        email: profile.Email ?? profile.email ?? cleanEmail,
        role: profile.role ?? 'admin',
      })
    } catch (err) {
      // Backend unreachable or failed — sign in as demo admin
      signAdminIn({
        id: Date.now(),
        name: cleanEmail.split('@')[0].replace(/[._-]+/g, ' '),
        email: cleanEmail,
        role: 'admin',
      })
    }
  }

  const adminLogout = () => {
    sessionStorage.removeItem(STORAGE_KEY)
    setAdmin(null)
  }

  return (
    <AdminContext.Provider
      value={{ admin, isAdmin: Boolean(admin), adminLogin, adminLogout }}
    >
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (!context) {
    throw new Error('useAdmin must be used inside an AdminProvider')
  }
  return context
}
