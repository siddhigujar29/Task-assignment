import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { auditApi, tasksApi, usersApi } from '../../services/api'
import Sidebar from '../../components/sidebar/Sidebar'
import Navbar from '../../components/navbar/Navbar'
import Pagination from '../../components/pagination/Pagination'
import AddTask from '../task/AddTask'
import EditTask from '../task/EditTask'
import DeleteTask from '../task/DeleteTask'
import EditUser from '../user/EditUser'
import DeleteUser from '../user/DeleteUser'
import LogoutConfirmModal from '../../components/LogoutConfirmModal'
import '../../css/Dashboard.css'

const ITEMS_PER_PAGE = 4

const ICONS = {
  total: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10H7v-2h10v2zm0-4H7V7h10v2zm-4 8H7v-2h6v2z',
  todo: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm.5 5v5.25l4.5 2.67-.75 1.23L11 13V7h1.5z',
  progress: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  completed: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9z',
  shield: 'M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14-3.5-3.5 1.4-1.4L11 12.2l4.6-4.6 1.4 1.4L11 15z',
  search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
}

function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const { user: currentUser, isAdmin, signOut } = useAuth()

  // Remote data state
  const [users, setUsers] = useState([])
  const [tasks, setTasks] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [loadingData, setLoadingData] = useState(true)
  const [apiError, setApiError] = useState('')

  // UI state
  const [activeNav, setActiveNav] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [taskPage, setTaskPage] = useState(1)
  const [userPage, setUserPage] = useState(1)
  const [logPage, setLogPage] = useState(1)

  // Modal state
  const [showAddTask, setShowAddTask] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [deletingTask, setDeletingTask] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const [deletingUser, setDeletingUser] = useState(null)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true)
    setApiError('')
    try {
      const scope = isAdmin && activeNav !== 'My Tasks' ? 'all' : 'mine'
      const taskRes = await tasksApi.list(scope)
      setTasks(taskRes.data?.tasks || [])

      if (isAdmin) {
        const [userRes, logRes] = await Promise.all([usersApi.list(), auditApi.list()])
        setUsers(userRes.data?.users || [])
        setAuditLogs(logRes.data?.logs || [])
      }
    } catch (err) {
      setApiError(err.message || 'Failed to load workspace data.')
    } finally {
      setLoadingData(false)
    }
  }, [isAdmin, activeNav])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  // Apply search and status filter
  const filteredTasks = tasks.filter((task) => {
    const text = search.toLowerCase()
    const matchText =
      task.title.toLowerCase().includes(text) ||
      (task.description || '').toLowerCase().includes(text)
    const matchStatus = statusFilter === 'All' || task.status === statusFilter
    return matchText && matchStatus
  })

  // Slice records for current page
  const pageTasks = filteredTasks.slice((taskPage - 1) * ITEMS_PER_PAGE, taskPage * ITEMS_PER_PAGE)
  const pageUsers = users.slice((userPage - 1) * ITEMS_PER_PAGE, userPage * ITEMS_PER_PAGE)
  const pageLogs = auditLogs.slice((logPage - 1) * ITEMS_PER_PAGE, logPage * ITEMS_PER_PAGE)

  // Summary card counts
  const summaryCards = [
    { label: 'Total Tasks', count: tasks.length, type: 'total' },
    { label: 'To Do', count: tasks.filter((t) => t.status === 'To Do').length, type: 'todo' },
    { label: 'In Progress', count: tasks.filter((t) => t.status === 'In Progress').length, type: 'progress' },
    { label: 'Completed', count: tasks.filter((t) => t.status === 'Completed').length, type: 'completed' },
  ]

  // Task CRUD handlers
  const handleAddTask = async (payload) => {
    await tasksApi.create(payload)
    setTaskPage(1)
    setShowAddTask(false)
    await loadDashboardData()
  }

  const handleSaveTask = async (id, payload) => {
    await tasksApi.update(id, payload)
    setEditingTask(null)
    await loadDashboardData()
  }

  const handleDeleteTask = async (id) => {
    try {
      await tasksApi.remove(id)
      setDeletingTask(null)
      if (pageTasks.length === 1 && taskPage > 1) setTaskPage(taskPage - 1)
      await loadDashboardData()
    } catch (err) {
      setApiError(err.message || 'Could not delete task.')
      setDeletingTask(null)
    }
  }

  const handleStatusChange = async (id, status) => {
    try {
      const res = await tasksApi.updateStatus(id, status)
      const updated = res.data?.task
      if (updated) {
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
      }
    } catch (err) {
      setApiError(err.message || 'Could not update status.')
    }
  }

  // User CRUD handlers (Admin only)
  const handleSaveUser = async (updatedUser) => {
    await usersApi.update(updatedUser.id, {
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
    })
    setEditingUser(null)
    await loadDashboardData()
  }

  const handleDeleteUser = async (id) => {
    try {
      await usersApi.remove(id)
      setDeletingUser(null)
      if (pageUsers.length === 1 && userPage > 1) setUserPage(userPage - 1)
      await loadDashboardData()
    } catch (err) {
      setApiError(err.message || 'Could not delete user.')
      setDeletingUser(null)
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await signOut()
      navigate('/signin', { replace: true })
    } finally {
      setLoggingOut(false)
      setShowLogoutConfirm(false)
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar
        isAdmin={isAdmin}
        activeNav={activeNav}
        isOpen={sidebarOpen}
        onSelectTab={(tab) => {
          setActiveNav(tab)
          setTaskPage(1)
          setUserPage(1)
          setLogPage(1)
          setSidebarOpen(false)
        }}
        onClose={() => setSidebarOpen(false)}
        onLogout={() => {
          setSidebarOpen(false)
          setShowLogoutConfirm(true)
        }}
      />

      <div className="main-area">
        <Navbar
          title={activeNav}
          currentUser={currentUser}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="content-body">
          {isAdmin && (
            <div className="admin-banner">
              <Icon name="shield" />
              <span>Admin Access: Manage all team users and tasks across the workspace.</span>
            </div>
          )}

          {apiError && <div className="msg-error">{apiError}</div>}

          {isAdmin && activeNav === 'All Users' ? (
            <div className="table-card">
              <div className="table-scroll">
                <table className="task-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Tasks</th>
                      <th>Completed</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="empty-state">
                          {loadingData ? 'Loading users...' : 'No users found.'}
                        </td>
                      </tr>
                    ) : (
                      pageUsers.map((user) => (
                        <tr key={user.id}>
                          <td data-label="User">
                            <div className="user-row-cell">
                              <span className="user-avatar">{user.name.charAt(0)}</span>
                              <span className="task-title-cell">{user.name}</span>
                            </div>
                          </td>
                          <td data-label="Email">{user.email}</td>
                          <td data-label="Role">
                            <span className={`role-badge role-badge--${user.role.toLowerCase()}`}>
                              {user.role}
                            </span>
                          </td>
                          <td data-label="Tasks">{user.totalTasks}</td>
                          <td data-label="Completed">{user.completedTasks}</td>
                          <td data-label="Actions">
                            <div className="action-group">
                              <button type="button" className="edit-btn" onClick={() => setEditingUser(user)}>
                                <Icon name="edit" size={14} /> Edit
                              </button>
                              <button type="button" className="delete-btn" onClick={() => setDeletingUser(user)}>
                                <Icon name="trash" size={14} /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <Pagination
                currentPage={userPage}
                totalItems={users.length}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setUserPage}
              />
            </div>
          ) : isAdmin && activeNav === 'Audit Logs' ? (
            <div className="table-card">
              <div className="table-scroll">
                <table className="task-table">
                  <thead>
                    <tr>
                      <th>Admin</th>
                      <th>Action</th>
                      <th>Target</th>
                      <th>Details</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageLogs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="empty-state">
                          {loadingData ? 'Loading audit logs...' : 'No admin actions recorded yet.'}
                        </td>
                      </tr>
                    ) : (
                      pageLogs.map((log) => (
                        <tr key={log.id}>
                          <td data-label="Admin" className="task-title-cell">{log.adminName}</td>
                          <td data-label="Action">{log.action}</td>
                          <td data-label="Target">
                            {log.targetType}
                            {log.targetId ? ` #${log.targetId}` : ''}
                          </td>
                          <td data-label="Details" className="task-desc-cell">{log.details}</td>
                          <td data-label="Time">{log.createdAt}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <Pagination
                currentPage={logPage}
                totalItems={auditLogs.length}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setLogPage}
              />
            </div>
          ) : (
            <>
              <section className="summary-grid">
                {summaryCards.map((card) => (
                  <div key={card.label} className={`summary-card summary-card--${card.type}`}>
                    <div>
                      <p className="summary-label">{card.label}</p>
                      <p className="summary-count">{card.count}</p>
                    </div>
                    <span className={`summary-icon summary-icon--${card.type}`}>
                      <Icon name={card.type} size={22} />
                    </span>
                  </div>
                ))}
              </section>

              <div className="toolbar">
                <div className="toolbar-filters">
                  <div className="search-box">
                    <span className="search-icon">
                      <Icon name="search" size={16} />
                    </span>
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Search tasks..."
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value)
                        setTaskPage(1)
                      }}
                    />
                  </div>

                  <select
                    className="filter-select"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value)
                      setTaskPage(1)
                    }}
                  >
                    <option value="All">All Status</option>
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <button type="button" className="primary-btn" onClick={() => setShowAddTask(true)}>
                  + Add Task
                </button>
              </div>

              <div className="table-card">
                <div className="table-scroll">
                  <table className="task-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Due Date</th>
                        {isAdmin && <th>Owner</th>}
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageTasks.length === 0 ? (
                        <tr>
                          <td colSpan={isAdmin ? 7 : 6} className="empty-state">
                            {loadingData ? 'Loading tasks...' : 'No tasks found.'}
                          </td>
                        </tr>
                      ) : (
                        pageTasks.map((task) => (
                          <tr key={task.id}>
                            <td data-label="Title" className="task-title-cell">{task.title}</td>
                            <td data-label="Description" className="task-desc-cell">{task.description || '-'}</td>
                            <td data-label="Priority">
                              <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                                {task.priority}
                              </span>
                            </td>
                            <td data-label="Status">
                              <select
                                className="status-select"
                                value={task.status}
                                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                              >
                                <option value="To Do">To Do</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </td>
                            <td data-label="Due Date">{task.dueDate}</td>
                            {isAdmin && <td data-label="Owner">{task.owner}</td>}
                            <td data-label="Actions">
                              <div className="action-group">
                                <button type="button" className="edit-btn" onClick={() => setEditingTask(task)}>
                                  <Icon name="edit" size={14} /> Edit
                                </button>
                                <button type="button" className="delete-btn" onClick={() => setDeletingTask(task)}>
                                  <Icon name="trash" size={14} /> Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  currentPage={taskPage}
                  totalItems={filteredTasks.length}
                  itemsPerPage={ITEMS_PER_PAGE}
                  onPageChange={setTaskPage}
                />
              </div>
            </>
          )}
        </main>
      </div>

      {showAddTask && (
        <AddTask
          isAdmin={isAdmin}
          users={users}
          currentUserId={currentUser.id}
          onAdd={handleAddTask}
          onClose={() => setShowAddTask(false)}
        />
      )}

      {editingTask && (
        <EditTask
          task={editingTask}
          isAdmin={isAdmin}
          users={users}
          onSave={handleSaveTask}
          onClose={() => setEditingTask(null)}
        />
      )}

      {deletingTask && (
        <DeleteTask
          task={deletingTask}
          onConfirm={handleDeleteTask}
          onClose={() => setDeletingTask(null)}
        />
      )}

      {editingUser && (
        <EditUser
          user={editingUser}
          onSave={handleSaveUser}
          onClose={() => setEditingUser(null)}
        />
      )}

      {deletingUser && (
        <DeleteUser
          user={deletingUser}
          isCurrentUser={deletingUser.id === currentUser.id}
          onConfirm={handleDeleteUser}
          onClose={() => setDeletingUser(null)}
        />
      )}

      {showLogoutConfirm && (
        <LogoutConfirmModal
          loading={loggingOut}
          onConfirm={handleLogout}
          onClose={() => setShowLogoutConfirm(false)}
        />
      )}
    </div>
  )
}

export default Dashboard
