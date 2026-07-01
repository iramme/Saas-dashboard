'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { authAPI } from '@/lib/api'

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    full_name: '', username: '', email: '', password: ''
  })
  const [errors, setErrors] = useState<any>({})

  const validate = () => {
    const e: any = {}
    if (form.full_name.length < 2) e.full_name = 'Name too short'
    if (form.username.length < 3) e.username = 'Username too short'
    if (!form.email.includes('@')) e.email = 'Invalid email'
    if (form.password.length < 6) e.password = 'Min 6 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await authAPI.register(form)
      toast.success('Account created! Please sign in.')
      router.push('/login')
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = (hasError: boolean) => ({
    width: '100%',
    background: '#0e1117',
    border: `1px solid ${hasError ? '#ef4444' : '#1e2530'}`,
    color: '#ffffff',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '0.85rem',
    outline: 'none',
  })

  const fields = [
    { key: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Boudersa Kaouther' },
    { key: 'username', label: 'Username', type: 'text', placeholder: 'kaouther' },
    { key: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
    { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
  ]

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0e1117',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#ffffff', marginBottom: '4px' }}>
            DataMind
          </div>
          <p style={{ color: '#4a5568', fontSize: '0.82rem' }}>Create your free account</p>
        </div>

        <div style={{
          background: '#12181f',
          border: '1px solid #1e2530',
          borderRadius: '12px',
          padding: '2rem'
        }}>
          <form onSubmit={onSubmit}>
            {fields.map(field => (
              <div key={field.key} style={{ marginBottom: '1rem' }}>
                <label style={{
                  color: '#8a9ab0', fontSize: '0.82rem',
                  fontWeight: 500, display: 'block', marginBottom: '6px'
                }}>
                  {field.label}
                </label>
                <input
                  type={field.type}
                  value={(form as any)[field.key]}
                  onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                  placeholder={field.placeholder}
                  style={inputStyle(!!errors[field.key])}
                />
                {errors[field.key] && (
                  <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '4px' }}>
                    {errors[field.key]}
                  </p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                background: loading ? '#0d2a4a' : '#1a4a7a',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '0.85rem',
                fontWeight: 500,
                cursor: loading ? 'not-allowed' : 'pointer',
                marginTop: '0.5rem',
              }}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: '#4a5568', fontSize: '0.82rem', marginTop: '1.5rem' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: '#4a9eff', textDecoration: 'none' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}