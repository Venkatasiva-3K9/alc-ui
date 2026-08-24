import React from 'react';
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import SaleEntryPage from './pages/SaleEntryPage';
import SalesListPage from './pages/SalesListPage';
import './styles/app.css';
import { NotificationProvider } from './context';

function Sidebar() {
  // Reports and Settings are intentionally hidden for now.
  const items = [
    { label: 'Dashboard', icon: '⌂', path: '/' },
    { label: 'New Sale', icon: '+', path: '/sales/new' },
    { label: 'Sales List', icon: '☷', path: '/sales' }
  ];

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav" aria-label="Main navigation">
        {items.map(item => (
          <NavLink
            key={item.label}
            to={item.path}
            end={true}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-lemon-art" aria-hidden="true">
        <span className="lemon lemon-a">🍋</span>
        <span className="leaf leaf-a">🌿</span>
        <span className="lemon lemon-b">🍋</span>
      </div>
    </aside>
  );
}

function AppShell({ children }) {
  return (
    <div className="app-shell">
      <TopBar />
      <div className="workspace">
        <Sidebar />
        <main className="main-content">{children}</main>
      </div>
      <footer className="business-footer">
        <div className="footer-business">
          <div className="footer-contacts">
            <span className="contact-item"><span className="contact-icon">☎</span><span><small>Siva</small><strong>9701423600</strong></span></span>
            <span className="contact-item"><span className="contact-icon">☎</span><span><small>Prasad</small><strong>6300066766</strong></span></span>
            <span className="contact-item proprietor-contact"><span className="contact-icon">★</span><span><small>Proprietor: J. Jayashekhar</small><strong>Mobile: 8247636373</strong></span></span>
          </div>
          <div className="footer-address"><span className="address-icon">⌖</span>Opposite to Madina Hotel, Rayalacheruvu.</div>
          <div className="powered-by"><span>Powered by</span><strong>Sampangi</strong><span className="powered-s">S</span></div>
        </div>
      </footer>
    </div>
  );
}

function ComingSoon({ title }) {
  return (
    <section className="coming-soon">
      <h1>{title}</h1>
      <p>This section is ready for the next phase.</p>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AppShell>
          <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sales/new" element={<SaleEntryPage />} />
          <Route path="/sales/edit/:id" element={<SaleEntryPage />} />
          <Route path="/sales" element={<SalesListPage />} />
          {/* Reports and Settings intentionally commented out until they are implemented. */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </NotificationProvider>
    </BrowserRouter>
  );
}
