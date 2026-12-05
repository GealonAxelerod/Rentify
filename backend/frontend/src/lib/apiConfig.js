export function resolveApiConfig({
  apiBaseUrl,
  demoMode,
  VITE_API_BASE_URL,
  VITE_DEMO_MODE,
} = {}) {
  // VITE_API_BASE_URL='' means use relative URLs so the Vite dev proxy
  // forwards /api/* to the backend (no CORS, cookies work correctly).
  // Fall back to the hardcoded default only when neither var is set at all.
  const rawBase = VITE_API_BASE_URL !== undefined ? VITE_API_BASE_URL : (apiBaseUrl ?? 'http://localhost:5080')
  const rawDemo = VITE_DEMO_MODE !== undefined ? VITE_DEMO_MODE : demoMode
  return {
    apiBaseUrl: rawBase.replace(/\/+$/, ''),
    demoMode: rawDemo === 'true',
  };
}
