import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  ArchiveX,
  X,
  PackageOpen,
  AlertTriangle,
  CheckCircle2,
  LayoutGrid,
  List,
  Laptop,
  Monitor,
  Smartphone,
  Mouse,
  Armchair,
  Printer,
  Server,
  Package,
  Layers
} from 'lucide-react';

export default function StockList({
  assets = [],
  employees = [],
  spaces = [],
  onAssign,
  onDecommission,
  currentUser = null
}) {
  const roleStr = String(currentUser?.role || '').trim().toLowerCase();
  const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [conditionFilter, setConditionFilter] = useState('Todos');
  const [viewMode, setViewMode] = useState('table');

  const [assigningAsset, setAssigningAsset] = useState(null);
  const [targetEmployee, setTargetEmployee] = useState('');
  const [targetLocation, setTargetLocation] = useState('');

  const [decommissionAsset, setDecommissionAsset] = useState(null);
  const [decommissionReason, setDecommissionReason] = useState('');

  const isSpaceLocation = (loc) => {
    if (!loc) return false;
    const cleanLoc = loc.trim().toLowerCase();
    return (
      cleanLoc !== 'estoque' &&
      cleanLoc !== 'estoque central' &&
      spaces.some((s) => s.name && s.name.trim().toLowerCase() === cleanLoc)
    );
  };

  const stockAssets = assets.filter(
    (a) => a.status === 'Em Estoque' && !isSpaceLocation(a.location)
  );

  const filteredStock = stockAssets.filter((asset) => {
    const matchesSearch =
      asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.tag.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.equipment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (asset.location && asset.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (asset.serial_number && asset.serial_number.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = !selectedCategory || asset.equipment === selectedCategory;
    const matchesCondition =
      conditionFilter === 'Todos' || (asset.condition || 'Novo') === conditionFilter;

    return matchesSearch && matchesCategory && matchesCondition;
  });

  const categoriesList = [
    { key: 'Notebook', label: 'Notebooks', icon: Laptop },
    { key: 'Desktop', label: 'Desktops', icon: Monitor },
    { key: 'Monitor', label: 'Monitores', icon: Monitor },
    { key: 'Teclado/Mouse', label: 'Periféricos', icon: Mouse },
    { key: 'Celular/Smartphone', label: 'Celulares', icon: Smartphone },
    { key: 'Cadeira Ergonômica', label: 'Cadeiras', icon: Armchair },
    { key: 'Impressora', label: 'Impressoras', icon: Printer },
    { key: 'Servidor/Rede', label: 'Redes & Serv.', icon: Server },
    { key: 'Outros', label: 'Outros', icon: Package }
  ];

  const getStockCountForCategory = (categoryKey) =>
    stockAssets.filter((a) => a.equipment === categoryKey).length;

  const newCount = stockAssets.filter((a) => (a.condition || 'Novo') === 'Novo').length;
  const usedCount = stockAssets.length - newCount;
  const lowCategoriesCount = categoriesList.filter((c) => {
    const cnt = getStockCountForCategory(c.key);
    return cnt > 0 && cnt < 3;
  }).length;

  const handleStartAssign = (asset) => {
    setAssigningAsset(asset);
    setTargetEmployee('');
    setTargetLocation(asset.location || 'Tecnologia da Informação');
  };

  const handleEmployeeChange = (e) => {
    const name = e.target.value;
    setTargetEmployee(name);
    const empObj = employees.find((emp) => emp.name === name);
    if (empObj && empObj.sector) {
      setTargetLocation(empObj.sector);
    }
  };

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    if (!targetEmployee) {
      alert('Selecione um colaborador destinatário.');
      return;
    }
    onAssign(assigningAsset.id, targetEmployee, targetLocation);
    setAssigningAsset(null);
    setTargetEmployee('');
    setTargetLocation('');
  };

  const handleDecommissionSubmit = () => {
    if (!decommissionAsset) return;
    onDecommission(decommissionAsset.id, decommissionReason);
    setDecommissionAsset(null);
    setDecommissionReason('');
  };

  return (
    <div className="module-container">
      <header className="page-header">
        <div className="page-header-info">
          <h1>Estoque de Equipamentos</h1>
          <p>Gestão de disponibilidade imediata, reservas por categoria e entrega rápida</p>
        </div>

        <div className="page-header-actions">
          <div className="view-toggle-group">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Visualização em Tabela"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Visualização em Cards"
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Resumo Executivo do Estoque */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">Disponível em Estoque</span>
            <div className="kpi-icon-box info">
              <Layers size={18} />
            </div>
          </div>
          <div className="kpi-value">{stockAssets.length}</div>
          <div className="kpi-sub">Unidades prontas para alocação</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">Conservação do Estoque</span>
            <div className="kpi-icon-box success">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="kpi-value">{newCount} <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>novos</span></div>
          <div className="kpi-sub">{usedCount} {usedCount === 1 ? 'equipamento usado' : 'equipamentos usados'}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">Reposição Recomendada</span>
            <div className="kpi-icon-box warning">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="kpi-value">{lowCategoriesCount}</div>
          <div className="kpi-sub">Categorias com 1 ou 2 unidades</div>
        </div>
      </div>

      {/* Workspace Split: Categorias à Esquerda + Lista à Direita */}
      <div className="stock-workspace">
        <aside className="stock-sidebar-panel">
          <div className="stock-sidebar-title">Categorias</div>
          <div className="stock-cat-nav">
            <button
              type="button"
              className={`stock-cat-nav-item ${!selectedCategory ? 'active' : ''}`}
              onClick={() => setSelectedCategory(null)}
            >
              <span className="stock-cat-nav-left">
                <Layers size={15} />
                <span>Todas</span>
              </span>
              <span className="stock-cat-nav-count">{stockAssets.length}</span>
            </button>

            {categoriesList.map((cat) => {
              const Icon = cat.icon;
              const count = getStockCountForCategory(cat.key);
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  className={`stock-cat-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(isActive ? null : cat.key)}
                >
                  <span className="stock-cat-nav-left">
                    <Icon size={15} />
                    <span>{cat.label}</span>
                  </span>
                  <span
                    className={`stock-cat-nav-count ${
                      count === 0 ? 'empty' : count < 3 ? 'low' : ''
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="stock-main-panel">
          {/* Toolbar */}
          <div className="inventory-toolbar">
            <div className="inventory-search">
              <Search size={15} className="inventory-search-icon" />
              <input
                type="text"
                placeholder={
                  selectedCategory
                    ? `Buscar em ${selectedCategory}...`
                    : 'Buscar por nome, tag, S/N ou localização...'
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="inventory-clear-btn"
                  onClick={() => setSearchTerm('')}
                  title="Limpar busca"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="inventory-toolbar-actions">
              <select
                className="sort-select"
                style={{ paddingLeft: '0.75rem' }}
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value)}
              >
                <option value="Todos">Todos os estados</option>
                <option value="Novo">Somente Novos</option>
                <option value="Usado">Somente Usados</option>
              </select>

              {(searchTerm || selectedCategory || conditionFilter !== 'Todos') && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory(null);
                    setConditionFilter('Todos');
                  }}
                >
                  <X size={14} />
                  <span>Limpar</span>
                </button>
              )}
            </div>
          </div>

          {/* Tabela ou Cards */}
          {filteredStock.length > 0 ? (
            viewMode === 'table' ? (
              <div className="table-card">
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Patrimônio</th>
                        <th>Equipamento</th>
                        <th>Categoria</th>
                        <th>Estado</th>
                        <th>Localização</th>
                        {!isReadOnly && <th style={{ textAlign: 'right' }}>Ações</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStock.map((asset) => (
                        <tr key={asset.id}>
                          <td>
                            <span className="tag-badge">#{asset.tag}</span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                                {asset.name}
                              </span>
                              {asset.serial_number && (
                                <span
                                  style={{
                                    fontSize: '0.73rem',
                                    fontFamily: 'var(--font-mono)',
                                    color: 'var(--text-light)'
                                  }}
                                >
                                  S/N: {asset.serial_number}
                                </span>
                              )}
                            </div>
                          </td>
                          <td>{asset.equipment}</td>
                          <td>
                            <span
                              className={`badge ${
                                asset.condition === 'Novo' ? 'badge-success' : 'badge-neutral'
                              }`}
                            >
                              {asset.condition === 'Novo' && <CheckCircle2 size={12} />}
                              {asset.condition || 'Novo'}
                            </span>
                          </td>
                          <td>{asset.location || 'Estoque Central'}</td>
                          {!isReadOnly && (
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => handleStartAssign(asset)}
                                >
                                  <UserPlus size={13} />
                                  <span>Entregar</span>
                                </button>
                                <button
                                  type="button"
                                  className="actions-dropdown-btn"
                                  style={{ color: 'var(--color-warning)' }}
                                  onClick={() => setDecommissionAsset(asset)}
                                  title="Dar Baixa no Equipamento"
                                >
                                  <ArchiveX size={14} />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="table-footer">
                  Exibindo <strong>{filteredStock.length}</strong> de{' '}
                  <strong>{stockAssets.length}</strong> unidades em estoque.
                </div>
              </div>
            ) : (
              <div className="cards-grid">
                {filteredStock.map((asset) => (
                  <div key={asset.id} className="entity-card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <span className="tag-badge">#{asset.tag}</span>
                      <span
                        className={`badge ${
                          asset.condition === 'Novo' ? 'badge-success' : 'badge-neutral'
                        }`}
                      >
                        {asset.condition === 'Novo' && <CheckCircle2 size={12} />}
                        {asset.condition || 'Novo'}
                      </span>
                    </div>

                    <div>
                      <h3 style={{ fontSize: '0.98rem', fontWeight: 600, color: 'var(--text-main)' }}>
                        {asset.name}
                      </h3>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {asset.equipment} • {asset.location || 'Estoque Central'}
                      </p>
                      {asset.serial_number && (
                        <p
                          style={{
                            fontSize: '0.75rem',
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--text-light)',
                            marginTop: '0.2rem'
                          }}
                        >
                          S/N: {asset.serial_number}
                        </p>
                      )}
                    </div>

                    {!isReadOnly && (
                      <div
                        style={{
                          display: 'flex',
                          gap: '0.5rem',
                          marginTop: 'auto',
                          paddingTop: '0.35rem'
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => handleStartAssign(asset)}
                        >
                          <UserPlus size={14} />
                          <span>Entregar</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setDecommissionAsset(asset)}
                          title="Dar Baixa no Equipamento"
                          style={{ color: 'var(--color-warning)' }}
                        >
                          <ArchiveX size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="table-card">
              <div className="empty-state">
                <div className="empty-state-icon">
                  <PackageOpen size={24} />
                </div>
                <h3>Nenhum equipamento disponível</h3>
                <p>
                  {searchTerm || selectedCategory || conditionFilter !== 'Todos'
                    ? 'Nenhum item no estoque corresponde aos filtros selecionados.'
                    : 'Não há equipamentos com status "Em Estoque" no momento.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Entregar Equipamento */}
      {assigningAsset && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '460px' }}>
            <header className="modal-header">
              <div>
                <h3>Entregar Equipamento</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  #{assigningAsset.tag} — {assigningAsset.name}
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setAssigningAsset(null)}>
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handleAssignSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="assign-employee">
                    Colaborador Destinatário *
                  </label>
                  <select
                    id="assign-employee"
                    className="form-select"
                    value={targetEmployee}
                    onChange={handleEmployeeChange}
                    required
                  >
                    <option value="">Selecione o colaborador...</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.name}>
                        {emp.name} ({emp.sector})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="assign-location">
                    Setor de Alocação
                  </label>
                  <input
                    type="text"
                    id="assign-location"
                    className="form-input"
                    value={targetLocation}
                    onChange={(e) => setTargetLocation(e.target.value)}
                    placeholder="Ex: Tecnologia da Informação"
                  />
                </div>
              </div>

              <footer className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setAssigningAsset(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirmar Entrega
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Baixa */}
      {decommissionAsset && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '460px' }}>
            <header className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={18} style={{ color: 'var(--color-warning)' }} />
                <h3>Dar Baixa no Equipamento</h3>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => {
                  setDecommissionAsset(null);
                  setDecommissionReason('');
                }}
              >
                <X size={18} />
              </button>
            </header>

            <div className="modal-body">
              <p style={{ fontSize: '0.86rem', color: 'var(--text-medium)' }}>
                Você está prestes a dar baixa no item <strong>{decommissionAsset.name}</strong> (#
                {decommissionAsset.tag}). Ele sairá do estoque e será arquivado como inativo.
              </p>
              <div className="form-group">
                <label className="form-label" htmlFor="decommission-reason-stock">
                  Motivo da Baixa (Opcional)
                </label>
                <textarea
                  id="decommission-reason-stock"
                  className="form-textarea"
                  placeholder="Ex: Defeito irreparável, doação, obsolescência..."
                  value={decommissionReason}
                  onChange={(e) => setDecommissionReason(e.target.value)}
                />
              </div>
            </div>

            <footer className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setDecommissionAsset(null);
                  setDecommissionReason('');
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ backgroundColor: 'var(--color-warning)' }}
                onClick={handleDecommissionSubmit}
              >
                Confirmar Baixa
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
