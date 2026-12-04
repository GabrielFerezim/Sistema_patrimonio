import React, { useState, useRef } from 'react';
import {
  Search,
  Plus,
  Download,
  Upload,
  Pencil,
  Trash2,
  Building2,
  Package,
  AlertTriangle,
  X,
  SlidersHorizontal,
  ArrowUpDown
} from 'lucide-react';
import { exportAssetsToCSV, parseAssetsCSV } from '../utils/csvHelper';
import AssetActionsDropdown from './AssetActionsDropdown';

export default function AssetList({
  assets = [],
  employees = [],
  spaces = [],
  onEdit,
  onDelete,
  onDecommission,
  onReactivate,
  onAddNew,
  onSendToStock,
  onSendToMaintenance,
  onImportAssets,
  onBatchMoveToSpace,
  onBatchReturnToStock,
  statusFilter,
  setStatusFilter,
  locationFilter,
  setLocationFilter,
  equipmentFilter,
  setEquipmentFilter,
  currentUser = null
}) {
  const userRole = currentUser?.role || 'Operador';
  const roleStr = String(userRole).trim().toLowerCase();
  const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer';
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('tag-asc');
  const [deleteConfirmAsset, setDeleteConfirmAsset] = useState(null);
  const [decommissionAsset, setDecommissionAsset] = useState(null);
  const [decommissionReason, setDecommissionReason] = useState('');

  const [selectedAssetIds, setSelectedAssetIds] = useState([]);
  const [isBatchMoveModalOpen, setIsBatchMoveModalOpen] = useState(false);
  const [batchTargetLocation, setBatchTargetLocation] = useState('');
  const [isFilterPopoverOpen, setIsFilterPopoverOpen] = useState(false);

  const fileInputRef = useRef(null);

  const highlightText = (text, search) => {
    if (!text) return '-';
    if (!search || !search.trim()) return text;

    const regex = new RegExp(`(${search.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) =>
      regex.test(part) ? <mark key={index} className="search-highlight">{part}</mark> : part
    );
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const parsed = parseAssetsCSV(text);
        if (onImportAssets) {
          onImportAssets(parsed);
        }
      } catch (err) {
        alert('Erro ao importar arquivo CSV: ' + err.message);
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  const uniqueLocations = Array.from(new Set(assets.map((a) => a.location).filter(Boolean))).sort();
  const uniqueEquipments = Array.from(new Set(assets.map((a) => a.equipment).filter(Boolean))).sort();

  const filteredAssets = assets.filter((asset) => {
    const assignedEmp = employees.find((e) => e.name?.toLowerCase() === asset.employee?.toLowerCase());
    const matchesSearch =
      asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.tag.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.equipment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (asset.employee && asset.employee.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (assignedEmp?.team && assignedEmp.team.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (asset.location && asset.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (asset.serial_number && asset.serial_number.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'Todos' || asset.status === statusFilter;
    const matchesLocation = locationFilter === 'Todos' || asset.location === locationFilter;
    const matchesEquipment = equipmentFilter === 'Todos' || asset.equipment === equipmentFilter;

    return matchesSearch && matchesStatus && matchesLocation && matchesEquipment;
  });

  const sortedAssets = [...filteredAssets].sort((a, b) => {
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name, 'pt-BR');
    if (sortBy === 'name-desc') return b.name.localeCompare(a.name, 'pt-BR');
    if (sortBy === 'tag-asc') return a.tag.localeCompare(b.tag, undefined, { numeric: true, sensitivity: 'base' });
    if (sortBy === 'tag-desc') return b.tag.localeCompare(a.tag, undefined, { numeric: true, sensitivity: 'base' });
    return 0;
  });

  const confirmDecommissionSubmit = () => {
    if (!decommissionAsset) return;
    onDecommission(decommissionAsset.id, decommissionReason);
    setDecommissionAsset(null);
    setDecommissionReason('');
  };

  const confirmDeleteSubmit = () => {
    if (!deleteConfirmAsset) return;
    onDelete(deleteConfirmAsset.id);
    setDeleteConfirmAsset(null);
  };

  const getStatusBadgeClass = (status) => {
    if (status === 'Em Uso') return 'badge-success';
    if (status === 'Em Estoque') return 'badge-info';
    if (status === 'Manutenção') return 'badge-warning';
    return 'badge-danger';
  };

  return (
    <div className="module-container">
      <header className="page-header">
        <div className="page-header-info">
          <h1>Inventário de Patrimônios</h1>
          <p>Controle completo de ativos, localização, custódia e estado de conservação</p>
        </div>

        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => exportAssetsToCSV(filteredAssets)}
            title="Exportar inventário filtrado para CSV"
          >
            <Download size={14} />
            <span>Exportar CSV</span>
          </button>

          {!isReadOnly && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleImportClick}
              title="Importar patrimônios via CSV"
            >
              <Upload size={14} />
              <span>Importar CSV</span>
            </button>
          )}

          {!isReadOnly && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onAddNew}>
              <Plus size={15} />
              <span>Novo Patrimônio</span>
            </button>
          )}
        </div>
      </header>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.txt"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Tabs de Status (Estilo Linear/Stripe) */}
      <div className="inventory-tabs-bar">
        {[
          { label: 'Todos', value: 'Todos', count: assets.length },
          { label: 'Em Uso', value: 'Em Uso', count: assets.filter((a) => a.status === 'Em Uso').length },
          { label: 'Em Estoque', value: 'Em Estoque', count: assets.filter((a) => a.status === 'Em Estoque').length },
          { label: 'Manutenção', value: 'Manutenção', count: assets.filter((a) => a.status === 'Manutenção').length },
          { label: 'Baixados', value: 'Baixado', count: assets.filter((a) => a.status === 'Baixado' || a.status === 'decommissioned').length }
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            className={`inventory-tab ${statusFilter === tab.value ? 'active' : ''}`}
            onClick={() => setStatusFilter(tab.value)}
          >
            <span>{tab.label}</span>
            <span className="inventory-tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Barra de Busca & Filtros Compacta */}
      <div className="inventory-toolbar">
        <div className="inventory-search">
          <Search size={15} className="inventory-search-icon" />
          <input
            type="text"
            placeholder="Buscar por tag, equipamento, colaborador ou S/N..."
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
          {/* Popover de Filtros */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className={`btn btn-secondary btn-sm ${(locationFilter !== 'Todos' || equipmentFilter !== 'Todos') ? 'btn-filter-active' : ''}`}
              onClick={() => setIsFilterPopoverOpen((prev) => !prev)}
            >
              <SlidersHorizontal size={14} />
              <span>Filtros</span>
              {(locationFilter !== 'Todos' || equipmentFilter !== 'Todos') && (
                <span className="filter-dot-count">
                  {(locationFilter !== 'Todos' ? 1 : 0) + (equipmentFilter !== 'Todos' ? 1 : 0)}
                </span>
              )}
            </button>

            {isFilterPopoverOpen && (
              <div className="filter-popover">
                <div className="filter-popover-header">
                  <span>Filtrar Inventário</span>
                  {(locationFilter !== 'Todos' || equipmentFilter !== 'Todos') && (
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => {
                        setLocationFilter('Todos');
                        setEquipmentFilter('Todos');
                      }}
                    >
                      Limpar
                    </button>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Localização</label>
                  <select
                    className="form-select"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                  >
                    <option value="Todos">Todas as Localizações</option>
                    {uniqueLocations.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Categoria</label>
                  <select
                    className="form-select"
                    value={equipmentFilter}
                    onChange={(e) => setEquipmentFilter(e.target.value)}
                  >
                    <option value="Todos">Todas as Categorias</option>
                    {uniqueEquipments.map((eq) => (
                      <option key={eq} value={eq}>{eq}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%', marginTop: '0.25rem' }}
                  onClick={() => setIsFilterPopoverOpen(false)}
                >
                  Aplicar
                </button>
              </div>
            )}
          </div>

          {/* Ordenação Compacta */}
          <div className="sort-select-wrap">
            <ArrowUpDown size={13} className="sort-select-icon" />
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              title="Ordenar resultados"
            >
              <option value="tag-asc">Tag (A → Z)</option>
              <option value="tag-desc">Tag (Z → A)</option>
              <option value="name-asc">Nome (A → Z)</option>
              <option value="name-desc">Nome (Z → A)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ações em Lote */}
      {selectedAssetIds.length > 0 && (
        <div className="batch-action-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="badge badge-info">{selectedAssetIds.length}</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
              {selectedAssetIds.length === 1 ? 'item selecionado' : 'itens selecionados'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setBatchTargetLocation('');
                setIsBatchMoveModalOpen(true);
              }}
            >
              <Building2 size={14} />
              <span>Mover para Espaço</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                if (window.confirm(`Deseja devolver os ${selectedAssetIds.length} itens selecionados ao Estoque Central?`)) {
                  if (onBatchReturnToStock) onBatchReturnToStock(selectedAssetIds);
                  setSelectedAssetIds([]);
                }
              }}
            >
              <Package size={14} />
              <span>Devolver ao Estoque</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const selectedAssetsList = assets.filter((a) => selectedAssetIds.includes(a.id));
                exportAssetsToCSV(selectedAssetsList);
              }}
            >
              <Download size={14} />
              <span>Exportar Seleção</span>
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedAssetIds([])}
            >
              Limpar
            </button>
          </div>
        </div>
      )}

      {/* Tabela */}
      {sortedAssets.length > 0 ? (
        <div className="table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '40px', textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={sortedAssets.length > 0 && selectedAssetIds.length === sortedAssets.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAssetIds(sortedAssets.map((a) => a.id));
                        } else {
                          setSelectedAssetIds([]);
                        }
                      }}
                    />
                  </th>
                  <th>Patrimônio</th>
                  <th>Equipamento</th>
                  <th>Categoria</th>
                  <th>Responsável</th>
                  <th>Localização</th>
                  <th>Estado</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {sortedAssets.map((asset) => {
                  const isSelected = selectedAssetIds.includes(asset.id);
                  const empObj = employees.find((e) => e.name?.toLowerCase() === asset.employee?.toLowerCase());

                  return (
                    <tr key={asset.id} style={isSelected ? { backgroundColor: 'var(--primary-subtle)' } : undefined}>
                      <td style={{ textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            setSelectedAssetIds((prev) =>
                              prev.includes(asset.id) ? prev.filter((id) => id !== asset.id) : [...prev, asset.id]
                            );
                          }}
                        />
                      </td>
                      <td>
                        <span className="tag-badge">#{highlightText(asset.tag, searchTerm)}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                            {highlightText(asset.name, searchTerm)}
                          </span>
                          {asset.serial_number && (
                            <span style={{ fontSize: '0.73rem', fontFamily: 'var(--font-mono)', color: 'var(--text-light)' }}>
                              S/N: {highlightText(asset.serial_number, searchTerm)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>{highlightText(asset.equipment, searchTerm)}</td>
                      <td>
                        {asset.employee ? (
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 500, color: 'var(--text-main)' }}>
                              {highlightText(asset.employee, searchTerm)}
                            </span>
                            {empObj?.team && empObj.team !== 'Nenhuma' && (
                              <span style={{ fontSize: '0.72rem', color: 'var(--primary)' }}>
                                {highlightText(empObj.team, searchTerm)}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-light)', fontSize: '0.8rem' }}>—</span>
                        )}
                      </td>
                      <td>{highlightText(asset.location, searchTerm)}</td>
                      <td>
                        <span className={`badge ${asset.condition === 'Novo' ? 'badge-success' : 'badge-neutral'}`}>
                          {asset.condition || 'Novo'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(asset.status)}`}>
                          <span className="badge-dot" />
                          {asset.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          {!isReadOnly && (
                            <button
                              type="button"
                              className="actions-dropdown-btn"
                              onClick={() => onEdit(asset)}
                              title="Editar Patrimônio"
                            >
                              <Pencil size={14} />
                            </button>
                          )}
                          <AssetActionsDropdown
                            asset={asset}
                            onEdit={onEdit}
                            onSendToStock={onSendToStock}
                            onSendToMaintenance={onSendToMaintenance}
                            onDecommission={setDecommissionAsset}
                            onReactivate={onReactivate}
                            onDelete={setDeleteConfirmAsset}
                            userRole={userRole}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div
            style={{
              padding: '0.75rem 1rem',
              borderTop: '1px solid var(--border-color)',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              backgroundColor: 'var(--bg-subtle)'
            }}
          >
            Exibindo <strong>{sortedAssets.length}</strong> de <strong>{assets.length}</strong> patrimônios.
          </div>
        </div>
      ) : (
        <div className="table-card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Package size={24} />
            </div>
            <h3>Nenhum patrimônio encontrado</h3>
            <p>Tente alterar os termos da busca ou limpar os filtros selecionados.</p>
            {(searchTerm || statusFilter !== 'Todos' || locationFilter !== 'Todos' || equipmentFilter !== 'Todos') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('Todos');
                  setLocationFilter('Todos');
                  setEquipmentFilter('Todos');
                }}
              >
                Limpar Filtros
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modal: Exclusão */}
      {deleteConfirmAsset && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '440px' }}>
            <header className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-danger)' }}>
                <Trash2 size={18} />
                <h3>Excluir Patrimônio?</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setDeleteConfirmAsset(null)}>
                <X size={18} />
              </button>
            </header>
            <div className="modal-body">
              <p style={{ fontSize: '0.88rem', color: 'var(--text-medium)' }}>
                Tem certeza de que deseja excluir permanentemente <strong>{deleteConfirmAsset.name}</strong> (#{deleteConfirmAsset.tag})? Esta ação não pode ser desfeita.
              </p>
            </div>
            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setDeleteConfirmAsset(null)}>
                Cancelar
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDeleteSubmit}>
                Excluir Definitivamente
              </button>
            </footer>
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
                <h3>Dar Baixa no Patrimônio</h3>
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
              <p style={{ fontSize: '0.88rem', color: 'var(--text-medium)' }}>
                Você está prestes a dar baixa em <strong>{decommissionAsset.name}</strong> (#{decommissionAsset.tag}). Ele será desvinculado e arquivado como inativo.
              </p>
              <div className="form-group">
                <label className="form-label" htmlFor="decommission-reason">Motivo da Baixa (Opcional)</label>
                <textarea
                  id="decommission-reason"
                  className="form-textarea"
                  placeholder="Ex: Defeito irreparável, obsolescência técnica, doação..."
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
                onClick={confirmDecommissionSubmit}
              >
                Confirmar Baixa
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Modal: Mover em Lote */}
      {isBatchMoveModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '460px' }}>
            <header className="modal-header">
              <div>
                <h3>Mover Patrimônios em Lote</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  Transferir {selectedAssetIds.length} itens selecionados
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setIsBatchMoveModalOpen(false)}>
                <X size={18} />
              </button>
            </header>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Espaço / Sala de Destino *</label>
                <select
                  className="form-select"
                  value={batchTargetLocation}
                  onChange={(e) => setBatchTargetLocation(e.target.value)}
                >
                  <option value="" disabled>Selecione um espaço...</option>
                  {spaces.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.floor || 'Geral'})
                    </option>
                  ))}
                  <option value="Estoque Central">Estoque Central</option>
                  <option value="Laboratório de TI / Bancada">Laboratório de TI / Bancada</option>
                  <option value="Recepção Principal">Recepção Principal</option>
                </select>
              </div>
            </div>
            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setIsBatchMoveModalOpen(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!batchTargetLocation}
                onClick={() => {
                  if (onBatchMoveToSpace && batchTargetLocation) {
                    onBatchMoveToSpace(selectedAssetIds, batchTargetLocation);
                  }
                  setIsBatchMoveModalOpen(false);
                  setSelectedAssetIds([]);
                }}
              >
                Mover {selectedAssetIds.length} Itens
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
