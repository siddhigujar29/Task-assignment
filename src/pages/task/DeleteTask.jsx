function DeleteTask({ task, onConfirm, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal-box modal-box--small">
        <div className="modal-header">
          <h2>Delete Task</h2>
          <button type="button" className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <p className="confirm-text">
          Are you sure you want to delete{' '}
          <strong>&ldquo;{task.title}&rdquo;</strong>? This action cannot be
          undone.
        </p>

        <div className="modal-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="danger-btn"
            onClick={() => onConfirm(task.id)}
          >
            Delete Task
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteTask
