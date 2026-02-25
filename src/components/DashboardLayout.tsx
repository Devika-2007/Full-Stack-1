import { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { profile, signOut } = useAuth();

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-header-content">
          <h1 className="logo">DonateHub</h1>
          <div className="user-info">
            <span className="user-name">{profile?.full_name}</span>
            <span className="user-role">{profile?.role.replace('_', ' ')}</span>
            <button onClick={signOut} className="btn-secondary">
              Sign Out
            </button>
          </div>
        </div>
      </header>
      <main className="dashboard-main">
        {children}
      </main>
    </div>
  );
}
