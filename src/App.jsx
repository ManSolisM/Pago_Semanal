import React, { useState } from 'react';
import { HashRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Dashboard from './pages/Dashboard';
import WorkRecord from './pages/WorkRecord';
import Payments from './pages/Payments';
import Reports from './pages/Reports';
import Calendar from './pages/Calendar';
import Employees from './pages/Employees';
import './index.css';

const NAV_ITEMS = [
  { to: '/', icon: '⬛', label: 'Dashboard', exact: true },
  { to: '/registro', icon: '✚', label: 'Registrar Trabajo' },
  { to: '/pagos', icon: '◈', label: 'Control de Pagos' },
  { to: '/calendario', icon: '▦', label: 'Calendario' },
  { to: '/reportes', icon: '▤', label: 'Reportes' },
  { to: '/empleados', icon: '◉', label: 'Empleados' },
];

const PAGE_TITLES = {
  '/': { title: 'DASHBOARD', sub: 'Vista general del sistema' },
  '/registro': { title: 'REGISTRO DE TRABAJO', sub: 'Nuevo registro de actividad' },
  '/pagos': { title: 'CONTROL DE PAGOS', sub: 'Gestión de pagos semanales' },
  '/calendario': { title: 'CALENDARIO', sub: 'Agenda y visualización de registros' },
  '/reportes': { title: 'REPORTES', sub: 'Análisis y exportación de datos' },
  '/empleados': { title: 'EMPLEADOS', sub: 'Gestión del equipo' },
};

function LayoutInner() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { dayValue, setDayValue } = useApp();
  const location = useLocation();
  const meta = PAGE_TITLES[location.pathname] || { title: 'ADMIN', sub: '' };

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 99, background: 'rgba(0,0,0,0.5)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <h1>PAGO<span style={{ color: '#555' }}>S</span></h1>
          <span>ADMIN v1.0</span>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-label">Menú</div>
            {NAV_ITEMS.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <span style={{ fontSize: 12 }}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="day-value-widget">
            <div className="day-value-label">Valor por día</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>$</span>
              <input
                type="number"
                value={dayValue}
                onChange={e => setDayValue(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 22,
                  color: 'var(--amber)',
                  width: '100%',
                  letterSpacing: 1,
                }}
              />
            </div>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div>
            <div className="topbar-title">{meta.title}</div>
            <div className="topbar-sub">{meta.sub}</div>
          </div>
          <button
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(v => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </header>

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/registro" element={<WorkRecord />} />
            <Route path="/pagos" element={<Payments />} />
            <Route path="/calendario" element={<Calendar />} />
            <Route path="/reportes" element={<Reports />} />
            <Route path="/empleados" element={<Employees />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <LayoutInner />
      </HashRouter>
    </AppProvider>
  );
}
