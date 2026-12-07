import { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { mockItems } from '../../data/mockData';
import { Star, MapPin, Copy, Check, ShieldCheck, CalendarDays, Barcode } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export default function BookingConfirmation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { items } = useApp();
  const item = items.find(i => i.id === parseInt(id)) || mockItems.find(i => i.id === parseInt(id));
  const [copied, setCopied] = useState(false);

  // `trackingNumber` arrives as a string from the Reserve flow and as an
  // array (one per booked item) from the multi-item Checkout flow.
  const trackingNumbers = Array.isArray(state?.trackingNumber)
    ? state.trackingNumber.filter(Boolean)
    : state?.trackingNumber
      ? [state.trackingNumber]
      : state?.bookingId
        ? [`BK-${state.bookingId}`]
        : [];
  const primaryTracking = trackingNumbers[0] || null;
  const qrValue = primaryTracking
    ? `RENTIFY VERIFY\n${item.title}\nREF: ${primaryTracking}`
    : `RENTIFY VERIFY\n${item.title}\nREF: BK-${id}`;

  const copyTracking = async () => {
    if (!primaryTracking) return;
    try {
      await navigator.clipboard.writeText(primaryTracking);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — the number is still visible for manual entry.
    }
  };

  if (!item) {
    return (
      <div className="page" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink-1)', marginBottom: 8 }}>Booking not found</p>
        <p style={{ fontSize: 14, color: 'var(--ink-3)', marginBottom: 20 }}>This reservation no longer exists.</p>
        <button className="btn-primary" onClick={() => navigate('/my-rentals')}>View My Rentals</button>
      </div>
    );
  }

  const dates = state?.startDate && state?.endDate
    ? `${new Date(state.startDate).toLocaleDateString()} – ${new Date(state.endDate).toLocaleDateString()}`
    : null;

  return (
    <div className="page" style={{ padding: '0 20px' }}>
      {/* Success Animation Area */}
      <div style={{ textAlign: 'center', padding: '48px 20px 32px' }}>
        <div style={{
          width: 76, height: 76, borderRadius: '50%',
          background: 'var(--success-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
        }}>
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink-1)', marginBottom: 6 }}>Booking Confirmed!</h1>
        <p style={{ color: 'var(--ink-3)', fontSize: 14 }}>Your reservation has been successful</p>
      </div>

      {/* Receipt Card */}
      <div style={{
        background: 'var(--surface)', borderRadius: 16, padding: 16,
        border: '1px solid var(--line-1)', marginBottom: 16,
      }}>
        {/* Item */}
        <div style={{ display: 'flex', gap: 12 }}>
          <img src={item.image} alt={item.title}
            style={{ width: 80, height: 80, borderRadius: 10, objectFit: 'cover' }} />
          <div style={{ minWidth: 0 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink-1)', marginBottom: 4 }}>{item.title}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
              <Star size={14} fill="var(--rating-star)" stroke="var(--rating-star)" />
              <span style={{ fontSize: 13, color: 'var(--ink-3)' }}>{item.rating}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={14} color="var(--ink-4)" />
              <span style={{ fontSize: 13, color: 'var(--ink-4)' }}>{item.location}</span>
            </div>
          </div>
        </div>

        {/* Details row */}
        <div style={{
          marginTop: 14, padding: '12px 16px',
          background: 'var(--surface-1)', borderRadius: 10,
          display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8,
        }}>
          <div style={{ textAlign: 'center', flex: 1, minWidth: 80 }}>
            <p style={{ fontSize: 11, color: 'var(--ink-4)', marginBottom: 2 }}>Store</p>
            <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-1)' }}>Rentify Store</p>
          </div>
          <div style={{ textAlign: 'center', flex: 1, minWidth: 80 }}>
            <p style={{ fontSize: 11, color: 'var(--ink-4)', marginBottom: 2 }}>Total</p>
            <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-1)' }}>
              {state?.total != null ? `₱${state.total}` : `₱${item.price}/day`}
            </p>
          </div>
          <div style={{ textAlign: 'center', flex: 1, minWidth: 80 }}>
            <p style={{ fontSize: 11, color: 'var(--ink-4)', marginBottom: 2 }}>Status</p>
            <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--success)' }}>Confirmed</p>
          </div>
        </div>

        {dates && (
          <div style={{
            marginTop: 12, display: 'flex', alignItems: 'center', gap: 8,
            justifyContent: 'center', color: 'var(--ink-3)', fontSize: 12,
          }}>
            <CalendarDays size={14} color="var(--ink-4)" />
            <span>{dates}</span>
            {state?.itemCount > 1 && (
              <span style={{ color: 'var(--ink-4)' }}>· {state.itemCount} items</span>
            )}
          </div>
        )}

        {/* Verification block */}
        <div style={{
          marginTop: 14, padding: 16,
          background: 'var(--accent-soft)', borderRadius: 12,
          border: '1px solid var(--accent-line)',
        }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <div style={{
              background: '#ffffff', borderRadius: 10, padding: 8,
              boxShadow: '0 1px 3px rgba(0,0,0,0.12)', flexShrink: 0,
            }}>
              <QRCodeCanvas value={qrValue} size={110} level="M" />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
                <ShieldCheck size={15} color="var(--accent)" />
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-1)' }}>Verified Booking</span>
              </div>
              <p style={{ fontSize: 11, color: 'var(--ink-3)', lineHeight: 1.55, marginBottom: 10 }}>
                Scan this code or quote the reference number to staff for quick support.
                Each booking gets a unique tracking number so you can always prove what you reserved.
              </p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: 'var(--surface)', borderRadius: 8, padding: '6px 10px',
                  border: '1px solid var(--line-1)',
                }}>
                  <Barcode size={13} color="var(--accent)" />
                  <span style={{
                    fontSize: 12, fontWeight: 700, color: 'var(--ink-1)',
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                    letterSpacing: 0.3, wordBreak: 'break-all',
                  }}>
                    {primaryTracking || `BK-${state?.bookingId || id}`}
                  </span>
                </div>
                <button
                  onClick={copyTracking}
                  disabled={!primaryTracking}
                  aria-label="Copy tracking number"
                  style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                    background: 'var(--surface)', border: '1px solid var(--line-1)', borderRadius: 8,
                    padding: '6px 10px', fontSize: 11, fontWeight: 600, color: 'var(--ink-2)',
                    cursor: copied ? 'default' : 'pointer',
                  }}
                >
                  {copied ? <Check size={13} color="var(--success)" /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              {trackingNumbers.length > 1 && (
                <p style={{
                  marginTop: 8, fontSize: 11, color: 'var(--ink-4)',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', wordBreak: 'break-all',
                }}>
                  {trackingNumbers.slice(1).join(' · ')}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <button className="btn-primary" onClick={() => navigate('/my-rentals')} style={{ marginBottom: 12 }}>
        View My Rentals
      </button>
      <button className="btn-outline" onClick={() => navigate('/')}>
        Back to Home
      </button>

      <div style={{ height: 20 }} />
    </div>
  );
}
