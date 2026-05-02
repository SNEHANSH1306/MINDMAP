import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useMap } from '../context/MapContext.jsx'
import NodeCard from '../components/NodeCard.jsx'
import './Editor.css'

export default function Editor() {
  const { mapId }  = useParams()
  const navigate   = useNavigate()
  const { getMap, addNode, updateNode, deleteNode, addEdge, theme, toggleTheme } = useMap()

  const map        = getMap(mapId)
  const canvasRef  = useRef(null)

  // ── Use a ref for dragging — avoids re-renders on every mousemove ──
  // A ref update does NOT cause a re-render, so dragging is silky smooth
  const dragRef    = useRef(null)   // { id, offX, offY }

  // For edges, we store node positions locally so SVG updates instantly
  // without waiting for context state to propagate
  const [nodePositions, setNodePositions] = useState({})

  const [selectedId,   setSelectedId]   = useState(null)
  const [connectMode,  setConnectMode]  = useState(false)
  const [connectFrom,  setConnectFrom]  = useState(null)
  const [saved,        setSaved]        = useState(false)

  // Keep local nodePositions in sync with map nodes
  useEffect(() => {
    if (!map) return
    const pos = {}
    map.nodes.forEach(n => { pos[n.id] = { x: n.x, y: n.y } })
    setNodePositions(pos)
  }, [map])

  // Redirect if map missing
  useEffect(() => {
    if (!map) navigate('/dashboard')
  }, [map, navigate])

  // ── Keyboard shortcuts ──────────────────────────────────────
  useEffect(() => {
    function handleKey(e) {
      if (document.activeElement.tagName === 'TEXTAREA') return
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        deleteNode(mapId, selectedId)
        setSelectedId(null)
      }
      if (e.key === 'Escape') {
        setConnectMode(false)
        setConnectFrom(null)
        setSelectedId(null)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [selectedId, mapId, deleteNode])

  // ── Mouse down on a node — start drag ──────────────────────
  function handleNodeMouseDown(e, nodeId) {
    if (connectMode) {
      handleConnectClick(nodeId)
      return
    }
    setSelectedId(nodeId)

    // Get the node element's position on screen
    const nodeEl = document.getElementById('node-' + nodeId)
    if (!nodeEl) return
    const rect   = nodeEl.getBoundingClientRect()

    // Store drag info in a ref (not state!) — no re-render triggered
    dragRef.current = {
      id:   nodeId,
      offX: e.clientX - rect.left,
      offY: e.clientY - rect.top,
    }
    e.preventDefault()
  }

  // ── Mouse move — move the dragged node ─────────────────────
  // useCallback so this function reference stays stable
  const handleMouseMove = useCallback((e) => {
    if (!dragRef.current || !canvasRef.current) return

    const { id, offX, offY } = dragRef.current
    const cr = canvasRef.current.getBoundingClientRect()

    const x = Math.max(0, e.clientX - cr.left - offX)
    const y = Math.max(0, e.clientY - cr.top  - offY)

    // 1. Move the DOM element directly — instant, no re-render
    const nodeEl = document.getElementById('node-' + id)
    if (nodeEl) {
      nodeEl.style.left = x + 'px'
      nodeEl.style.top  = y + 'px'
    }

    // 2. Update local positions so edges redraw immediately
    setNodePositions(prev => ({ ...prev, [id]: { x, y } }))

  }, [])

  // ── Mouse up — stop drag and save position to context ──────
  const handleMouseUp = useCallback(() => {
    if (!dragRef.current) return
    const { id } = dragRef.current

    // Read final position from the DOM element
    const nodeEl = document.getElementById('node-' + id)
    if (nodeEl && map) {
      const x = parseFloat(nodeEl.style.left) || 0
      const y = parseFloat(nodeEl.style.top)  || 0
      // Save to context/localStorage only ONCE when drag ends
      updateNode(mapId, id, { x, y })
    }

    dragRef.current = null
  }, [mapId, updateNode, map])

  // ── Connect two nodes ───────────────────────────────────────
  function handleConnectClick(nodeId) {
    if (!connectFrom) {
      setConnectFrom(nodeId)
    } else if (connectFrom !== nodeId) {
      addEdge(mapId, connectFrom, nodeId)
      setConnectFrom(null)
      setConnectMode(false)
    }
  }

  // ── Double-click empty canvas to add node ──────────────────
  function handleCanvasDblClick(e) {
    // Only trigger if clicking the canvas background itself
    if (e.target !== canvasRef.current &&
        !e.target.classList.contains('canvas-grid')) return
    const cr = canvasRef.current.getBoundingClientRect()
    addNode(mapId, e.clientX - cr.left - 60, e.clientY - cr.top - 20)
  }

  // ── Click empty canvas to deselect ─────────────────────────
  function handleCanvasClick(e) {
    if (e.target === canvasRef.current ||
        e.target.classList.contains('canvas-grid')) {
      setSelectedId(null)
      if (connectMode) { setConnectMode(false); setConnectFrom(null) }
    }
  }

  // ── Draw SVG edges using local nodePositions ───────────────
  // This now uses the local state (updated on every mousemove)
  // instead of getBoundingClientRect() which was unreliable
  function drawEdges() {
    if (!map) return null

    return map.edges.map(edge => {
      const from = nodePositions[edge.from]
      const to   = nodePositions[edge.to]
      if (!from || !to) return null

      // Get the actual node element size to find its center
      const fromEl = document.getElementById('node-' + edge.from)
      const toEl   = document.getElementById('node-' + edge.to)

      const fromW = fromEl ? fromEl.offsetWidth  / 2 : 60
      const fromH = fromEl ? fromEl.offsetHeight / 2 : 20
      const toW   = toEl   ? toEl.offsetWidth    / 2 : 60
      const toH   = toEl   ? toEl.offsetHeight   / 2 : 20

      // Center point of each node
      const x1 = from.x + fromW
      const y1 = from.y + fromH
      const x2 = to.x   + toW
      const y2 = to.y   + toH

      // Cubic bezier curve — looks much nicer than straight lines
      const cx = (x1 + x2) / 2

      // Pick a color based on source node color
      const sourceNode = map.nodes.find(n => n.id === edge.from)
      const edgeColor  = sourceNode ? sourceNode.color : '#6c47ff'

      return (
        <path
          key={edge.id}
          d={`M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`}
          stroke={edgeColor}
          strokeWidth="2"
          strokeOpacity="0.6"
          fill="none"
          strokeLinecap="round"
        />
      )
    })
  }

  if (!map) return null

  return (
    <div className="editor-page">

      {/* ── Toolbar ── */}
      <header className="editor-toolbar">
        <Link to="/dashboard" className="toolbar-back">←</Link>
        <span className="toolbar-title">{map.title}</span>

        <div className="toolbar-btns">
          <button className="toolbar-btn" onClick={() => addNode(mapId)}>
            + Add node
          </button>

          <button
            className={`toolbar-btn ${connectMode ? 'active' : ''}`}
            onClick={() => { setConnectMode(m => !m); setConnectFrom(null) }}
          >
            {connectMode
              ? (connectFrom ? '🔗 Pick target' : '🔗 Pick source')
              : '🔗 Connect'}
          </button>

          <span className="toolbar-stat">
            {map.nodes.length} nodes · {map.edges.length} edges
          </span>

          <button className="toolbar-icon-btn" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button
            className={`toolbar-save ${saved ? 'saved' : ''}`}
            onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 1500) }}
          >
            {saved ? '✓ Saved!' : '💾 Save'}
          </button>
        </div>
      </header>

      {/* Connect hint bar */}
      {connectMode && (
        <div className="connect-hint">
          {connectFrom
            ? '✦ Now click the node you want to connect TO'
            : '✦ Click the FIRST node to start a connection'}
          <button onClick={() => { setConnectMode(false); setConnectFrom(null) }}>✕ Cancel</button>
        </div>
      )}

      {/* ── Canvas ── */}
      <div
        ref={canvasRef}
        className={`editor-canvas ${connectMode ? 'connect-cursor' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleCanvasClick}
        onDoubleClick={handleCanvasDblClick}
      >
        <div className="canvas-grid" />

        {/* SVG edges — rendered BELOW nodes */}
        <svg className="edges-svg">
          {drawEdges()}
        </svg>

        {/* Nodes — each gets an id so we can find it in the DOM */}
        {map.nodes.map(node => (
          <div
            key={node.id}
            id={'node-' + node.id}
            className="node-wrapper"
            style={{
              left: node.x,
              top:  node.y,
            }}
          >
            <NodeCard
              node={node}
              isSelected={selectedId === node.id}
              isConnectSource={connectFrom === node.id}
              onMouseDown={handleNodeMouseDown}
              onTextChange={(id, text) => updateNode(mapId, id, { text })}
              onDelete={(id) => { deleteNode(mapId, id); setSelectedId(null) }}
              onColorChange={(id, color) => updateNode(mapId, id, { color })}
            />
          </div>
        ))}

        {map.nodes.length === 0 && (
          <p className="canvas-empty">Double-click anywhere to add a node</p>
        )}
      </div>

      {/* ── Status bar ── */}
      <footer className="editor-status">
        <span>Double-click canvas · Drag nodes · Hover for actions · Delete key removes selected</span>
        <span className="status-saved">● Auto-saved</span>
      </footer>
    </div>
  )
}