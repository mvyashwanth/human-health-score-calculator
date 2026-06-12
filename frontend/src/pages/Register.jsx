import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../services/AuthContext'
import { authRegister } from '../services/api'

export default function Register() {
  const [form, setForm]     = useState({ username: '', email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const { loginUser } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const res = await authRegister(form)
      loginUser(res.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#709dca]">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl text-red-800">Human Health Score Calculator</h1>
        </div>
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F0F4F8]">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🏥</div>
          <h1 className="font-display text-2xl text-navy-800">Register</h1>
        </div>
        <div className="card">
          <h2 className="font-display text-2xl text-navy-800 mb-1">Create account</h2>
          <p className="text-navy-200 text-sm mb-6">Join Tool-86 today</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
            <div>
              <label className="input-label">Username</label>
              <input className="input" type="text" placeholder="Min 3 characters"
                value={form.username} onChange={e => setForm(f => ({...f, username: e.target.value}))} required minLength={3} autoFocus />
            </div>
            <div>
              <label className="input-label">Email</label>
              <input className="input" type="email" placeholder="your@email.com"
                value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
            </div>
            <div>
              <label className="input-label">Password</label>
              <input className="input" type="password" placeholder="Min 6 characters"
                value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} required minLength={6} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Creating…</> : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-navy-200 mt-5">
            Already have an account? <Link to="/login" className="text-mint font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
    </div>
    </div>
  )
}
