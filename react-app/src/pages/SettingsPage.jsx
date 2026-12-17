import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'

function Switch({ defaultChecked = false }) {
  const [checked, setChecked] = useState(defaultChecked)
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
      <span className="switch-track"></span>
    </label>
  )
}

export default function SettingsPage() {
  const navigate = useNavigate()
  const [note, setNote] = useState('')

  function handleLogoutAll() {
    const ok = window.confirm('Sign out of ScheduNova on all devices?')
    if (ok) navigate('/login')
  }

  function handleDelete() {
    const ok = window.confirm('This permanently deletes your ScheduNova account and schedule. This cannot be undone. Continue?')
    if (ok) setNote('Account deletion is not available in this preview.')
  }

  return (
    <div className="pg-settings">
      <div className="blob-field" aria-hidden="true">
        <div className="blob-shape blob-a"></div>
        <div className="blob-shape blob-b"></div>
      </div>

      <div className="page">
        <nav id="nav">
          <Link className="brand" to="/">ScheduNova</Link>
          <Link className="back-link" to="/dashboard">Back to Dashboard</Link>
        </nav>

        <main className="settings-main">
          <div className="settings-header">
            <h1 className="settings-title">Settings</h1>
            <p className="settings-sub">Manage your account, preferences, and sessions.</p>
          </div>

          <div className="settings-col">
            <section className="settings-card glass">
              <h2 className="card-title">Account</h2>
              <div className="field-row">
                <div>
                  <div className="field-label">User ID</div>
                  <div className="field-hint">Used to sign in to ScheduNova</div>
                </div>
                <span className="field-value">alex.morgan</span>
              </div>
              <div className="field-row">
                <div>
                  <div className="field-label">Email</div>
                  <div className="field-hint">Used for reminders and account recovery</div>
                </div>
                <span className="field-value">alex.morgan@email.com</span>
              </div>
            </section>

            <section className="settings-card glass">
              <h2 className="card-title">Preferences</h2>
              <div className="field-row">
                <div>
                  <div className="field-label">Email notifications</div>
                  <div className="field-hint">Daily schedule summary each morning</div>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="field-row">
                <div>
                  <div className="field-label">Push reminders</div>
                  <div className="field-hint">Alerts ten minutes before each task</div>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="field-row">
                <div>
                  <div className="field-label">Voice responses from Nova</div>
                  <div className="field-hint">Nova replies out loud, not just on screen</div>
                </div>
                <Switch />
              </div>
            </section>

            <section className="settings-card glass">
              <h2 className="card-title">Session</h2>
              <p className="field-hint" style={{ marginTop: '.3rem' }}>Signed in on this device since today.</p>
              <div className="session-actions">
                <Link className="btn-primary" to="/login">Log Out</Link>
                <button type="button" className="btn-outline" onClick={handleLogoutAll}>Sign Out of All Devices</button>
              </div>
            </section>

            <section className="settings-card glass">
              <h2 className="card-title danger">Danger Zone</h2>
              <div className="danger-row">
                <div>
                  <div className="field-label">Delete account</div>
                  <div className="field-hint">Permanently removes your schedule, preferences, and account data.</div>
                </div>
                <button type="button" className="btn-danger-text" onClick={handleDelete}>Delete Account</button>
              </div>
            </section>

            <p className="status-note">{note}</p>
          </div>
        </main>

        <SiteFooter />
      </div>
    </div>
  )
}
