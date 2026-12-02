'use client'
import { useState } from 'react'
import {
  Activity,
  Archive,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Columns3,
  FolderKanban,
  List,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  Avatar,
  Metric,
  ProjectCard,
  useWorkspace,
} from '../components/app-shell'
function ActivityFeed({ items }) {
  if (!items.length)
    return (
      <div className='feed-empty'>
        Project updates will show up here as you work.
      </div>
    )
  return (
    <div className='activity-list'>
      {items.slice(0, 4).map((a) => (
        <div className='activity-row' key={a.id}>
          <span className='event-dot'>
            <Activity size={13} />
          </span>
          <div>
            <p>{a.text}</p>
            <small>
              {new Date(a.date).toLocaleString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </small>
          </div>
        </div>
      ))}
    </div>
  )
}
function ProjectGrid({ items, archived, edit, archive, remove }) {
  return (
    <div className='projects'>
      {items.map((p, index) => (
        <ProjectCard
          key={p.id}
          href={`/projects/${p.id}`}
          title={p.name}
          tag={p.category || 'PROJECT'}
          description={p.description}
          progress={
            p.tasks.length
              ? Math.round(
                  (p.tasks.reduce(
                    (sum, t) =>
                      sum +
                      (t.subtasks?.length
                        ? t.subtasks.filter((item) => item.completed).length /
                          t.subtasks.length
                        : t.status === 'Completed'
                          ? 1
                          : 0),
                    0,
                  ) /
                    p.tasks.length) *
                    100,
                )
              : 0
          }
          color={p.color || ['violet', 'amber', 'green', 'blue'][index % 4]}
          due={p.deadline || 'No deadline'}
          tasks={`${p.tasks.filter((t) => t.status === 'Completed').length}/${p.tasks.length}`}
          archived={archived}
          onEdit={() => edit(p)}
          onArchive={() => archive(p.id)}
          onDelete={() => remove(p.id)}
        />
      ))}
    </div>
  )
}
const taskStatuses = ['To Do', 'In Progress', 'In Review', 'Completed']
function TaskList({
  tasks,
  hasProjects,
  add,
  edit,
  toggle,
  toggleSubtask,
  remove,
  emptyMessage,
  clear,
}) {
  if (!tasks.length)
    return (
      <div className='task-empty'>
        <span>
          {emptyMessage ||
            (hasProjects
              ? 'No tasks yet. Add the first task to one of your projects.'
              : 'Create a project to start organizing your tasks.')}
        </span>
        {emptyMessage ? (
          <button className='clear-filters' onClick={clear}>
            Clear filters
          </button>
        ) : (
          hasProjects && (
            <button className='primary' onClick={add}>
              <Plus size={14} /> Add task
            </button>
          )
        )}
      </div>
    )
  return (
    <div className='task-list'>
      {tasks.map((task) => (
        <div className='task-entry' key={task.id}>
          <div
            className={`task-row ${task.status === 'Completed' ? 'task-done' : ''}`}
          >
            <input
              type='checkbox'
              aria-label={`Mark ${task.title} ${task.status === 'Completed' ? 'incomplete' : 'complete'}`}
              checked={task.status === 'Completed'}
              onChange={() => toggle(task)}
            />
            <button className='task-main' onClick={() => edit(task)}>
              <b>{task.title}</b>
              <small>
                <i className={`dot ${task.projectColor}`} />
                {task.projectName}
                {task.subtasks?.length > 0 && (
                  <span className='subtask-count'>
                    {' '}
                    · {task.subtasks.filter((item) => item.completed).length}/
                    {task.subtasks.length} subtasks
                  </span>
                )}
                <span className='task-status'>{task.status}</span>
              </small>
            </button>
            <span
              className={`task-priority priority-${task.priority.toLowerCase()}`}
            >
              {task.priority}
            </span>
            <time>
              {task.dueDate
                ? new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(
                    undefined,
                    { month: 'short', day: 'numeric' },
                  )
                : '—'}
            </time>
            {task.assignee && (
              <Avatar
                name={task.assignee
                  .split(/\s+/)
                  .map((x) => x[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
                tone='blue'
              />
            )}
            <button
              className='task-delete'
              aria-label={`Delete ${task.title}`}
              onClick={() => remove(task)}
            >
              <Trash2 size={14} />
            </button>
          </div>
          {task.subtasks?.length > 0 && (
            <div className='list-subtask-box'>
              {task.subtasks.map((item) => (
                <label
                  className={`subtask-line ${item.completed ? 'subtask-complete' : ''}`}
                  key={item.id}
                >
                  <input
                    type='checkbox'
                    checked={item.completed}
                    onChange={() => toggleSubtask(task.id, item.id)}
                  />
                  <span>{item.title}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
function KanbanBoard({ tasks, add, edit, moveTask, toggleSubtask }) {
  return (
    <div className='kanban-board'>
      {taskStatuses.map((status) => {
        const items = tasks.filter((task) => task.status === status)
        return (
          <section
            className='kanban-column'
            key={status}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              const id = event.dataTransfer.getData('text/plain')
              if (id) moveTask(id, status)
            }}
          >
            <header>
              <span
                className={`status-mark ${status.toLowerCase().replaceAll(' ', '-')}`}
              />
              <h3>{status}</h3>
              <small>{items.length}</small>
              {status === 'To Do' && (
                <button aria-label='Add task' onClick={add}>
                  <Plus size={14} />
                </button>
              )}
            </header>
            <div className='kanban-cards'>
              {items.map((task) => (
                <article
                  className='kanban-card'
                  key={task.id}
                  draggable
                  onDragStart={(event) => {
                    if (event.target.closest('.kanban-subtask-box')) {
                      event.preventDefault()
                      return
                    }
                    event.dataTransfer.setData('text/plain', task.id)
                    event.dataTransfer.effectAllowed = 'move'
                  }}
                  onClick={() => edit(task)}
                >
                  <span
                    className={`task-priority priority-${task.priority.toLowerCase()}`}
                  >
                    {task.priority}
                  </span>
                  <h4>{task.title}</h4>
                  <p>{task.projectName}</p>
                  {task.subtasks?.length > 0 && (
                    <>
                      <small className='board-subtasks'>
                        ✓{' '}
                        {task.subtasks.filter((item) => item.completed).length}/
                        {task.subtasks.length} subtasks
                      </small>
                      <div className='kanban-subtask-box'>
                        {task.subtasks.map((item) => (
                          <label
                            className={`subtask-line ${item.completed ? 'subtask-complete' : ''}`}
                            key={item.id}
                            onClick={(event) => event.stopPropagation()}
                          >
                            <input
                              type='checkbox'
                              checked={item.completed}
                              onChange={() => toggleSubtask(task.id, item.id)}
                            />
                            <span>{item.title}</span>
                          </label>
                        ))}
                      </div>
                    </>
                  )}
                  <footer>
                    <span>
                      {task.dueDate
                        ? new Date(
                            `${task.dueDate}T00:00:00`,
                          ).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })
                        : 'No due date'}
                    </span>
                    <select
                      className='board-status-select'
                      aria-label={`Move ${task.title}`}
                      value={task.status}
                      onClick={(event) => event.stopPropagation()}
                      onChange={(event) =>
                        moveTask(task.id, event.target.value)
                      }
                    >
                      {taskStatuses.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                    {task.assignee && (
                      <Avatar
                        name={task.assignee
                          .split(/\s+/)
                          .map((x) => x[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                        tone='blue'
                      />
                    )}
                  </footer>
                </article>
              ))}
              {items.length === 0 && (
                <p className='column-empty'>Drop a task here</p>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
function TaskFilters({
  query,
  setQuery,
  status,
  setStatus,
  project,
  setProject,
  priority,
  setPriority,
  sort,
  setSort,
  projects,
  onClear,
}) {
  return (
    <div className='task-filters'>
      <label className='task-search'>
        <Search size={14} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Search tasks'
        />
        <kbd>⌘ K</kbd>
      </label>
      <select
        aria-label='Filter by status'
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        <option value='all'>All statuses</option>
        {taskStatuses.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
      <select
        aria-label='Filter by project'
        value={project}
        onChange={(e) => setProject(e.target.value)}
      >
        <option value='all'>All projects</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <select
        aria-label='Filter by priority'
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
      >
        <option value='all'>All priorities</option>
        {['Urgent', 'High', 'Medium', 'Low'].map((v) => (
          <option key={v} value={v}>
            {v} priority
          </option>
        ))}
      </select>
      <select
        aria-label='Sort tasks'
        value={sort}
        onChange={(e) => setSort(e.target.value)}
      >
        <option value='due'>Due date</option>
        <option value='priority'>Priority</option>
        <option value='name'>Name</option>
        <option value='newest'>Recently added</option>
      </select>
      <button className='clear-filters' onClick={onClear}>
        <X size={13} /> Clear
      </button>
    </div>
  )
}
export default function Home() {
  const {
    projects,
    archivedProjects,
    activity,
    add,
    edit,
    remove,
    archive,
    ready,
    totalTasks,
    tasks,
    addTask,
    editTask,
    toggleTask,
    removeTask,
    moveTask,
    toggleSubtask,
  } = useWorkspace()
  const [showArchived, setShowArchived] = useState(false),
    [taskView, setTaskView] = useState('list'),
    [taskQuery, setTaskQuery] = useState(''),
    [statusFilter, setStatusFilter] = useState('all'),
    [projectFilter, setProjectFilter] = useState('all'),
    [priorityFilter, setPriorityFilter] = useState('all'),
    [taskSort, setTaskSort] = useState('due')
  const completed = tasks.filter((t) => t.status === 'Completed').length,
    today = new Date().toISOString().slice(0, 10),
    upcoming =
      projects.filter((p) => p.deadline && p.deadline >= today).length +
      tasks.filter(
        (t) => t.dueDate && t.dueDate >= today && t.status !== 'Completed',
      ).length,
    visible = showArchived ? archivedProjects : projects,
    filteredTasks = tasks
      .filter(
        (task) =>
          (!taskQuery ||
            `${task.title} ${task.description || ''} ${task.projectName}`
              .toLowerCase()
              .includes(taskQuery.toLowerCase())) &&
          (statusFilter === 'all' || task.status === statusFilter) &&
          (projectFilter === 'all' || task.projectId === projectFilter) &&
          (priorityFilter === 'all' || task.priority === priorityFilter),
      )
      .sort((a, b) =>
        taskSort === 'priority'
          ? ({ Urgent: 0, High: 1, Medium: 2, Low: 3 }[a.priority] ?? 4) -
            ({ Urgent: 0, High: 1, Medium: 2, Low: 3 }[b.priority] ?? 4)
          : taskSort === 'name'
            ? a.title.localeCompare(b.title)
            : taskSort === 'newest'
              ? (b.createdAt || '').localeCompare(a.createdAt || '')
              : (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
      ),
    hasTaskFilters =
      !!taskQuery ||
      statusFilter !== 'all' ||
      projectFilter !== 'all' ||
      priorityFilter !== 'all'
  function clearTaskFilters() {
    setTaskQuery('')
    setStatusFilter('all')
    setProjectFilter('all')
    setPriorityFilter('all')
    setTaskSort('due')
  }
  return (
    <div className='page' id='overview'>
      <div className='welcome'>
        <div>
          <small className='eyebrow'>
            YOUR WORKSPACE <Sparkles size={12} />
          </small>
          <h1>
            Hello<span> ✋</span>
          </h1>
          <p>Here’s what’s happening with your projects today.</p>
        </div>
        <button className='primary' onClick={add}>
          <Plus size={15} /> New project
        </button>
      </div>
      <div className='metrics'>
        <Metric
          title='Active projects'
          value={projects.length}
          detail={`${archivedProjects.length} archived`}
          icon={FolderKanban}
          color='violet'
        />
        <Metric
          title='Tasks completed'
          value={completed}
          detail={`${totalTasks} total tasks`}
          icon={CheckCircle2}
          color='mint'
        />
        <Metric
          title='Upcoming deadlines'
          value={upcoming}
          detail='Across your projects'
          icon={CalendarClock}
          color='amber'
        />
        <Metric
          title='Workspace activity'
          value={activity.length}
          detail='Recent updates'
          icon={Activity}
          color='blue'
        />
      </div>
      <div className='section-heading'>
        <div>
          <h2>
            {showArchived ? 'Archived projects' : 'Projects'}{' '}
            <small>{visible.length}</small>
          </h2>
          <p>
            {projects.length
              ? 'Your current projects at a glance'
              : 'Your workspace starts here'}
          </p>
        </div>
        <div className='project-heading-actions'>
          <button
            className='text-link archive-toggle'
            onClick={() => setShowArchived((value) => !value)}
          >
            {showArchived ? <FolderKanban size={14} /> : <Archive size={14} />}{' '}
            {showArchived
              ? 'Active projects'
              : `Archived (${archivedProjects.length})`}
          </button>
          {!showArchived && (
            <button className='text-link' onClick={add}>
              New project <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
      {visible.length > 0 ? (
        <ProjectGrid
          items={visible}
          archived={showArchived}
          edit={edit}
          archive={archive}
          remove={remove}
        />
      ) : showArchived ? (
        <div className='feed-empty empty-archive'>
          No archived projects yet. Archive a project to tuck it away here.
        </div>
      ) : (
        <section className='empty-projects' id='projects'>
          <span className='empty-icon'>
            <FolderKanban size={23} />
          </span>
          <h2>
            {ready
              ? 'Your dashboard will come to life here'
              : 'Getting your workspace ready'}
          </h2>
          <p>
            {ready
              ? 'As you add projects, this overview will show your current work, progress, and upcoming deadlines.'
              : 'Loading your saved workspace…'}
          </p>
          {ready && (
            <button className='primary' onClick={add}>
              <Plus size={15} /> Create your first project
            </button>
          )}
        </section>
      )}
      <div
        className={`lower ${taskView === 'board' ? 'board-mode' : ''}`}
        id='tasks'
      >
        <article className='panel'>
          <div className='panel-heading'>
            <div>
              <h2>
                My tasks <small>{totalTasks}</small>
              </h2>
              <p>Tasks across all your projects</p>
            </div>
            <div className='task-controls'>
              <div className='view-toggle'>
                <button
                  className={taskView === 'list' ? 'chosen' : ''}
                  onClick={() => setTaskView('list')}
                  aria-label='List view'
                >
                  <List size={14} />
                </button>
                <button
                  className={taskView === 'board' ? 'chosen' : ''}
                  onClick={() => setTaskView('board')}
                  aria-label='Kanban board view'
                >
                  <Columns3 size={14} />
                </button>
              </div>
              {projects.length > 0 && (
                <button className='small-action' onClick={addTask}>
                  <Plus size={14} /> Add task
                </button>
              )}
            </div>
          </div>
          <TaskFilters
            query={taskQuery}
            setQuery={setTaskQuery}
            status={statusFilter}
            setStatus={setStatusFilter}
            project={projectFilter}
            setProject={setProjectFilter}
            priority={priorityFilter}
            setPriority={setPriorityFilter}
            sort={taskSort}
            setSort={setTaskSort}
            projects={projects}
            onClear={clearTaskFilters}
          />
          {taskView === 'list' ? (
            <TaskList
              tasks={filteredTasks}
              hasProjects={projects.length > 0}
              add={addTask}
              edit={editTask}
              toggle={toggleTask}
              toggleSubtask={toggleSubtask}
              remove={removeTask}
              emptyMessage={
                tasks.length > 0 && filteredTasks.length === 0
                  ? 'No tasks match your filters.'
                  : ''
              }
              clear={clearTaskFilters}
            />
          ) : filteredTasks.length === 0 && tasks.length > 0 ? (
            <div className='feed-empty filter-empty'>
              No tasks match your filters.{' '}
              <button className='clear-filters' onClick={clearTaskFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <KanbanBoard
              tasks={filteredTasks}
              add={addTask}
              edit={editTask}
              moveTask={moveTask}
              toggleSubtask={toggleSubtask}
            />
          )}
        </article>
        <article className='panel'>
          <div className='panel-heading'>
            <div>
              <h2>Recent activity</h2>
              <p>Updates from your workspace</p>
            </div>
          </div>
          <ActivityFeed items={activity} />
        </article>
      </div>
      <footer className='foot'>
        Made for good work <Sparkles size={12} />
        <span>⌘ K　Quick search</span>
      </footer>
    </div>
  )
}
