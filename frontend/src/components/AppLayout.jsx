import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, CalendarDays, ClipboardList, LayoutDashboard, LogOut, Menu, Moon, Sun, UserRound, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('smartduty_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const navigate = useNavigate();
  const admin = user.role === 'admin';
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('smartduty_theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#101827' : '#f5f8fc');
  }, [theme]);
  const links = admin
    ? [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/employees', label: 'Employees', icon: Users },
      { to: '/admin/duties', label: 'Duty schedules', icon: CalendarDays },
      { to: '/profile', label: 'My profile', icon: UserRound }
    ]
    : [
      { to: '/employee', label: 'My dashboard', icon: LayoutDashboard, end: true },
      { to: '/employee/schedule', label: 'My schedule', icon: ClipboardList },
      { to: '/profile', label: 'My profile', icon: UserRound }
    ];

  function signOut() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      {open && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark">S</div><span>smart<span className="brand-light">duty</span></span><button className="mobile-close" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={20} /></button></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
              <Icon size={19} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-dot" /><strong>{admin ? 'Manage your team' : 'Stay in sync'}</strong><p>{admin ? 'Keep every shift covered and every teammate informed.' : 'Your schedule is always up to date.'}</p></div>
          <button className="nav-link signout" onClick={signOut}><LogOut size={18} /><span>Sign out</span></button>
          <div className="sidebar-user">
            <div className="avatar">{user.name?.slice(0, 1).toUpperCase()}</div>
            <div className="sidebar-user-copy"><strong>{user.name}</strong><span>{admin ? 'Administrator' : user.employeeId}</span></div>
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
          <div className="breadcrumb">Workspace <span>/</span> <b>{admin ? 'Administration' : 'My workspace'}</b></div>
          <div className="topbar-right">
            <span className="today-label">{new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span>
            <button className="icon-button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="icon-button" aria-label="Notifications"><Bell size={18} /></button>
            <div className="avatar avatar-small">{user.name?.slice(0, 1).toUpperCase()}</div>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
