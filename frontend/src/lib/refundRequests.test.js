import { strict as assert } from 'node:assert'
import { beforeEach, test } from 'node:test'
import { apiFetch } from './api.js'

const storage = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: key => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: key => storage.delete(key),
  },
})
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { location: { origin: 'http://localhost' } },
})

beforeEach(() => storage.clear())

const postRequest = (overrides = {}) => apiFetch('/api/rentals/refund-requests', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    rentalId: 112,
    customerId: 7,
    customerName: 'Demo Customer',
    customerEmail: 'demo@example.com',
    productName: 'DJI Mini 3 Pro Drone',
    amount: 175,
    reason: 'Item was cancelled',
    phoneNumber: '+1 (555) 123-4567',
    ...overrides,
  }),
})

test('stores one pending refund request per customer and rental and supports admin review', async () => {
  const submitted = await postRequest()
  assert.equal(submitted.status, 201)
  const request = await submitted.json()
  assert.equal(request.status, 'pending')
  assert.equal(request.rentalId, 112)
  assert.equal(request.customerId, 7)
  assert.equal(request.amount, 175)
  assert.equal(request.phoneNumber, '+1 (555) 123-4567')

  const duplicate = await postRequest()
  assert.equal(duplicate.status, 409)

  const customerRequests = await apiFetch('/api/rentals/refund-requests?customerId=7')
  assert.deepEqual(await customerRequests.json(), [request])
  const otherCustomerRequests = await apiFetch('/api/rentals/refund-requests?customerId=8')
  assert.deepEqual(await otherCustomerRequests.json(), [])

  const adminRequests = await apiFetch('/api/admin/refund-requests')
  assert.deepEqual(await adminRequests.json(), [request])
  const approved = await apiFetch(`/api/admin/refund-requests/${encodeURIComponent(request.id)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'approved' }),
  })
  assert.equal(approved.status, 200)
  assert.equal((await approved.json()).status, 'approved')

  const repeatedReview = await apiFetch(`/api/admin/refund-requests/${encodeURIComponent(request.id)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'rejected' }),
  })
  assert.equal(repeatedReview.status, 409)
})

test('rejects refund requests without a reason or with an invalid amount', async () => {
  assert.equal((await postRequest({ reason: '  ' })).status, 400)
  assert.equal((await postRequest({ amount: -1 })).status, 400)
  assert.equal((await postRequest({ phoneNumber: ' ' })).status, 400)
})
