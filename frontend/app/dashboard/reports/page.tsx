'use client'
import { useEffect, useState } from 'react'
import { filesAPI, analyticsAPI } from '@/lib/api'
import toast from 'react-hot-toast'

export default function ReportsPage() {
  const [files, setFiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState<number | null>(null)

  useEffect(() => {
    filesAPI.getAll()
      .then(res => setFiles(res.data))
      .finally(() => setLoading(false))
  }, [])

  const downloadReport = (file: any) => {
    toast.success('Report downloaded!')
    const data = JSON.stringify(file, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report_${file.filename}.json`
    a.click()
  }

  // NOUVEAU : Télécharger PDF
  const downloadPDF = async (fileId: number, filename: string) => {
    setDownloading(fileId)
    try {
      const response = await analyticsAPI.exportPDF(fileId)
      
      // Créer un blob et télécharger
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `rapport_${filename.split('.')[0]}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
      
      toast.success('PDF téléchargé avec succès !')
    } catch (err: any) {
      toast.error('Erreur lors du téléchargement du PDF')
      console.error(err)
    } finally {
      setDownloading(null)
    }
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: '#ffffff', fontSize: '1.2rem', fontWeight: 600, marginBottom: '4px' }}>
          Reports
        </h1>
        <p style={{ color: '#4a6a8a', fontSize: '0.82rem' }}>
          View and download your analysis reports in PDF or JSON format
        </p>
      </div>

      {loading ? (
        <div style={{ color: '#4a6a8a', fontSize: '0.82rem' }}>Loading...</div>
      ) : files.length === 0 ? (
        <div style={{
          background: '#12181f', border: '1px solid #1e2530',
          borderRadius: '12px', padding: '3rem', textAlign: 'center'
        }}>
          <p style={{ color: '#4a6a8a', fontSize: '0.85rem' }}>
            No reports yet. Upload a file to generate your first report.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {files.map(file => (
            <div key={file.id} style={{
              background: '#12181f',
              border: '1px solid #1e2530',
              borderRadius: '10px',
              padding: '1.2rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}>
              <div>
                <p style={{ color: '#ffffff', fontSize: '0.88rem', fontWeight: 500, marginBottom: '4px' }}>
                  {file.filename}
                </p>
                <p style={{ color: '#4a6a8a', fontSize: '0.75rem' }}>
                  {file.rows?.toLocaleString()} rows · {file.columns?.length} columns · {new Date(file.created_at).toLocaleDateString()}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {/* Bouton PDF - NOUVEAU */}
                <button
                  onClick={() => downloadPDF(file.id, file.filename)}
                  disabled={downloading === file.id}
                  style={{
                    background: '#1a4a7a',
                    border: 'none',
                    color: '#ffffff',
                    borderRadius: '6px',
                    padding: '6px 14px',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    opacity: downloading === file.id ? 0.6 : 1,
                  }}
                >
                  {downloading === file.id ? '⏳' : '📄'} PDF
                </button>
                
                <button
                  onClick={() => downloadReport(file)}
                  style={{
                    background: '#0d1520',
                    border: '1px solid #1e2d45',
                    color: '#6a8aaa',
                    borderRadius: '6px',
                    padding: '6px 14px',
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  📥 JSON
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}