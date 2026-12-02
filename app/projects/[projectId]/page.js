'use client'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Plus,
  Trash2,
} from 'lucide-react'
import { Avatar, useWorkspace } from '../../../components/app-shell'

const statuses = ['To Do', 'In Progress', 'In Review', 'Completed']
function progressFor(tasks) {
  if (!tasks.length) return 0
  return Math.round(
    (tasks.reduce(
      (sum, task) =>
        sum +
        (task.subtasks?.length
          ? task.subtasks.filter((item) => item.completed).length /
            task.subtasks.length
          : task.status === 'Completed'
            ? 1
            : 0),
      0,
    ) /
      tasks.length) *
      100,
  )
}
export default function ProjectDetailPage() {
  const { projectId } = useParams()
  const {
    allProjects,
    ready,
    edit,
    archive,
    remove,
    addTask,
    editTask,
    toggleTask,
    toggleSubtask,
    removeTask,
    moveTask,
  } = useWorkspace()
  const project = allProjects.find((item) => item.id === projectId)
  if (!ready)
    return <div className='project-detail-loading'>Loading project…</div>
  if (!project)
    return (
      <section className='project-not-found'>
        <FolderKanban size={25} />
        <h1>Project not found</h1>
        <p>This project may have been deleted or is no longer available.</p>
        <Link className='primary' href='/'>
          Back to overview
        </Link>
      </section>
    )
  const tasks = project.tasks || [],
    done = tasks.filter((task) => task.status === 'Completed').length,
    progress = progressFor(tasks),
    archived = project.status === 'Archived'
  return (
    <div className='project-detail-page'>
      <Link className='back-link' href='/'>
        <ArrowLeft size={15} /> All projects
      </Link>
      <section className='project-detail-hero'>
        <div className='project-detail-title'>
          <span className={`project-detail-icon ${project.color || 'violet'}`}>
            <FolderKanban size={20} />
          </span>
          <div>
            <span className='project-kicker'>
              {archived ? 'ARCHIVED PROJECT' : 'PROJECT OVERVIEW'}
            </span>
            <h1>{project.name}</h1>
            <p>{project.description || 'Your project workspace and tasks.'}</p>
          </div>
        </div>
        <div className='project-detail-actions'>
          <button className='secondary-button' onClick={() => edit(project)}>
            Edit project
          </button>
          <button
            className='secondary-button'
            onClick={() => archive(project.id)}
          >
            {archived ? 'Restore project' : 'Archive project'}
          </button>
          <button
            className='primary'
            onClick={() => addTask(project.id)}
            disabled={archived}
          >
            <Plus size={15} /> Add task
          </button>
        </div>
      </section>
      <section className='project-stat-grid'>
        <article className='project-stat'>
          <span>
            <CheckCircle2 size={16} /> Progress
          </span>
          <strong>{progress}%</strong>
          <div className='detail-progress'>
            <i style={{ width: `${progress}%` }} />
          </div>
        </article>
        <article className='project-stat'>
          <span>
            <FolderKanban size={16} /> Total tasks
          </span>
          <strong>{tasks.length}</strong>
          <small>{done} completed</small>
        </article>
        <article className='project-stat'>
          <span>
            <CalendarDays size={16} /> Target date
          </span>
          <strong className='date-stat'>
            {project.deadline
              ? new Date(`${project.deadline}T00:00:00`).toLocaleDateString(
                  undefined,
                  { month: 'short', day: 'numeric', year: 'numeric' },
                )
              : 'No deadline'}
          </strong>
          <small>Project deadline</small>
        </article>
      </section>
      <section className='project-task-panel'>
        <header className='project-task-heading'>
          <div>
            <h2>
              Tasks <span>{tasks.length}</span>
            </h2>
            <p>Plan and track the work in this project.</p>
          </div>
          <button
            className='primary'
            onClick={() => addTask(project.id)}
            disabled={archived}
          >
            <Plus size={15} /> Add task
          </button>
        </header>
        {!tasks.length ? (
          <div className='project-task-empty'>
            <span>
              <CheckCircle2 size={22} />
            </span>
            <h3>No tasks yet</h3>
            <p>
              Add the first task to start tracking progress in this project.
            </p>
            <button
              className='primary'
              onClick={() => addTask(project.id)}
              disabled={archived}
            >
              <Plus size={15} /> Create task
            </button>
          </div>
        ) : (
          <div className='project-task-list'>
            {tasks.map((task) => (
              <article className='project-task' key={task.id}>
                <div className='project-task-main'>
                  <button
                    className={`task-check ${task.status === 'Completed' ? 'checked' : ''}`}
                    aria-label={`Mark ${task.title} ${task.status === 'Completed' ? 'incomplete' : 'complete'}`}
                    onClick={() => toggleTask(task)}
                  >
                    {task.status === 'Completed' && <CheckCircle2 size={15} />}
                  </button>
                  <button
                    className='project-task-title'
                    onClick={() => editTask(task)}
                  >
                    <strong>{task.title}</strong>
                    {task.description && <small>{task.description}</small>}
                  </button>
                  <span
                    className={`task-priority priority-${(task.priority || 'medium').toLowerCase()}`}
                  >
                    {task.priority || 'Medium'}
                  </span>
                  <select
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(event) => moveTask(task.id, event.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                  <span className='project-task-date'>
                    <Clock3 size={13} />
                    {task.dueDate
                      ? new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(
                          undefined,
                          { month: 'short', day: 'numeric' },
                        )
                      : 'No date'}
                  </span>
                  {task.assignee && (
                    <Avatar
                      name={task.assignee
                        .trim()
                        .split(/\s+/)
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                      tone='blue'
                    />
                  )}
                  <button
                    className='task-delete'
                    aria-label={`Delete ${task.title}`}
                    onClick={() => removeTask(task)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                {task.subtasks?.length > 0 && (
                  <div className='project-subtasks'>
                    {task.subtasks.map((subtask) => (
                      <label
                        className={`subtask-line ${subtask.completed ? 'subtask-complete' : ''}`}
                        key={subtask.id}
                      >
                        <input
                          type='checkbox'
                          checked={subtask.completed}
                          onChange={() => toggleSubtask(task.id, subtask.id)}
                        />
                        <span>{subtask.title}</span>
                      </label>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
