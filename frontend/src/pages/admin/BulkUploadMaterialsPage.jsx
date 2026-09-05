import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { P } from '../../routes/appPaths'
import AdminPageHeader from '../../components/navigation/AdminPageHeader'

const SESSION_KEY = 'scholarly-library-session'
function getToken() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY))?.token ?? null } catch { return null }
}

const BASE = import.meta.env.VITE_API_URL || 'https://scholarly-library-5mxm.onrender.com/api'

const TEMPLATE_HEADER = 'title,author,kind,categoryLabel,description,coverUrl,fileUrl,totalCopies'
const TEMPLATE_EXAMPLE = 'Introduction to Quantum Physics,Richard Feynman,book,Physics Department,A classic intro text,https://example.com/cover.jpg,https://example.com/file.pdf,5'

function downloadTemplate() {
  const blob = new Blob([`${TEMPLATE_HEADER}\n${TEMPLATE_EXAMPLE}\n`], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'materials-template.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function BulkUploadMaterialsPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [fileName, setFileName] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const submitFile = async (file) => {
    setError(null)
    setResult(null)
    setFileName(file.name)
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const token = getToken()
      const res = await fetch(`${BASE}/materials/bulk`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || `Upload failed (${res.status})`)
      setResult(data)
    } catch (err) {
      setError(err.message || 'Bulk upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleFilePick = (e) => {
    const file = e.target.files?.[0]
    if (file) submitFile(file)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) submitFile(file)
  }

  return (
    <main className="flex flex-col min-h-screen">
      <AdminPageHeader
        icon="upload_file"
        title="Bulk Upload Materials"
        subtitle="Import many materials at once from a CSV file"
        backTo={P.adminMaterials}
        zIndex="z-50"
      />

      <div className="p-margin-mobile md:p-margin-desktop max-w-container-max-width mx-auto w-full space-y-6">
        <div className="bg-secondary-container p-6 rounded-xl border border-secondary-fixed-dim flex items-start gap-3">
          <span className="material-symbols-outlined text-on-secondary-container">lightbulb</span>
          <div className="flex-1">
            <h4 className="font-bold text-on-secondary-container text-body-md mb-1">CSV format</h4>
            <p className="text-xs text-on-secondary-container leading-relaxed">
              Columns: <code>title</code> (required), <code>author</code>, <code>kind</code> (required — book, notes, or pyq),{' '}
              <code>categoryLabel</code>, <code>description</code>, <code>coverUrl</code>, <code>fileUrl</code>, <code>totalCopies</code>.
              Each row becomes one material.
            </p>
            <button type="button" className="mt-3 flex items-center gap-1.5 text-on-secondary-container font-bold text-label-sm underline hover:opacity-80" onClick={downloadTemplate}>
              <span className="material-symbols-outlined text-[16px]">download</span>
              Download CSV template
            </button>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline-variant">
          {error && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-error-container text-on-error-container font-label-sm text-label-sm">
              {error}
            </div>
          )}

          <div
            className={`rounded-xl border-2 border-dashed p-10 text-center transition-colors cursor-pointer ${dragOver ? 'border-secondary bg-secondary-container/20' : 'border-outline-variant hover:border-secondary hover:bg-surface-container-low'}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => !uploading && fileInputRef.current?.click()}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-3">
                <span className="material-symbols-outlined text-[40px] text-secondary animate-pulse">cloud_upload</span>
                <p className="font-body-md text-on-surface-variant">Processing {fileName}</p>
              </div>
            ) : (
              <>
                <span className="material-symbols-outlined text-[40px] text-outline mb-2">cloud_upload</span>
                <p className="font-body-md text-on-surface-variant mb-1">Drag &amp; drop a CSV file here, or click to browse</p>
                <p className="text-xs text-outline mt-2">.csv only, max 5 MB</p>
              </>
            )}
          </div>
          <input ref={fileInputRef} type="file" className="hidden" accept=".csv,text/csv" onChange={handleFilePick} />

          {result && (
            <div className="mt-8 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-tertiary-container text-on-tertiary-container text-center">
                  <p className="font-display-lg text-display-lg">{result.createdCount}</p>
                  <p className="text-label-sm font-label-sm uppercase tracking-wider">Created</p>
                </div>
                <div className="p-4 rounded-xl bg-error-container text-on-error-container text-center">
                  <p className="font-display-lg text-display-lg">{result.failedCount}</p>
                  <p className="text-label-sm font-label-sm uppercase tracking-wider">Failed</p>
                </div>
                <div className="p-4 rounded-xl bg-surface-container-high text-on-surface text-center">
                  <p className="font-display-lg text-display-lg">{result.total}</p>
                  <p className="text-label-sm font-label-sm uppercase tracking-wider">Total Rows</p>
                </div>
              </div>

              {result.failed?.length > 0 && (
                <div className="rounded-xl border border-outline-variant overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low border-b border-outline-variant">
                        <th className="px-4 py-2 font-label-sm text-label-sm text-on-surface-variant uppercase">Row</th>
                        <th className="px-4 py-2 font-label-sm text-label-sm text-on-surface-variant uppercase">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {result.failed.map((f) => (
                        <tr key={f.row}>
                          <td className="px-4 py-2 font-body-md">{f.row}</td>
                          <td className="px-4 py-2 font-body-md text-error">{f.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex justify-end gap-4 pt-2">
                <button type="button" className="px-8 py-3 rounded-lg border border-secondary text-secondary font-bold hover:bg-surface-container-high transition-colors active:scale-95" onClick={() => { setResult(null); setFileName('') }}>
                  Upload Another
                </button>
                <button type="button" className="px-10 py-3 rounded-lg bg-secondary text-on-secondary font-bold hover:opacity-90 transition-all shadow-md active:scale-95" onClick={() => navigate(P.adminMaterials)}>
                  Back to Materials
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="mt-auto py-8 text-center text-on-surface-variant text-xs">
        © 2024 Scholarly Library Management System. All rights reserved.
      </footer>
    </main>
  )
}
