'use client'
import { useEffect } from 'react'
import { Activity, Check, X } from 'lucide-react'

export default function NotificationsPanel({ activity, onClose }) {
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])
  return (
    <div
      className='notification-backdrop'
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <aside
        className='notification-panel'
        role='dialog'
        aria-modal='true'
        aria-label='Workspace notifications'
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <span className='notification-heading-icon'>
              <Activity size={16} />
            </span>
            <div>
              <h2>Notifications</h2>
              <p>Recent updates from your workspace</p>
            </div>
          </div>
          <button onClick={onClose} aria-label='Close notifications'>
            <X size={17} />
          </button>
        </header>
        {activity.length ? (
          <div className='notification-list'>
            {activity.slice(0, 15).map((item) => (
              <article className='notification-item' key={item.id}>
                <span className='notification-event-icon'>
                  <Check size={14} />
                </span>
                <div>
                  <p>{item.text}</p>
                  <time>
                    {new Date(item.date).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className='notification-empty'>
            <span>
              <Check size={19} />
            </span>
            <strong>You’re all caught up</strong>
            <p>Workspace updates will appear here as you work.</p>
          </div>
        )}
        <footer>
          <span>
            Showing the latest {Math.min(activity.length, 15)} updates
          </span>
          <button onClick={onClose}>Done</button>
        </footer>
      </aside>
    </div>
  )
}
