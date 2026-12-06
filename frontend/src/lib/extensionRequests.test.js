import { strict as assert } from 'node:assert'
import { beforeEach, test } from 'node:test'
import {
  createExtensionRequest,
  getAdminExtensionRequests,
  getCustomerExtensionRequests,
  reviewExtensionRequest,
} from './extensionRequests.js'

const storage = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: key => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: key => storage.delete(key),
  },
})

beforeEach(() => storage.clear())

const requestInput = overrides => ({
  rentalId: 101,
  customerId: 7,
  customerName: 'Demo Customer',
  customerEmail: 'demo@example.com',
  productName: 'Canon EOS R5 Camera',
  originalStartDate: '2026-11-28',
  originalEndDate: '2026-12-02',
  requestedStartDate: '2026-12-02',
  requestedEndDate: '2026-12-05',
  extensionDays: 3,
  rentalAmount: 135,
  serviceFee: 13.5,
  tax: 10.8,
  additionalAmount: 159.3,
  paymentMethod: 'gcash',
  ...overrides,
})

test('stores a pending extension linked to the original rental and supports admin review', () => {
  const request = createExtensionRequest(requestInput({}))
  assert.equal(request.status, 'pending')
  assert.equal(request.rentalId, 101)
  assert.equal(request.customerId, 7)
  assert.equal(request.originalEndDate, '2026-12-02')
  assert.equal(request.requestedEndDate, '2026-12-05')
  assert.equal(request.additionalAmount, 159.3)
  assert.match(request.adminNotification.message, /demo@example\.com/)
  assert.match(request.adminNotification.message, /2026-12-02.*2026-12-05/)
  assert.match(request.adminNotification.message, /₱159\.30/)
  assert.deepEqual(getCustomerExtensionRequests(7), [request])
  assert.deepEqual(getCustomerExtensionRequests(8), [])
  assert.deepEqual(getAdminExtensionRequests(), [request])
  assert.throws(() => createExtensionRequest(requestInput({})), /already pending/)

  const approved = reviewExtensionRequest(request.id, 'approved')
  assert.equal(approved.status, 'approved')
  assert.match(approved.customerNotification.message, /2026-12-05/)
  assert.throws(() => reviewExtensionRequest(request.id, 'rejected'), /already been reviewed/)
})

test('rejects invalid extension dates, day counts, amounts, and admin decisions', () => {
  assert.throws(() => createExtensionRequest(requestInput({ requestedStartDate: '2026-12-01' })), /invalid/)
  assert.throws(() => createExtensionRequest(requestInput({ extensionDays: 2 })), /invalid/)
  assert.throws(() => createExtensionRequest(requestInput({ additionalAmount: 50 })), /invalid/)
  assert.throws(() => reviewExtensionRequest('missing', 'approved'), /not found/)
  assert.throws(() => reviewExtensionRequest('missing', 'pending'), /only be approved or rejected/)
})
