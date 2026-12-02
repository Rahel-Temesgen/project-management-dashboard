'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import QuickSearch from './quick-search'
import NotificationsPanel from './notifications-panel'
import {
  Archive,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckSquare2,
  ChevronDown,
  CircleHelp,
  Command,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Moon,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Sun,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react'
const links = [
    ['Overview', LayoutDashboard],
    ['Projects', FolderKanban],
    ['My tasks', CheckSquare2],
    ['Calendar', CalendarDays],
    ['Team', Users],
    ['Settings', Settings],
  ],
  navHrefs = [
    '/#overview',
    '/#projects',
    '/#tasks',
    '/calendar',
    '/team',
    '/settings',
  ],
  memberTones = ['peach', 'blue', 'mint', 'rose', 'lavender'],
  colors = ['violet', 'amber', 'green', 'blue'],
  WorkspaceContext = createContext(null)
export function useWorkspace() {
  return useContext(WorkspaceContext)
}
function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  )
}
export function Avatar({ name = '?', tone = 'peach' }) {
  return <span className={`avatar ${tone}`}>{name}</span>
}
function Sidebar({
  open,
  close,
  projects,
  totalTasks,
  add,
  pathname,
  userName,
}) {
  return (
    <>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className='brand'>
          <span className='brand-icon'>
            <Sparkles size={17} />
          </span>
          ProjectFlow<span className='accent'>.</span>
        </div>

        <label>WORKSPACE</label>
        <nav>
          {links.map(([name, Icon], i) => (
            <a
              className={
                (i === 0 && pathname === '/') ||
                (i === 3 && pathname.startsWith('/calendar')) ||
                (i === 4 && pathname.startsWith('/team')) ||
                (i === 5 && pathname.startsWith('/settings'))
                  ? 'active'
                  : ''
              }
              href={navHrefs[i]}
              key={name}
              onClick={close}
            >
              <Icon size={17} />
              {name}
              {i === 1 && <small>{projects.length}</small>}
              {i === 2 && totalTasks > 0 && <small>{totalTasks}</small>}
            </a>
          ))}
        </nav>
        <label className='project-label'>
          YOUR PROJECTS <button onClick={add}>＋</button>
        </label>
        {projects.map((p) => (
          <Link
            className={`project-nav ${pathname === `/projects/${p.id}` ? 'active' : ''}`}
            key={p.id}
            href={`/projects/${p.id}`}
            onClick={close}
          >
            <i className={p.color} />
            {p.name}
            <small>{p.tasks.length}</small>
          </Link>
        ))}
        <div className='side-bottom'>
          <div className='user'>
            <Avatar name={getInitials(userName || 'You')} />
            <span>
              <strong>{userName || 'You'}</strong>
              <small>Workspace member</small>
            </span>
            {/* <MoreHorizontal size={17} /> */}
          </div>
        </div>
      </aside>
      {open && (
        <button className='scrim' onClick={close} aria-label='Close menu' />
      )}
    </>
  )
}
function ProjectModal({ close, save, project }) {
  const [name, setName] = useState(project?.name || ''),
    [description, setDescription] = useState(project?.description || ''),
    [deadline, setDeadline] = useState(project?.deadline || ''),
    [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    if (!name.trim()) return
    const saved = save({
      name: name.trim(),
      description: description.trim(),
      deadline,
    })
    if (saved) setError('')
    else
      setError(
        'A project with a similar name already exists. Please use another name.',
      )
  }
  return (
    <div
      className='backdrop'
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <form className='modal' onSubmit={submit}>
        <div className='modal-head'>
          <div>
            <small>WORKSPACE</small>
            <h2>{project ? 'Edit project' : 'Create a project'}</h2>
          </div>
          <button type='button' onClick={close}>
            <X size={17} />
          </button>
        </div>
        <label htmlFor='project'>Project name</label>
        <input
          id='project'
          autoFocus
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
          placeholder='e.g. Product launch'
          aria-describedby={error ? 'project-name-error' : undefined}
        />
        {error && (
          <p className='form-error' id='project-name-error' role='alert'>
            {error}
          </p>
        )}
        <label htmlFor='description'>Description</label>
        <textarea
          id='description'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder='What is this project about?'
          rows={3}
        />
        <label htmlFor='deadline'>
          Target date <span className='optional'>Optional</span>
        </label>
        <input
          id='deadline'
          type='date'
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
        <div className='modal-actions'>
          <button type='button' onClick={close}>
            Cancel
          </button>
          <button className='primary' disabled={!name.trim()}>
            <Plus size={14} />
            {project ? 'Save changes' : 'Create project'}
          </button>
        </div>
      </form>
    </div>
  )
}
function TaskModal({
  close,
  save,
  projects,
  teamMembers,
  task,
  initialProjectId,
}) {
  const [title, setTitle] = useState(task?.title || ''),
    [description, setDescription] = useState(task?.description || ''),
    [projectId, setProjectId] = useState(
      task?.projectId || initialProjectId || projects[0]?.id || '',
    ),
    [status, setStatus] = useState(task?.status || 'To Do'),
    [priority, setPriority] = useState(task?.priority || 'Medium'),
    [dueDate, setDueDate] = useState(task?.dueDate || ''),
    [assignee, setAssignee] = useState(task?.assignee || ''),
    [subtasks, setSubtasks] = useState(task?.subtasks || []),
    [draft, setDraft] = useState('')
  function addSubtask() {
    if (!draft.trim()) return
    setSubtasks((items) => [
      ...items,
      { id: crypto.randomUUID(), title: draft.trim(), completed: false },
    ])
    setDraft('')
  }
  return (
    <div
      className='backdrop'
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <form
        className='modal task-modal'
        onSubmit={(e) => {
          e.preventDefault()
          if (title.trim() && projectId)
            save({
              title: title.trim(),
              description: description.trim(),
              projectId,
              status,
              priority,
              dueDate,
              assignee: assignee.trim(),
              subtasks,
            })
        }}
      >
        <div className='modal-head'>
          <div>
            <small>TASK MANAGEMENT</small>
            <h2>{task ? 'Edit task' : 'Create a task'}</h2>
          </div>
          <button type='button' onClick={close}>
            <X size={17} />
          </button>
        </div>
        <label htmlFor='task-title'>Task title</label>
        <input
          id='task-title'
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder='What needs to get done?'
        />
        <label htmlFor='task-description'>Description</label>
        <textarea
          id='task-description'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder='Add some details'
          rows={2}
        />
        <div className='form-row'>
          <div>
            <label htmlFor='task-project'>Project</label>
            <select
              id='task-project'
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor='task-status'>Status</label>
            <select
              id='task-status'
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {['To Do', 'In Progress', 'In Review', 'Completed'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
        </div>
        <div className='form-row'>
          <div>
            <label htmlFor='task-priority'>Priority</label>
            <select
              id='task-priority'
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {['Low', 'Medium', 'High', 'Urgent'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor='task-date'>Due date</label>
            <input
              id='task-date'
              type='date'
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>
        <label htmlFor='task-assignee'>
          Assignee <span className='optional'>Optional</span>
        </label>
        <select
          id='task-assignee'
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
        >
          <option value=''>Unassigned</option>
          {teamMembers.map((member) => (
            <option key={member.name} value={member.name}>
              {member.name}
            </option>
          ))}
          {assignee &&
            !teamMembers.some((member) => member.name === assignee) && (
              <option value={assignee}>{assignee}</option>
            )}
        </select>
        <div className='subtask-section'>
          <label>
            Subtasks{' '}
            <span className='optional'>
              {subtasks.filter((item) => item.completed).length}/
              {subtasks.length} complete
            </span>
          </label>
          {subtasks.length > 0 && (
            <div className='subtask-editor'>
              {subtasks.map((item) => (
                <div className='subtask-edit-row' key={item.id}>
                  <input
                    type='checkbox'
                    checked={item.completed}
                    onChange={(e) =>
                      setSubtasks((list) =>
                        list.map((row) =>
                          row.id === item.id
                            ? { ...row, completed: e.target.checked }
                            : row,
                        ),
                      )
                    }
                    aria-label={`Mark ${item.title} complete`}
                  />
                  <input
                    value={item.title}
                    onChange={(e) =>
                      setSubtasks((list) =>
                        list.map((row) =>
                          row.id === item.id
                            ? { ...row, title: e.target.value }
                            : row,
                        ),
                      )
                    }
                    aria-label='Subtask name'
                  />
                  <button
                    type='button'
                    onClick={() =>
                      setSubtasks((list) =>
                        list.filter((row) => row.id !== item.id),
                      )
                    }
                    aria-label={`Remove ${item.title}`}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className='subtask-add'>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addSubtask()
                }
              }}
              placeholder='Add a subtask'
            />
            <button type='button' onClick={addSubtask} disabled={!draft.trim()}>
              <Plus size={14} /> Add
            </button>
          </div>
        </div>
        <div className='modal-actions'>
          <button type='button' onClick={close}>
            Cancel
          </button>
          <button className='primary' disabled={!title.trim() || !projectId}>
            <Plus size={14} />
            {task ? 'Save task' : 'Create task'}
          </button>
        </div>
      </form>
    </div>
  )
}
function MemberModal({ close, save }) {
  const [name, setName] = useState(''),
    [role, setRole] = useState(''),
    [email, setEmail] = useState(''),
    [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    if (!name.trim()) return
    const result = save({
      name: name.trim(),
      role: role.trim() || 'Team member',
      email: email.trim(),
    })
    if (result) setError('')
    else setError('A teammate with this name is already in the workspace.')
  }
  return (
    <div
      className='backdrop'
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <form className='modal' onSubmit={submit}>
        <div className='modal-head'>
          <div>
            <small>TEAM</small>
            <h2>Add a teammate</h2>
          </div>
          <button type='button' onClick={close}>
            <X size={17} />
          </button>
        </div>
        <label htmlFor='member-name'>Full name</label>
        <input
          id='member-name'
          autoFocus
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
          placeholder='e.g. Jordan Lee'
        />
        {error && (
          <p className='form-error' role='alert'>
            {error}
          </p>
        )}
        <label htmlFor='member-role'>
          Role <span className='optional'>Optional</span>
        </label>
        <input
          id='member-role'
          value={role}
          onChange={(event) => setRole(event.target.value)}
          placeholder='e.g. Product designer'
        />
        <label htmlFor='member-email'>
          Email <span className='optional'>Optional</span>
        </label>
        <input
          id='member-email'
          type='email'
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder='name@example.com'
        />
        <div className='modal-actions'>
          <button type='button' onClick={close}>
            Cancel
          </button>
          <button className='primary' disabled={!name.trim()}>
            <Plus size={14} /> Add teammate
          </button>
        </div>
      </form>
    </div>
  )
}
export function AppShell({ children }) {
  const pathname = usePathname(),
    [open, setOpen] = useState(false),
    [quickSearchOpen, setQuickSearchOpen] = useState(false),
    [notificationsOpen, setNotificationsOpen] = useState(false),
    [activitySeenAt, setActivitySeenAt] = useState(''),
    [projects, setProjects] = useState([]),
    [activity, setActivity] = useState([]),
    [teamMembers, setTeamMembers] = useState([]),
    [ready, setReady] = useState(false),
    [dialog, setDialog] = useState(false),
    [editing, setEditing] = useState(null),
    [taskDialog, setTaskDialog] = useState(null),
    [memberDialog, setMemberDialog] = useState(false),
    [toast, setToast] = useState(''),
    [theme, setTheme] = useState('light'),
    [userName, setUserName] = useState('')
  useEffect(() => {
    function handleSearchShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setQuickSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleSearchShortcut)
    return () => window.removeEventListener('keydown', handleSearchShortcut)
  }, [])
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('projectflow:data') || '{}')
      if (Array.isArray(saved.projects))
        setProjects(
          saved.projects.map((p) => ({
            ...p,
            tasks: Array.isArray(p.tasks)
              ? p.tasks.map((t) => ({
                  ...t,
                  subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
                }))
              : [],
            status: p.status || 'Active',
          })),
        )
      if (Array.isArray(saved.activity)) setActivity(saved.activity)
      if (typeof saved.activitySeenAt === 'string')
        setActivitySeenAt(saved.activitySeenAt)
      else setActivitySeenAt(new Date().toISOString())
      if (Array.isArray(saved.teamMembers)) setTeamMembers(saved.teamMembers)
      if (saved.theme === 'dark') setTheme('dark')
      if (typeof saved.userName === 'string') setUserName(saved.userName)
    } catch {}
    setReady(true)
  }, [])
  useEffect(() => {
    if (ready)
      localStorage.setItem(
        'projectflow:data',
        JSON.stringify({
          projects,
          activity,
          activitySeenAt,
          teamMembers,
          theme,
          userName,
        }),
      )
  }, [projects, activity, activitySeenAt, teamMembers, theme, userName, ready])
  function notify(text) {
    setToast(text)
    window.setTimeout(() => setToast(''), 2400)
  }
  function normalizeProjectName(value) {
    return value
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .replace(/\s+/g, ' ')
  }
  function importWorkspace(data) {
    setProjects(
      data.projects.map((p) => ({
        ...p,
        id: p.id || crypto.randomUUID(),
        tasks: Array.isArray(p.tasks)
          ? p.tasks.map((t) => ({
              ...t,
              id: t.id || crypto.randomUUID(),
              subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
            }))
          : [],
        status: p.status || 'Active',
      })),
    )
    setTeamMembers(Array.isArray(data.teamMembers) ? data.teamMembers : [])
    setActivity(Array.isArray(data.activity) ? data.activity : [])
    setActivitySeenAt(new Date().toISOString())
    if (data.theme === 'dark' || data.theme === 'light') setTheme(data.theme)
    notify('Workspace backup restored')
  }
  function resetWorkspace() {
    if (
      !window.confirm(
        'Reset the workspace? This removes all projects, tasks, teammates, and activity from this browser.',
      )
    )
      return
    setProjects([])
    setTeamMembers([])
    setActivity([])
    setActivitySeenAt(new Date().toISOString())
    setTheme('light')
    notify('Workspace reset')
  }
  function saveMember(details) {
    const normalized = normalizeProjectName(details.name)
    if (
      teamMembers.some(
        (member) => normalizeProjectName(member.name) === normalized,
      )
    ) {
      notify('A teammate with this name is already in the workspace.')
      return false
    }
    const member = {
      id: crypto.randomUUID(),
      ...details,
      tone: memberTones[teamMembers.length % memberTones.length],
      createdAt: new Date().toISOString(),
    }
    setTeamMembers((items) => [...items, member])
    record(`Added ${member.name} to the team`)
    notify(`${member.name} added to the team`)
    setMemberDialog(false)
    return true
  }
  function record(text) {
    setActivity((items) =>
      [
        { id: crypto.randomUUID(), text, date: new Date().toISOString() },
        ...items,
      ].slice(0, 30),
    )
  }
  function saveProject(details) {
    const normalized = normalizeProjectName(details.name)
    const duplicate = projects.some(
      (p) =>
        p.id !== editing?.id && normalizeProjectName(p.name) === normalized,
    )
    if (duplicate) {
      notify('That project name is already in use. Please use another name.')
      return false
    }
    if (editing) {
      setProjects((items) =>
        items.map((p) => (p.id === editing.id ? { ...p, ...details } : p)),
      )
      record(`Updated project “${details.name}”`)
      notify('Project updated')
      setEditing(null)
    } else {
      const p = {
        id: crypto.randomUUID(),
        ...details,
        color: colors[projects.length % colors.length],
        tasks: [],
        status: 'Active',
        createdAt: new Date().toISOString(),
      }
      setProjects((items) => [p, ...items])
      record(`Created project “${details.name}”`)
      notify(`${details.name} created`)
      setDialog(false)
    }
    return true
  }
  function removeProject(id) {
    const p = projects.find((item) => item.id === id)
    if (
      !p ||
      !window.confirm(
        `Delete “${p.name}” and its tasks? This cannot be undone.`,
      )
    )
      return
    setProjects((items) => items.filter((item) => item.id !== id))
    record(`Deleted project “${p.name}”`)
    notify(`${p.name} deleted`)
  }
  function archive(id) {
    const p = projects.find((item) => item.id === id)
    if (!p) return
    const archived = p.status !== 'Archived'
    setProjects((items) =>
      items.map((x) =>
        x.id === id ? { ...x, status: archived ? 'Archived' : 'Active' } : x,
      ),
    )
    record(`${archived ? 'Archived' : 'Restored'} project “${p.name}”`)
    notify(`${p.name} ${archived ? 'archived' : 'restored'}`)
  }
  function saveTask(details) {
    const p = projects.find((x) => x.id === details.projectId)
    if (!p) return
    if (taskDialog?.task) {
      const old = taskDialog.task
      setProjects((items) =>
        items.map((x) =>
          x.id === old.projectId && x.id === p.id
            ? {
                ...x,
                tasks: x.tasks.map((t) =>
                  t.id === old.id ? { ...t, ...details } : t,
                ),
              }
            : x.id === old.projectId
              ? { ...x, tasks: x.tasks.filter((t) => t.id !== old.id) }
              : x.id === p.id
                ? { ...x, tasks: [...x.tasks, { ...old, ...details }] }
                : x,
        ),
      )
      record(`Updated task “${details.title}”`)
      notify('Task updated')
    } else {
      const task = {
        id: crypto.randomUUID(),
        ...details,
        createdAt: new Date().toISOString(),
      }
      setProjects((items) =>
        items.map((x) =>
          x.id === p.id ? { ...x, tasks: [...x.tasks, task] } : x,
        ),
      )
      record(`Added task “${details.title}” to ${p.name}`)
      notify('Task created')
    }
    setTaskDialog(null)
  }
  function toggleTask(task) {
    const next = task.status === 'Completed' ? 'To Do' : 'Completed'
    setProjects((items) =>
      items.map((p) => ({
        ...p,
        tasks: p.tasks.map((t) =>
          t.id === task.id ? { ...t, status: next } : t,
        ),
      })),
    )
    record(
      `${next === 'Completed' ? 'Completed' : 'Reopened'} task “${task.title}”`,
    )
  }
  function toggleSubtask(taskId, subtaskId) {
    const task = projects
        .flatMap((p) => p.tasks)
        .find((item) => item.id === taskId),
      subtask = task?.subtasks?.find((item) => item.id === subtaskId)
    if (!subtask) return
    setProjects((items) =>
      items.map((p) => ({
        ...p,
        tasks: p.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: t.subtasks.map((item) =>
                  item.id === subtaskId
                    ? { ...item, completed: !item.completed }
                    : item,
                ),
              }
            : t,
        ),
      })),
    )
    record(
      `${subtask.completed ? 'Reopened' : 'Completed'} subtask “${subtask.title}”`,
    )
  }
  function moveTask(id, status) {
    const task = projects.flatMap((p) => p.tasks).find((t) => t.id === id)
    if (!task || task.status === status) return
    setProjects((items) =>
      items.map((p) => ({
        ...p,
        tasks: p.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
      })),
    )
    record(`Moved “${task.title}” to ${status}`)
  }
  function removeTask(task) {
    if (!window.confirm(`Delete task “${task.title}”?`)) return
    setProjects((items) =>
      items.map((p) => ({
        ...p,
        tasks: p.tasks.filter((t) => t.id !== task.id),
      })),
    )
    record(`Deleted task “${task.title}”`)
    notify('Task deleted')
  }
  const allProjects = projects,
    activeProjects = projects.filter((p) => p.status !== 'Archived'),
    archivedProjects = projects.filter((p) => p.status === 'Archived'),
    tasks = activeProjects.flatMap((p) =>
      p.tasks.map((t) => ({
        ...t,
        projectName: p.name,
        projectColor: p.color,
      })),
    ),
    totalTasks = tasks.length,
    unreadNotifications = activity.filter(
      (item) => new Date(item.date) > new Date(activitySeenAt || 0),
    ).length
  return (
    <WorkspaceContext.Provider
      value={{
        projects: activeProjects,
        archivedProjects,
        activity,
        tasks,
        add: () => setDialog(true),
        edit: setEditing,
        remove: removeProject,
        archive,
        ready,
        totalTasks,
        addTask: (projectId) => setTaskDialog({ task: null, projectId }),
        editTask: (task) => setTaskDialog({ task }),
        teamMembers,
        addMember: () => setMemberDialog(true),
        theme,
        setTheme,
        importWorkspace,
        resetWorkspace,
        allProjects: projects,
        userName,
        setUserName,
        toggleTask,
        toggleSubtask,
        removeTask,
        moveTask,
      }}
    >
      <div className='frame' data-theme={theme}>
        <Sidebar
          open={open}
          close={() => setOpen(false)}
          projects={activeProjects}
          totalTasks={totalTasks}
          add={() => setDialog(true)}
          pathname={pathname}
          userName={userName}
        />
        <div className='main'>
          <header>
            <div className='crumb'>
              <button className='menu' onClick={() => setOpen(true)}>
                <Menu size={19} />
              </button>
              Workspace <span>/</span>{' '}
              <b>
                {pathname.startsWith('/calendar')
                  ? 'Calendar'
                  : pathname.startsWith('/team')
                    ? 'Team'
                    : pathname.startsWith('/settings')
                      ? 'Settings'
                      : pathname.startsWith('/projects/')
                        ? allProjects.find(
                            (p) => pathname === `/projects/${p.id}`,
                          )?.name || 'Project details'
                        : 'Overview'}
              </b>
            </div>
            <div className='actions'>
              <button
                className='search'
                onClick={() => setQuickSearchOpen(true)}
              >
                <Search size={15} /> Search anything...{' '}
                <kbd>
                  <Command size={10} /> K
                </kbd>
              </button>
              <button
                className='theme-toggle'
                onClick={() =>
                  setTheme((value) => (value === 'light' ? 'dark' : 'light'))
                }
                aria-label={
                  theme === 'light'
                    ? 'Switch to dark mode'
                    : 'Switch to light mode'
                }
                title={
                  theme === 'light'
                    ? 'Switch to dark mode'
                    : 'Switch to light mode'
                }
              >
                {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
              </button>
              <button
                className='bell'
                onClick={() => {
                  if (notificationsOpen) setNotificationsOpen(false)
                  else {
                    setActivitySeenAt(new Date().toISOString())
                    setNotificationsOpen(true)
                  }
                }}
                aria-label={
                  unreadNotifications
                    ? `Notifications, ${unreadNotifications} unread`
                    : 'Notifications'
                }
                title='Notifications'
              >
                <Bell size={18} />
                {unreadNotifications > 0 && (
                  <span className='notification-count'>
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </button>
              <Avatar name={getInitials(userName || 'You')} />
            </div>
          </header>
          {children && <div className='content'>{children}</div>}
        </div>
        {(dialog || editing) && (
          <ProjectModal
            close={() => {
              setDialog(false)
              setEditing(null)
            }}
            save={saveProject}
            project={editing}
          />
        )}
        {taskDialog && (
          <TaskModal
            key={taskDialog.task?.id || 'new'}
            close={() => setTaskDialog(null)}
            save={saveTask}
            projects={activeProjects}
            teamMembers={teamMembers}
            task={taskDialog.task}
            initialProjectId={taskDialog.projectId}
          />
        )}
        {memberDialog && (
          <MemberModal close={() => setMemberDialog(false)} save={saveMember} />
        )}
        {quickSearchOpen && (
          <QuickSearch onClose={() => setQuickSearchOpen(false)} />
        )}
        {notificationsOpen && (
          <NotificationsPanel
            activity={activity}
            onClose={() => setNotificationsOpen(false)}
          />
        )}
        {toast && (
          <div className='toast'>
            <Check size={15} />
            {toast}
          </div>
        )}
      </div>
    </WorkspaceContext.Provider>
  )
}
export function Metric({ title, value, icon: Icon, color, detail, children }) {
  return (
    <article className='metric'>
      <div className='metric-head'>
        {title}
        <i className={color}>
          <Icon size={15} />
        </i>
      </div>
      <strong>
        {value}
        <small>{detail}</small>
      </strong>
      {children}
      <footer>
        {color === 'mint'
          ? 'Completed in your workspace'
          : color === 'amber'
            ? 'Project deadlines ahead'
            : 'Based on your projects'}
      </footer>
    </article>
  )
}
export function ProjectCard({
  href,
  title,
  tag,
  description,
  progress,
  color,
  due,
  tasks,
  archived,
  onEdit,
  onArchive,
  onDelete,
}) {
  return (
    <article className='card'>
      <div className='card-top'>
        <i className={color}>✳</i>
        <div className='project-actions'>
          <button onClick={onEdit} aria-label={`Edit ${title}`} title='Edit'>
            <MoreHorizontal size={16} />
          </button>
          <button
            onClick={onArchive}
            aria-label={archived ? `Restore ${title}` : `Archive ${title}`}
            title={archived ? 'Restore' : 'Archive'}
          >
            {archived ? <RotateCcw size={14} /> : <Archive size={14} />}
          </button>
          <button
            onClick={onDelete}
            aria-label={`Delete ${title}`}
            title='Delete'
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <label>{tag}</label>
      <h3>
        <Link className='project-card-title' href={href || '/'}>
          {title}
        </Link>
      </h3>
      <p>{description || 'Your project workspace.'}</p>
      <div className='progress-label'>
        Progress <b>{progress}%</b>
      </div>
      <div className='track'>
        <i className={color} style={{ width: progress + '%' }} />
      </div>
      <div className='card-meta'>
        <span>▣ {due}</span>
        <span>☑ {tasks}</span>
        {archived && <span className='archived-tag'>Archived</span>}
      </div>
    </article>
  )
}
