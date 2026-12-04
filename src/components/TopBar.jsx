import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function TopBar({ activeTab }) {
  const getTabTitle = (tab) => {
    switch (tab) {
      case 'dashboard':
        return 'Visão Geral';
      case 'assets':
        return 'Inventário de Patrimônios';
      case 'stock':
        return 'Estoque Disponível';
      case 'employees':
        return 'Colaboradores & Custódia';
      case 'maintenance':
        return 'Manutenções & Reparos';
      default:
        return 'Sistema de Patrimônio';
    }
  };

  return (
    <header className="topbar-container">
      <div className="topbar-left">
        <div className="topbar-breadcrumb">
          <span className="topbar-breadcrumb-root">Trynova</span>
          <ChevronRight size={14} className="topbar-breadcrumb-sep" />
          <h2 className="topbar-page-title">{getTabTitle(activeTab)}</h2>
        </div>
      </div>
    </header>
  );
}
