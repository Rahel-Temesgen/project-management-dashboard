'use client'
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  ListTodo,
  Plus,
  Users,
} from 'lucide-react'
import { Avatar, Metric, useWorkspace } from '../../components/app-shell'
export default function TeamPage() {
  const { tasks, teamMembers, editTask, addTask, addMember } = useWorkspace()
  const assigned = tasks.filter((task) =>
      teamMembers.some((member) => member.name === task.assignee),
    ),
    completed = assigned.filter((task) => task.status === 'Completed').length,
    unassigned = tasks.length - assigned.length
  return (
    <div className='team-page'>
      <div className='team-heading'>
        <div>
          <span className='eyebrow'>YOUR WORKSPACE</span>
          <h1>Team</h1>
          <p>See who’s working on what across your projects.</p>
        </div>
        <button className='primary' onClick={addMember}>
          <Plus size={15} /> Add teammate
        </button>
      </div>
      <div className='team-metrics'>
        <Metric
          title='Team members'
          value={teamMembers.length}
          detail='Workspace collaborators'
          icon={Users}
          color='violet'
        />
        <Metric
          title='Assigned tasks'
          value={assigned.length}
          detail={`${tasks.length} total tasks`}
          icon={ListTodo}
          color='blue'
        />
        <Metric
          title='Completed'
          value={completed}
          detail='Across the team'
          icon={CheckCircle2}
          color='mint'
        />
        <Metric
          title='Unassigned'
          value={unassigned}
          detail='Ready to pick up'
          icon={Clock3}
          color='amber'
        />
      </div>
      {teamMembers.length === 0 ? (
        <section className='team-empty'>
          <span className='team-empty-icon'>
            <Users size={24} />
          </span>
          <h2>Your team starts here</h2>
          <p>
            Add teammates to see their workload and assign project tasks to
            them.
          </p>
          <button className='primary' onClick={addMember}>
            <Plus size={15} /> Add your first teammate
          </button>
        </section>
      ) : (
        <>
          <div className='team-section-heading'>
            <div>
              <h2>
                People <span>{teamMembers.length}</span>
              </h2>
              <p>Current workload by teammate</p>
            </div>
          </div>
          <div className='member-grid'>
            {teamMembers.map((member) => {
              const memberTasks = tasks.filter(
                  (task) => task.assignee === member.name,
                ),
                done = memberTasks.filter(
                  (task) => task.status === 'Completed',
                ).length,
                active = memberTasks.filter(
                  (task) => task.status !== 'Completed',
                )
              return (
                <article className='member-card' key={member.id}>
                  <div className='member-head'>
                    <Avatar
                      name={member.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')}
                      tone={member.tone}
                    />
                    <div>
                      <h3>{member.name}</h3>
                      <p>{member.role}</p>
                    </div>
                    <span className='member-task-count'>
                      {memberTasks.length}{' '}
                      {memberTasks.length === 1 ? 'task' : 'tasks'}
                    </span>
                  </div>
                  <div className='member-progress-label'>
                    <span>Completion</span>
                    <b>
                      {memberTasks.length
                        ? Math.round((done / memberTasks.length) * 100)
                        : 0}
                      %
                    </b>
                  </div>
                  <div className='track'>
                    <i
                      className='green'
                      style={{
                        width: `${memberTasks.length ? (done / memberTasks.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  {memberTasks.length === 0 ? (
                    <div className='member-empty'>No tasks assigned yet.</div>
                  ) : (
                    <div className='member-tasks'>
                      {active.slice(0, 3).map((task) => (
                        <button
                          className='member-task'
                          key={task.id}
                          onClick={() => editTask(task)}
                        >
                          <i className={`dot ${task.projectColor}`} />
                          <span>{task.title}</span>
                          <small>{task.status}</small>
                        </button>
                      ))}
                      {memberTasks.length > 3 && (
                        <span className='more-member-tasks'>
                          +{memberTasks.length - 3} more tasks
                        </span>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
          <article className='unassigned-panel'>
            <div>
              <h2>Unassigned tasks</h2>
              <p>Give these tasks an owner to keep work moving.</p>
            </div>
            {unassigned === 0 ? (
              <span className='all-assigned'>
                All tasks have an owner <CheckCircle2 size={15} />
              </span>
            ) : (
              <div className='unassigned-list'>
                {tasks
                  .filter(
                    (task) =>
                      !teamMembers.some(
                        (member) => member.name === task.assignee,
                      ),
                  )
                  .slice(0, 5)
                  .map((task) => (
                    <button key={task.id} onClick={() => editTask(task)}>
                      {task.title}
                      <span>{task.projectName}</span>
                      <ArrowRight size={14} />
                    </button>
                  ))}
              </div>
            )}
          </article>
        </>
      )}
    </div>
  )
}
