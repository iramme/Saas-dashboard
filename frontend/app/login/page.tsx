'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { authAPI } from '@/lib/api'
import { useAuth } from '@/lib/auth-context'

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<any>({})

  const validate = () => {
    const e: any = {}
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
      const res = await authAPI.login(form.email, form.password)
      console.log('Login response:', res.data) // Pour déboguer
      
      const token = res.data.access_token
      const user = res.data.user
      
      // Sauvegarder dans localStorage
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      login(token, user)
      toast.success('Welcome back!')
      
      // Forcer la redirection
      window.location.href = '/dashboard'
      
    } catch (err: any) {
      console.error('Login error:', err)
      toast.error(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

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
          <p style={{ color: '#4a5568', fontSize: '0.82rem' }}>
            Sign in to your account
          </p>
        </div>

        <div style={{
          background: '#12181f',
          border: '1px solid #1e2530',
          borderRadius: '12px',
          padding: '2rem'
        }}>
          <form onSubmit={onSubmit}>

            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ color: '#8a9ab0', fontSize: '0.82rem', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                style={{
                  width: '100%',
                  background: '#0e1117',
                  border: `1px solid ${errors.email ? '#ef4444' : '#1e2530'}`,
                  color: '#ffffff',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
              {errors.email && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '4px' }}>{errors.email}</p>}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ color: '#8a9ab0', fontSize: '0.82rem', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
                Password
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  background: '#0e1117',
                  border: `1px solid ${errors.password ? '#ef4444' : '#1e2530'}`,
                  color: '#ffffff',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
              {errors.password && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '4px' }}>{errors.password}</p>}
            </div>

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
                transition: 'background 0.15s',
              }}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

          </form>

          <p style={{ textAlign: 'center', color: '#4a5568', fontSize: '0.82rem', marginTop: '1.5rem' }}>
            Don't have an account?{' '}
            <Link href="/register" style={{ color: '#4a9eff', textDecoration: 'none' }}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}