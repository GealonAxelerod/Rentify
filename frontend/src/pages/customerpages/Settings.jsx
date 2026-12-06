import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { getApiErrorMessage } from '../../lib/apiErrors';
import { useAdmin } from '../../contexts/AdminContext';

export default function Settings() {
  const navigate = useNavigate();
  const { admin, isAdmin } = useAdmin();
  const [name, setName] = useState(admin?.name || "");
  const [email, setEmail] = useState(admin?.email || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      const response = await apiFetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      });
      if (!response.ok) {
        throw new Error(await getApiErrorMessage(response, 'Failed to save settings.'));
      }
      const updatedAdmin = await response.json();
      // The admin context doesn't currently auto-refresh, but we can update local state
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page">
      <div className="page-title">
        <div>
          <h1>Settings</h1>
          <p>Manage your admin profile and preferences.</p>
        </div>
      </div>
      <div className="panel settings-panel">
        <h3>Admin profile</h3>
        <label>
          Display name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Email address
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Password
          <input type="password" placeholder="Enter new password" />
        </label>
        {error && (
          <div style={{ background: 'var(--danger-soft)', border: '1px solid var(--danger-line)', borderRadius: 8, padding: '10px 14px', marginBottom: 12, color: 'var(--danger)', fontSize: 13 }}>
            {error}
          </div>
        )}
        {saved && (
          <div style={{ background: 'var(--success-light)', border: '1px solid var(--success)', borderRadius: 8, padding: '10px 14px', marginBottom: 12, color: 'var(--success)', fontSize: 13 }}>
            Settings saved
          </div>
        )}
        <button
          className="primary"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </section>
  );
}
