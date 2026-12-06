// Resolve the frontend's API target.
//
// The real backend is the default: in dev the Vite dev server proxies
// /api → the local API (see vite.config.js), in prod the build assumes
// same-origin /api and the host can point VITE_API_BASE_URL at the API.
//
// Demo mode (the in-browser mock, no server needed) is opt-in:
//   VITE_DEMO_MODE=true npm run dev
//
// A non-empty VITE_API_BASE_URL always wins and implies demo mode is off.

const env = (import.meta.env || {})

function asBoolean(value) {
  if (value === undefined || value === null || value === '') return false
  const normalized = String(value).trim().toLowerCase()
  return normalized === 'true' || normalized === '1'
}

export function resolveApiConfig(overrides = {}) {
  const source = { ...env, ...overrides }

  const apiBaseUrl = (source.VITE_API_BASE_URL || '').trim()
  const demoMode = !apiBaseUrl && asBoolean(source.VITE_DEMO_MODE)

  return { apiBaseUrl, demoMode }
}
