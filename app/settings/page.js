'use client'
import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Download,
  FileUp,
  Moon,
  RefreshCw,
  Sun,
  SwatchBook,
  UserRound,
} from 'lucide-react'
import { useWorkspace } from '../../components/app-shell'
export default function SettingsPage() {
  const {
      allProjects,
      archivedProjects,
      teamMembers,
      activity,
      theme,
      setTheme,
      importWorkspace,
      resetWorkspace,
      userName,
      setUserName,
    } = useWorkspace(),
    fileRef = useRef(null)
  const [notice, setNotice] = useState(''),
    [displayName, setDisplayName] = useState(userName)
  useEffect(() => setDisplayName(userName), [userName])
  const totalProjects = allProjects.length,
    totalTasks = allProjects.reduce(
      (sum, project) => sum + (project.tasks?.length || 0),
      0,
    )
  function exportBackup() {
    const backup = {
      format: 'projectflow-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      projects: allProjects,
      teamMembers,
      activity,
      theme,
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: 'application/json',
      }),
      url = URL.createObjectURL(blob),
      link = document.createElement('a')
    link.href = url
    link.download = `projectflow-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Workspace backup downloaded.')
  }
  async function importBackup(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (
        data.format !== 'projectflow-backup' ||
        !Array.isArray(data.projects) ||
        data.projects.some(
          (project) => !project.name || !Array.isArray(project.tasks),
        )
      )
        throw new Error('This file is not a valid ProjectFlow backup.')
      if (
        !window.confirm(
          `Restore ${data.projects.length} projects from this backup? This replaces the current workspace data.`,
        )
      )
        return
      importWorkspace(data)
      setNotice('Workspace backup restored successfully.')
    } catch (error) {
      setNotice(error.message || 'Could not read this backup file.')
    } finally {
      event.target.value = ''
    }
  }
  return (
    <div className='settings-page'>
      <div className='settings-heading'>
        <div>
          <span className='eyebrow'>WORKSPACE</span>
          <h1>Settings</h1>
          <p>Manage your appearance and workspace data.</p>
        </div>
      </div>
      <section className='settings-card'>
        <div className='settings-card-icon'>
          <UserRound size={18} />
        </div>
        <div className='settings-card-content'>
          <h2>Your profile</h2>
          <p>
            Choose the name shown in your dashboard greeting and workspace
            profile.
          </p>
          <form
            className='profile-name-form'
            onSubmit={(event) => {
              event.preventDefault()
              if (displayName.trim()) setUserName(displayName.trim())
            }}
          >
            <input
              aria-label='Your display name'
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder='Your name'
            />
            <button
              className='primary'
              disabled={!displayName.trim() || displayName.trim() === userName}
            >
              Save name
            </button>
          </form>
        </div>
      </section>
      <section className='settings-card'>
        <div className='settings-card-icon'>
          <SwatchBook size={18} />
        </div>
        <div className='settings-card-content'>
          <h2>Appearance</h2>
          <p>Choose how ProjectFlow looks on this device.</p>
          <div className='theme-options'>
            <button
              className={theme === 'light' ? 'selected' : ''}
              onClick={() => setTheme('light')}
            >
              <Sun size={17} />
              <span>
                <b>Light</b>
                <small>Bright and clean</small>
              </span>
              {theme === 'light' && <i>Selected</i>}
            </button>
            <button
              className={theme === 'dark' ? 'selected' : ''}
              onClick={() => setTheme('dark')}
            >
              <Moon size={17} />
              <span>
                <b>Dark</b>
                <small>Easy on the eyes</small>
              </span>
              {theme === 'dark' && <i>Selected</i>}
            </button>
          </div>
        </div>
      </section>
      <section className='settings-card'>
        <div className='settings-card-icon'>
          <Download size={18} />
        </div>
        <div className='settings-card-content'>
          <h2>Workspace backup</h2>
          <p>
            Export or restore your projects, tasks, teammates, and activity.
            Your data stays in this browser.
          </p>
          <div className='backup-summary'>
            <span>
              <b>{totalProjects}</b> projects
            </span>
            <span>
              <b>{totalTasks}</b> tasks
            </span>
            <span>
              <b>{teamMembers.length}</b> teammates
            </span>
          </div>
          <div className='settings-actions'>
            <button className='primary' onClick={exportBackup}>
              <Download size={15} /> Export backup
            </button>
            <button
              className='secondary-button'
              onClick={() => fileRef.current?.click()}
            >
              <FileUp size={15} /> Import backup
            </button>
            <input
              ref={fileRef}
              className='hidden-file'
              type='file'
              accept='application/json,.json'
              onChange={importBackup}
            />
          </div>
          {notice && (
            <p className='settings-notice' role='status'>
              {notice}
            </p>
          )}
        </div>
      </section>
      <section className='settings-card danger-card'>
        <div className='settings-card-icon danger-icon'>
          <AlertTriangle size={18} />
        </div>
        <div className='settings-card-content'>
          <h2>Reset workspace</h2>
          <p>
            Remove all projects, tasks, teammates, and activity saved in this
            browser. This cannot be undone.
          </p>
          <button className='danger-button' onClick={resetWorkspace}>
            <RefreshCw size={14} /> Reset all workspace data
          </button>
        </div>
      </section>
    </div>
  )
}
