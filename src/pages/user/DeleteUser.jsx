function DeleteUser({ user, isCurrentUser, onConfirm, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal-box modal-box--small">
        <div className="modal-header">
          <h2>Delete User</h2>
          <button type="button" className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        {isCurrentUser ? (
          <p className="confirm-text">
            You cannot delete the currently signed-in account (
            <strong>{user.name}</strong>).
          </p>
        ) : (
          <p className="confirm-text">
            Are you sure you want to remove <strong>{user.name}</strong> (
            {user.email})?
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Cancel
          </button>
          {!isCurrentUser && (
            <button
              type="button"
              className="danger-btn"
              onClick={() => onConfirm(user.id)}
            >
              Delete User
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default DeleteUser
