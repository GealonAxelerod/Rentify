import { Bell, Trash2, XCircle, AlertTriangle } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../../contexts/AppContext';
import BackButton from '../../components/BackButton';
import './SettingsPages.css';

export default function Notifications() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    deleteNotification,
  } = useApp();

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [contextMenu, setContextMenu] = useState(null); // { notifId, x, y }
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const contextMenuRef = useRef(null);

  // Close context menu on outside click or scroll
  const closeContext = useCallback(() => setContextMenu(null), []);

  useEffect(() => {
    if (!contextMenu) return;
    const handler = (e) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target)) {
        closeContext();
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('scroll', closeContext, true);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('scroll', closeContext, true);
    };
  }, [contextMenu, closeContext]);

  const handleRightClick = (e, notifId) => {
    e.preventDefault();
    setDeleteConfirmId(null); // close any open confirm
    setContextMenu({ notifId, x: e.clientX, y: e.clientY });
  };

  const handleDeleteClick = (notifId) => {
    setContextMenu(null);
    setDeleteConfirmId(notifId);
  };

  const confirmDelete = (notifId) => {
    deleteNotification(notifId);
    setDeleteConfirmId(null);
  };

  const clearAll = () => {
    clearNotifications();
    setShowClearConfirm(false);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'booking':   return '📅';
      case 'message':   return '💬';
      case 'extension': return '⏰';
      case 'system':    return '💳';
      default:          return '🔔';
    }
  };

  return (
    <div className="page settings-page notifications-page" onClick={closeContext}>
      <header className="home-section settings-page-header notifications-page-header">
        <div className="search-title-row settings-page-title-row">
          <BackButton label="Back to previous page" />
          <h1>Notifications</h1>
        </div>
        {notifications.some(n => !n.read) && (
          <button className="notifications-page-action" onClick={markAllNotificationsRead} type="button">
            Mark all read
          </button>
        )}
      </header>

      <main className="notifications-content">
        {/* Clear All button */}
        {notifications.length > 0 && !showClearConfirm && (
          <div className="notifications-clear-actions">
            <button className="notifications-clear-button" onClick={() => setShowClearConfirm(true)} type="button">
              <Trash2 size={14} /> Clear all
            </button>
          </div>
        )}

        {/* Clear All confirmation */}
        {showClearConfirm && (
          <div className="notifications-clear-confirm">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <XCircle size={20} color="var(--danger)" />
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-1)' }}>
                Clear all notifications?
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setShowClearConfirm(false)}
                style={{
                  flex: 1, padding: '10px', borderRadius: 8,
                  border: '1px solid var(--border)', background: 'var(--surface)',
                  fontSize: 14, fontWeight: 500, color: 'var(--secondary-text)', cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'var(--secondary-bg)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)'; }}
              >Cancel</button>
              <button
                onClick={clearAll}
                style={{
                  flex: 1, padding: '10px', borderRadius: 8,
                  background: 'var(--danger)', color: 'white',
                  fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#DC2626'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--danger)'; e.currentTarget.style.transform = ''; }}
              >Clear All</button>
            </div>
          </div>
        )}

        <section className="settings-section-card notifications-list-card">
          <h2 className="notifications-list-heading">All Notifications</h2>
          {notifications.length === 0 ? (
            <div className="notifications-empty-state">
              <Bell className="notifications-empty-icon" size={44} aria-hidden="true" />
              <p className="notifications-empty-title">No notifications</p>
              <p className="notifications-empty-description">You're all caught up!</p>
            </div>
          ) : (
            <div className="notifications-list">
              {notifications.map(notif => (
                <div key={notif.id}>
                {/* Notification row */}
                <div
                  onClick={() => { markNotificationRead(notif.id); setDeleteConfirmId(null); }}
                  onContextMenu={(e) => handleRightClick(e, notif.id)}
                  style={{
                    display: 'flex', gap: 12,
                    padding: '13px 12px',
                    borderRadius: 12,
                    background: notif.read ? 'transparent' : 'var(--accent-soft)',
                    cursor: 'pointer',
                    transition: 'background 0.15s, box-shadow 0.15s',
                    userSelect: 'none',
                    position: 'relative',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = notif.read ? 'var(--surface-2)' : 'var(--content-bg)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = notif.read ? 'transparent' : 'var(--accent-soft)';
                    e.currentTarget.style.boxShadow = '';
                  }}
                >
                  {/* Unread dot bar */}
                  {!notif.read && (
                    <div style={{
                      position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                      width: 3, height: 32, borderRadius: 2,
                      background: 'var(--primary)',
                    }} />
                  )}

                  <div style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: notif.read ? 'var(--surface-2)' : 'var(--content-bg)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 22,
                  }}>
                    {getTypeIcon(notif.type)}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <p style={{
                        fontWeight: notif.read ? 500 : 700,
                        fontSize: 14, color: 'var(--ink-1)', margin: 0,
                      }}>{notif.title}</p>
                      <span style={{ fontSize: 11, color: 'var(--ink-4)', flexShrink: 0 }}>{notif.time}</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--secondary-text)', marginTop: 2, lineHeight: 1.4 }}>
                      {notif.message}
                    </p>
                  </div>

                  {!notif.read && (
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: 'var(--primary)', flexShrink: 0, marginTop: 6,
                    }} />
                  )}
                </div>

                {/* Per-notification delete confirmation (inline, below the row) */}
                {deleteConfirmId === notif.id && (
                  <div style={{
                    margin: '2px 0 6px',
                    padding: '14px 16px',
                    background: 'var(--danger-soft)',
                    border: '1px solid var(--danger-line)',
                    borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                    animation: 'fadeSlideIn 0.15s ease',
                  }}>
                    <style>{`
                      @keyframes fadeSlideIn {
                        from { opacity: 0; transform: translateY(-6px); }
                        to   { opacity: 1; transform: translateY(0); }
                      }
                    `}</style>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertTriangle size={16} color="var(--danger)" />
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-1)' }}>
                        Delete this notification?
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(null); }}
                        style={{
                          padding: '6px 14px', borderRadius: 8,
                          border: '1px solid var(--border)', background: 'var(--surface)',
                          fontSize: 13, fontWeight: 500, color: 'var(--secondary-text)', cursor: 'pointer',
                          transition: 'all 0.12s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'var(--secondary-bg)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)'; }}
                      >Cancel</button>
                      <button
                        onClick={(e) => { e.stopPropagation(); confirmDelete(notif.id); }}
                        style={{
                          padding: '6px 14px', borderRadius: 8,
                          background: 'var(--danger)', color: 'white',
                          fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: 5,
                          transition: 'all 0.12s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#DC2626'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'var(--danger)'; e.currentTarget.style.transform = ''; }}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Right-click context menu */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          onClick={e => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 200,
            background: 'var(--surface)',
            borderRadius: 12,
            boxShadow: '0 8px 30px rgba(0,0,0,0.15), 0 2px 8px rgba(0,0,0,0.08)',
            border: '1px solid var(--border)',
            padding: '6px',
            minWidth: 160,
            animation: 'fadeSlideIn 0.12s ease',
          }}
        >
          <button
            onClick={() => handleDeleteClick(contextMenu.notifId)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 8,
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 14, fontWeight: 500, color: 'var(--danger)',
              transition: 'background 0.12s',
              textAlign: 'left',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--danger-soft)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Trash2 size={15} color="var(--danger)" />
            Delete notification
          </button>
        </div>
      )}
    </div>
  );
}
