import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === '/';

  const handleSectionNav = (sectionId) => {
    setMenuOpen(false);
    if (!isLanding) {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <BrandLogo />
        </Link>

        <nav className="navbar-links" aria-label="Primary navigation">
          <button type="button" className="navbar-link-btn" onClick={() => handleSectionNav('features')}>
            Features
          </button>
          <button type="button" className="navbar-link-btn" onClick={() => handleSectionNav('how-it-works')}>
            How It Works
          </button>
          <button type="button" className="navbar-link-btn" onClick={() => handleSectionNav('categories')}>
            Categories
          </button>
        </nav>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="btn btn-primary btn-sm"
              >
                {isAdmin ? 'Admin Console' : 'Dashboard'}
                <ArrowRight size={15} />
              </Link>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
                <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="navbar-mobile-drawer">
          <button type="button" className="navbar-mobile-link" onClick={() => handleSectionNav('features')}>
            Features
          </button>
          <button type="button" className="navbar-mobile-link" onClick={() => handleSectionNav('how-it-works')}>
            How It Works
          </button>
          <button type="button" className="navbar-mobile-link" onClick={() => handleSectionNav('categories')}>
            Categories
          </button>
          <div className="navbar-mobile-cta">
            {isAuthenticated ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="btn btn-primary"
                  onClick={() => setMenuOpen(false)}
                >
                  {isAdmin ? 'Admin Console' : 'Dashboard'}
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                    navigate('/');
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary" onClick={() => setMenuOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
