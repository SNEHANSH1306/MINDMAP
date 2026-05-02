import { Link, useLocation } from 'react-router-dom'
import { useMap } from '../context/MapContext.jsx'
import './Navbar.css'

export default function Navbar() {
  const { theme, toggleTheme } = useMap()
  const location = useLocation()

  return (
    <nav className="navbar">
      {/* Logo */}
      <Link to="/" className="navbar-logo">
        <div className="navbar-logo-icon">M</div>
        mindmap
      </Link>

      {/* Nav links */}
      <div className="navbar-links">
        <Link
          to="/"
          className={`navbar-link ${location.pathname === '/' ? 'active' : ''}`}
        >
          Home
        </Link>
        <Link
          to="/dashboard"
          className={`navbar-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
        >
          My Maps
        </Link>
      </div>

      {/* Theme toggle button */}
      <button className="theme-btn" onClick={toggleTheme} title="Toggle dark/light mode">
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
    </nav>
  )
}
