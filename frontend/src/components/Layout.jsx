import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../services/AuthContext'
import { useState } from 'react'

const NAV = [
  { to: '/dashboard', label: 'Dashboard',     icon: '📊' },
  { to: '/records',   label: 'Health Records', icon: '📋' },
  { to: '/analytics', label: 'Analytics',      icon: '📈' },
  { to: '/audit-log', label: 'Audit Log',      icon: '🛡️', adminOnly: true },
]

export default function Layout() {
  const { user, logoutUser } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => { logoutUser(); navigate('/login') }

  return (
    <div className="flex h-screen overflow-hidden bg-[#F0F4F8]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 flex-col flex-shrink-0 bg-navy-800 text-white">
        <div className="px-5 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-mint flex items-center justify-center text-white text-lg">🏥</div>
            <div>
              <p className="font-display text-base leading-tight">Tool-86</p>
              <p className="text-navy-200 text-[10px] tracking-widest uppercase">Health Score</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV.filter(n => !n.adminOnly || user?.role === 'ADMIN').map(n => (
            <NavLink key={n.to} to={n.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span>{n.icon}</span>{n.label}
            </NavLink>
          ))}
          <div className="pt-4">
            <NavLink to="/records/new"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span>➕</span>New Record
            </NavLink>
          </div>
        </nav>
        <div className="px-3 py-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-mint flex items-center justify-center text-white text-sm font-bold">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user?.username}</p>
              <p className="text-[10px] text-navy-200 uppercase tracking-wider">{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="nav-link w-full text-navy-200">
            <span>🚪</span>Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 flex-shrink-0 bg-white border-b border-navy-50 flex items-center px-6 gap-4">
          <button className="md:hidden text-navy-300" onClick={() => setOpen(!open)}>☰</button>
          <div className="flex-1" />
          <NavLink to="/records/new" className="btn-mint text-xs py-2 px-3">➕ New Record</NavLink>
        </header>
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="relative w-60 bg-navy-800 text-white flex flex-col h-full">
            <div className="px-5 py-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-mint flex items-center justify-center text-lg">🏥</div>
                <p className="font-display text-base">Tool-86</p>
              </div>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-0.5">
              {NAV.filter(n => !n.adminOnly || user?.role === 'ADMIN').map(n => (
                <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  <span>{n.icon}</span>{n.label}
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </div>
  )
}
