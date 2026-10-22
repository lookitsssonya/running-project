import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/AuthContext';
import Icon, { IconName } from './Icon';

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS: { path: string; icon: IconName; label: string }[] = [
  { path: '/dashboard', icon: 'dashboard', label: 'Главная' },
  { path: '/run-log',   icon: 'run',       label: 'Тренировки' },
  { path: '/predict',   icon: 'target',    label: 'Прогноз' },
  { path: '/profile',   icon: 'user',      label: 'Профиль' },
];

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Главная',
  '/run-log':   'Тренировки',
  '/predict':   'Прогноз темпа',
  '/profile':   'Профиль',
};

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const currentTitle = PAGE_TITLES[location.pathname] || 'Runwise';
  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-left">
          <div className="app-logo">
            <div className="app-logo-icon">
              <Icon name="lightning" size={16} className="icon-filled" />
            </div>
            <span className="app-logo-text">Runwise</span>
          </div>
          <span className="app-header-divider">|</span>
          <span className="app-header-title">{currentTitle}</span>
        </div>

        <div className="app-header-right">
          <div className="header-avatar" onClick={() => navigate('/profile')}>
            {initial}
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <nav className="bottom-nav">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">
                <Icon name={item.icon} size={22} />
              </span>
              <span className="nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;