import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import ServicesPanel from '../services/ServicesPanel'
import pupLogo from '../../assets/logo/pup-logo.png'
import notificationIcon from '../../assets/icons/notification.png'
import profileIcon from '../../assets/icons/profile.png'
import './layout.css'

export default function Layout() {
  const { user, logout } = useApp()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false) // profile menu
  const [navOpen, setNavOpen] = useState(false) // hamburger menu (mobile)
  const menuRef = useRef(null)
  const navToggleRef = useRef(null)
  const mainRef = useRef(null)

  // Isara ang profile menu kapag nag-click sa labas o nag-Escape
  useEffect(() => {
    if (!menuOpen) return
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  // Mobile menu: isara sa Escape at ibalik ang focus sa hamburger button
  useEffect(() => {
    if (!navOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setNavOpen(false)
        navToggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [navOpen])

  const closeNav = () => setNavOpen(false)

  const toggleNav = () => {
    setMenuOpen(false)
    setNavOpen((o) => !o)
  }

  const toggleProfileMenu = () => {
    setNavOpen(false)
    setMenuOpen((o) => !o)
  }

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/login')
  }

  // HashRouter gamit natin, kaya hindi pwede ang href="#main-content" (magiging route siya).
  // Ililipat na lang natin ang focus sa <main> nang manual.
  const skipToContent = (e) => {
    e.preventDefault()
    mainRef.current?.focus()
  }

  return (
    <>
      <a href="#main-content" className="skip-link" onClick={skipToContent}>
        Skip to main content
      </a>

      <header className="app-header">
        <NavLink
          to="/"
          className="app-logo"
          aria-label="PUP eLMS Home"
          title="PUP eLMS"
          onClick={closeNav}
        >
          <img src={pupLogo} alt="" />
        </NavLink>

        <nav
          id="main-nav"
          className={`app-nav ${navOpen ? 'open' : ''}`}
          aria-label="Main navigation"
        >
          <NavLink to="/" end className="nav-link" onClick={closeNav}>
            Home
          </NavLink>
          <NavLink to="/courses" className="nav-link" onClick={closeNav}>
            My Courses
          </NavLink>
          <NavLink to="/grades" className="nav-link" onClick={closeNav}>
            Grades
          </NavLink>
          <button
            type="button"
            className="nav-link nav-link-disabled"
            aria-disabled="true"
            title="Calendar is not available in this prototype yet"
          >
            Calendar <span className="nav-soon">Soon</span>
          </button>
          <ServicesPanel onNavigate={closeNav} />
        </nav>

        <div className="header-actions">
          <button type="button" className="icon-btn" aria-label="Notifications">
            <img src={notificationIcon} alt="" />
          </button>

          <div className="profile-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="icon-btn"
              aria-label="Profile menu"
              aria-haspopup="true"
              aria-expanded={menuOpen}
              onClick={toggleProfileMenu}
            >
              <img src={profileIcon} alt="" />
            </button>

            {menuOpen && (
              <div className="profile-menu">
                <div className="profile-menu-info">
                  <strong>{user?.studentNumber}</strong>
                  <span>{user?.campus}</span>
                  <span>{user?.status} student</span>
                </div>
                <button
                  type="button"
                  className="profile-menu-logout"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
            )}
          </div>

          <button
            ref={navToggleRef}
            type="button"
            className="nav-toggle"
            aria-label="Main menu"
            aria-controls="main-nav"
            aria-expanded={navOpen}
            onClick={toggleNav}
          >
            <span aria-hidden="true">{navOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </header>

      <main id="main-content" className="container" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
    </>
  )
}
