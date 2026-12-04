import React from 'react';
import {
  Package,
  Users,
  Layers,
  Wrench,
  AlertTriangle,
  Plus,
  ArrowRight,
  MapPin,
  TrendingUp,
  CheckCircle2
} from 'lucide-react';

export default function Dashboard({
  assets = [],
  employees = [],
  maintenances = [],
  spaces = [],
  onNavigateToAssets,
  onNavigateToTab,
  onAddNewAsset,
  currentUser = null
}) {
  const roleStr = String(currentUser?.role || '').trim().toLowerCase();
  const isReadOnly =
    roleStr.includes('visualizador') ||
    roleStr === 'viewer' ||
    roleStr.includes('recursos humanos') ||
    roleStr === 'rh';

  const isSpaceLocation = (loc) => {
    if (!loc) return false;
    const cleanLoc = loc.trim().toLowerCase();
    return (
      cleanLoc !== 'estoque' &&
      cleanLoc !== 'estoque central' &&
      spaces.some((s) => s.name && s.name.trim().toLowerCase() === cleanLoc)
    );
  };

  const totalAssets = assets.length;
  const inUseAssets = assets.filter((a) => a.status === 'Em Uso' || isSpaceLocation(a.location));
  const inStockAssets = assets.filter((a) => a.status === 'Em Estoque' && !isSpaceLocation(a.location));
  const maintenanceAssets = assets.filter((a) => a.status === 'Manutenção');
  const decommissionedAssets = assets.filter((a) => a.status === 'Baixado' || a.status === 'decommissioned');

  const inUseCount = inUseAssets.length;
  const inStockCount = inStockAssets.length;
  const maintenanceCount = maintenanceAssets.length;
  const decommissionedCount = decommissionedAssets.length;

  const novoCount = assets.filter((a) => a.condition === 'Novo').length;
  const usadoCount = assets.filter((a) => a.condition === 'Usado').length;

  const totalPatrimonyValue = assets.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
  const formattedValue = totalPatrimonyValue.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });

  const inUsePercent = totalAssets ? Math.round((inUseCount / totalAssets) * 100) : 0;
  const inStockPercent = totalAssets ? Math.round((inStockCount / totalAssets) * 100) : 0;
  const maintenancePercent = totalAssets ? Math.round((maintenanceCount / totalAssets) * 100) : 0;

  const categoryTypes = [
    'Notebook',
    'Desktop',
    'Monitor',
    'Teclado/Mouse',
    'Celular/Smartphone',
    'Cadeira Ergonômica',
    'Impressora',
    'Servidor/Rede'
  ];

  const stockByCategory = categoryTypes.map((cat) => ({
    category: cat,
    stockCount: inStockAssets.filter((a) => a.equipment === cat).length,
    totalCount: assets.filter((a) => a.equipment === cat).length
  }));

  const lowStockCategories = stockByCategory.filter((item) => item.stockCount < 3);

  const locationsMap = assets.reduce((acc, curr) => {
    const loc = curr.location || 'Sem Setor';
    acc[loc] = (acc[loc] || 0) + 1;
    return acc;
  }, {});

  const locationsSorted = Object.entries(locationsMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const recentAssets = [...assets].slice(0, 6);

  const getStatusBadgeClass = (status) => {
    if (status === 'Em Uso') return 'badge-success';
    if (status === 'Em Estoque') return 'badge-info';
    if (status === 'Manutenção') return 'badge-warning';
    return 'badge-danger';
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-welcome-banner">
        <div className="welcome-text">
          <h1>Painel de Patrimônio & Estoque</h1>
          <p>
            Acompanhamento em tempo real de ativos imobilizados, disponibilidade de estoque e custódia
          </p>
        </div>
        {!isReadOnly && (
          <div className="welcome-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigateToTab('stock')}
            >
              <Layers size={15} />
              <span>Gerenciar Estoque</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onAddNewAsset}>
              <Plus size={15} />
              <span>Novo Patrimônio</span>
            </button>
          </div>
        )}
      </div>

      {/* Alerta de Estoque Baixo */}
      {lowStockCategories.length > 0 && inStockCount > 0 && (
        <div className="dashboard-alert-banner">
          <div className="alert-banner-icon">
            <AlertTriangle size={18} />
          </div>
          <div className="alert-banner-content">
            <strong>Atenção ao Estoque Mínimo:</strong> Categorias com menos de 3 unidades disponíveis para alocação imediata:
            <div className="alert-chips-list">
              {lowStockCategories.slice(0, 5).map((item) => (
                <button
                  key={item.category}
                  type="button"
                  className="alert-chip"
                  onClick={() => onNavigateToTab('stock')}
                >
                  <span>{item.category}:</span>
                  <strong>{item.stockCount} un.</strong>
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="panel-link-btn"
            onClick={() => onNavigateToTab('stock')}
          >
            <span>Ir ao Estoque</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* KPIs Principais */}
      <div className="kpi-grid">
        <div
          className="kpi-card"
          onClick={() => onNavigateToAssets('status', 'Todos')}
          title="Ver inventário completo"
        >
          <div className="kpi-card-top">
            <span className="kpi-label">Total de Patrimônios</span>
            <div className="kpi-icon-box primary">
              <Package size={18} />
            </div>
          </div>
          <div className="kpi-value">{totalAssets}</div>
          <div className="kpi-sub">
            {totalPatrimonyValue > 0 ? (
              <span>Valor estimado: <strong>{formattedValue}</strong></span>
            ) : (
              <span>{employees.length} colaboradores vinculados</span>
            )}
          </div>
        </div>

        <div
          className="kpi-card"
          onClick={() => onNavigateToAssets('status', 'Em Uso')}
          title="Filtrar ativos em uso"
        >
          <div className="kpi-card-top">
            <span className="kpi-label">Em Uso (Alocados)</span>
            <div className="kpi-icon-box success">
              <Users size={18} />
            </div>
          </div>
          <div className="kpi-value">{inUseCount}</div>
          <div className="kpi-sub">
            <span className="badge badge-success">{inUsePercent}% do acervo</span>
            <span>em operação</span>
          </div>
        </div>

        <div
          className="kpi-card"
          onClick={() => onNavigateToTab('stock')}
          title="Abrir módulo de estoque"
        >
          <div className="kpi-card-top">
            <span className="kpi-label">Disponível em Estoque</span>
            <div className="kpi-icon-box info">
              <Layers size={18} />
            </div>
          </div>
          <div className="kpi-value">{inStockCount}</div>
          <div className="kpi-sub">
            <span className="badge badge-info">{inStockPercent}%</span>
            <span>pronto para entrega</span>
          </div>
        </div>

        <div
          className="kpi-card"
          onClick={() => onNavigateToTab('maintenance')}
          title="Ver manutenções"
        >
          <div className="kpi-card-top">
            <span className="kpi-label">Em Manutenção</span>
            <div className="kpi-icon-box warning">
              <Wrench size={18} />
            </div>
          </div>
          <div className="kpi-value">{maintenanceCount}</div>
          <div className="kpi-sub">
            <span className="badge badge-warning">{maintenancePercent}%</span>
            <span>{maintenances.filter((m) => m.status === 'Em Aberto').length} chamados abertos</span>
          </div>
        </div>
      </div>

      {/* Grid Analítico: Estoque por Categoria + Localizações */}
      <div className="charts-grid">
        <div className="panel-card col-span-7">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">
                <Layers size={16} style={{ color: 'var(--primary)' }} />
                <span>Disponibilidade de Estoque por Categoria</span>
              </h3>
              <p className="panel-subtitle">Unidades livres em estoque vs. total cadastrado</p>
            </div>
            <button
              type="button"
              className="panel-link-btn"
              onClick={() => onNavigateToTab('stock')}
            >
              <span>Ver estoque</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="bar-chart-list">
            {stockByCategory.map((item) => {
              const pct = item.totalCount > 0 ? Math.round((item.stockCount / item.totalCount) * 100) : 0;
              const isLow = item.stockCount < 3;
              return (
                <div key={item.category} className="bar-chart-item">
                  <div className="bar-chart-labels">
                    <span>{item.category}</span>
                    <span>
                      <strong>{item.stockCount}</strong> em estoque{' '}
                      <span style={{ color: 'var(--text-light)' }}>/ {item.totalCount} total</span>
                    </span>
                  </div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${isLow ? 'warning' : 'info'}`}
                      style={{ width: `${Math.max(pct, item.stockCount > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel-card col-span-5">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">
                <MapPin size={16} style={{ color: 'var(--primary)' }} />
                <span>Distribuição por Localização</span>
              </h3>
              <p className="panel-subtitle">Principais setores e espaços com ativos</p>
            </div>
            <button
              type="button"
              className="panel-link-btn"
              onClick={() => onNavigateToAssets('status', 'Todos')}
            >
              <span>Inventário</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {locationsSorted.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <p>Nenhum ativo cadastrado ainda.</p>
            </div>
          ) : (
            <div className="bar-chart-list">
              {locationsSorted.map(([location, count]) => {
                const pct = totalAssets ? Math.round((count / totalAssets) * 100) : 0;
                return (
                  <div key={location} className="bar-chart-item">
                    <div className="bar-chart-labels">
                      <span>{location}</span>
                      <span>
                        <strong>{count}</strong> ({pct}%)
                      </span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Resumo de Conservação */}
          <div
            style={{
              marginTop: 'auto',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              gap: '0.75rem',
              fontSize: '0.8rem',
              color: 'var(--text-muted)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={14} style={{ color: 'var(--color-success)' }} />
              <span>Novos: <strong style={{ color: 'var(--text-main)' }}>{novoCount}</strong></span>
            </div>
            <div>
              <span>Usados: <strong style={{ color: 'var(--text-main)' }}>{usadoCount}</strong></span>
            </div>
            <div>
              <span>Baixados: <strong style={{ color: 'var(--text-main)' }}>{decommissionedCount}</strong></span>
            </div>
          </div>
        </div>

        {/* Últimos Ativos Cadastrados */}
        <div className="panel-card col-span-12">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">
                <TrendingUp size={16} style={{ color: 'var(--primary)' }} />
                <span>Patrimônios Recentes</span>
              </h3>
              <p className="panel-subtitle">Últimos equipamentos registrados no inventário</p>
            </div>
            <button
              type="button"
              className="panel-link-btn"
              onClick={() => onNavigateToAssets('status', 'Todos')}
            >
              <span>Ver inventário completo</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {recentAssets.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <p>Nenhum patrimônio registrado ainda.</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patrimônio</th>
                    <th>Equipamento</th>
                    <th>Categoria</th>
                    <th>Responsável / Local</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAssets.map((asset) => (
                    <tr key={asset.id}>
                      <td>
                        <span className="tag-badge">{asset.tag}</span>
                      </td>
                      <td style={{ fontWeight: 500, color: 'var(--text-main)' }}>{asset.name}</td>
                      <td>{asset.equipment}</td>
                      <td>{asset.employee || asset.location || 'Estoque Central'}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(asset.status)}`}>
                          <span className="badge-dot" />
                          {asset.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
