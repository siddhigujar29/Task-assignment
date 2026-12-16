import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import '../../css/SignUp.css'

function SignUp() {
  const navigate = useNavigate()
  const { signUp } = useAuth()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all required fields.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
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
      const res = await signUp({
        name: fullName.trim(),
        email: email.trim(),
        password,
        confirm_password: confirmPassword,
      })
      setSuccess(res.message || 'Account created successfully!')
      setFullName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setTimeout(() => {
        navigate('/signin', { state: { message: 'Account created! Please sign in.' } })
      }, 1000)
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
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
            <h2>Plan and track every task.</h2>
            <p>Create your account to organize work and stay on schedule.</p>
          </div>

          <div className="task-box">
            <p className="task-box-title">Today&apos;s Workspace</p>
            <div className="task-item">
              <span>Create account</span>
              <span className="badge-done">Ready</span>
            </div>
            <div className="task-item">
              <span>Start task board</span>
              <span className="badge-active">In Progress</span>
            </div>
          </div>
        </div>

        <div className="auth-form-box">
          <h1>Sign Up</h1>
          <p className="auth-subtitle">Create a new TaskFlow account.</p>

          {error && <div className="msg-error">{error}</div>}
          {success && <div className="msg-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="signup-name">Full Name</label>
              <input
                id="signup-name"
                type="text"
                className="input-field"
                placeholder="Enter Your Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label htmlFor="signup-email">Email Address</label>
              <input
                id="signup-email"
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label htmlFor="signup-password">Password</label>
              <div className="password-box">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-field password-field"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="signup-confirm">Confirm Password</label>
              <div className="password-box">
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  className="input-field password-field"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="toggle-btn"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="signup-role">Role</label>
              <div className="role-box">
                <input
                  id="signup-role"
                  type="text"
                  className="input-field"
                  value="User"
                  readOnly
                  disabled
                />
                <span className="role-tag">Default</span>
              </div>
            </div>
            <p className="role-hint">
              Default role is User (assigned securely by backend).
            </p>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          <p className="switch-text">
            Already have an account?{' '}
            <Link to="/signin" className="switch-link">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default SignUp
