import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  Layers,
  Users,
  Wrench,
  ChevronDown,
  Sun,
  Moon,
  LogOut
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  onLogout,
  theme,
  toggleTheme,
  assetCounts = { total: 0, stock: 0, maintenance: 0, employees: 0, decommissioned: 0, spaces: 0, licenses: 0, users: 0 },
  user = null
}) {
  const roleStr = String(user?.role || '').trim().toLowerCase();
  const isAdmin =
    roleStr === 'administrador' ||
    roleStr === 'admin' ||
    user?.username?.toLowerCase() === 'admin' ||
    user?.email?.toLowerCase() === 'gabriel.ferezim@trynova.com.br' ||
    !user;
  const isRH = roleStr === 'recursos humanos' || roleStr === 'rh' || roleStr === 'dp';
  const isReadOnly = roleStr === 'visualizador' || roleStr === 'viewer';

  const [paineisOpen, setPaineisOpen] = useState(true);
  const [gerenciarOpen, setGerenciarOpen] = useState(true);
  const [servicosOpen, setServicosOpen] = useState(true);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      setPaineisOpen(true);
    } else if (['assets', 'stock', 'employees'].includes(activeTab)) {
      setGerenciarOpen(true);
    } else if (activeTab === 'maintenance') {
      setServicosOpen(true);
    }
  }, [activeTab]);

  return (
    <>
      {/* Cabeçalho Mobile */}
      <header className="mobile-top-header">
        <div className="brand-logo-mobile">
          <img
            src="/trynova_logo.png"
            alt="Trynova"
            style={{ height: '24px', objectFit: 'contain' }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          <span>Patrimônio & Estoque</span>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
          <button className="mobile-theme-btn" onClick={toggleTheme} title="Alternar Tema">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="mobile-logout-btn" onClick={onLogout} title="Sair do Sistema">
            <LogOut size={17} />
          </button>
        </div>
      </header>

      {/* Sidebar Desktop */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-container-full">
            <img
              src="/trynova_logo.png"
              alt="Trynova"
              className="brand-logo-full"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        </div>

        <nav className="nav-menu">
          {/* 1. VISÃO GERAL */}
          <div className="nav-category-group">
            <div className="nav-category-header" onClick={() => setPaineisOpen(!paineisOpen)}>
              <span>Visão Geral</span>
              <ChevronDown size={13} className={`chevron-icon ${paineisOpen ? 'open' : ''}`} />
            </div>
            {paineisOpen && (
              <div className="nav-category-items">
                <button
                  className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setActiveTab('dashboard')}
                >
                  <span className="nav-icon"><LayoutDashboard size={17} /></span>
                  <span className="nav-label">Dashboard</span>
                </button>
              </div>
            )}
          </div>

          {/* 2. ESTOQUE & PATRIMÔNIO */}
          <div className="nav-category-group">
            <div className="nav-category-header" onClick={() => setGerenciarOpen(!gerenciarOpen)}>
              <span>Patrimônio & Estoque</span>
              <ChevronDown size={13} className={`chevron-icon ${gerenciarOpen ? 'open' : ''}`} />
            </div>
            {gerenciarOpen && (
              <div className="nav-category-items">
                {!isRH && (
                  <button
                    className={`nav-item ${activeTab === 'assets' ? 'active' : ''}`}
                    onClick={() => setActiveTab('assets')}
                  >
                    <span className="nav-icon"><Package size={17} /></span>
                    <span className="nav-label">Inventário Geral</span>
                    {assetCounts.total > 0 && (
                      <span className="nav-badge">{assetCounts.total}</span>
                    )}
                  </button>
                )}

                {!isRH && (
                  <button
                    className={`nav-item ${activeTab === 'stock' ? 'active' : ''}`}
                    onClick={() => setActiveTab('stock')}
                  >
                    <span className="nav-icon"><Layers size={17} /></span>
                    <span className="nav-label">Estoque</span>
                    {assetCounts.stock > 0 && (
                      <span className="nav-badge nav-badge-stock">{assetCounts.stock}</span>
                    )}
                  </button>
                )}

                <button
                  className={`nav-item ${activeTab === 'employees' ? 'active' : ''}`}
                  onClick={() => setActiveTab('employees')}
                >
                  <span className="nav-icon"><Users size={17} /></span>
                  <span className="nav-label">Colaboradores</span>
                  {assetCounts.employees > 0 && (
                    <span className="nav-badge">{assetCounts.employees}</span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* 3. OPERAÇÕES & CICLO DE VIDA */}
          {!isRH && (
            <div className="nav-category-group">
              <div className="nav-category-header" onClick={() => setServicosOpen(!servicosOpen)}>
                <span>Ciclo de Vida</span>
                <ChevronDown size={13} className={`chevron-icon ${servicosOpen ? 'open' : ''}`} />
              </div>
              {servicosOpen && (
                <div className="nav-category-items">
                  <button
                    className={`nav-item ${activeTab === 'maintenance' ? 'active' : ''}`}
                    onClick={() => setActiveTab('maintenance')}
                  >
                    <span className="nav-icon"><Wrench size={17} /></span>
                    <span className="nav-label">Manutenções</span>
                    {assetCounts.maintenance > 0 && (
                      <span className="nav-badge nav-badge-warning">{assetCounts.maintenance}</span>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.45rem 0.55rem',
              marginBottom: '0.25rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-subtle)'
            }}
          >
            <div className="topbar-avatar" style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}>
              {user && user.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, lineHeight: 1.2 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user ? user.name : 'Administrador'}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user ? user.role : 'Administrador'}
              </span>
            </div>
          </div>

          <button className="sidebar-footer-btn" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>
          </button>
          <button className="sidebar-footer-btn danger" onClick={onLogout}>
            <LogOut size={16} />
            <span>Sair do Sistema</span>
          </button>
        </div>
      </aside>

      {/* Bottom Navigation Mobile */}
      <nav className="mobile-bottom-nav">
        <button
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={18} />
          <span>Painel</span>
        </button>

        {!isRH && (
          <button
            className={activeTab === 'assets' ? 'active' : ''}
            onClick={() => setActiveTab('assets')}
          >
            <Package size={18} />
            <span>Ativos</span>
          </button>
        )}

        {!isRH && (
          <button
            className={activeTab === 'stock' ? 'active' : ''}
            onClick={() => setActiveTab('stock')}
          >
            <Layers size={18} />
            <span>Estoque</span>
          </button>
        )}

        <button
          className={activeTab === 'employees' ? 'active' : ''}
          onClick={() => setActiveTab('employees')}
        >
          <Users size={18} />
          <span>Equipe</span>
        </button>

        {!isRH && (
          <button
            className={activeTab === 'maintenance' ? 'active' : ''}
            onClick={() => setActiveTab('maintenance')}
          >
            <Wrench size={18} />
            <span>Reparos</span>
          </button>
        )}
      </nav>
    </>
  );
}
