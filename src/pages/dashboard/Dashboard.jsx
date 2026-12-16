import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { auditApi, tasksApi, usersApi } from '../../services/api'
import Sidebar from '../../components/sidebar/Sidebar'
import Navbar from '../../components/navbar/Navbar'
import LogoutConfirmModal from '../../components/LogoutConfirmModal'
import AddTask from '../task/AddTask'
import EditTask from '../task/EditTask'
import DeleteTask from '../task/DeleteTask'
import EditUser from '../user/EditUser'
import DeleteUser from '../user/DeleteUser'
import TasksView from './TasksView'
import UsersView from './AuditLog'
import '../../css/Dashboard.css'

const ITEMS_PER_PAGE = 5
const SHIELD_ICON =
  'M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14-3.5-3.5 1.4-1.4L11 12.2l4.6-4.6 1.4 1.4L11 15z'

function Dashboard() {
  const navigate = useNavigate()
  const { user: currentUser, isAdmin, signOut } = useAuth()

  // Data state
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

  // Filter and paginate records
  const filteredTasks = tasks.filter((task) => {
    const text = search.toLowerCase()
    const matchText =
      task.title.toLowerCase().includes(text) ||
      (task.description || '').toLowerCase().includes(text)
    const matchStatus = statusFilter === 'All' || task.status === statusFilter
    return matchText && matchStatus
  })

  const pageTasks = filteredTasks.slice((taskPage - 1) * ITEMS_PER_PAGE, taskPage * ITEMS_PER_PAGE)
  const pageUsers = users.slice((userPage - 1) * ITEMS_PER_PAGE, userPage * ITEMS_PER_PAGE)
  const pageLogs = auditLogs.slice((logPage - 1) * ITEMS_PER_PAGE, logPage * ITEMS_PER_PAGE)

  // Task handlers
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

  // User handlers (Admin only)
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

  const showAdminTable = isAdmin && (activeNav === 'All Users' || activeNav === 'Audit Logs')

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
              <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={SHIELD_ICON} />
              </svg>
              <span>Admin Access: Manage all team users and tasks across the workspace.</span>
            </div>
          )}

          {apiError && <div className="msg-error">{apiError}</div>}

          {showAdminTable ? (
            <UsersView
              mode={activeNav}
              loadingData={loadingData}
              users={users}
              pageUsers={pageUsers}
              userPage={userPage}
              onUserPageChange={setUserPage}
              onEditUser={setEditingUser}
              onDeleteUser={setDeletingUser}
              auditLogs={auditLogs}
              pageLogs={pageLogs}
              logPage={logPage}
              onLogPageChange={setLogPage}
              itemsPerPage={ITEMS_PER_PAGE}
            />
          ) : (
            <TasksView
              tasks={tasks}
              pageTasks={pageTasks}
              filteredCount={filteredTasks.length}
              isAdmin={isAdmin}
              loadingData={loadingData}
              search={search}
              statusFilter={statusFilter}
              taskPage={taskPage}
              itemsPerPage={ITEMS_PER_PAGE}
              onSearchChange={(val) => {
                setSearch(val)
                setTaskPage(1)
              }}
              onStatusFilterChange={(val) => {
                setStatusFilter(val)
                setTaskPage(1)
              }}
              onPageChange={setTaskPage}
              onAddClick={() => setShowAddTask(true)}
              onStatusChange={handleStatusChange}
              onEditTask={setEditingTask}
              onDeleteTask={setDeletingTask}
            />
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
