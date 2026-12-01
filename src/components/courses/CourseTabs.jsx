import { useRef } from 'react'
import './courses.css'

// tabs = [{ id, label, count }]
// Accessible tabs: arrow keys, Home/End, roving tabindex.
// Ang laman ng panel (role="tabpanel") ay nasa parent; id niya = `${idPrefix}-panel-${active}`
export default function CourseTabs({ tabs, active, onChange, idPrefix = 'course' }) {
  const tabRefs = useRef({})

  const focusTab = (id) => {
    onChange(id)
    tabRefs.current[id]?.focus()
  }

  const handleKeyDown = (e, index) => {
    let next = null
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1
    if (next === null) return
    e.preventDefault()
    focusTab(tabs[next].id)
  }

  return (
    <div className="course-tabs" role="tablist" aria-label="Course list">
      {tabs.map((tab, i) => {
        const selected = tab.id === active
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el
            }}
            id={`${idPrefix}-tab-${tab.id}`}
            type="button"
            role="tab"
            className={`course-tab ${selected ? 'active' : ''}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, i)}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span className="course-tab-count">{tab.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
