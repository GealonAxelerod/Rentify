import { useState, Fragment } from 'react';
import { Clock, CheckCircle, XCircle, CalendarDays, RefreshCw, FileText, X, Eye, AlertCircle, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import BackButton from '../../components/BackButton';
import { RENTAL_STATUS_STEPS } from '../../data/mockData';
import './MyRentals.css';

const tabs = [
  { id: 'submitted', label: 'Submitted', icon: AlertCircle },
  { id: 'under_review', label: 'Under Review', icon: Eye },
  { id: 'ready', label: 'Ready', icon: CheckCircle },
  { id: 'active', label: 'Active', icon: Clock },
  { id: 'completed', label: 'Completed', icon: Check },
  { id: 'cancelled', label: 'Cancelled', icon: XCircle },
];

export default function MyRentals() {
  const navigate = useNavigate();
  const { rentals, items, updateRental } = useApp();
  const [activeTab, setActiveTab] = useState('active');
  const [confirmCancel, setConfirmCancel] = useState(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [receiptRental, setReceiptRental] = useState(null);
  const [statusModalRental, setStatusModalRental] = useState(null);
  const visibleRentals = rentals.filter(rental => rental.status === activeTab);

  // Helper to get step index for a rental status
  const getStepIndex = (status) => {
    const stepMap = {
      submitted: 0,
      under_review: 1,
      ready: 2,
      active: 3,
      completed: 4,
      cancelled: -1,
    };
    return stepMap[status] ?? 0;
  };

  const getItemId = (rental) => {
    if (rental.itemId) return rental.itemId;
    const match = items.find(i => i.title.toLowerCase() === (rental.item || '').toLowerCase());
    return match ? match.id : 1;
  };

  const cancelRental = (rental) => {
    updateRental(rental.id, {
      status: 'cancelled',
      cancelledAt: new Date().toISOString(),
      cancellationReason: cancellationReason.trim() || null,
    });
    setConfirmCancel(null);
    setCancellationReason('');
  };

  const formatCancellationDate = (value) => {
    if (!value) return 'Not recorded';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not recorded';
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const dismissCancelConfirmation = () => {
    setConfirmCancel(null);
    setCancellationReason('');
  };

  const daysBetween = (rental) => {
    if (rental.dayCount) return rental.dayCount;
    const item = items.find(i => i.id === getItemId(rental));
    if (!item || !rental._start || !rental._end) return null;
    return Math.max(1, Math.round((new Date(rental._end) - new Date(rental._start)) / 86400000));
  };

  const receiptDayCount = receiptRental ? daysBetween(receiptRental) : null;
  const receiptUnitPrice = receiptDayCount && receiptRental ? (receiptRental.total / receiptDayCount) : null;

  return (
    <div className="page my-rentals-page">
      <section className="home-section my-rentals-panel" aria-label="My Rentals">
        <header className="my-rentals-header">
          <div className="my-rentals-title-row">
            <BackButton label="Back to previous page" />
            <h1>My Rentals</h1>
          </div>
        </header>

        {/* Tabs */}
        <div className="my-rental-tabs">
          <div className="my-rental-tab-list" role="group" aria-label="Rental statuses">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const count = rentals.filter(rental => rental.status === tab.id).length;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  className={`my-rental-tab${isActive ? ' is-active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                  aria-pressed={isActive}
                >
                  <Icon aria-hidden="true" />
                  <span>{tab.label}</span>
                  {count > 0 && (
                    <span className={`my-rental-tab-count${isActive ? ' is-active' : ''}`}>{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="my-rentals-content">
        {visibleRentals.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>
              {activeTab === 'cancelled' ? '🚫' : activeTab === 'completed' ? '✅' : activeTab === 'submitted' ? '📝' : activeTab === 'under_review' ? '🔍' : activeTab === 'ready' ? '⏳' : '📦'}
            </div>
            <p style={{ color: 'var(--ink-1)', fontWeight: 700, fontSize: 16, marginBottom: 6 }}>No {activeTab} rentals</p>
            <p style={{ color: 'var(--ink-4)', fontSize: 13, lineHeight: 1.6, maxWidth: 260, margin: '0 auto 20px' }}>
              {activeTab === 'submitted' ? 'Your rental requests awaiting initial review will appear here'
              : activeTab === 'under_review' ? 'Rentals being verified by our team will appear here'
              : activeTab === 'ready' ? 'Items prepared for pickup will appear here'
              : activeTab === 'active' || activeTab === 'upcoming' ? 'Browse items to make your first rental'
              : 'Your completed rentals will appear here'}
            </p>
            {(activeTab === 'active' || activeTab === 'upcoming' || activeTab === 'submitted' || activeTab === 'under_review' || activeTab === 'ready') && (
              <button onClick={() => navigate('/')} className="btn-outline" style={{ width: 'auto', padding: '12px 28px' }}>
                Browse Items
              </button>
            )}
          </div>
        ) : (
          visibleRentals.map(rental => {
            const stepIndex = getStepIndex(rental.status);
            const isCancelled = rental.status === 'cancelled';
            const isInReview = rental.status === 'submitted' || rental.status === 'under_review';

            return (
              <article key={rental.id} className={`my-rental-card${isCancelled ? ' is-cancelled' : ''}`}>
                <div className="my-rental-product">
                  <img src={rental.image} alt={rental.item}
                    className="my-rental-image" />
                  <div className="my-rental-product-info">
                    <h2 className="my-rental-product-title">{rental.item}</h2>
                    <div className="my-rental-dates">
                      <CalendarDays size={15} aria-hidden="true" />
                      <span>{rental.startDate} → {rental.endDate}</span>
                    </div>
                    <p className="my-rental-total">₱{rental.total}</p>
                  </div>
                </div>

                <div className="my-rental-process">
                  {isCancelled ? (
                    <>
                      <div className="my-rental-cancelled-status" role="status">
                        <span className="my-rental-cancelled-badge">
                          <XCircle size={15} aria-hidden="true" />
                          Cancelled
                        </span>
                        <span className="my-rental-terminal-state">Terminal State</span>
                      </div>
                      <section className="my-rental-cancellation-details" aria-label="Cancellation details">
                        <h3>Rental Details</h3>
                        <dl>
                          <div>
                            <dt>Cancellation date</dt>
                            <dd>{formatCancellationDate(rental.cancelledAt)}</dd>
                          </div>
                          <div>
                            <dt>Reason</dt>
                            <dd>{rental.cancellationReason || 'Not provided'}</dd>
                          </div>
                          <div>
                            <dt>Rental period</dt>
                            <dd>{rental.startDate} → {rental.endDate}</dd>
                          </div>
                          <div>
                            <dt>Total charged</dt>
                            <dd>₱{rental.total}</dd>
                          </div>
                        </dl>
                      </section>
                    </>
                  ) : (
                    <div className="my-rental-progress" role="group" aria-label="Rental progress">
                      <div className="my-rental-progress-track" aria-hidden="true">
                        {RENTAL_STATUS_STEPS.map((step, idx) => {
                          const isDone = idx < stepIndex;
                          const isCurrent = idx === stepIndex;
                          return (
                            <Fragment key={step}>
                              <span className={`my-rental-progress-dot${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`} />
                              {idx < RENTAL_STATUS_STEPS.length - 1 && (
                                <span className={`my-rental-progress-connector${isDone ? ' is-done' : ''}`} />
                              )}
                            </Fragment>
                          );
                        })}
                      </div>
                      <div className="my-rental-progress-labels" role="list">
                        {RENTAL_STATUS_STEPS.map((step, idx) => (
                          <span
                            key={step}
                            className={`my-rental-progress-label${idx < stepIndex ? ' is-done' : ''}${idx === stepIndex ? ' is-current' : ''}`}
                            aria-current={idx === stepIndex ? 'step' : undefined}
                            role="listitem"
                          >
                            {step}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="my-rental-actions">
                    {rental.status === 'active' && rental.canExtend && (
                      <button
                        onClick={() => navigate(`/extend-rental/${rental.id}`)}
                        className="my-rental-action my-rental-action--accent"
                      >
                        <RefreshCw size={14} /> Extend
                      </button>
                    )}
                    {(rental.status === 'submitted' || rental.status === 'under_review' || rental.status === 'ready' || rental.status === 'active') && (
                      <button
                        onClick={() => navigate(`/item/${getItemId(rental)}`)}
                        className="my-rental-action"
                      >
                        <FileText size={14} /> Details
                      </button>
                    )}
                    {isInReview && (
                      <button
                        onClick={() => setStatusModalRental(rental)}
                        className="my-rental-action my-rental-action--status"
                      >
                        <Eye size={14} /> View status
                      </button>
                    )}
                    {rental.status === 'completed' && !rental.rated && (
                      <button
                        onClick={() => navigate(`/return-review/${rental.id}`)}
                        className="my-rental-action"
                      >
                        Leave Review
                      </button>
                    )}
                    {rental.status === 'completed' && (
                      <button
                        onClick={() => setReceiptRental(rental)}
                        className="my-rental-action my-rental-action--accent"
                      >
                        <FileText size={14} /> Receipt
                      </button>
                    )}
                    {(rental.status === 'submitted' || rental.status === 'under_review' || rental.status === 'ready' || rental.status === 'active') && (
                      <button
                        onClick={() => {
                          setCancellationReason('');
                          setConfirmCancel(rental);
                        }}
                        className={`my-rental-action my-rental-action--danger${rental.status === 'active' ? ' is-active' : ''}`}
                      >
                        <XCircle size={14} /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
      </section>

      {/* Cancel confirmation */}
      {confirmCancel && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(15,23,42,0.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }} onClick={dismissCancelConfirmation}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'var(--surface)', borderRadius: 18, maxWidth: 360, width: '100%', padding: 22,
            boxShadow: 'var(--shadow-lg)', border: '1px solid var(--line-1)',
          }}>
            <div style={{ fontSize: 30, marginBottom: 8 }}>{confirmCancel.status === 'active' ? '⚠️' : '❓'}</div>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6, color: 'var(--ink-1)' }}>
              Cancel this {confirmCancel.status} rental?
            </h3>
            <p style={{ fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.6, marginBottom: 16 }}>
              "{confirmCancel.item}" ({confirmCancel.startDate} → {confirmCancel.endDate}) will be cancelled
              {confirmCancel.status === 'active' ? ' immediately and the item must be returned as scheduled.' : ' and your reservation will be released to other renters.'}
            </p>
            <label className="my-rental-cancel-reason">
              <span>Reason for cancellation <span>(optional)</span></span>
              <textarea
                value={cancellationReason}
                onChange={event => setCancellationReason(event.target.value)}
                maxLength={300}
                placeholder="Share a reason, if you’d like."
                rows={3}
              />
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={dismissCancelConfirmation} style={{
                flex: 1, padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 600,
                border: '1.5px solid var(--line-1)', background: 'var(--surface)', color: 'var(--ink-1)',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-line)'; e.currentTarget.style.background = 'var(--surface-2)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.background = ''; }}
              >Keep rental</button>
              <button onClick={() => cancelRental(confirmCancel)} style={{
                flex: 1, padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                border: 'none', background: 'var(--danger)', color: 'white',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--danger-shadow)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}
              >Cancel rental</button>
            </div>
          </div>
        </div>
      )}

      {/* Under review / status modal */}
      {statusModalRental && (() => {
        const stepIdx = getStepIndex(statusModalRental.status);
        const isSubmitted = statusModalRental.status === 'submitted';
        const expectedNote = isSubmitted
          ? 'Rental teams typically complete review within 1 business day. You’ll be notified once it’s approved.'
          : 'Our team is verifying availability and preparing the item for pickup. Expect an update within 1 business day.';
        return (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'rgba(15,23,42,0.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
          }} onClick={() => setStatusModalRental(null)}>
            <div onClick={e => e.stopPropagation()} style={{
              background: 'var(--surface)', borderRadius: 18, maxWidth: 380, width: '100%',
              boxShadow: 'var(--shadow-lg)', border: '1px solid var(--line-1)', overflow: 'hidden',
            }}>
              <div style={{
                padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'var(--surface-2)', borderBottom: '1px solid var(--line-1)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Eye size={16} color="var(--accent)" />
                  <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--ink-1)' }}>Rental status</span>
                </div>
                <button onClick={() => setStatusModalRental(null)} aria-label="Close status"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--line-1)', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-line)'; e.currentTarget.style.background = 'var(--surface-2)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.background = ''; }}>
                  <X size={14} color="var(--ink-4)" />
                </button>
              </div>
              <div style={{ padding: 20 }}>
                <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                  <img src={statusModalRental.image} alt={statusModalRental.item}
                    style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-1)', marginBottom: 2 }}>{statusModalRental.item}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>Rental #{statusModalRental.id} · {statusModalRental.startDate} → {statusModalRental.endDate}</div>
                  </div>
                </div>

                {/* Progress timeline */}
                <div style={{ border: '1px dashed var(--line-2)', borderRadius: 12, padding: '14px', marginBottom: 16 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-1)', marginBottom: 12 }}>Progress timeline</p>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {RENTAL_STATUS_STEPS.map((step, idx) => {
                      const done = idx < stepIdx;
                      const current = idx === stepIdx;
                      return (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{
                            width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: done ? 'var(--accent)' : current ? 'var(--surface)' : 'var(--surface-2)',
                            border: current ? '2px solid var(--accent)' : '1px solid var(--line-2)',
                            color: done ? 'white' : 'var(--ink-4)',
                          }}>
                            {done ? <Check size={11} /> : current ? <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'block' }} /> : null}
                          </div>
                          <span style={{ fontSize: 12, fontWeight: current ? 700 : 500, color: done ? 'var(--ink-1)' : current ? 'var(--accent)' : 'var(--ink-4)' }}>
                            {step}{current ? ' — in progress' : done ? ' — done' : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div style={{
                  display: 'flex', gap: 10, alignItems: 'flex-start',
                  background: 'var(--accent-softer)', borderRadius: 12, padding: '12px 14px',
                }}>
                  <AlertCircle size={16} color="var(--accent)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-1)', marginBottom: 3 }}>
                      {isSubmitted ? 'Submitted — awaiting review' : 'Under review'}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--ink-3)', lineHeight: 1.5 }}>{expectedNote}</p>
                  </div>
                </div>

                <button onClick={() => setStatusModalRental(null)} style={{
                  width: '100%', marginTop: 18, padding: '10px', borderRadius: 10,
                  border: '1.5px solid var(--line-1)', background: 'var(--surface)',
                  color: 'var(--ink-1)', fontSize: 13, fontWeight: 600,
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-line)'; e.currentTarget.style.background = 'var(--surface-2)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.background = ''; }}
                >Got it</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Receipt modal */}
      {receiptRental && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(15,23,42,0.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }} onClick={() => setReceiptRental(null)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'var(--surface)', borderRadius: 18, maxWidth: 380, width: '100%',
            boxShadow: 'var(--shadow-lg)', border: '1px solid var(--line-1)', overflow: 'hidden',
          }}>
            <div style={{
              padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'var(--surface-2)', borderBottom: '1px solid var(--line-1)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={16} color="var(--accent)" />
                <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--ink-1)' }}>Rental receipt</span>
              </div>
              <button onClick={() => setReceiptRental(null)} aria-label="Close receipt"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--line-1)', transition: 'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-line)'; e.currentTarget.style.background = 'var(--surface-2)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.background = ''; }}>
                <X size={14} color="var(--ink-4)" />
              </button>
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <img src={receiptRental.image} alt={receiptRental.item}
                  style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-1)', marginBottom: 2 }}>{receiptRental.item}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>Rental #{receiptRental.id} · Proof of rental</div>
                </div>
              </div>
              <div style={{ border: '1px dashed var(--line-2)', borderRadius: 12, padding: '12px 14px', marginBottom: 16, display: 'grid', gap: 8 }}>
                {[
                  ['Period', `${receiptRental.startDate} → ${receiptRental.endDate}`],
                  ['Status', 'Completed ✓'],
                  ['Payment', 'Paid in full'],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: 'var(--ink-3)' }}>{label}</span>
                    <span style={{ fontWeight: 600, color: 'var(--ink-1)' }}>{value}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--ink-3)', fontWeight: 600 }}>Total charged</span>
                <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink-1)' }}>₱{receiptRental.total}</span>
              </div>
              {receiptUnitPrice != null && (
                <p style={{ fontSize: 11, color: 'var(--ink-4)', marginTop: 6 }}>
                  {receiptDayCount} day{receiptDayCount === 1 ? '' : 's'} × ₱{receiptUnitPrice.toFixed(2)}/day
                </p>
              )}
              <button onClick={() => setReceiptRental(null)} style={{
                width: '100%', marginTop: 18, padding: '10px', borderRadius: 10,
                border: '1.5px solid var(--line-1)', background: 'var(--surface)',
                color: 'var(--ink-1)', fontSize: 13, fontWeight: 600,
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-line)'; e.currentTarget.style.background = 'var(--surface-2)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.background = ''; }}
              >Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
