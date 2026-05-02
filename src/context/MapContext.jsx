import { createContext, useContext, useState, useEffect } from 'react'

// 1. Create the context object
const MapContext = createContext()

// 2. Some starter maps so the app isn't empty on first load
const STARTER_MAPS = [
  {
    id: 'demo-1',
    title: 'Project Planning',
    createdAt: new Date().toISOString(),
    nodes: [
      { id: 1, text: 'Project Planning', x: 380, y: 260, color: '#6c47ff', isRoot: true },
      { id: 2, text: 'Research',         x: 160, y: 140, color: '#ff6b9d', isRoot: false },
      { id: 3, text: 'Design',           x: 600, y: 140, color: '#06b6d4', isRoot: false },
      { id: 4, text: 'Development',      x: 160, y: 380, color: '#22c55e', isRoot: false },
      { id: 5, text: 'Testing',          x: 600, y: 380, color: '#f59e0b', isRoot: false },
    ],
    edges: [
      { id: 'e1', from: 1, to: 2 },
      { id: 'e2', from: 1, to: 3 },
      { id: 'e3', from: 1, to: 4 },
      { id: 'e4', from: 1, to: 5 },
    ],
  },
]

// 3. MapProvider wraps the whole app and shares state everywhere
export function MapProvider({ children }) {
  // Load maps from localStorage, or use starter maps
  const [maps, setMaps] = useState(() => {
    const saved = localStorage.getItem('mindmap_maps')
    return saved ? JSON.parse(saved) : STARTER_MAPS
  })

  // Dark / light mode
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('mindmap_theme') || 'dark'
  })

  // Quote from API
  const [quote, setQuote]           = useState(null)
  const [quoteLoading, setLoading]  = useState(false)
  const [quoteError, setError]      = useState(null)

  // Save maps to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('mindmap_maps', JSON.stringify(maps))
  }, [maps])

  // Apply theme class to <html> element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('mindmap_theme', theme)
  }, [theme])

  // Fetch a quote from free public API (no key needed)
  async function fetchQuote() {
    setLoading(true)
    setError(null)
    try {
      const res  = await fetch('https://api.quotable.io/random?tags=inspirational')
      const data = await res.json()
      setQuote({ text: data.content, author: data.author })
    } catch (err) {
      // Fallback if API is offline
      setQuote({ text: 'Every expert was once a beginner.', author: 'Helen Hayes' })
      setError('Using offline quote')
    } finally {
      setLoading(false)
    }
  }

  // Fetch quote once on mount
  useEffect(() => { fetchQuote() }, [])

  // ── Map actions ──────────────────────────────────────────
  function createMap(title) {
    const newMap = {
      id: 'map-' + Date.now(),
      title: title || 'Untitled Map',
      createdAt: new Date().toISOString(),
      nodes: [
        { id: 1, text: title || 'Central Idea', x: 380, y: 280, color: '#6c47ff', isRoot: true },
      ],
      edges: [],
    }
    setMaps(prev => [newMap, ...prev])
    return newMap.id
  }

  function deleteMap(mapId) {
    setMaps(prev => prev.filter(m => m.id !== mapId))
  }

  function getMap(mapId) {
    return maps.find(m => m.id === mapId)
  }

  // ── Node actions ─────────────────────────────────────────
  function addNode(mapId) {
    setMaps(prev => prev.map(m => {
      if (m.id !== mapId) return m
      const nextId = Math.max(...m.nodes.map(n => n.id), 0) + 1
      return {
        ...m,
        nodes: [...m.nodes, {
          id: nextId,
          text: 'New idea',
          x: 200 + Math.random() * 300,
          y: 150 + Math.random() * 200,
          color: '#8b82b0',
          isRoot: false,
        }],
      }
    }))
  }

  function updateNode(mapId, nodeId, changes) {
    setMaps(prev => prev.map(m => {
      if (m.id !== mapId) return m
      return {
        ...m,
        nodes: m.nodes.map(n => n.id === nodeId ? { ...n, ...changes } : n),
      }
    }))
  }

  function deleteNode(mapId, nodeId) {
    setMaps(prev => prev.map(m => {
      if (m.id !== mapId) return m
      return {
        ...m,
        nodes: m.nodes.filter(n => n.id !== nodeId),
        edges: m.edges.filter(e => e.from !== nodeId && e.to !== nodeId),
      }
    }))
  }

  // ── Edge actions ─────────────────────────────────────────
  function addEdge(mapId, fromId, toId) {
    setMaps(prev => prev.map(m => {
      if (m.id !== mapId) return m
      // Don't add duplicate edges
      const exists = m.edges.find(
        e => (e.from === fromId && e.to === toId) ||
             (e.from === toId   && e.to === fromId)
      )
      if (exists) return m
      return {
        ...m,
        edges: [...m.edges, { id: 'e' + Date.now(), from: fromId, to: toId }],
      }
    }))
  }

  function toggleTheme() {
    setTheme(t => t === 'dark' ? 'light' : 'dark')
  }

  // 4. Share everything through the context value
  return (
    <MapContext.Provider value={{
      maps, theme, toggleTheme,
      quote, quoteLoading, quoteError, fetchQuote,
      createMap, deleteMap, getMap,
      addNode, updateNode, deleteNode, addEdge,
    }}>
      {children}
    </MapContext.Provider>
  )
}

// 5. Custom hook — makes it easy to use context in any component
export function useMap() {
  return useContext(MapContext)
}
