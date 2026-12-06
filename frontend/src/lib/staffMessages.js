// ── Demo staff complaint messaging ───────────────────────────────────────
// Customers with a complaint reach out to staff; staff read and reply from
// the /staff/messages inbox. Mirrors the staffApplications.js pattern: a
// localStorage key plus a custom window event so in-app updates propagate
// live between the customer side and the staff side.
const staffMessagesKey = 'rentify_demo_staff_messages'
const demoUsersKey = 'rentify_demo_users'

const readThreads = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(staffMessagesKey) || 'null')
    if (Array.isArray(saved)) return saved
  } catch { /* fall through to seed */ }
  return seedThreads()
}

const writeThreads = threads => {
  try {
    localStorage.setItem(staffMessagesKey, JSON.stringify(threads))
  } catch { /* storage unavailable */ }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('rentify:staff-messages-updated'))
  }
}

// Upserts the customer into the demo user registry (skips existing emails)
// so the shared sign-in form recognizes the customer's email.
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

// Seed complaint threads, in case storage has never been written yet.
const seedThreads = () => {
  const now = Date.now()
  const hour = 3600000
  const threads = [
    {
      id: 'CM-1001',
      customerName: 'Mika Santos',
      customerEmail: 'mika.santos@example.com',
      subject: 'Incorrect item details on listing',
      status: 'open',
      createdAt: new Date(now - 26 * hour).toISOString(),
      messages: [
        {
          id: 'CM-1001-M1',
          from: 'customer',
          senderName: 'Mika Santos',
          text: 'Hi! I just rented the Canon EOS R6 but the listing said it came with the 35mm lens and it did not. Can someone help me sort this out?',
          sentAt: new Date(now - 26 * hour).toISOString(),
        },
      ],
    },
    {
      id: 'CM-1002',
      customerName: 'John Reyes',
      customerEmail: 'john.reyes@example.com',
      subject: 'Late return not charged correctly',
      status: 'open',
      createdAt: new Date(now - 8 * hour).toISOString(),
      messages: [
        {
          id: 'CM-1002-M1',
          from: 'customer',
          senderName: 'John Reyes',
          text: 'My DJI Mini 3 Pro rental was returned two hours late and I was charged the full late fee. The owner waived it when I spoke to them in person — please fix my bill.',
          sentAt: new Date(now - 8 * hour).toISOString(),
        },
        {
          id: 'CM-1002-M2',
          from: 'staff',
          senderName: 'Rentify Staff',
          text: 'Thanks for flagging this, John. I located the late fee on booking #4521 and reversed it. You should see the refund within 24 hours.',
          sentAt: new Date(now - 5 * hour).toISOString(),
        },
      ],
    },
    {
      id: 'CM-1003',
      customerName: 'Aira Cruz',
      customerEmail: 'aira.cruz@example.com',
      subject: 'User conduct during pickup',
      status: 'resolved',
      createdAt: new Date(now - 70 * hour).toISOString(),
      messages: [
        {
          id: 'CM-1003-M1',
          from: 'customer',
          senderName: 'Aira Cruz',
          text: 'The owner cancelled my tent pickup last minute with no explanation and the booking was non-refundable. I would like this reviewed.',
          sentAt: new Date(now - 70 * hour).toISOString(),
        },
        {
          id: 'CM-1003-M2',
          from: 'staff',
          senderName: 'Rentify Staff',
          text: "We reviewed the booking and issued a full refund to your card since the cancellation happened on the owner's side. Sorry for the trouble, Aira.",
          sentAt: new Date(now - 40 * hour).toISOString(),
        },
      ],
    },
  ]
  try {
    localStorage.setItem(staffMessagesKey, JSON.stringify(threads))
  } catch { /* storage unavailable — threads are still returned in memory */ }
  return threads
}

export function getStaffComplaintThreads() {
  const threads = readThreads()
  const sentAtOf = thread => (lastMessageSentAt(thread) || thread.createdAt || '')
  return [...threads].sort((a, b) => sentAtOf(b).localeCompare(sentAtOf(a)))
}

// A thread with missing or malformed messages must not break the sort.
function lastMessageSentAt(thread) {
  if (!thread || !Array.isArray(thread.messages) || thread.messages.length === 0) return null
  return thread.messages[thread.messages.length - 1]?.sentAt || null
}

export function getStaffOpenCount() {
  return readThreads().filter(thread => thread.status === 'open').length
}

// A customer files a complaint — it lands directly in the staff inbox.
export function createCustomerComplaint({ customerName, customerEmail, subject, message }) {
  const normalizedName = (customerName || '').trim()
  const normalizedEmail = (customerEmail || '').trim().toLowerCase()
  const normalizedMessage = (message || '').trim()
  if (!normalizedName) throw new Error('Your name is required to send this complaint.')
  if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) throw new Error('A valid email address is required to send this complaint.')
  if (!normalizedMessage) throw new Error('Please write a short message so the staff team can help.')

  const threads = readThreads()
  const sentAt = new Date().toISOString()
  const thread = {
    id: `CM-${Date.now()}`,
    customerName: normalizedName,
    customerEmail: normalizedEmail,
    subject: (subject || 'Customer complaint').trim(),
    status: 'open',
    createdAt: sentAt,
    messages: [
      {
        id: `${Date.now()}-M1`,
        from: 'customer',
        senderName: normalizedName,
        text: normalizedMessage,
        sentAt,
      },
    ],
  }
  upsertDemoUser({ name: normalizedName, email: normalizedEmail })
  writeThreads([...threads, thread])
  return thread
}

// Staff replies inside a thread.
export function replyToComplaint(threadId, text, staffName = 'Rentify Staff') {
  const normalizedText = (text || '').trim()
  if (!normalizedText) throw new Error('Please write a reply before sending.')
  const threads = readThreads()
  const index = threads.findIndex(thread => String(thread.id) === String(threadId))
  if (index < 0) throw new Error('This complaint thread was not found.')
  const message = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    from: 'staff',
    senderName: staffName,
    text: normalizedText,
    sentAt: new Date().toISOString(),
  }
  const updatedThread = {
    ...threads[index],
    messages: [...threads[index].messages, message],
  }
  const updatedThreads = threads.map((t, i) => i === index ? updatedThread : t)
  writeThreads(updatedThreads)
  return updatedThread
}

export function resolveComplaint(threadId) {
  const threads = readThreads()
  const index = threads.findIndex(thread => String(thread.id) === String(threadId))
  if (index < 0) throw new Error('This complaint thread was not found.')
  const updated = { ...threads[index], status: 'resolved', resolvedAt: new Date().toISOString() }
  writeThreads(threads.map((t, i) => i === index ? updated : t))
  return updated
}

export function reopenComplaint(threadId) {
  const threads = readThreads()
  const index = threads.findIndex(thread => String(thread.id) === String(threadId))
  if (index < 0) throw new Error('This complaint thread was not found.')
  const updated = { ...threads[index], status: 'open', resolvedAt: null }
  writeThreads(threads.map((t, i) => i === index ? updated : t))
  return updated
}
