import Pagination from '../../components/pagination/Pagination'

const USER_ICONS = {
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
}

function ActionIcon({ name }) {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={USER_ICONS[name]} />
    </svg>
  )
}

function AuditLog({
  mode,
  loadingData,
  users,
  pageUsers,
  userPage,
  onUserPageChange,
  onEditUser,
  onDeleteUser,
  auditLogs,
  pageLogs,
  logPage,
  onLogPageChange,
  itemsPerPage,
}) {
  if (mode === 'Audit Logs') {
    return (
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
          itemsPerPage={itemsPerPage}
          onPageChange={onLogPageChange}
        />
      </div>
    )
  }

  return (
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
                      <button type="button" className="edit-btn" onClick={() => onEditUser(user)}>
                        <ActionIcon name="edit" /> Edit
                      </button>
                      <button type="button" className="delete-btn" onClick={() => onDeleteUser(user)}>
                        <ActionIcon name="trash" /> Delete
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
        itemsPerPage={itemsPerPage}
        onPageChange={onUserPageChange}
      />
    </div>
  )
}

export default AuditLog
