'use client'
import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { filesAPI } from '@/lib/api'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export default function UploadPage() {
  const router = useRouter()
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
  const file = acceptedFiles[0]
  if (!file) return
  
  console.log('File selected:', file.name, file.size, file.type) // Déboguer
  
  setUploading(true)
  try {
    const res = await filesAPI.upload(file)
    console.log('Upload response:', res.data) // Déboguer
    setResult(res.data)
    toast.success('File uploaded and analyzed!')
  } catch (err: any) {
    console.error('Upload error:', err) // Déboguer
    toast.error(err.response?.data?.detail || 'Upload failed')
  } finally {
    setUploading(false)
  }
}, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    multiple: false
  })

  return (
    <div style={{ maxWidth: '600px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: '#ffffff', fontSize: '1.2rem', fontWeight: 600, marginBottom: '4px' }}>
          Upload Data
        </h1>
        <p style={{ color: '#4a6a8a', fontSize: '0.82rem' }}>
          Upload CSV or Excel files to generate automatic analytics
        </p>
      </div>

      {!result ? (
        <div
          {...getRootProps()}
          style={{
            border: `2px dashed ${isDragActive ? '#1a4a7a' : '#1e2530'}`,
            borderRadius: '12px',
            padding: '4rem 2rem',
            textAlign: 'center',
            cursor: 'pointer',
            background: isDragActive ? '#0d1a2a' : '#12181f',
            transition: 'all 0.2s',
          }}
        >
          <input {...getInputProps()} />
          <div style={{ fontSize: '2rem', marginBottom: '1rem', color: '#1e3a5a' }}>↑</div>
          {uploading ? (
            <div>
              <p style={{ color: '#ffffff', fontSize: '0.88rem', marginBottom: '12px' }}>
                Uploading and analyzing...
              </p>
              <div style={{
                width: '120px', height: '3px',
                background: '#1e2530', borderRadius: '2px',
                margin: '0 auto', overflow: 'hidden'
              }}>
                <div style={{
                  width: '60%', height: '100%',
                  background: '#1a4a7a', borderRadius: '2px',
                  animation: 'pulse 1.5s infinite'
                }} />
              </div>
            </div>
          ) : (
            <div>
              <p style={{ color: '#ffffff', fontSize: '0.88rem', fontWeight: 500, marginBottom: '6px' }}>
                {isDragActive ? 'Drop your file here' : 'Drag & drop your file here'}
              </p>
              <p style={{ color: '#4a6a8a', fontSize: '0.78rem', marginBottom: '12px' }}>
                or click to browse
              </p>
              <p style={{ color: '#2a3a4a', fontSize: '0.72rem' }}>
                Supports CSV, XLSX, XLS
              </p>
            </div>
          )}
        </div>
      ) : (
        <div style={{
          background: '#12181f',
          border: '1px solid #1e2530',
          borderRadius: '12px',
          padding: '1.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.2rem' }}>
            <span style={{ color: '#4caf50', fontSize: '1rem' }}>✓</span>
            <span style={{ color: '#ffffff', fontSize: '0.88rem', fontWeight: 500 }}>
              File analyzed successfully
            </span>
          </div>

          <div style={{
            background: '#0a0e14',
            border: '1px solid #1a2030',
            borderRadius: '8px',
            padding: '1rem',
            marginBottom: '1.2rem'
          }}>
            {[
              { label: 'Filename', value: result.filename },
              { label: 'Rows', value: result.rows?.toLocaleString() },
              { label: 'Columns', value: result.columns?.length },
            ].map(item => (
              <div key={item.label} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '5px 0', fontSize: '0.8rem',
                borderBottom: '1px solid #0e1420'
              }}>
                <span style={{ color: '#4a6a8a' }}>{item.label}</span>
                <span style={{ color: '#c0ccd8' }}>{item.value}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => router.push('/dashboard')}
              style={{
                flex: 1, background: '#1a4a7a', color: '#ffffff',
                border: 'none', borderRadius: '8px',
                padding: '10px', fontSize: '0.82rem',
                fontWeight: 500, cursor: 'pointer'
              }}
            >
              View Dashboard
            </button>
            <button
              onClick={() => setResult(null)}
              style={{
                padding: '10px 16px',
                background: '#0d1520',
                border: '1px solid #1e2530',
                color: '#4a6a8a', borderRadius: '8px',
                fontSize: '0.82rem', cursor: 'pointer'
              }}
            >
              Upload Another
            </button>
          </div>
        </div>
      )}
    </div>
  )
}