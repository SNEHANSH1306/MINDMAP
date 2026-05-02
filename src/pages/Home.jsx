import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMap } from '../context/MapContext.jsx'
import Navbar from '../components/Navbar.jsx'
import './Home.css'

export default function Home() {
  const { createMap, quote, quoteLoading, fetchQuote } = useMap()
  const navigate = useNavigate()

  // Local state — only needed on this page
  const [title, setTitle]     = useState('')
  const [creating, setCreating] = useState(false)

  // Handle form submit — create a new map and go to the editor
  function handleSubmit(e) {
    e.preventDefault()                    // stop page reload
    if (!title.trim()) return             // don't create blank maps

    setCreating(true)
    const newId = createMap(title.trim()) // from context
    navigate(`/editor/${newId}`)          // go to editor page
  }

  // Quick start with no title
  function handleQuickStart() {
    const newId = createMap('My Mind Map')
    navigate(`/editor/${newId}`)
  }

  return (
    <div className="home-page">
      <Navbar />

      {/* Background decoration */}
      <div className="home-orb home-orb1" />
      <div className="home-orb home-orb2" />

      <main className="home-main">

        {/* Hero heading */}
        <div className="home-hero">
          <span className="home-badge">✦ Visual thinking tool</span>
          <h1 className="home-title">
            Map your ideas,<br />
            <span className="home-gradient">visually.</span>
          </h1>
          <p className="home-sub">
            Create mind maps to organise your thoughts and plan projects.
          </p>
        </div>

        {/* Create map form */}
        <form className="home-form" onSubmit={handleSubmit}>
          <input
            className="home-input"
            type="text"
            placeholder="Name your mind map…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
          <button
            className="home-btn"
            type="submit"
            disabled={!title.trim() || creating}
          >
            {creating ? 'Creating…' : '+ Create'}
          </button>
        </form>

        <button className="home-quick" onClick={handleQuickStart}>
          or start with a blank canvas →
        </button>

        {/* Quote card — uses the API */}
        <div className="quote-card">
          {quoteLoading ? (
            <p className="quote-loading">Loading quote…</p>
          ) : quote ? (
            <>
              <p className="quote-text">"{quote.text}"</p>
              <p className="quote-author">— {quote.author}</p>
              {/* Refresh button calls fetchQuote from context */}
              <button className="quote-refresh" onClick={fetchQuote} title="Get new quote">
                ↻
              </button>
            </>
          ) : null}
        </div>

        {/* Feature tags */}
        <div className="home-tags">
          {['Drag & drop', 'Connect nodes', 'Dark mode', 'Auto-save', 'Multi-map'].map(tag => (
            <span key={tag} className="home-tag">{tag}</span>
          ))}
        </div>

      </main>
    </div>
  )
}
