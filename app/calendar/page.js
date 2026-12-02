'use client'
import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Plus } from 'lucide-react'
import { Avatar, useWorkspace } from '../../components/app-shell'
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
function atNoon(value) {
  return new Date(`${value}T12:00:00`)
}
function initials(name = '') {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
function TaskChip({ task, onClick }) {
  return (
    <button
      className={`calendar-task ${task.status === 'Completed' ? 'calendar-task-done' : ''}`}
      onClick={onClick}
      title={`${task.title} · ${task.projectName}`}
    >
      <i className={`calendar-task-dot ${task.projectColor || 'violet'}`} />
      <span>{task.title}</span>
    </button>
  )
}
export default function CalendarPage() {
  const { tasks, editTask, addTask } = useWorkspace()
  const [cursor, setCursor] = useState(() => new Date()),
    [mode, setMode] = useState('month')
  const todayKey = dateKey(new Date())
  const gridDates = useMemo(() => {
    const start =
      mode === 'month'
        ? new Date(cursor.getFullYear(), cursor.getMonth(), 1)
        : new Date(cursor)
    const offset = (start.getDay() + 6) % 7
    start.setDate(start.getDate() - offset)
    const length = mode === 'month' ? 42 : 7
    return Array.from({ length }, (_, i) => {
      const date = new Date(start)
      date.setDate(start.getDate() + i)
      return date
    })
  }, [cursor, mode])
  const tasksByDate = useMemo(
    () =>
      tasks.reduce((map, task) => {
        if (task.dueDate) {
          const key = task.dueDate
          ;(map[key] ??= []).push(task)
        }
        return map
      }, {}),
    [tasks],
  )
  const upcoming = tasks
    .filter(
      (task) =>
        task.dueDate && task.dueDate >= todayKey && task.status !== 'Completed',
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const label =
    mode === 'month'
      ? cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
      : `${gridDates[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${gridDates[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
  function shift(direction) {
    setCursor((date) => {
      const next = new Date(date)
      if (mode === 'month') next.setMonth(next.getMonth() + direction, 1)
      else next.setDate(next.getDate() + direction * 7)
      return next
    })
  }
  function goToday() {
    setCursor(new Date())
  }
  return (
    <div className='calendar-page'>
      <div className='calendar-page-heading'>
        <div>
          <span className='eyebrow'>PLAN YOUR WORK</span>
          <h1>Calendar</h1>
          <p>See what’s due and keep your week in view.</p>
        </div>
        <button className='primary' onClick={addTask}>
          <Plus size={15} /> New task
        </button>
      </div>
      <div className='calendar-layout'>
        <section className='calendar-panel'>
          <div className='calendar-toolbar'>
            <div className='calendar-date-nav'>
              <button onClick={() => shift(-1)} aria-label='Previous period'>
                <ArrowLeft size={16} />
              </button>
              <button onClick={() => shift(1)} aria-label='Next period'>
                <ArrowRight size={16} />
              </button>
              <h2>{label}</h2>
              <button className='today-button' onClick={goToday}>
                Today
              </button>
            </div>
            <div className='view-toggle'>
              <button
                className={mode === 'month' ? 'chosen' : ''}
                onClick={() => setMode('month')}
              >
                Month
              </button>
              <button
                className={mode === 'week' ? 'chosen' : ''}
                onClick={() => setMode('week')}
              >
                Week
              </button>
            </div>
          </div>
          <div className='calendar-scroll'>
            <div
              className={`calendar-grid ${mode === 'week' ? 'week-grid' : ''}`}
            >
              <div className='weekday-row'>
                {weekdays.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              {gridDates.map((date) => {
                const key = dateKey(date),
                  dayTasks = tasksByDate[key] || [],
                  outside =
                    mode === 'month' && date.getMonth() !== cursor.getMonth()
                return (
                  <div
                    className={`calendar-day ${outside ? 'outside-month' : ''} ${key === todayKey ? 'today' : ''}`}
                    key={key}
                  >
                    <div className='day-label'>
                      <span>{date.getDate()}</span>
                      {dayTasks.length > 0 && <small>{dayTasks.length}</small>}
                    </div>
                    <div className='day-events'>
                      {dayTasks.slice(0, 3).map((task) => (
                        <TaskChip
                          key={task.id}
                          task={task}
                          onClick={() => editTask(task)}
                        />
                      ))}
                      {dayTasks.length > 3 && (
                        <small className='more-events'>
                          +{dayTasks.length - 3} more
                        </small>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          {tasks.length === 0 && (
            <div className='calendar-empty'>
              <CalendarDays size={18} />
              <span>
                Add tasks with due dates and they’ll appear on your calendar.
              </span>
            </div>
          )}
        </section>
        <aside className='upcoming-panel'>
          <div className='upcoming-heading'>
            <div>
              <h2>Coming up</h2>
              <p>Tasks with a due date</p>
            </div>
            <span>{upcoming.length}</span>
          </div>
          {upcoming.length === 0 ? (
            <div className='upcoming-empty'>
              Nothing coming up yet.
              <br />
              Add a due date to a task to see it here.
            </div>
          ) : (
            <div className='upcoming-list'>
              {upcoming.slice(0, 8).map((task) => (
                <button
                  className='upcoming-task'
                  key={task.id}
                  onClick={() => editTask(task)}
                >
                  <span className='upcoming-date'>
                    {atNoon(task.dueDate).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <span className='upcoming-copy'>
                    <b>{task.title}</b>
                    <small>{task.projectName}</small>
                  </span>
                  {task.assignee && (
                    <Avatar name={initials(task.assignee)} tone='blue' />
                  )}
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
