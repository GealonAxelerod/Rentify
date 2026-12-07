import { useState } from 'react';
import { Bell, Mail, Smartphone, CheckCircle, Clock } from 'lucide-react';
import SettingsPageHeader from './SettingsPageHeader';

export default function NotificationPrefs() {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [quietStart, setQuietStart] = useState('22:00');
  const [quietEnd, setQuietEnd] = useState('08:00');

  const [prefs, setPrefs] = useState({
    pushRentalUpdates: true,
    pushMessages: true,
    pushOffers: true,
    pushReminders: true,
    pushPromotions: false,
    emailRentalUpdates: true,
    emailMessages: true,
    emailOffers: true,
    emailReminders: true,
    emailPromotions: false,
    emailWeeklyDigest: false,
    smsRentalUpdates: false,
    smsUrgentOnly: true,
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const sections = [
    {
      title: 'Push Notifications',
      icon: Bell,
      items: [
        { key: 'pushRentalUpdates', label: 'Rental Updates', desc: 'Booking confirmations, extensions, returns' },
        { key: 'pushMessages', label: 'New Messages', desc: 'Chat messages from Rentify Support' },
        { key: 'pushOffers', label: 'Offers & Deals', desc: 'Special offers on items you viewed' },
        { key: 'pushReminders', label: 'Reminders', desc: 'Upcoming rentals, return deadlines' },
        { key: 'pushPromotions', label: 'Promotions', desc: 'Marketing campaigns and announcements' },
      ],
    },
    {
      title: 'Email Notifications',
      icon: Mail,
      items: [
        { key: 'emailRentalUpdates', label: 'Rental Updates', desc: 'Booking confirmations, extensions, returns' },
        { key: 'emailMessages', label: 'New Messages', desc: 'Chat messages from Rentify Support' },
        { key: 'emailOffers', label: 'Offers & Deals', desc: 'Special offers on items you viewed' },
        { key: 'emailReminders', label: 'Reminders', desc: 'Upcoming rentals, return deadlines' },
        { key: 'emailPromotions', label: 'Promotions', desc: 'Marketing campaigns and announcements' },
        { key: 'emailWeeklyDigest', label: 'Weekly Digest', desc: 'Summary of your activity each week' },
      ],
    },
    {
      title: 'SMS Notifications',
      icon: Smartphone,
      items: [
        { key: 'smsRentalUpdates', label: 'Rental Updates', desc: 'Critical rental status changes only' },
        { key: 'smsUrgentOnly', label: 'Urgent Only', desc: 'Only send SMS for time-sensitive alerts' },
      ],
    },
  ];

  return (
    <div className="page settings-page notification-prefs-page">
      <SettingsPageHeader title="Notifications" />

      <main className="settings-page-content notification-prefs-content">
        {saved && (
          <div className="settings-page-toast" role="status">
            <CheckCircle size={18} aria-hidden="true" /> Preferences saved
          </div>
        )}

        <section className="settings-section-card notification-master-card">
          <label className="notification-master-row">
            <span className="notification-channel-icon">
              <Bell size={20} aria-hidden="true" />
            </span>
            <span className="notification-option-copy">
              <span className="notification-option-title">All Notifications</span>
              <span className="notification-option-description">Master switch for all notification channels</span>
            </span>
            <input
              className="notification-checkbox"
              type="checkbox"
              checked={prefs.pushRentalUpdates || prefs.emailRentalUpdates}
              onChange={e => {
                const checked = e.target.checked;
                setPrefs(prev => ({
                  ...prev,
                  pushRentalUpdates: checked,
                  pushMessages: checked,
                  pushOffers: checked,
                  pushReminders: checked,
                  pushPromotions: checked,
                  emailRentalUpdates: checked,
                  emailMessages: checked,
                  emailOffers: checked,
                  emailReminders: checked,
                  emailPromotions: checked,
                  emailWeeklyDigest: checked,
                  smsRentalUpdates: checked,
                }));
              }}
            />
          </label>
        </section>

        {sections.map(section => {
          const Icon = section.icon;
          return (
            <section className="settings-section-card notification-category" key={section.title}>
              <h2 className="notification-category-heading">
                <Icon size={19} aria-hidden="true" />
                {section.title}
              </h2>
              <div className="notification-category-options">
                {section.items.map((item, index) => (
                  <label className="notification-setting-row" key={item.key}>
                    <span className="notification-option-copy">
                      <span className="notification-option-title">{item.label}</span>
                      <span className="notification-option-description">{item.desc}</span>
                    </span>
                    <input
                      className="notification-checkbox"
                      type="checkbox"
                      checked={prefs[item.key]}
                      onChange={e => setPrefs(prev => ({ ...prev, [item.key]: e.target.checked }))}
                    />
                    {index < section.items.length - 1 && <span className="notification-row-divider" aria-hidden="true" />}
                  </label>
                ))}
              </div>
            </section>
          );
        })}

        <section className="settings-section-card notification-quiet-card">
          <div className="notification-quiet-heading">
            <span className="notification-channel-icon">
              <Clock size={20} aria-hidden="true" />
            </span>
            <span className="notification-option-copy">
              <span className="notification-option-title">Quiet Hours</span>
              <span className="notification-option-description">Silence non-urgent notifications</span>
            </span>
          </div>

          <div className="notification-time-range">
            <label>
              <span>Start</span>
              <input type="time" value={quietStart} onChange={e => setQuietStart(e.target.value)} className="input-field" />
            </label>
            <label>
              <span>End</span>
              <input type="time" value={quietEnd} onChange={e => setQuietEnd(e.target.value)} className="input-field" />
            </label>
          </div>
        </section>

        <button className="btn-primary notification-save-button" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </main>
    </div>
  );
}
