import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '../../services/api'
import '../../css/SignIn.css'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setResetToken('')

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    setLoading(true)
    try {
      const res = await authApi.forgotPassword(email.trim())
      setSuccess(res.message)
      if (res.data?.resetToken) {
        setResetToken(res.data.resetToken)
      }
    } catch (err) {
      setError(err.message || 'Could not process request.')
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
            <h2>Reset your password safely.</h2>
            <p>Enter your account email to generate a short-lived reset token.</p>
          </div>
        </div>

        <div className="auth-form-box">
          <h1>Forgot Password</h1>
          <p className="auth-subtitle">We&apos;ll prepare a password reset link for your account.</p>

          {error && <div className="msg-error">{error}</div>}
          {success && <div className="msg-success">{success}</div>}

          {resetToken && (
            <div className="msg-success">
              Dev Reset Token: <code>{resetToken}</code>{' '}
              <Link to={`/reset-password?token=${encodeURIComponent(resetToken)}`} className="switch-link">
                Reset Password Now
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="forgot-email">Email Address</label>
              <input
                id="forgot-email"
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Sending...' : 'Request Reset'}
            </button>
          </form>

          <p className="switch-text">
            Remembered your password?{' '}
            <Link to="/signin" className="switch-link">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
