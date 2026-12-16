import Pagination from '../../components/pagination/Pagination'

const TASK_ICONS = {
  total: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10H7v-2h10v2zm0-4H7V7h10v2zm-4 8H7v-2h6v2z',
  todo: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm.5 5v5.25l4.5 2.67-.75 1.23L11 13V7h1.5z',
  progress: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  completed: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9z',
  search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
}

function TaskIcon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={TASK_ICONS[name]} />
    </svg>
  )
}

function TasksView({
  tasks,
  pageTasks,
  filteredCount,
  isAdmin,
  loadingData,
  search,
  statusFilter,
  taskPage,
  itemsPerPage,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onAddClick,
  onStatusChange,
  onEditTask,
  onDeleteTask,
}) {
  const summaryCards = [
    { label: 'Total Tasks', count: tasks.length, type: 'total' },
    { label: 'To Do', count: tasks.filter((t) => t.status === 'To Do').length, type: 'todo' },
    { label: 'In Progress', count: tasks.filter((t) => t.status === 'In Progress').length, type: 'progress' },
    { label: 'Completed', count: tasks.filter((t) => t.status === 'Completed').length, type: 'completed' },
  ]

  return (
    <>
      <section className="summary-grid">
        {summaryCards.map((card) => (
          <div key={card.label} className={`summary-card summary-card--${card.type}`}>
            <div>
              <p className="summary-label">{card.label}</p>
              <p className="summary-count">{card.count}</p>
            </div>
            <span className={`summary-icon summary-icon--${card.type}`}>
              <TaskIcon name={card.type} size={22} />
            </span>
          </div>
        ))}
      </section>

      <div className="toolbar">
        <div className="toolbar-filters">
          <div className="search-box">
            <span className="search-icon">
              <TaskIcon name="search" size={16} />
            </span>
            <input
              type="text"
              className="search-input"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <button type="button" className="primary-btn" onClick={onAddClick}>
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
                        onChange={(e) => onStatusChange(task.id, e.target.value)}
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
                        <button type="button" className="edit-btn" onClick={() => onEditTask(task)}>
                          <TaskIcon name="edit" size={14} /> Edit
                        </button>
                        <button type="button" className="delete-btn" onClick={() => onDeleteTask(task)}>
                          <TaskIcon name="trash" size={14} /> Delete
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
          totalItems={filteredCount}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
        />
      </div>
    </>
  )
}

export default TasksView
