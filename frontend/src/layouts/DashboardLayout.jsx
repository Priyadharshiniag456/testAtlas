import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import './DashboardLayout.css';

export default function DashboardLayout({
  variant = 'user',
  title,
  subtitle,
  actions,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dash-shell">
      <Sidebar
        variant={variant}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="dash-main">
        <div className="dash-content">
          <DashboardHeader
            title={title}
            subtitle={subtitle}
            onMenuOpen={() => setSidebarOpen(true)}
            actions={actions}
          />
          {children}
        </div>
      </main>
    </div>
  );
}
