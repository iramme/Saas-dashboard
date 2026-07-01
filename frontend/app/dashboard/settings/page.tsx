'use client'
import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
  })

  const inputStyle = {
    width: '100%',
    background: '#0e1117',
    border: '1px solid #1e2530',
    color: '#ffffff',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '0.85rem',
    outline: 'none',
  }

  return (
    <div style={{ maxWidth: '500px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: '#ffffff', fontSize: '1.2rem', fontWeight: 600, marginBottom: '4px' }}>
          Settings
        </h1>
        <p style={{ color: '#4a6a8a', fontSize: '0.82rem' }}>
          Manage your account preferences
        </p>
      </div>

      <div style={{
        background: '#12181f',
        border: '1px solid #1e2530',
        borderRadius: '12px',
        padding: '1.5rem',
        marginBottom: '1.5rem'
      }}>
        <h2 style={{ color: '#ffffff', fontSize: '0.88rem', fontWeight: 600, marginBottom: '1.2rem' }}>
          Profile Information
        </h2>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ color: '#8a9ab0', fontSize: '0.78rem', display: 'block', marginBottom: '6px' }}>
            Full Name
          </label>
          <input
            value={form.full_name}
            onChange={e => setForm({ ...form, full_name: e.target.value })}
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: '1.2rem' }}>
          <label style={{ color: '#8a9ab0', fontSize: '0.78rem', display: 'block', marginBottom: '6px' }}>
            Email
          </label>
          <input
            value={form.email}
            disabled
            style={{ ...inputStyle, opacity: 0.5, cursor: 'not-allowed' }}
          />
          <p style={{ color: '#2a4a5a', fontSize: '0.72rem', marginTop: '4px' }}>
            Email cannot be changed
          </p>
        </div>

        <button
          onClick={() => toast.success('Profile updated!')}
          style={{
            background: '#1a4a7a', color: '#ffffff',
            border: 'none', borderRadius: '8px',
            padding: '9px 20px', fontSize: '0.82rem',
            fontWeight: 500, cursor: 'pointer'
          }}
        >
          Save Changes
        </button>
      </div>

      <div style={{
        background: '#1a0a0a',
        border: '1px solid #2a1a1a',
        borderRadius: '12px',
        padding: '1.5rem'
      }}>
        <h2 style={{ color: '#ff6a6a', fontSize: '0.88rem', fontWeight: 600, marginBottom: '8px' }}>
          Danger Zone
        </h2>
        <p style={{ color: '#4a2a2a', fontSize: '0.78rem', marginBottom: '1rem' }}>
          Once you delete your account, there is no going back.
        </p>
        <button
          onClick={() => toast.error('Contact support to delete your account')}
          style={{
            background: 'transparent', color: '#aa4a4a',
            border: '1px solid #2a1a1a', borderRadius: '6px',
            padding: '7px 14px', fontSize: '0.78rem', cursor: 'pointer'
          }}
        >
          Delete Account
        </button>
      </div>
    </div>
  )
}