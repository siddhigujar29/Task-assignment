import { useState } from 'react'

function EditUser({ user, onSave, onClose }) {
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [role, setRole] = useState(user.role)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.')
      return
    }

    onSave({
      ...user,
      name: name.trim(),
      email: email.trim(),
      role,
    })
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box modal-box--small">
        <div className="modal-header">
          <h2>Edit User</h2>
          <button type="button" className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        {error && <div className="modal-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="modal-field">
            <label htmlFor="user-name">Full Name</label>
            <input
              id="user-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="user-email">Email Address</label>
            <input
              id="user-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="modal-field">
            <label htmlFor="user-role">Role</label>
            <select
              id="user-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="User">User</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              Save User
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditUser
