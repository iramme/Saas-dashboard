import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'DataMind — Analytics Dashboard',
  description: 'Powerful analytics for your data',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className} style={{ backgroundColor: '#0e1117' }}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#12181f',
                color: '#c0ccd8',
                border: '1px solid #1e2530',
                borderRadius: '8px',
                fontSize: '0.85rem',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  )
}