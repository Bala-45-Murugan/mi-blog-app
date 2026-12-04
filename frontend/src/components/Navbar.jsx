import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  LayoutDashboard,
  PenTool,
  Compass,
  Settings,
  LogOut,
  ShieldCheck,
  LogIn,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    const wasAdmin = isAdmin;
    navigate('/logout', { state: { fromAdmin: wasAdmin } });
  };

  return (
    <header className="mi-navbar">
      <div className="mi-navbar-inner">
        <Link
          to={isAuthenticated ? (isAdmin ? '/admin/dashboard' : '/dashboard') : '/login'}
          className="brand-mark"
        >
          <div className="brand-crest">
            <Flame size={22} color="#FFE285" strokeWidth={2.3} />
          </div>
          <div>
            <div
              className="font-display"
              style={{
                fontSize: '1.22rem',
                fontWeight: 800,
                letterSpacing: '0.02em',
                color: '#FFF5D6',
                lineHeight: 1.1
              }}
            >
              PALTAN <span style={{ color: '#F2C94C' }}>INK</span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#8EB0EA', fontWeight: 600 }}>
              BLUE &amp; GOLD EDITORIAL ARENA
            </div>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {!isAuthenticated ? (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                <LogIn size={16} /> Login
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                <UserPlus size={16} /> Sign Up
              </NavLink>
              <NavLink
                to="/admin/login"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                <ShieldCheck size={16} color="#F2C94C" /> Admin Portal
              </NavLink>
            </>
          ) : isAdmin ? (
            <>
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                <ShieldCheck size={16} color="#F2C94C" /> Admin Command Center
              </NavLink>
              <div
                className="badge badge-gold"
                style={{ padding: '7px 12px', textTransform: 'none' }}
              >
                @{user.username} · ADMIN
              </div>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="btn btn-outline-gold btn-sm"
              >
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                <LayoutDashboard size={16} /> My Dashboard
              </NavLink>
              <NavLink
                to="/create"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                <PenTool size={16} /> Create Blog
              </NavLink>
              <NavLink
                to="/other-blogs"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                <Compass size={16} /> Other Blogs
              </NavLink>
              <NavLink
                to="/settings"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                <Settings size={16} /> Settings
              </NavLink>
              <div
                className="badge badge-blue"
                style={{ padding: '7px 12px', textTransform: 'none' }}
              >
                @{user.username}
              </div>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="btn btn-outline-gold btn-sm"
              >
                <LogOut size={15} /> Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
