import { readStoredArray } from './api.js';

const extensionRequestsKey = 'rentify_demo_extension_requests';

const readRequests = () => {
  const saved = readStoredArray(extensionRequestsKey);
  // readStoredArray already falls back to [] on parse failure; re-validate
  // the shape here because corrupt non-array values would still reach callers.
  if (!Array.isArray(saved)) throw new Error('Saved extension request data is invalid.');
  return saved;
};

const writeRequests = requests => {
  localStorage.setItem(extensionRequestsKey, JSON.stringify(requests));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('rentify:extension-requests-updated'));
  }
};

const hasValidId = value =>
  (typeof value === 'string' || typeof value === 'number') && String(value).trim() !== '';

const isValidDateOnly = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export function getCustomerExtensionRequests(customerId) {
  if (!hasValidId(customerId)) throw new Error('Customer ID is required.');
  return readRequests()
    .filter(request => String(request.customerId) === String(customerId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getAdminExtensionRequests() {
  return readRequests().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createExtensionRequest(input) {
  const {
    rentalId,
    customerId,
    productName,
    customerName,
    customerEmail,
    originalStartDate,
    originalEndDate,
    requestedStartDate,
    requestedEndDate,
    extensionDays,
    rentalAmount,
    serviceFee,
    tax,
    additionalAmount,
    paymentMethod,
  } = input;
  const costs = [rentalAmount, serviceFee, tax, additionalAmount].map(Number);
  const validMethods = ['gcash', 'paymaya', 'gotyme', 'cod'];
  const start = isValidDateOnly(requestedStartDate)
    ? Date.parse(`${requestedStartDate}T00:00:00.000Z`)
    : NaN;
  const end = isValidDateOnly(requestedEndDate)
    ? Date.parse(`${requestedEndDate}T00:00:00.000Z`)
    : NaN;
  const originalEnd = isValidDateOnly(originalEndDate)
    ? Date.parse(`${originalEndDate}T00:00:00.000Z`)
    : NaN;
  const dayCount = (end - start) / 86400000;

  if (
    !hasValidId(rentalId) ||
    !hasValidId(customerId) ||
    !productName?.trim() ||
    !customerName?.trim() ||
    !customerEmail?.trim() ||
    !isValidDateOnly(originalStartDate) ||
    !isValidDateOnly(originalEndDate) ||
    !isValidDateOnly(requestedStartDate) ||
    !isValidDateOnly(requestedEndDate) ||
    start < originalEnd ||
    dayCount <= 0 ||
    !Number.isInteger(extensionDays) ||
    extensionDays !== dayCount ||
    !costs.every(amount => Number.isFinite(amount) && amount >= 0) ||
    Math.abs(costs[3] - costs[0] - costs[1] - costs[2]) > 0.02 ||
    !validMethods.includes(paymentMethod)
  ) {
    throw new Error('Extension request details are invalid.');
  }

  const requests = readRequests();
  if (requests.some(request =>
    String(request.rentalId) === String(rentalId) &&
    String(request.customerId) === String(customerId) &&
    request.status === 'pending'
  )) {
    throw new Error('An extension request is already pending for this rental.');
  }

  const createdAt = new Date().toISOString();
  const request = {
    id: `EX-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    rentalId,
    customerId,
    productName: productName.trim(),
    customerName: customerName.trim(),
    customerEmail: customerEmail.trim(),
    originalStartDate,
    originalEndDate,
    requestedStartDate,
    requestedEndDate,
    extensionDays,
    rentalAmount: costs[0],
    serviceFee: costs[1],
    tax: costs[2],
    additionalAmount: costs[3],
    paymentMethod,
    status: 'pending',
    createdAt,
    adminNotification: {
      title: `Extension request: ${productName.trim()}`,
      message: `${customerName.trim()} (${customerEmail.trim()}) requested ${extensionDays} additional day(s) for ${productName.trim()}. Original dates: ${originalStartDate}–${originalEndDate}. Requested dates: ${requestedStartDate}–${requestedEndDate}. Additional amount: ₱${costs[3].toFixed(2)}.`,
      recipient: 'admin',
      createdAt,
    },
  };
  writeRequests([...requests, request]);
  return request;
}

export function reviewExtensionRequest(id, status) {
  if (status !== 'approved' && status !== 'rejected') {
    throw new Error('Extension requests can only be approved or rejected.');
  }
  const requests = readRequests();
  const index = requests.findIndex(request => String(request.id) === String(id));
  if (index < 0) throw new Error('Extension request not found.');
  if (requests[index].status !== 'pending') {
    throw new Error('This extension request has already been reviewed.');
  }

  const request = requests[index];
  const approved = status === 'approved';
  const updatedRequest = {
    ...request,
    status,
    reviewedAt: new Date().toISOString(),
    customerNotification: {
      title: approved ? 'Extension Approved' : 'Extension Rejected',
      message: approved
        ? `Your extension request for ${request.productName} was approved. Your rental now ends on ${request.requestedEndDate}.`
        : `Your extension request for ${request.productName} was rejected. Your original rental end date remains ${request.originalEndDate}.`,
    },
  };
  requests[index] = updatedRequest;
  writeRequests(requests);
  return updatedRequest;
}
