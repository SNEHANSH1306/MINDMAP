import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { MapProvider } from './context/MapContext.jsx'
import Home from './pages/Home.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Editor from './pages/Editor.jsx'

// App sets up routing and wraps everything in MapProvider (global state)
export default function App() {
  return (
    <MapProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"              element={<Home />} />
          <Route path="/dashboard"     element={<Dashboard />} />
          <Route path="/editor/:mapId" element={<Editor />} />
          {/* Redirect any unknown URL back to home */}
          <Route path="*"              element={<Home />} />
        </Routes>
      </BrowserRouter>
    </MapProvider>
  )
}
