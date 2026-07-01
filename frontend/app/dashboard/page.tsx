'use client'
import { useEffect, useState } from 'react'
import { filesAPI } from '@/lib/api'
import { useAuth } from '@/lib/auth-context'
import Link from 'next/link'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'

const COLORS = ['#1a4a7a', '#2a6aaa', '#3a8acc', '#4a9eff', '#6ab0ff', '#8acfff']

const cardStyle = {
  background: '#12181f',
  border: '1px solid #1e2530',
  borderRadius: '12px',
  padding: '1.25rem',
}

const tooltipStyle = {
  contentStyle: {
    background: '#12181f',
    border: '1px solid #1e2530',
    borderRadius: '8px',
    color: '#c0ccd8',
    fontSize: '0.78rem',
  }
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [files, setFiles] = useState<any[]>([])
  const [selectedFile, setSelectedFile] = useState<any>(null)
  const [analytics, setAnalytics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    filesAPI.getAll()
      .then(res => {
        setFiles(res.data)
        if (res.data.length > 0) loadAnalytics(res.data[0].id)
      })
      .finally(() => setLoading(false))
  }, [])

  const loadAnalytics = async (fileId: number) => {
    try {
      const res = await filesAPI.getAnalytics(fileId)
      setSelectedFile(res.data)
      setAnalytics(res.data.analytics)
    } catch (err) {
      console.error(err)
    }
  }

  const deleteFile = async (id: number) => {
    await filesAPI.delete(id)
    const updated = files.filter(f => f.id !== id)
    setFiles(updated)
    if (updated.length > 0) loadAnalytics(updated[0].id)
    else { setSelectedFile(null); setAnalytics(null) }
  }

  const statCards = [
    { label: 'Total Files', value: files.length, color: '#1a4a7a' },
    { label: 'Total Rows', value: files.reduce((a, f) => a + (f.rows || 0), 0).toLocaleString(), color: '#1a5a3a' },
    { label: 'Total Columns', value: files.reduce((a, f) => a + (f.columns?.length || 0), 0), color: '#4a2a7a' },
    { label: 'Analyses Done', value: files.length, color: '#5a3a1a' },
  ]

  return (
    <div style={{ maxWidth: '1200px' }}>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: '#ffffff', fontSize: '1.2rem', fontWeight: 600, marginBottom: '4px' }}>
          Welcome back, {user?.full_name?.split(' ')[0] || user?.username}
        </h1>
        <p style={{ color: '#4a6a8a', fontSize: '0.82rem' }}>
          Here's what's happening with your data
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {statCards.map(stat => (
          <div key={stat.label} style={cardStyle}>
            <div style={{ color: '#4a6a8a', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px' }}>
              {stat.label}
            </div>
            <div style={{ color: '#ffffff', fontSize: '1.4rem', fontWeight: 700 }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {!loading && files.length === 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', padding: '4rem' }}>
          <div style={{ fontSize: '2rem', color: '#1e2d40', marginBottom: '1rem' }}>◈</div>
          <h3 style={{ color: '#ffffff', fontSize: '0.92rem', marginBottom: '8px' }}>No data yet</h3>
          <p style={{ color: '#4a6a8a', fontSize: '0.8rem', marginBottom: '1.5rem' }}>
            Upload your first CSV or Excel file to get started
          </p>
          <Link href="/dashboard/upload" style={{
            background: '#1a4a7a', color: '#ffffff',
            padding: '9px 20px', borderRadius: '8px',
            textDecoration: 'none', fontSize: '0.82rem'
          }}>
            Upload file
          </Link>
        </div>
      )}

      {/* File Tabs */}
      {files.length > 0 && (
        <>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            {files.map(file => (
              <div key={file.id} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  onClick={() => loadAnalytics(file.id)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    border: selectedFile?.id === file.id ? '1px solid #1e3060' : '1px solid #1e2530',
                    background: selectedFile?.id === file.id ? '#1a2744' : '#12181f',
                    color: selectedFile?.id === file.id ? '#ffffff' : '#4a6a8a',
                    transition: 'all 0.15s',
                  }}
                >
                  {file.filename?.length > 20 ? file.filename.slice(0, 20) + '...' : file.filename}
                </button>
                <button
                  onClick={() => deleteFile(file.id)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                    border: '1px solid #2a1a1a',
                    background: '#1a0a0a',
                    color: '#aa4a4a',
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Analytics */}
          {analytics && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

              {/* General Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                {[
                  { label: 'Rows', value: analytics.general?.total_rows?.toLocaleString() },
                  { label: 'Columns', value: analytics.general?.total_columns },
                  { label: 'Numeric Cols', value: analytics.general?.numeric_columns },
                  { label: 'Missing Values', value: analytics.general?.missing_values },
                ].map(item => (
                  <div key={item.label} style={{
                    background: '#0a0e14',
                    border: '1px solid #1a2030',
                    borderRadius: '10px',
                    padding: '1rem'
                  }}>
                    <div style={{ color: '#4a6a8a', fontSize: '0.68rem', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                      {item.label}
                    </div>
                    <div style={{ color: '#ffffff', fontSize: '1.2rem', fontWeight: 600 }}>
                      {item.value ?? '—'}
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts Row 1 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

                {/* Bar Chart */}
                {analytics.chart_data?.sample?.length > 0 && (
                  <div style={cardStyle}>
                    <h3 style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: 500, marginBottom: '1rem' }}>
                      Data Distribution
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={analytics.chart_data.sample.slice(0, 20)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e2530" />
                        <XAxis hide />
                        <YAxis stroke="#4a6a8a" tick={{ fontSize: 10, fill: '#4a6a8a' }} />
                        <Tooltip {...tooltipStyle} />
                        <Bar dataKey={analytics.chart_data.columns[0]} fill="#1a4a7a" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* Pie Chart */}
                {analytics.categorical_stats && Object.keys(analytics.categorical_stats).length > 0 && (
                  <div style={cardStyle}>
                    <h3 style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: 500, marginBottom: '1rem' }}>
                      Category Distribution
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={(() => {
                            const col = Object.values(analytics.categorical_stats)[0] as any
                            return col?.labels?.map((l: string, i: number) => ({
                              name: l, value: col.values[i]
                            })) || []
                          })()}
                          dataKey="value"
                          nameKey="name"
                          cx="50%" cy="50%"
                          outerRadius={75}
                        >
                          {((() => {
                            const col = Object.values(analytics.categorical_stats)[0] as any
                            return col?.labels || []
                          })()).map((_: any, i: number) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip {...tooltipStyle} />
                        <Legend
                          wrapperStyle={{ fontSize: '0.72rem', color: '#4a6a8a' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Line Chart */}
              {analytics.chart_data?.sample?.length > 0 && (
                <div style={cardStyle}>
                  <h3 style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: 500, marginBottom: '1rem' }}>
                    Trend Analysis
                  </h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={analytics.chart_data.sample.slice(0, 40)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e2530" />
                      <XAxis hide />
                      <YAxis stroke="#4a6a8a" tick={{ fontSize: 10, fill: '#4a6a8a' }} />
                      <Tooltip {...tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: '0.72rem', color: '#4a6a8a' }} />
                      {analytics.chart_data.columns.slice(0, 3).map((col: string, i: number) => (
                        <Line
                          key={col}
                          type="monotone"
                          dataKey={col}
                          stroke={COLORS[i]}
                          dot={false}
                          strokeWidth={1.5}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Numeric Stats Table */}
              {analytics.numeric_stats && Object.keys(analytics.numeric_stats).length > 0 && (
                <div style={cardStyle}>
                  <h3 style={{ color: '#ffffff', fontSize: '0.85rem', fontWeight: 500, marginBottom: '1rem' }}>
                    Statistical Summary
                  </h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                      <thead>
                        <tr>
                          <th style={{ textAlign: 'left', padding: '8px 12px', color: '#4a6a8a', borderBottom: '1px solid #1e2530', fontWeight: 600, fontSize: '0.68rem', textTransform: 'uppercase' }}>Column</th>
                          {['mean', 'std', 'min', 'max'].map(s => (
                            <th key={s} style={{ textAlign: 'right', padding: '8px 12px', color: '#4a6a8a', borderBottom: '1px solid #1e2530', fontWeight: 600, fontSize: '0.68rem', textTransform: 'uppercase' }}>{s}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(analytics.numeric_stats).map(([col, stats]: any) => (
                          <tr key={col} style={{ borderBottom: '1px solid #0a1015' }}>
                            <td style={{ padding: '8px 12px', color: '#c0ccd8', fontWeight: 500 }}>{col}</td>
                            {['mean', 'std', 'min', 'max'].map(s => (
                              <td key={s} style={{ padding: '8px 12px', color: '#6a8ab0', textAlign: 'right' }}>
                                {typeof stats[s] === 'number' ? stats[s].toFixed(2) : '—'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}