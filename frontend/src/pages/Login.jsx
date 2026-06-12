import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../services/AuthContext'
import { authLogin } from '../services/api'

export default function Login() {
  const [form,    setForm]    = useState({ username: '', password: '' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const { loginUser } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const res = await authLogin(form)
      loginUser(res.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username or password.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left branding */}
      <div className="hidden lg:flex w-1/2 bg-navy-800 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute w-96 h-96 rounded-full border border-white/5 top-[-80px] left-[-80px]" />
        <div className="absolute w-48 h-48 rounded-full bg-mint/10 bottom-20 left-20" />
        <div className="relative z-10 text-center max-w-sm">
          <div className="w-20 h-20 rounded-2xl bg-mint flex items-center justify-center mx-auto mb-6 text-4xl">🏥</div>
          <h1 className="font-display text-5xl text-white mb-4">Login</h1>
          <p className="text-navy-200 text-sm leading-relaxed">AI-powered health score calculator. Enter health metrics and get an instant AI-powered assessment.</p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[['30+','Records'],['AI','Powered'],['Real-time','Scoring']].map(([v,l]) => (
              <div key={l} className="bg-white/5 rounded-2xl p-4">
                <p className="font-display text-2xl text-mint">{v}</p>
                <p className="text-navy-200 text-xs mt-1">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-[#F0F4F8]">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="lg:hidden text-center mb-8">
            <div className="text-5xl mb-2">🏥</div>
            <h1 className="font-display text-2xl text-navy-800">Tool-86</h1>
          </div>
          <div className="card">
            <h2 className="font-display text-2xl text-navy-800 mb-1">Welcome back</h2>
            <p className="text-navy-200 text-sm mb-6">Sign in to your account</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{error}</div>}
              <div>
                <label className="input-label">Username</label>
                <input className="input" type="text" placeholder="Enter username"
                  value={form.username} onChange={e => setForm(f => ({...f, username: e.target.value}))} required autoFocus />
              </div>
              <div>
                <label className="input-label">Password</label>
                
                <input className="input" type="password" placeholder="Enter password"
                  value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} required />
                  <Link to="/forgot-password" className="text-mint font-medium hover:underline">Forgot Password?</Link>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
                {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Signing in…</> : 'Sign In'}
              </button>
            </form>
            <p className="text-center text-sm text-navy-200 mt-5">
              No account? <Link to="/register" className="text-mint font-medium hover:underline">Register</Link>
            </p>
          </div>
          <div className="mt-4 card-sm text-center">
            <p className="text-xs text-navy-200 mb-1">Demo credentials</p>
            <p className="font-mono text-xs text-navy-700">
              <span className="bg-navy-50 px-2 py-0.5 rounded">admin</span> / <span className="bg-navy-50 px-2 py-0.5 rounded">Admin@123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
