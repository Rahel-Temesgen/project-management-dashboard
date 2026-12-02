'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  FolderKanban,
  Search,
  SquareCheck,
  X,
} from 'lucide-react'
import { useWorkspace } from './app-shell'

export default function QuickSearch({ onClose }) {
  const [query, setQuery] = useState('')
  const { allProjects, editTask } = useWorkspace()
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])
  const normalized = query.trim().toLowerCase()
  const projects = useMemo(
    () =>
      allProjects
        .filter(
          (project) =>
            !normalized ||
            `${project.name} ${project.description || ''}`
              .toLowerCase()
              .includes(normalized),
        )
        .slice(0, 5),
    [allProjects, normalized],
  )
  const tasks = useMemo(
    () =>
      allProjects
        .flatMap((project) =>
          (project.tasks || []).map((task) => ({
            ...task,
            projectName: project.name,
          })),
        )
        .filter(
          (task) =>
            !normalized ||
            `${task.title} ${task.description || ''} ${task.projectName} ${task.assignee || ''}`
              .toLowerCase()
              .includes(normalized),
        )
        .slice(0, 6),
    [allProjects, normalized],
  )
  const noResults = normalized && !projects.length && !tasks.length
  return (
    <div
      className='quick-search-backdrop'
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className='quick-search-dialog'
        role='dialog'
        aria-modal='true'
        aria-label='Search projects and tasks'
      >
        <div className='quick-search-input'>
          <Search size={18} />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder='Search projects and tasks…'
            aria-label='Search projects and tasks'
          />
          <kbd>ESC</kbd>
          <button onClick={onClose} aria-label='Close search'>
            <X size={17} />
          </button>
        </div>
        <div className='quick-search-results'>
          {projects.length > 0 && (
            <section>
              <h2>
                <FolderKanban size={14} /> Projects
              </h2>
              {projects.map((project) => (
                <Link
                  className='quick-search-result'
                  key={project.id}
                  href={`/projects/${project.id}`}
                  onClick={onClose}
                >
                  <span
                    className={`quick-search-icon ${project.color || 'violet'}`}
                  >
                    <FolderKanban size={15} />
                  </span>
                  <span>
                    <strong>{project.name}</strong>
                    <small>
                      {project.status === 'Archived'
                        ? 'Archived project'
                        : 'Project'}
                    </small>
                  </span>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </section>
          )}
          {tasks.length > 0 && (
            <section>
              <h2>
                <SquareCheck size={14} /> Tasks
              </h2>
              {tasks.map((task) => (
                <button
                  className='quick-search-result'
                  key={task.id}
                  onClick={() => {
                    editTask(task)
                    onClose()
                  }}
                >
                  <span className='quick-search-icon task-search-icon'>
                    <SquareCheck size={15} />
                  </span>
                  <span>
                    <strong>{task.title}</strong>
                    <small>
                      {task.projectName} · {task.status}
                    </small>
                  </span>
                  <ArrowUpRight size={15} />
                </button>
              ))}
            </section>
          )}
          {noResults && (
            <div className='quick-search-empty'>
              <Search size={19} />
              <strong>No results for “{query}”</strong>
              <span>Try a project, task, or teammate name.</span>
            </div>
          )}
          {!normalized && (
            <p className='quick-search-hint'>
              Search across every project and task in your workspace.
            </p>
          )}
        </div>
        <footer className='quick-search-footer'>
          <span>Click a result to open it</span>
          <span>
            <kbd>ESC</kbd> Close
          </span>
        </footer>
      </section>
    </div>
  )
}
