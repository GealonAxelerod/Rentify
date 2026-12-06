import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Bell, Shield, ChevronRight, Trash2 } from 'lucide-react';
import SettingsPageHeader from './SettingsPageHeader';

const settingGroups = [
  {
    title: 'Personal Information',
    items: [
      { icon: User, label: 'Personal Info', path: '/personal-info', desc: 'Name, username, bio' },
      { icon: Mail, label: 'Email Address', path: '/personal-info?tab=email', desc: 'john.mitchell@email.com' },
      { icon: Lock, label: 'Change Password', path: '/change-password', desc: 'Last changed 3 months ago' },
    ],
  },
  {
    title: 'Security',
    items: [
      { icon: Shield, label: 'Two-Factor Authentication', path: '/2fa', desc: 'Add an extra layer of security' },
      { icon: Shield, label: 'Login Activity', path: '/login-activity', desc: 'Review recent login sessions' },
      { icon: Shield, label: 'Connected Apps', path: '/connected-apps', desc: 'Manage third-party access' },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { icon: Bell, label: 'Notifications', path: '/notifications-settings', desc: 'Manage notification preferences' },
      { icon: Shield, label: 'Privacy Settings', path: '/privacy-settings', desc: 'Control your profile visibility' },
      { icon: Shield, label: 'Data Permissions', path: '/data-permissions', desc: 'Manage your data & privacy' },
      { icon: Shield, label: 'Activity Status', path: '/activity-status', desc: 'Control online visibility' },
    ],
  },
  {
    title: 'Danger Zone',
    danger: true,
    items: [
      { icon: Trash2, label: 'Delete Account', path: '/delete-account', desc: 'Permanently delete your account and all data' },
    ],
  },
];

export default function AccountSettings() {
  const navigate = useNavigate();

  return (
    <div className="page settings-page account-settings-page">
      <SettingsPageHeader title="Account Settings" backLabel="Back to previous settings page" />

      <div className="settings-page-content">
        {settingGroups.map(group => (
          <section className="settings-section-card" key={group.title}>
            <h2 className="settings-section-title">{group.title}</h2>
            <div className="settings-section-rows">
              {group.items.map(({ icon: Icon, label, path, desc }) => (
                <button
                  className={`settings-row${group.danger ? ' is-danger' : ''}`}
                  key={label}
                  onClick={() => navigate(path)}
                  type="button"
                >
                  <span className="settings-row-icon">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <span className="settings-row-copy">
                    <span className="settings-row-label">{label}</span>
                    <span className="settings-row-description">{desc}</span>
                  </span>
                  <ChevronRight className="settings-row-chevron" size={20} aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
