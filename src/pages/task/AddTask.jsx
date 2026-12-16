import { useState } from 'react'

function getTodayDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function AddTask({ isAdmin, users, currentUserId, onAdd, onClose }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [status, setStatus] = useState('To Do')
  const [dueDate, setDueDate] = useState(getTodayDate)
  const [userId, setUserId] = useState(currentUserId)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!title.trim() || !dueDate) {
      setError('Please enter a task title and due date.')
      return
    }

    setSaving(true)
    try {
      await onAdd({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate,
        userId: isAdmin ? Number(userId) : currentUserId,
      })
    } catch (err) {
      setError(err.message || 'Could not create task.')
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <h2>Add New Task</h2>
          <button type="button" className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        {error && <div className="modal-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="modal-field">
            <label htmlFor="add-title">Title</label>
            <input
              id="add-title"
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="add-desc">Description</label>
            <textarea
              id="add-desc"
              rows="3"
              placeholder="Enter short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="modal-row">
            <div className="modal-field">
              <label htmlFor="add-priority">Priority</label>
              <select
                id="add-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="modal-field">
              <label htmlFor="add-status">Status</label>
              <select
                id="add-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="modal-row">
            <div className="modal-field">
              <label htmlFor="add-date">Due Date</label>
              <input
                id="add-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            {isAdmin && (
              <div className="modal-field">
                <label htmlFor="add-owner">Owner</label>
                <select
                  id="add-owner"
                  value={userId}
                  onChange={(e) => setUserId(Number(e.target.value))}
                >
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddTask
