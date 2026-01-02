import { useState, useRef } from 'react'
import axios from 'axios'
import './PdfUploader.css'

function PdfUploader({ onUploadSuccess, setLoading }) {
  const [file, setFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile)
        setError('')
      } else {
        setError('⚠️ Please upload only PDF files')
      }
    }
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      if (selectedFile.type === 'application/pdf') {
        setFile(selectedFile)
        setError('')
      } else {
        setError('⚠️ Please upload only PDF files')
      }
    }
  }

  const handleUpload = async () => {
    if (!file) return

    const formData = new FormData()
    formData.append('pdf', file)

    setLoading(true)
    setError('')

    try {
      const response = await axios.post('/api/pdf/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (response.data.success) {
        onUploadSuccess(response.data)
        setFile(null)
      }
    } catch (err) {
      setError(err.response?.data?.message || '❌ Upload failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="uploader-container">
      <div
        className={`drop-zone ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        
        <div className="drop-zone-content">
          <svg className="upload-icon" viewBox="0 0 24 24" width="64" height="64" fill="currentColor">
            <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
          </svg>
          <p className="drop-zone-text">
            {file ? `📎 ${file.name}` : 'Drag & drop PDF here or click to browse'}
          </p>
          <p className="drop-zone-subtext">Maximum file size: 10MB</p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <button className="upload-button" onClick={handleUpload} disabled={!file}>
        {file ? '🚀 Generate Keywords' : 'Select a PDF First'}
      </button>
    </div>
  )
}

export default PdfUploader
