// src/components/KeywordDisplay.jsx
import { useState } from 'react'
import axios from 'axios'
import './KeywordDisplay.css'

function KeywordDisplay({ keywords, setKeywords, documentId, metadata }) {
  const [editMode, setEditMode] = useState(false)
  const [saveStatus, setSaveStatus] = useState('')

  const handleKeywordChange = (index, newValue) => {
    const updated = [...keywords]
    updated[index].keyword = newValue
    updated[index].edited = true
    setKeywords(updated)
  }

  const handleScoreChange = (index, newScore) => {
    const updated = [...keywords]
    updated[index].score = parseFloat(newScore) || 0
    setKeywords(updated)
  }

  const removeKeyword = (index) => {
    const updated = keywords.filter((_, i) => i !== index)
    setKeywords(updated)
  }

  const addKeyword = () => {
    setKeywords([...keywords, { 
      keyword: '', 
      score: 0, 
      rank: keywords.length + 1,
      type: 'single',
      edited: true 
    }])
  }

  const saveKeywords = async () => {
    try {
      await axios.put(`/api/pdf/${documentId}/keywords`, { keywords })
      setSaveStatus('✅ Saved successfully!')
      setTimeout(() => setSaveStatus(''), 3000)
    } catch (error) {
      setSaveStatus('❌ Save failed!')
    }
  }

  const exportKeywords = () => {
    const keywordText = keywords.map(k => k.keyword).join(', ')
    const blob = new Blob([keywordText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'keywords.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportAsJSON = () => {
    const jsonData = JSON.stringify(keywords, null, 2)
    const blob = new Blob([jsonData], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'keywords.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const singleWords = keywords.filter(k => k.type !== 'bigram')
  const phrases = keywords.filter(k => k.type === 'bigram')

  return (
    <div className="keyword-container">
      {/* Header Section */}
      <div className="keyword-header">
        <h2>📊 Extracted Keywords</h2>
        <div className="button-group">
          <button 
            className="btn-edit"
            onClick={() => setEditMode(!editMode)}
          >
            {editMode ? '👁️ View Mode' : '✏️ Edit Mode'}
          </button>
          <button className="btn-save" onClick={saveKeywords}>
            💾 Save
          </button>
          <button className="btn-export" onClick={exportKeywords}>
            📥 Export TXT
          </button>
          <button className="btn-export" onClick={exportAsJSON}>
            📥 Export JSON
          </button>
        </div>
      </div>

      {saveStatus && <p className="save-status">{saveStatus}</p>}

      {/* Document Metadata Section */}
      {metadata && (
        <div className="metadata-section">
          <h3>📋 Document Metadata</h3>
          <div className="metadata-grid">
            <div className="metadata-card">
              <div className="metadata-icon">📄</div>
              <div className="metadata-content">
                <span className="metadata-label">Title</span>
                <span className="metadata-value">{metadata.title || 'N/A'}</span>
              </div>
            </div>
            <div className="metadata-card">
              <div className="metadata-icon">✍️</div>
              <div className="metadata-content">
                <span className="metadata-label">Author</span>
                <span className="metadata-value">{metadata.author || 'N/A'}</span>
              </div>
            </div>
            {metadata.subject && (
              <div className="metadata-card">
                <div className="metadata-icon">📚</div>
                <div className="metadata-content">
                  <span className="metadata-label">Subject</span>
                  <span className="metadata-value">{metadata.subject}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Keywords List */}
      <div className="keyword-list-container">
        <h3 className="section-title">🔑 Keywords & Phrases</h3>
        <div className="keyword-list">
          {keywords.map((kw, index) => (
            <div 
              key={index} 
              className={`keyword-item ${kw.edited ? 'edited' : ''} ${kw.type === 'bigram' ? 'phrase-item' : ''}`}
            >
              <div className="keyword-rank-badge">
                <span className="rank-number">#{index + 1}</span>
              </div>
              
              <div className="keyword-main-content">
                {editMode ? (
                  <>
                    <input
                      type="text"
                      value={kw.keyword}
                      onChange={(e) => handleKeywordChange(index, e.target.value)}
                      className="keyword-input"
                      placeholder="Enter keyword"
                    />
                    <div className="keyword-meta-edit">
                      <label className="score-label">Score:</label>
                      <input
                        type="number"
                        value={kw.score}
                        onChange={(e) => handleScoreChange(index, e.target.value)}
                        step="0.01"
                        className="score-input"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="keyword-content">
                      <span className="keyword-text">{kw.keyword}</span>
                      {kw.type === 'bigram' && (
                        <span className="badge badge-phrase">📝 Phrase</span>
                      )}
                      {kw.edited && (
                        <span className="badge badge-edited">✏️ Edited</span>
                      )}
                    </div>
                    <div className="keyword-score-display">
                      <span className="score-label">Score:</span>
                      <span className="score-value">
                        {typeof kw.score === 'number' ? kw.score.toFixed(4) : kw.score}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {editMode && (
                <button 
                  onClick={() => removeKeyword(index)}
                  className="remove-btn"
                  title="Remove keyword"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        {editMode && (
          <button onClick={addKeyword} className="add-keyword-btn">
            ➕ Add New Keyword
          </button>
        )}
      </div>

      {/* Statistics Section */}
      <div className="keyword-stats">
        <div className="stat-card stat-total">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <span className="stat-label">Total Keywords</span>
            <span className="stat-value">{keywords.length}</span>
          </div>
        </div>
        <div className="stat-card stat-words">
          <div className="stat-icon">🔤</div>
          <div className="stat-content">
            <span className="stat-label">Single Words</span>
            <span className="stat-value">{singleWords.length}</span>
          </div>
        </div>
        <div className="stat-card stat-phrases">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <span className="stat-label">Phrases</span>
            <span className="stat-value">{phrases.length}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default KeywordDisplay
