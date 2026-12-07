import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { User, Mail, MapPin, Camera, CheckCircle, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import BackButton from '../../components/BackButton';
import { apiFetch, isDemoMode } from '../../lib/api';
import { getApiErrorMessage } from '../../lib/apiErrors';
import './PersonalInfo.css';

export default function PersonalInfo() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, setUser, addNotification, updateUser } = useApp();
  const fileInputRef = useRef(null);

  // Read initial tab from URL ?tab= param
  const initialTab = searchParams.get('tab') || 'profile';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');

  // Initialize profile from user context
  const [profile, setProfile] = useState(() => {
    if (!user) return { fullName: '', username: '', bio: '', email: '', phone: '', location: '' };
    const nameParts = (user.name || '').split(' ');
    return {
      fullName: user.name || '',
      username: user.username || (nameParts.length > 1 ? nameParts[0].toLowerCase() + nameParts[1].toLowerCase() : nameParts[0].toLowerCase()),
      bio: user.bio || '',
      email: user.email || '',
      phone: user.phone || '',
      location: user.location || '',
      avatar: user.avatar || null,
    };
  });

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const scale = Math.max(size / image.width, size / image.height);
        const width = image.width * scale;
        const height = image.height * scale;
        const context = canvas.getContext('2d');
        context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
        const resized = canvas.toDataURL('image/jpeg', 0.88);
        setProfileImage(resized);
        updateUser({ profileImage: resized });
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  // Sync activeTab to URL
  useEffect(() => {
    setSearchParams({ tab: activeTab }, { replace: true });
  }, [activeTab, setSearchParams]);

  // Derive initials from fullName for avatar
  const initials = (profile.fullName || '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      if (!isDemoMode) {
        const response = await apiFetch('/api/auth/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: profile.fullName,
            email: profile.email,
            phone: profile.phone,
            location: profile.location,
            username: profile.username,
            bio: profile.bio,
            profileImage,
          }),
        });
        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Failed to save profile.'));
        }
      }
      // Update context (works in both real and demo mode)
      const updatedUser = {
        ...user,
        name: profile.fullName,
        username: profile.username,
        bio: profile.bio,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        avatar: profile.avatar,
        profileImage,
      };
      setUser(updatedUser);
      updateUser({
        name: profile.fullName,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        profileImage,
      });
      setSaved(true);
      addNotification({
        type: 'profile_updated',
        title: 'Profile Updated',
        message: 'Your personal information has been saved.',
      });
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setSaveError(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveAvatar = () => {
    setProfile(prev => ({ ...prev, avatar: null }));
    setProfileImage('');
    updateUser({ profileImage: '' });
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'location', label: 'Location', icon: MapPin },
  ];

  const avatarImage = profileImage || profile.avatar;

  return (
    <div className="page personal-info-page">
      <header className="home-section personal-info-header">
        <div className="search-title-row personal-info-title-row">
          <BackButton label="Back to previous page" />
          <h1>Personal Info</h1>
        </div>
      </header>

      {/* Tabs */}
      <nav className="personal-info-tabs" role="tablist" aria-label="Personal information sections">
        {tabs.map(tab => (
          <button
            key={tab.id}
            id={`personal-info-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`personal-info-panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            className={`personal-info-tab${activeTab === tab.id ? ' is-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={17} aria-hidden="true" />
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="personal-info-content">
        {saved && (
          <div className="personal-info-toast" role="status" aria-live="polite">
            <CheckCircle size={18} aria-hidden="true" /> Changes saved
          </div>
        )}
        {saveError && (
          <div className="personal-info-toast" role="alert" style={{ background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid var(--danger-line)' }}>
            {saveError}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <section
            className="personal-info-card personal-info-profile-card"
            id="personal-info-panel-profile"
            role="tabpanel"
            aria-labelledby="personal-info-tab-profile"
            tabIndex={0}
          >
            <div className="personal-info-photo-section">
              <div className="personal-info-avatar">
                {avatarImage ? (
                  <img src={avatarImage} alt={profile.fullName || 'Profile'} />
                ) : (
                  <span>{initials}</span>
                )}
                <button
                  type="button"
                  className="personal-info-camera-button"
                  onClick={handleAvatarUpload}
                  aria-label="Change profile photo"
                >
                  <Camera size={16} aria-hidden="true" />
                </button>
              </div>
              <input
                ref={fileInputRef}
                className="personal-info-photo-input"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
              />
              <p className="personal-info-photo-caption">Tap the camera icon to change your photo</p>
              {profile.avatar && (
                <button className="personal-info-remove-photo" type="button" onClick={handleRemoveAvatar}>
                  <X size={15} aria-hidden="true" /> Remove photo
                </button>
              )}
            </div>

            <div className="personal-info-form">
              <div className="personal-info-fields">
                {[
                  { key: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Enter your full name' },
                  { key: 'username', label: 'Username', type: 'text', placeholder: '@username', prefix: '@' },
                  { key: 'bio', label: 'Bio', type: 'textarea', placeholder: 'Tell others about yourself', rows: 3, wide: true },
                  { key: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 (555) 000-0000', wide: true },
                ].map(field => (
                  <div className={`personal-info-field${field.wide ? ' is-wide' : ''}`} key={field.key}>
                    <label htmlFor={`personal-info-${field.key}`}>{field.label}</label>
                    {field.type === 'textarea' ? (
                      <textarea
                        id={`personal-info-${field.key}`}
                        className="personal-info-input personal-info-textarea"
                        value={profile[field.key]}
                        onChange={e => setProfile(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        rows={field.rows}
                      />
                    ) : (
                      <div className={`personal-info-control${field.prefix ? ' has-prefix' : ''}`}>
                        {field.prefix && <span className="personal-info-prefix">{field.prefix}</span>}
                        <input
                          id={`personal-info-${field.key}`}
                          className="personal-info-input"
                          type={field.type}
                          value={profile[field.key]}
                          onChange={e => setProfile(prev => ({ ...prev, [field.key]: e.target.value }))}
                          placeholder={field.placeholder}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button
                className="btn-primary personal-info-save"
                onClick={handleSave}
                disabled={saving}
                type="button"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </section>
        )}

        {/* Email Tab */}
        {activeTab === 'email' && (
          <section
            className="personal-info-card personal-info-single-card"
            id="personal-info-panel-email"
            role="tabpanel"
            aria-labelledby="personal-info-tab-email"
            tabIndex={0}
          >
            <div className="personal-info-section-heading">
              <span><Mail size={18} aria-hidden="true" /></span>
              <h2>Email address</h2>
            </div>
            <div className="personal-info-single-form">
              <div className="personal-info-field">
                <label htmlFor="personal-info-email">Email Address</label>
                <input
                  id="personal-info-email"
                  className="personal-info-input"
                  type="email"
                  value={profile.email}
                  onChange={e => setProfile(prev => ({ ...prev, email: e.target.value }))}
                />
                <p className="personal-info-help">We'll send a verification email to the new address.</p>
              </div>
              <button
                className="btn-primary personal-info-save"
                onClick={handleSave}
                disabled={saving}
                type="button"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </section>
        )}

        {/* Location Tab */}
        {activeTab === 'location' && (
          <section
            className="personal-info-card personal-info-single-card"
            id="personal-info-panel-location"
            role="tabpanel"
            aria-labelledby="personal-info-tab-location"
            tabIndex={0}
          >
            <div className="personal-info-section-heading">
              <span><MapPin size={18} aria-hidden="true" /></span>
              <h2>Location</h2>
            </div>
            <div className="personal-info-single-form">
              <div className="personal-info-field">
                <label htmlFor="personal-info-location">Current Location</label>
                <input
                  id="personal-info-location"
                  className="personal-info-input"
                  type="text"
                  value={profile.location}
                  onChange={e => setProfile(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="City, State"
                />
                <p className="personal-info-help">Used to show nearby items and calculate distances.</p>
              </div>

              <div className="personal-info-privacy">
                <p>Location Privacy</p>
                <label>
                  <input type="checkbox" defaultChecked />
                  <span>Show my city on public profile</span>
                </label>
              </div>

              <button
                className="btn-primary personal-info-save"
                onClick={handleSave}
                disabled={saving}
                type="button"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}