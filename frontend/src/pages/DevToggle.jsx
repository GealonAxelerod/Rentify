// DevToggle — only reachable at /dev, only rendered in dev builds (import.meta.env.DEV).
// Lets you flip between real-backend mode and demo mode without editing any files.
// Setting the localStorage key causes a full page reload so apiConfig.js re-evaluates
// the key at module init — no other code needs to change.

import { useState } from 'react'

const KEY = 'rentify_devmode'

function readMode() {
  try { return localStorage.getItem(KEY) === 'demo' ? 'demo' : 'real' } catch { return 'real' }
}

export default function DevToggle() {
  const [mode, setMode] = useState(readMode)

  const switchTo = (next) => {
    try {
      if (next === 'demo') {
        localStorage.setItem(KEY, 'demo')
      } else {
        localStorage.removeItem(KEY)
      }
    } catch {
      alert('localStorage is unavailable — cannot switch mode.')
      return
    }
    setMode(next)
    // Full reload so apiConfig.js re-reads the key at module init.
    window.location.href = '/'
  }

  const isDemo = mode === 'demo'

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', fontFamily: 'var(--font)',
    }}>
      <div style={{
        width: 'min(100% - 32px, 420px)',
        background: 'var(--surface)', border: '1px solid var(--line-1)',
        borderRadius: 20, padding: 32, boxShadow: 'var(--shadow-lg)',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: '#FEF3C7',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>🛠</div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-1)' }}>Developer Mode Switch</p>
            <p style={{ fontSize: 11, color: 'var(--ink-4)' }}>Only visible in dev builds · /dev</p>
          </div>
        </div>

        <div style={{ height: 1, background: 'var(--line-1)', margin: '20px 0' }} />

        {/* Current status */}
        <p style={{ fontSize: 13, color: 'var(--ink-3)', marginBottom: 16 }}>Current mode:</p>
        <div style={{
          padding: '14px 18px', borderRadius: 12, marginBottom: 24,
          background: isDemo ? '#FEF3C7' : 'var(--accent-softer)',
          border: `1px solid ${isDemo ? '#FDE68A' : 'var(--accent-line)'}`,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 20 }}>{isDemo ? '🟡' : '🟢'}</span>
          <div>
            <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink-1)' }}>
              {isDemo ? 'Demo mode' : 'Real backend'}
            </p>
            <p style={{ fontSize: 12, color: 'var(--ink-3)' }}>
              {isDemo
                ? 'All API calls answered by the in-browser mock. No server needed.'
                : 'API calls go to the real backend via /api proxy.'}
            </p>
          </div>
        </div>

        {/* Toggle buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button
            onClick={() => switchTo('real')}
            disabled={!isDemo}
            style={{
              padding: '12px 0', borderRadius: 10, fontWeight: 700, fontSize: 14,
              border: `2px solid ${!isDemo ? 'var(--accent)' : 'var(--line-1)'}`,
              background: !isDemo ? 'var(--accent-softer)' : 'var(--surface)',
              color: !isDemo ? 'var(--accent)' : 'var(--ink-3)',
              cursor: isDemo ? 'pointer' : 'default',
              opacity: !isDemo ? 1 : 0.6,
            }}
          >
            🟢 Real backend
          </button>
          <button
            onClick={() => switchTo('demo')}
            disabled={isDemo}
            style={{
              padding: '12px 0', borderRadius: 10, fontWeight: 700, fontSize: 14,
              border: `2px solid ${isDemo ? '#F59E0B' : 'var(--line-1)'}`,
              background: isDemo ? '#FEF3C7' : 'var(--surface)',
              color: isDemo ? '#92400E' : 'var(--ink-3)',
              cursor: !isDemo ? 'pointer' : 'default',
              opacity: isDemo ? 1 : 0.6,
            }}
          >
            🟡 Demo mode
          </button>
        </div>

        <p style={{ fontSize: 11, color: 'var(--ink-4)', marginTop: 16, textAlign: 'center' }}>
          Switching reloads the app. Your localStorage data is preserved.
        </p>

        <div style={{ height: 1, background: 'var(--line-1)', margin: '20px 0' }} />

        {/* How to clear */}
        <p style={{ fontSize: 11, color: 'var(--ink-4)', lineHeight: 1.6 }}>
          To clear the runtime flag permanently, run in the browser console:<br />
          <code style={{ background: 'var(--surface-2)', padding: '2px 6px', borderRadius: 4, fontSize: 11 }}>
            localStorage.removeItem('rentify_devmode')
          </code>
        </p>
      </div>
    </div>
  )
}
