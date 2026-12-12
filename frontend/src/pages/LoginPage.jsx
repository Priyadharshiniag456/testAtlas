import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ArrowRight, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import { extractErrorMessage, loginUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './AuthPages.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithToken } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await loginUser({
        email: email.trim(),
        password,
      });

      // Backend returns HTTP 200 with { message: "User Not Found" } or { message: "Incorrect Password" } without Token
      if (!data?.Token) {
        const msg = data?.message || 'Login failed. Please check your credentials.';
        setServerError(msg);
        showToast(msg, 'error');
        return;
      }

      const authenticatedUser = loginWithToken(data.Token, data.user);
      showToast(data.message || 'Welcome back to Nutrify!', 'success');

      const redirectTarget = location.state?.from?.pathname;
      if (authenticatedUser.role === 'admin') {
        navigate(redirectTarget && redirectTarget.startsWith('/admin') ? redirectTarget : '/admin', {
          replace: true,
        });
      } else {
        navigate(redirectTarget && !redirectTarget.startsWith('/admin') ? redirectTarget : '/dashboard', {
          replace: true,
        });
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to log in. Please try again.');
      setServerError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar />
      <main className="auth-container container">
        <div className="auth-shell card">
          <aside className="auth-visual-panel">
            <img
              src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80"
              alt="Fresh green salad and wholesome ingredients"
              className="auth-visual-img"
            />
            <div className="auth-visual-overlay">
              <span className="auth-visual-tag">
                <Sparkles size={14} /> Welcome Back
              </span>
              <h2>Your daily nutrition sanctuary awaits.</h2>
              <p>
                Pick up right where you left off with today’s food journal, macro progress ring, and curated food insights.
              </p>
            </div>
          </aside>

          <section className="auth-form-panel auth-form-panel-centered">
            <div className="auth-form-head">
              <span className="auth-kicker">Member Sign In</span>
              <h1>Login to Nutrify</h1>
              <p>Enter your email and password to access your dashboard.</p>
            </div>

            {serverError && <div className="alert alert-error">{serverError}</div>}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label className="form-label" htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  className={`form-input ${errors.email ? 'has-error' : ''}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="login-password">Password</label>
                <div className="password-input-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input ${errors.password ? 'has-error' : ''}`}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                    }}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <button type="submit" className="btn btn-primary btn-lg auth-submit-btn" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="btn-inline-spinner" aria-hidden="true" />
                    Signing In...
                  </>
                ) : (
                  <>
                    <LogIn size={18} />
                    Sign In
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <p className="auth-switch-text">
              New to Nutrify? <Link to="/register">Create a free account</Link>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
