function LogoutConfirmModal({ onConfirm, onClose, loading = false }) {
  return (
    <div className="modal-overlay">
      <div className="modal-box modal-box--small">
        <div className="modal-header">
          <h2>Confirm Logout</h2>
          <button type="button" className="close-btn" onClick={onClose} disabled={loading}>
            ×
          </button>
        </div>

        <p className="confirm-text">
          Are you sure you want to log out of your TaskFlow account?
        </p>

        <div className="modal-actions">
          <button type="button" className="secondary-btn" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="danger-btn" onClick={onConfirm} disabled={loading}>
            {loading ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default LogoutConfirmModal
