import { useState, useRef, useEffect } from 'react'
import './index.css'

const API_URL = 'http://localhost:8000'

function App() {
  const [results, setResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [alertMsg, setAlertMsg] = useState(null)
  const fileInputRef = useRef(null)
  const imageSearchInputRef = useRef(null)

  // Fetch some indexed images initially to show something
  useEffect(() => {
    fetchIndexedImages()
  }, [])

  const fetchIndexedImages = async () => {
    try {
      // Adding pagination limits: skip=0, limit=50
      const res = await fetch(`${API_URL}/indexed?skip=0&limit=50`)
      const data = await res.json()
      if (data.images && data.images.length > 0) {
        // Just formatting as results
        setResults(data.images.map(img => ({ path: img, filename: img.split('/').pop() })))
      }
    } catch (err) {
      console.error("Failed to fetch initial images", err)
    }
  }

  const showAlert = (msg) => {
    setAlertMsg(msg)
    setTimeout(() => setAlertMsg(null), 3000)
  }

  const handleIndexImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(`${API_URL}/index`, {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      if (res.ok) {
        if (data.status === 'processing') {
          showAlert('Image uploaded! Processing in background...')
        } else {
          showAlert('Image indexed successfully!')
        }
        // Add to top of results for preview
        setResults(prev => [{ path: data.path, filename: file.name }, ...prev])
      } else {
        showAlert('Failed to index image: ' + data.detail)
      }
    } catch (err) {
      showAlert('Error connecting to server')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleTextSearch = async (e) => {
    e?.preventDefault()
    if (!searchQuery.trim()) return

    setIsSearching(true)
    const formData = new FormData()
    formData.append('query', searchQuery)
    formData.append('n_results', 10)

    try {
      const res = await fetch(`${API_URL}/search/text`, {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      setResults(data)
      if (data.length === 0) showAlert('No relevant images found.')
    } catch (err) {
      showAlert('Error searching')
    } finally {
      setIsSearching(false)
    }
  }

  const handleImageSearch = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsSearching(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('n_results', 10)

    try {
      const res = await fetch(`${API_URL}/search/image`, {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      setResults(data)
      if (data.length === 0) showAlert('No relevant images found.')
      setSearchQuery('') // clear text query since we did an image search
    } catch (err) {
      showAlert('Error searching with image')
    } finally {
      setIsSearching(false)
      if (imageSearchInputRef.current) imageSearchInputRef.current.value = ''
    }
  }

  return (
    <>
      <h1>Multimodal AI Search</h1>

      {alertMsg && <div className="alert">{alertMsg}</div>}

      <div className="glass uploader">
        {isUploading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <div className="spinner"></div>
            <p>Analyzing and indexing image...</p>
          </div>
        ) : (
          <>
            <svg style={{ width: '48px', height: '48px', marginBottom: '1rem', color: 'var(--primary-color)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            <h3>Upload Image to Index</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Drag & drop or click to add images to your searchable database</p>
            <input 
              type="file" 
              className="uploader-input" 
              accept="image/*" 
              onChange={handleIndexImage}
              ref={fileInputRef}
            />
          </>
        )}
      </div>

      <form className="search-container" onSubmit={handleTextSearch}>
        <input 
          type="text" 
          className="search-input" 
          placeholder="Search images by describing them (e.g., 'a red car in the rain')..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        
        {/* Hidden input for image search */}
        <input 
          type="file" 
          accept="image/*" 
          style={{ display: 'none' }} 
          ref={imageSearchInputRef}
          onChange={handleImageSearch}
        />
        
        <button 
          type="button" 
          className="btn btn-secondary" 
          onClick={() => imageSearchInputRef.current?.click()}
          title="Search using an image"
        >
          <svg style={{ width: '20px', height: '20px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
        </button>

        <button type="submit" className="btn" disabled={isSearching}>
          {isSearching ? <div className="spinner"></div> : 'Search'}
        </button>
      </form>

      {results.length > 0 && (
        <div>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Results</h3>
          <div className="results-grid">
            {results.map((res, i) => {
              const filename = res.path.split('/').pop()
              const imageUrl = `${API_URL}/images/${filename}`
              return (
                <div key={i} className="glass result-card">
                  <img src={imageUrl} alt={res.filename} className="result-image" />
                  <div className="result-overlay">
                    <span style={{ fontWeight: '500' }}>{res.filename}</span>
                    {res.distance !== undefined && (
                      <span className="result-score">Match Score: {(1 - Math.abs(res.distance)).toFixed(3)}</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}

export default App
