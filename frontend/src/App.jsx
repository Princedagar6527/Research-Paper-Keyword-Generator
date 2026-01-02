import { useState } from 'react'
import PdfUploader from './components/PdfUploader'
import KeywordDisplay from './components/KeywordDisplay'
import DocumentList from './components/DocumentList'
import './App.css'

function App() {
  const [keywords, setKeywords] = useState([])
  const [metadata, setMetadata] = useState(null)
  const [documentId, setDocumentId] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleUploadSuccess = (data) => {
    setKeywords(data.keywords)
    setMetadata(data.metadata)
    setDocumentId(data.documentId)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>📄 Research Paper Keyword Generator</h1>
        <p className="subtitle">Upload PDF → Extract Keywords → Edit & Rank</p>
      </header>

      <main className="app-main">
        <PdfUploader 
          onUploadSuccess={handleUploadSuccess}
          setLoading={setLoading}
        />

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Processing your PDF...</p>
          </div>
        )}

        {keywords.length > 0 && (
          <KeywordDisplay 
            keywords={keywords}
            setKeywords={setKeywords}
            documentId={documentId}
            metadata={metadata}
          />
        )}

        <DocumentList />
      </main>

      <footer className="app-footer">
        <p></p>
      </footer>
    </div>
  )
}

export default App
