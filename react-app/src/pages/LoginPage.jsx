import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import { useCursorGlow } from '../hooks'

const EYE_OPEN = (
  <>
    <path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </>
)
const EYE_CLOSED = (
  <>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c7 0 10.5 7 10.5 7a13.5 13.5 0 0 1-3.1 3.9M6.6 6.6C3.6 8.5 1.5 12 1.5 12S5 19 12 19a10.7 10.7 0 0 0 4.9-1.2" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </>
)

export default function LoginPage() {
  const glowRef = useRef(null)
  useCursorGlow(glowRef)

  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [remember, setRemember] = useState(false)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    if (!userId.trim() || !password) {
      setNote('Enter your User ID and password to continue.')
      return
    }
    setSubmitting(true)
    setNote('')
    setTimeout(() => {
      setSubmitting(false)
      navigate('/dashboard')
    }, 900)
  }

  return (
    <div className="pg-auth pg-login">
      <div className="blob-field" aria-hidden="true">
        <div className="blob-shape blob-a"></div>
        <div className="blob-shape blob-b"></div>
      </div>
      <div className="page-glow" ref={glowRef}></div>

      <div className="page">
        <div className="top-bar">
          <Link className="brand" to="/">ScheduNova</Link>
          <Link className="back-link" to="/">Back to Home</Link>
        </div>

        <main className="auth-wrap">
          <div className="auth-card glass">
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-sub">Log in to keep your schedule moving.</p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label className="field-label" htmlFor="user-id">User ID</label>
                <div className="field-input">
                  <input
                    id="user-id"
                    name="userid"
                    type="text"
                    autoComplete="username"
                    placeholder="you@schedunova.com"
                    required
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="password">Password</label>
                <div className="field-input">
                  <input
                    id="password"
                    name="password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="toggle-pass"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    aria-pressed={showPw}
                    onClick={() => setShowPw((v) => !v)}
                  >
                    <svg viewBox="0 0 24 24">{showPw ? EYE_CLOSED : EYE_OPEN}</svg>
                  </button>
                </div>
              </div>

              <div className="field-row">
                <label className="remember">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  Remember me
                </label>
                <a className="forgot" href="#">Forgot password?</a>
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Logging In…' : 'Login'}
              </button>
              <p className={`form-note${note ? ' show' : ''}`} role="status" aria-live="polite">
                {note}
              </p>
            </form>

            <p className="auth-switch">New to ScheduNova? <Link to="/signup">Sign up</Link></p>
          </div>
        </main>

        <SiteFooter />
      </div>
    </div>
  )
}
