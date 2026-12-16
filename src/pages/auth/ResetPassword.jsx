import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authApi } from '../../services/api'
import '../../css/SignIn.css'

function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [token, setToken] = useState(searchParams.get('token') || '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!token.trim()) {
      setError('Reset token is required.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Password and Confirm Password must match.')
      return
    }

    setLoading(true)
    try {
      const res = await authApi.resetPassword({
        token: token.trim(),
        password,
        confirm_password: confirmPassword,
      })
      setSuccess(res.message || 'Password reset successfully.')
      setTimeout(() => {
        navigate('/signin', { state: { message: 'Password updated! Please sign in.' } })
      }, 1000)
    } catch (err) {
      setError(err.message || 'Could not reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-visual">
          <div>
            <div className="auth-brand">
              <span className="brand-mark">TF</span>
              <span>TaskFlow</span>
            </div>
            <h2>Choose a new password.</h2>
            <p>Your existing sessions will be signed out once your password changes.</p>
          </div>
        </div>

        <div className="auth-form-box">
          <h1>Reset Password</h1>
          <p className="auth-subtitle">Enter your reset token and new password.</p>

          {error && <div className="msg-error">{error}</div>}
          {success && <div className="msg-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="reset-token">Reset Token</label>
              <input
                id="reset-token"
                type="text"
                className="input-field"
                placeholder="Paste reset token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label htmlFor="reset-password">New Password</label>
              <input
                id="reset-password"
                type="password"
                className="input-field"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label htmlFor="reset-confirm">Confirm New Password</label>
              <input
                id="reset-confirm"
                type="password"
                className="input-field"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>

          <p className="switch-text">
            Back to{' '}
            <Link to="/signin" className="switch-link">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
