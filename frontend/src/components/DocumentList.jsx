import { useState, useEffect } from 'react'
import axios from 'axios'
import './DocumentList.css'

function DocumentList() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchDocuments()
  }, [])

  const fetchDocuments = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/pdf/')
      if (response.data.success) {
        setDocuments(response.data.documents)
      }
    } catch (err) {
      console.error('Fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading || documents.length === 0) return null

  return (
    <div className="document-list-container">
      <h2>📚 Recent Documents</h2>
      <div className="document-grid">
        {documents.map((doc) => (
          <div key={doc._id} className="document-card">
            <div className="document-header">
              <h3>{doc.filename}</h3>
              <span className="page-count">📄 {doc.pageCount} pages</span>
            </div>
            <div className="document-meta">
              <p><strong>Title:</strong> {doc.metadata?.title || 'N/A'}</p>
              <p><strong>Uploaded:</strong> {formatDate(doc.uploadDate)}</p>
            </div>
            <div className="document-keywords">
              <strong>Keywords ({doc.keywords.length}):</strong>
              <div className="keyword-tags">
                {doc.keywords.slice(0, 5).map((kw, idx) => (
                  <span key={idx} className="keyword-tag">{kw.keyword}</span>
                ))}
                {doc.keywords.length > 5 && (
                  <span className="keyword-tag more">+{doc.keywords.length - 5} more</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DocumentList
