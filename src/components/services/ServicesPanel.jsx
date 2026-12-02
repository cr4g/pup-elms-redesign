import Icon from '../common/Icon'
import { useEffect, useId, useRef, useState } from 'react'
import { useApp } from '../../context/AppContext'
import './services.css'

// Dropdown ng PUP Services sa navbar.
// onNavigate = optional, tinatawag kapag may pinindot na link (pang-sara ng mobile menu)
export default function ServicesPanel({ onNavigate }) {
  const { services } = useApp()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const triggerRef = useRef(null)
  const panelId = useId()

  // Isara kapag nag-click sa labas o nag-Escape habang nasa labas ang focus
  useEffect(() => {
    if (!open) return
    const onPointer = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Isara kapag lumabas na ang keyboard focus sa panel (hal. Tab lampas sa huling link)
  const handleBlur = (e) => {
    if (open && !e.currentTarget.contains(e.relatedTarget)) {
      setOpen(false)
    }
  }

  // Escape habang nasa loob ang focus: panel lang ang isasara (hindi ang mobile menu),
  // tapos babalik ang focus sa PUP Services button
  const handleKeyDown = (e) => {
    if (open && e.key === 'Escape') {
      e.stopPropagation()
      setOpen(false)
      triggerRef.current?.focus()
    }
  }

  const handleLinkClick = () => {
    setOpen(false)
    onNavigate?.()
  }

  return (
    <div
      className="services"
      ref={wrapRef}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`nav-link services-trigger ${open ? 'open' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        PUP Services{' '}
        <span className="services-caret" aria-hidden="true">
          <Icon name="chevron-down" size={16} />
        </span>
      </button>

      {open && (
        // tabIndex -1: para hindi magsara kapag na-click ang padding/text ng panel
        <div id={panelId} className="services-panel" tabIndex={-1}>
          <p className="services-panel-title">PUP Services</p>
          <p className="services-panel-note">
            Other PUP systems. Each one opens in a new tab, so eLMS stays open here.
          </p>

          <ul className="services-list">
            {services.map((s) => (
              <li key={s.id}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="service-link"
                  onClick={handleLinkClick}
                >
                  <span className="service-name">
                    {s.name}
                    <span className="service-external" aria-hidden="true">
                      <Icon name="external" size={14} />
                    </span>
                  </span>
                  <span className="service-desc">{s.description}</span>
                  <span className="visually-hidden">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
