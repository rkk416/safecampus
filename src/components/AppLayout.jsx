import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  MapPin,
  Lightbulb,
  LogOut,
  Map,
  Menu,
  X,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Accessibility: close mobile menu when Escape key is pressed
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isMobileNavOpen) {
        setIsMobileNavOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileNavOpen]);

  // Prevent background body scrolling when mobile drawer is open
  useEffect(() => {
    if (isMobileNavOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileNavOpen]);

  // Student Navigation: Campus Atlas is placed prominently as a core companion tool
  const studentLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/atlas', label: 'Campus Atlas', icon: Map },
    { path: '/report', label: 'Report Incident', icon: FilePlus2 },
    { path: '/reports', label: 'My Reports', icon: ClipboardList },
    { path: '/hotspots', label: 'Hotspot Summary', icon: MapPin },
    { path: '/tips', label: 'Safety Tips', icon: Lightbulb },
  ];

  // Security Staff Navigation: Includes operational incident queue and spatial atlas
  const securityLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/atlas', label: 'Campus Atlas', icon: Map },
    { path: '/manage-incidents', label: 'Manage Incidents', icon: ClipboardList },
    { path: '/hotspots', label: 'Hotspot Summary', icon: MapPin },
    { path: '/tips', label: 'Safety Tips', icon: Lightbulb },
  ];

  const links = user.role === 'security' ? securityLinks : studentLinks;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-layout">
      {/* Mobile Drawer Overlay / Backdrop */}
      {isMobileNavOpen && (
        <div
          className="mobile-backdrop"
          onClick={() => setIsMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar (Desktop fixed sidebar & accessible mobile drawer) */}
      <aside
        id="app-sidebar"
        className={`sidebar ${isMobileNavOpen ? 'mobile-open' : ''}`}
        aria-label="Main Navigation"
      >
        <div className="sidebar-brand-wrapper">
          <div className="brand">
            <div className="brand-icon">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h2>SafeCampus</h2>
              <span>Campus Safety Portal</span>
            </div>
          </div>

          {/* Close button inside sidebar for mobile users */}
          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={() => setIsMobileNavOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-nav" aria-label="Campus Menu">
          {links.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/dashboard'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileNavOpen(false)}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-note">
            <ShieldCheck size={19} aria-hidden="true" />
            <div>
              <strong>Your safety matters</strong>
              <p>Working together for a safer campus environment.</p>
            </div>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
            aria-label="Sign out of SafeCampus"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sign Out</span>
          </button>

          <span className="version">SafeCampus v1.0 · Prototype</span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            {/* Hamburger toggle button visible on mobile/tablet */}
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              aria-label={isMobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileNavOpen}
              aria-controls="app-sidebar"
            >
              {isMobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div>
              <span className="breadcrumb">
                SafeCampus / {user.role === 'security' ? 'Security Operations' : 'Student Companion'}
              </span>
              <h3>{user.role === 'security' ? 'Security Portal' : 'Student Portal'}</h3>
            </div>
          </div>

          {/* Clean User Profile & Role Badge */}
          <div className="user-profile">
            <div className="avatar" aria-hidden="true">
              {(user.full_name || user.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <div className="user-meta-row">
                <strong className="user-name">{user.full_name || user.email}</strong>
                <span className={`role-pill role-pill-${user.role}`}>
                  {user.role === 'security' ? 'Security Staff' : 'Student'}
                </span>
              </div>
              <span className="user-email">{user.email}</span>
            </div>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
