import { mockItems } from '../data/mockData.js'
import { resolveApiConfig } from './apiConfig.js'

const appConfig = resolveApiConfig({
  demoMode: true,
})
export const API_BASE_URL = appConfig.apiBaseUrl
export const isDemoMode = appConfig.demoMode

const demoUsersKey = 'rentify_demo_users'
const demoRentalReviewsKey = 'rentify_demo_rental_reviews'
const demoRefundRequestsKey = 'rentify_demo_refund_requests'
const jsonResponse = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
})

function readStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function getDemoUser(email) {
  const normalizedEmail = email.trim().toLowerCase()
  return readStoredArray(demoUsersKey).find(user => user.email === normalizedEmail)
}

function getRecommendations(message) {
  const terms = message.toLowerCase().match(/[a-z0-9]+/g) || []
  const stopWords = new Set(['a', 'an', 'and', 'for', 'i', 'in', 'is', 'it', 'looking', 'need', 'of', 'or', 'rent', 'the', 'to', 'want', 'with'])
  const keywords = terms.filter(term => !stopWords.has(term))
  const budget = message.match(/(?:under|below|less than)\s*\$?(\d+)/i)
  const maxPrice = budget ? Number(budget[1]) : null
  const matches = mockItems
    .map(item => {
      const searchable = `${item.title} ${item.category} ${item.description}`.toLowerCase()
      return { item, score: keywords.reduce((total, term) => total + Number(searchable.includes(term)), 0) }
    })
    .filter(({ item, score }) => score > 0 && (maxPrice === null || item.price <= maxPrice))
    .sort((a, b) => b.score - a.score || Number(b.item.featured) - Number(a.item.featured))
    .slice(0, 3)
  const items = (matches.length ? matches.map(match => match.item) : mockItems
    .filter(item => maxPrice === null || item.price <= maxPrice)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 3))

  return {
    reply: matches.length
      ? 'Here are a few listings that may fit what you need.'
      : 'I could not find an exact match, but these popular rentals may help.',
    items,
    external: false,
  }
}

async function mockApiFetch(url, options = {}) {
  const requestUrl = new URL(url, window.location.origin)
  const method = (options.method || 'GET').toUpperCase()
  let body = {}
  if (options.body) {
    try {
      body = JSON.parse(options.body)
    } catch {
      return jsonResponse({ error: 'Request body must be valid JSON' }, 400)
    }
  }

  if (requestUrl.pathname === '/api/items' && method === 'GET') {
    return jsonResponse(mockItems)
  }

  if (requestUrl.pathname === '/api/auth/register' && method === 'POST') {
    const name = (typeof body.fullName === 'string' ? body.fullName.trim() : '') || (typeof body.name === 'string' ? body.name.trim() : '')
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (!email || typeof body.password !== 'string' || !body.password) {
      return jsonResponse({ error: 'Email and password are required' }, 400)
    }
    if (getDemoUser(email)) {
      return jsonResponse({ error: 'An account with this email already exists' }, 409)
    }
    const user = {
      id: Date.now(),
      name,
      email,
      location: 'San Francisco, CA',
      avatar: name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase(),
    }
    localStorage.setItem(demoUsersKey, JSON.stringify([...readStoredArray(demoUsersKey), user]))
    return jsonResponse({ user }, 201)
  }

  if (requestUrl.pathname === '/api/auth/login' && method === 'POST') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    
    // Accept ANY credentials in demo mode
    if (!email) {
      return jsonResponse({ error: 'Email is required' }, 400)
    }
    
    const user = getDemoUser(email) || {
      id: Date.now(),
      name: email.split('@')[0].replace(/[._-]+/g, ' '),
      email,
      location: 'San Francisco, CA',
      avatar: email.slice(0, 2).toUpperCase(),
    }
    return jsonResponse({ user })
  }

  if (requestUrl.pathname === '/api/auth/admin-login' && method === 'POST') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (!email) {
      return jsonResponse({ error: 'Email is required' }, 400)
    }
    return jsonResponse({
      Admin: {
        id: Date.now(),
        name: email.split('@')[0].replace(/[._-]+/g, ' '),
        email,
        role: 'admin',
      }
    })
  }

  if (requestUrl.pathname === '/api/auth/forgot-password' && method === 'POST') {
    return jsonResponse({ message: 'Demo mode: no reset email was sent.' })
  }

  if (requestUrl.pathname === '/api/auth/reset-password' && method === 'POST') {
    return jsonResponse({ message: 'Demo mode: the reset flow was previewed; no password was changed.' })
  }

  if (requestUrl.pathname === '/api/assistant/recommendations' && method === 'POST') {
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    if (!message) return jsonResponse({ error: 'Tell us what you are looking to rent' }, 400)
    return jsonResponse(getRecommendations(message))
  }

  if (requestUrl.pathname === '/api/rentals' && method === 'POST') {
    const rentals = (Array.isArray(body.items) ? body.items : []).map((item, index) => ({
      id: Date.now() + index,
      itemId: item.itemId,
      startDate: item.startDate,
      endDate: item.endDate,
      status: 'submitted',
      paymentMethod: body.paymentMethod,
      total: 0,
    }))
    return jsonResponse({ rentals }, 201)
  }

  if (requestUrl.pathname === '/api/rentals/reviews' && method === 'GET') {
    const customerId = requestUrl.searchParams.get('customerId')
    if (!customerId) return jsonResponse({ error: 'Customer ID is required' }, 400)
    return jsonResponse(readStoredArray(demoRentalReviewsKey)
      .filter(review => String(review.customerId) === customerId))
  }

  if (requestUrl.pathname === '/api/rentals/reviews' && method === 'POST') {
    const { rentalId, customerId, rating } = body
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    if (
      rentalId === undefined || rentalId === null ||
      customerId === undefined || customerId === null ||
      !Number.isInteger(rating) || rating < 1 || rating > 5 ||
      message.length > 500
    ) {
      return jsonResponse({ error: 'A rental, customer, valid rating, and message up to 500 characters are required' }, 400)
    }

    const reviews = readStoredArray(demoRentalReviewsKey)
    if (reviews.some(review =>
      String(review.rentalId) === String(rentalId) &&
      String(review.customerId) === String(customerId)
    )) {
      return jsonResponse({ error: 'A review has already been submitted for this rental' }, 409)
    }

    const review = {
      id: `RV-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      rentalId,
      customerId,
      rating,
      message,
      submittedAt: new Date().toISOString(),
    }
    localStorage.setItem(demoRentalReviewsKey, JSON.stringify([...reviews, review]))
    return jsonResponse(review, 201)
  }

  if (requestUrl.pathname === '/api/rentals/refund-requests' && method === 'GET') {
    const customerId = requestUrl.searchParams.get('customerId')
    if (!customerId) return jsonResponse({ error: 'Customer ID is required' }, 400)
    return jsonResponse(readStoredArray(demoRefundRequestsKey)
      .filter(request => String(request.customerId) === customerId))
  }

  if (requestUrl.pathname === '/api/rentals/refund-requests' && method === 'POST') {
    const { rentalId, customerId, productName } = body
    const amount = Number(body.amount)
    const reason = typeof body.reason === 'string' ? body.reason.trim() : ''
    const phoneNumber = typeof body.phoneNumber === 'string' ? body.phoneNumber.trim() : ''
    const hasValidId = value => (typeof value === 'string' || typeof value === 'number') && String(value).trim() !== ''
    if (
      !hasValidId(rentalId) ||
      !hasValidId(customerId) ||
      typeof productName !== 'string' || !productName.trim() || productName.trim().length > 200 ||
      body.amount === undefined || body.amount === null || body.amount === '' || !Number.isFinite(amount) || amount < 0 ||
      !reason || reason.length > 160 ||
      !phoneNumber || phoneNumber.length > 32
    ) {
      return jsonResponse({ error: 'A rental, customer, product, valid amount, reason, and phone number are required' }, 400)
    }

    const requests = readStoredArray(demoRefundRequestsKey)
    if (requests.some(request =>
      String(request.rentalId) === String(rentalId) &&
      String(request.customerId) === String(customerId)
    )) {
      return jsonResponse({ error: 'A refund request already exists for this rental' }, 409)
    }

    const refundRequest = {
      id: `RF-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      rentalId,
      customerId,
      customerName: typeof body.customerName === 'string' ? body.customerName.trim() : '',
      customerEmail: typeof body.customerEmail === 'string' ? body.customerEmail.trim() : '',
      productName: productName.trim(),
      amount,
      reason,
      phoneNumber,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem(demoRefundRequestsKey, JSON.stringify([...requests, refundRequest]))
    return jsonResponse(refundRequest, 201)
  }

  if (requestUrl.pathname === '/api/admin/refund-requests' && method === 'GET') {
    return jsonResponse(readStoredArray(demoRefundRequestsKey))
  }

  const refundStatusMatch = requestUrl.pathname.match(/^\/api\/admin\/refund-requests\/([^/]+)\/status$/)
  if (refundStatusMatch && method === 'PATCH') {
    if (body.status !== 'approved' && body.status !== 'rejected') {
      return jsonResponse({ error: 'Refund requests can only be approved or rejected' }, 400)
    }
    const refundRequestId = decodeURIComponent(refundStatusMatch[1])
    const requests = readStoredArray(demoRefundRequestsKey)
    const index = requests.findIndex(request => String(request.id) === refundRequestId)
    if (index < 0) return jsonResponse({ error: 'Refund request not found' }, 404)
    if (requests[index].status !== 'pending') {
      return jsonResponse({ error: 'This refund request has already been reviewed' }, 409)
    }

    const updatedRequest = {
      ...requests[index],
      status: body.status,
      reviewedAt: new Date().toISOString(),
    }
    requests[index] = updatedRequest
    localStorage.setItem(demoRefundRequestsKey, JSON.stringify(requests))
    return jsonResponse(updatedRequest)
  }

  if (requestUrl.pathname === '/api/admin/bookings' && method === 'GET') {
    return jsonResponse([
      { id: 101, renterName: 'Dana Cruz', itemTitle: 'Canon EOS R5 Camera', startDate: '2026-12-05', endDate: '2026-12-08', status: 'active', paymentMethod: 'gcash', total: 135 },
      { id: 102, renterName: 'Miguel Santos', itemTitle: 'PlayStation 5 Console', startDate: '2026-12-06', endDate: '2026-12-10', status: 'submitted', paymentMethod: 'cod', total: 100 },
      { id: 103, renterName: 'Ana Reyes', itemTitle: 'DeWalt Drill Set', startDate: '2026-11-20', endDate: '2026-11-23', status: 'completed', paymentMethod: 'paymaya', total: 45 },
    ])
  }

  if (/^\/api\/admin\/bookings\/\d+\/status$/.test(requestUrl.pathname) && method === 'PATCH') {
    const id = Number(requestUrl.pathname.split('/')[4])
    return jsonResponse({ id, renterName: 'Dana Cruz', itemTitle: 'Canon EOS R5 Camera', startDate: '2026-12-05', endDate: '2026-12-08', status: body.status || 'submitted', paymentMethod: 'gcash', total: 135 })
  }

  if (requestUrl.pathname === '/api/admin/customers' && method === 'GET') {
    return jsonResponse([
      { id: 1, name: 'Dana Cruz', email: 'dana@example.com', status: 'active', createdAt: '2026-11-10T08:00:00Z' },
      { id: 2, name: 'Miguel Santos', email: 'miguel@example.com', status: 'active', createdAt: '2026-11-18T08:00:00Z' },
      { id: 3, name: 'Ana Reyes', email: 'ana@example.com', status: 'inactive', createdAt: '2026-10-22T08:00:00Z' },
    ])
  }

  if (/^\/api\/admin\/customers\/\d+\/status$/.test(requestUrl.pathname) && method === 'PATCH') {
    const id = Number(requestUrl.pathname.split('/')[4])
    return jsonResponse({ id, name: 'Dana Cruz', email: 'dana@example.com', status: body.status || 'active', createdAt: '2026-11-10T08:00:00Z' })
  }

  if (requestUrl.pathname === '/api/auth/csrf' && method === 'GET') {
    return jsonResponse({ token: 'frontend-only' })
  }

  if (requestUrl.pathname === '/api/admin/items' && method === 'GET') {
    return jsonResponse(mockItems.map(item => ({
      ...item,
      isActive: item.available !== false,
      isFeatured: item.featured === true,
    })))
  }

  if (requestUrl.pathname === '/api/admin/items' && method === 'POST') {
    const item = {
      id: Date.now(),
      title: body.title || 'New Listing',
      owner: body.owner || 'Sample Owner',
      price: body.price || '0',
      pricePeriod: body.pricePeriod || '/day',
      isFeatured: false,
      isActive: true,
    }
    return jsonResponse(item, 201)
  }

  if (requestUrl.pathname === '/api/messages' && method === 'GET') {
    return jsonResponse({
      conversations: [{
        id: 1,
        otherParticipantName: 'Rentify Owner',
        lastMessage: 'Thanks! The item is available.',
        unreadCount: 0,
        ownerOnline: true,
      }],
    })
  }

  if (requestUrl.pathname === '/api/messages/conversations' && method === 'POST') {
    return jsonResponse({ id: 1 })
  }

  if (/^\/api\/messages\/\d+$/.test(requestUrl.pathname)) {
    const conversationId = Number(requestUrl.pathname.split('/').pop())
    if (method === 'GET') {
      return jsonResponse({
        conversation: { id: conversationId, otherParticipantName: 'Rentify Owner', ownerOnline: true },
        messages: [
          { id: 1, sender: 'owner', text: 'Hello! How can I help?', createdAt: new Date().toISOString() },
          { id: 2, sender: 'customer', text: 'Is this item available?', createdAt: new Date().toISOString() },
          { id: 3, sender: 'owner', text: 'Thanks! The item is available.', createdAt: new Date().toISOString() },
        ],
      })
    }
    if (method === 'POST') {
      return jsonResponse({ ok: true })
    }
  }

  return jsonResponse({ error: 'This action is not available in frontend demo mode.' }, 501)
}

export async function apiFetch(url, options = {}) {
  return mockApiFetch(url, options)
}
