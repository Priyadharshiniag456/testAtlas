import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <BrandLogo dark />
          <p className="footer-tagline">
            Intentional daily nourishment, transparent macro intelligence, and mindful food journaling — crafted for modern wellness.
          </p>
        </div>

        <div className="footer-col">
          <h4>Platform</h4>
          <ul>
            <li><Link to="/register">Create Account</Link></li>
            <li><Link to="/login">Member Login</Link></li>
            <li><Link to="/dashboard">User Dashboard</Link></li>
            <li><Link to="/explore">Explore Foods</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Food Categories</h4>
          <ul>
            <li><Link to="/explore?category=Fruits">Fresh Fruits</Link></li>
            <li><Link to="/explore?category=Indian%20Dishes">Indian Dishes</Link></li>
            <li><Link to="/explore?category=Grains">Whole Grains</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Tracking Tools</h4>
          <ul>
            <li><Link to="/journal">My Food Journal</Link></li>
            <li><Link to="/insights">Nutrition Insights</Link></li>
            <li><Link to="/profile">Member Profile</Link></li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {year} Nutrify Wellness Platform. All rights reserved.</span>
        <span className="footer-meta">Powered by Express.js &amp; MongoDB Nutrition API</span>
      </div>
    </footer>
  );
}
