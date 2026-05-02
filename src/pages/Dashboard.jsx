import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMap } from '../context/MapContext.jsx'
import Navbar from '../components/Navbar.jsx'
import './Dashboard.css'

// ── MapCard component (used only in Dashboard) ────────────────
function MapCard({ map, onOpen, onDelete }) {
  const [confirming, setConfirming] = useState(false)

  return (
    <div className="map-card" onClick={() => onOpen(map.id)}>

      {/* Mini SVG preview showing nodes and edges */}
      <div className="map-preview">
        <svg width="100%" height="100%" viewBox="0 0 300 160">
          {/* Draw edges first so nodes sit on top */}
          {map.edges.map(edge => {
            const from = map.nodes.find(n => n.id === edge.from)
            const to   = map.nodes.find(n => n.id === edge.to)
            if (!from || !to) return null
            // Scale coords from editor size (900x600) to preview (300x160)
            const x1 = (from.x / 900) * 300
            const y1 = (from.y / 600) * 160
            const x2 = (to.x   / 900) * 300
            const y2 = (to.y   / 600) * 160
            return <line key={edge.id} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={from.color} strokeWidth="1" opacity="0.4" />
          })}
          {/* Draw nodes as circles */}
          {map.nodes.map(node => {
            const nx = (node.x / 900) * 300
            const ny = (node.y / 600) * 160
            return <circle key={node.id} cx={nx} cy={ny}
              r={node.isRoot ? 9 : 5}
              fill={node.color} opacity={node.isRoot ? 1 : 0.7} />
          })}
        </svg>
      </div>

      {/* Card info */}
      <div className="map-info">
        <h3 className="map-title">{map.title}</h3>
        <p className="map-meta">
          {map.nodes.length} nodes · {map.edges.length} connections
        </p>
        <p className="map-date">
          {new Date(map.createdAt).toLocaleDateString()}
        </p>
      </div>

      {/* Action buttons */}
      <div className="map-actions" onClick={(e) => e.stopPropagation()}>
        <button className="btn-open" onClick={() => onOpen(map.id)}>
          Open →
        </button>
        {confirming ? (
          <button className="btn-delete confirm" onClick={() => onDelete(map.id)}>
            Sure? Delete
          </button>
        ) : (
          <button className="btn-delete" onClick={() => setConfirming(true)}>
            Delete
          </button>
        )}
      </div>
    </div>
  )
}

// ── Dashboard page ────────────────────────────────────────────
export default function Dashboard() {
  const { maps, createMap, deleteMap } = useMap()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  // Filter maps by search term
  const filtered = maps.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase())
  )

  function handleCreate() {
    const id = createMap('Untitled Map')
    navigate(`/editor/${id}`)
  }

  return (
    <div className="dashboard">
      <Navbar />

      <div className="dashboard-content">
        {/* Header */}
        <div className="dash-header">
          <div>
            <h1 className="dash-heading">My Maps</h1>
            <p className="dash-sub">{maps.length} map{maps.length !== 1 ? 's' : ''} saved</p>
          </div>
          <div className="dash-header-right">
            <input
              className="dash-search"
              type="text"
              placeholder="Search…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="dash-create-btn" onClick={handleCreate}>
              + New map
            </button>
          </div>
        </div>

        {/* Empty state */}
        {filtered.length === 0 ? (
          <div className="dash-empty">
            <p className="dash-empty-icon">🗺️</p>
            <p className="dash-empty-title">
              {search ? 'No maps match your search' : 'No maps yet!'}
            </p>
            {!search && (
              <button className="dash-create-btn" onClick={handleCreate}>
                Create your first map
              </button>
            )}
          </div>
        ) : (
          // Grid of map cards
          <div className="dash-grid">
            {filtered.map(map => (
              <MapCard
                key={map.id}
                map={map}
                onOpen={(id) => navigate(`/editor/${id}`)}
                onDelete={deleteMap}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
