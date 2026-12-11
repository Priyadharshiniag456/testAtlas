import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, UserPlus, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import { extractErrorMessage, registerUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './AuthPages.css';
import API from '../api/axiosConfig';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { cacheRegisteredProfile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    age: '',
    email: '',
    password: '',
    height: '',
    weight: '',
    role: 'user',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  API.post("/api/users/register", userData);
  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 3) {
      next.name = 'Name must be at least 3 characters.';
    }
    const ageNum = Number(form.age);
    if (!form.age || Number.isNaN(ageNum) || ageNum < 16) {
      next.age = 'Age must be at least 16.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.password || form.password.length < 8) {
      next.password = 'Password must contain at least 8 characters.';
    }
    const heightNum = Number(form.height);
    if (!form.height || Number.isNaN(heightNum) || heightNum <= 0) {
      next.height = 'Please enter your height in cm.';
    }
    const weightNum = Number(form.weight);
    if (!form.weight || Number.isNaN(weightNum) || weightNum <= 0) {
      next.weight = 'Please enter your weight in kg.';
    }
    if (!['user', 'admin'].includes(form.role)) {
      next.role = 'Please select a valid role.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      age: Number(form.age),
      email: form.email.trim(),
      password: form.password,
      height: Number(form.height),
      weight: Number(form.weight),
      role: form.role,
    };

    setSubmitting(true);
    try {
      const res = await registerUser(payload);
      cacheRegisteredProfile(payload);
      showToast(res?.message || 'Registration successful! Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      const msg = extractErrorMessage(
        err,
        'Registration failed. That email may already be registered.'
      );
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
              src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80"
              alt="Fresh botanical salad bowl"
              className="auth-visual-img"
            />
            <div className="auth-visual-overlay">
              <span className="auth-visual-tag">
                <Sparkles size={14} /> Begin Your Ritual
              </span>
              <h2>Craft a healthier rhythm, one meal at a time.</h2>
              <p>
                Track macro balance, revisit any date in your diary, and explore nutrient-rich dishes with real portion math.
              </p>
            </div>
          </aside>

          <section className="auth-form-panel">
            <div className="auth-form-head">
              <span className="auth-kicker">Create Account</span>
              <h1>Join Nutrify</h1>
              <p>Enter your details below to register your wellness profile.</p>
            </div>

            {serverError && <div className="alert alert-error">{serverError}</div>}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="auth-grid-two">
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-name">Full Name</label>
                  <input
                    id="reg-name"
                    name="name"
                    type="text"
                    className={`form-input ${errors.name ? 'has-error' : ''}`}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Aarav Mehta"
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="reg-age">Age (min 16)</label>
                  <input
                    id="reg-age"
                    name="age"
                    type="number"
                    min="16"
                    className={`form-input ${errors.age ? 'has-error' : ''}`}
                    value={form.age}
                    onChange={handleChange}
                    placeholder="24"
                  />
                  {errors.age && <span className="form-error">{errors.age}</span>}
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-email">Email Address</label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  className={`form-input ${errors.email ? 'has-error' : ''}`}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-password">Password (min 8 chars)</label>
                <div className="password-input-wrap">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input ${errors.password ? 'has-error' : ''}`}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="At least 8 characters"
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

              <div className="auth-grid-three">
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-height">Height (cm)</label>
                  <input
                    id="reg-height"
                    name="height"
                    type="number"
                    min="1"
                    step="any"
                    className={`form-input ${errors.height ? 'has-error' : ''}`}
                    value={form.height}
                    onChange={handleChange}
                    placeholder="170"
                  />
                  {errors.height && <span className="form-error">{errors.height}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="reg-weight">Weight (kg)</label>
                  <input
                    id="reg-weight"
                    name="weight"
                    type="number"
                    min="1"
                    step="any"
                    className={`form-input ${errors.weight ? 'has-error' : ''}`}
                    value={form.weight}
                    onChange={handleChange}
                    placeholder="65"
                  />
                  {errors.weight && <span className="form-error">{errors.weight}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="reg-role">Role</label>
                  <select
                    id="reg-role"
                    name="role"
                    className={`form-select ${errors.role ? 'has-error' : ''}`}
                    value={form.role}
                    onChange={handleChange}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  {errors.role && <span className="form-error">{errors.role}</span>}
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg auth-submit-btn" disabled={submitting}>
                <UserPlus size={18} />
                {submitting ? 'Creating Your Account...' : 'Create Account'}
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>

            <p className="auth-switch-text">
              Already have an account? <Link to="/login">Sign in here</Link>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
