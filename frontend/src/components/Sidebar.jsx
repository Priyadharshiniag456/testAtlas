import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  BookOpen,
  BarChart3,
  UserCircle,
  LogOut,
  ShieldCheck,
  UtensilsCrossed,
  PlusCircle,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const USER_NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/explore', label: 'Explore Foods', icon: Compass },
  { to: '/journal', label: 'My Food Journal', icon: BookOpen },
  { to: '/insights', label: 'Nutrition Insights', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: ShieldCheck, end: true },
  { to: '/admin/foods', label: 'Manage Foods', icon: UtensilsCrossed },
  { to: '/admin/add-food', label: 'Add Food', icon: PlusCircle },
];

export default function Sidebar({ variant = 'user', isOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const items = variant === 'admin' ? ADMIN_NAV_ITEMS : USER_NAV_ITEMS;
  const displayName = user?.name || user?.email?.split('@')[0] || 'Member';

  const handleLogout = () => {
    logout();
    if (onClose) onClose();
    navigate('/login');
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Sidebar navigation">
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <NavLink to="/" onClick={onClose}>
              <BrandLogo dark size="sm" />
            </NavLink>
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation sidebar"
            >
              <X size={20} />
            </button>
          </div>

          <div className="sidebar-role-pill">
            <span className="sidebar-role-dot" />
            <span>{variant === 'admin' ? 'Admin Console' : 'Wellness Member'}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
              >
                <Icon size={19} strokeWidth={2} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user-card">
            <div className="sidebar-user-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-meta">
              <p className="sidebar-user-name">{displayName}</p>
              <p className="sidebar-user-email">{user?.email}</p>
            </div>
          </div>

          <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
