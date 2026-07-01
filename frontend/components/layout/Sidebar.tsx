'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: '◈' },
  { href: '/dashboard/upload', label: 'Upload Data', icon: '↑' },
  { href: '/dashboard/reports', label: 'Reports', icon: '▦' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <aside style={{
      width: '220px',
      height: '100vh',
      backgroundColor: '#0a0e14',
      borderRight: '1px solid #1a2030',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 10,
    }}>

      {/* Logo */}
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid #1a2030',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <div style={{
          width: '30px', height: '30px',
          background: '#1a4a7a',
          borderRadius: '8px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.9rem', color: '#ffffff'
        }}>◈</div>
        <span style={{ color: '#ffffff', fontWeight: 600, fontSize: '0.9rem' }}>
          DataMind
        </span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '1rem 0.75rem' }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 500,
                textDecoration: 'none',
                marginBottom: '2px',
                background: isActive ? '#1a2744' : 'transparent',
                color: isActive ? '#ffffff' : '#4a6a8a',
                border: isActive ? '1px solid #1e3060' : '1px solid transparent',
                transition: 'all 0.15s',
              }}
            >
              <span style={{ fontSize: '0.9rem' }}>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div style={{ padding: '1rem', borderTop: '1px solid #1a2030' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <div style={{
            width: '32px', height: '32px',
            background: '#1a4a7a',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#ffffff', fontSize: '0.75rem', fontWeight: 700,
            flexShrink: 0,
          }}>
            {user?.full_name?.charAt(0) || user?.username?.charAt(0) || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              color: '#ffffff', fontSize: '0.78rem',
              fontWeight: 500, overflow: 'hidden',
              textOverflow: 'ellipsis', whiteSpace: 'nowrap'
            }}>
              {user?.full_name || user?.username}
            </p>
            <p style={{
              color: '#4a6a8a', fontSize: '0.7rem',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
            }}>
              {user?.email}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px solid #1a2030',
            borderRadius: '6px',
            color: '#4a6a8a',
            fontSize: '0.78rem',
            padding: '7px',
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}