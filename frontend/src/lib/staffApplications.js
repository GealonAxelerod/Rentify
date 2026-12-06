import { createDemoStaffAccount } from './api'

// ── Demo staff applications ───────────────────────────────────────────────
// Mirrors the admin approval pipeline from the reference design: a customer
// creates a staff application on the shared sign-up form, an admin approves
// or rejects it, and approval issues a one-time staff code that the
// applicant signs in with on the shared sign-in form.
const staffApplicationsKey = 'rentify_demo_staff_applications'
const demoUsersKey = 'rentify_demo_users'

const readApplications = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(staffApplicationsKey) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

const writeApplications = applications => {
  try {
    localStorage.setItem(staffApplicationsKey, JSON.stringify(applications))
  } catch { /* storage unavailable */ }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('rentify:staff-applications-updated'))
  }
}

// Also upserts the applicant into the demo customer registry (skip when the
// email already exists) so the shared sign-in form recognizes the email.
const upsertDemoUser = ({ name, email }) => {
  const normalizedEmail = email.trim().toLowerCase()
  let users = []
  try {
    const saved = JSON.parse(localStorage.getItem(demoUsersKey) || '[]')
    if (Array.isArray(saved)) users = saved
  } catch { /* fall through */ }
  if (users.some(user => user.email === normalizedEmail)) return
  const user = {
    id: Date.now(),
    name: name.trim(),
    email: normalizedEmail,
    location: 'San Francisco, CA',
    avatar: name.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase(),
  }
  try {
    localStorage.setItem(demoUsersKey, JSON.stringify([...users, user]))
  } catch { /* storage unavailable */ }
}

export function getAdminStaffApplications() {
  return readApplications().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getCustomerStaffApplications(email) {
  const normalizedEmail = (email || '').trim().toLowerCase()
  if (!normalizedEmail) return []
  return readApplications()
    .filter(application => application.email === normalizedEmail)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function createStaffApplication({ name, email }) {
  const normalizedName = (name || '').trim()
  const normalizedEmail = (email || '').trim().toLowerCase()
  if (!normalizedName) throw new Error('Full name is required to apply for staff access.')
  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new Error('A valid email address is required to apply for staff access.')
  }

  const applications = readApplications()
  const pending = applications.find(application =>
    application.email === normalizedEmail && application.status === 'pending'
  )
  if (pending) {
    throw new Error('A staff application is already pending for this email. Wait for an admin review.')
  }

  const createdAt = new Date().toISOString()
  const application = {
    id: `SA-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: normalizedName,
    email: normalizedEmail,
    status: 'pending',
    createdAt,
    adminNotification: {
      title: 'New staff application',
      message: `${normalizedName} (${normalizedEmail}) applied for a staff account. Approve or reject the application.`,
      recipient: 'admin',
      createdAt,
    },
  }
  writeApplications([...applications, application])
  return application
}

// Reviews a pending application. Approval issues the staff code through the
// demo staff registry and records the approval email artifact; rejection
// clears any previously issued code for that email.
export function reviewStaffApplication(id, status) {
  if (status !== 'approved' && status !== 'rejected') {
    throw new Error('Staff applications can only be approved or rejected.')
  }
  const applications = readApplications()
  const index = applications.findIndex(application => String(application.id) === String(id))
  if (index < 0) throw new Error('Staff application not found.')
  if (applications[index].status !== 'pending') {
    throw new Error('This application has already been reviewed.')
  }

  const application = applications[index]
  const approved = status === 'approved'
  const reviewedAt = new Date().toISOString()

  let code = null
  let approvalEmail = null
  if (approved) {
    const record = createDemoStaffAccount({ name: application.name, email: application.email })
    upsertDemoUser({ name: application.name, email: application.email })
    code = record.code
    approvalEmail = {
      from: 'Rentify Admin <admin@rentify.com>',
      to: application.email,
      subject: 'Your Rentify Staff Account is Approved',
      body: [
        `Hi ${application.name},`,
        '',
        'Your staff account application has been approved. Use your customer email, any password you know for it, and the one-time staff code below to sign in on the shared login form:',
        '',
        `Staff code: ${code}`,
        '',
        'Enter the code in the "Staff code" field that appears after your email. Keep it confidential — anyone with it can act as you.',
      ].join('\n'),
      sentAt: reviewedAt,
    }
  }

  const updatedApplication = {
    ...application,
    status,
    reviewedAt,
    ...(approved
      ? { code, approvalEmail }
      : {
        rejectionReason: 'The admin declined this staff application.',
        customerNotification: {
          title: 'Staff Application Update',
          message: `Your staff application was reviewed and rejected. Contact your Rentify admin if you believe this is a mistake.`,
        },
      }),
  }
  applications[index] = updatedApplication
  writeApplications(applications)
  return updatedApplication
}
