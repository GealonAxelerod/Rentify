import { createContext, useContext, useState } from 'react'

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

    void password
    signAdminIn({
      id: Date.now(),
      name: cleanEmail.split('@')[0].replace(/[._-]+/g, ' '),
      email: cleanEmail,
      role: 'admin',
    })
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
