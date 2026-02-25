import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { register } from '../lib/auth.js'

function defaultRouteFor(role) {
  if (role === 'admin') return '/admin'
  if (role === 'farmer') return '/farmer'
  return '/marketplace'
}

export function RegisterPage() {
  const navigate = useNavigate()

  const [role, setRole] = useState('buyer')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user = register({ role, name, email, password })
      navigate(defaultRouteFor(user.role), { replace: true })
    } catch (err) {
      setError(err?.message || 'Registration failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <div className="pageHead">
        <div className="h2">Create account</div>
        <div className="muted">
          Choose a role. You can log out and create another demo account anytime.
        </div>
      </div>

      <div className="card formCard">
        <form className="stack" onSubmit={onSubmit}>
          <div className="grid grid--2">
            <label className="field">
              <span className="field__label">Role</span>
              <select
                className="input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="buyer">Buyer</option>
                <option value="farmer">Farmer</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="field">
              <span className="field__label">Name</span>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name / organization"
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Email</span>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Password</span>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choose a password"
                required
              />
            </label>
          </div>

          {error ? <div className="alert alert--error">{error}</div> : null}

          <button className="btn" disabled={busy}>
            {busy ? 'Creating…' : 'Create account'}
          </button>

          <div className="muted tiny">
            Note: this is a demo app. Credentials are stored in your browser
            localStorage (not secure).
          </div>
        </form>
      </div>
    </div>
  )
}

