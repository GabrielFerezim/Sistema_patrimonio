import React, { useState } from 'react';
import {
  Wrench,
  CheckCircle2,
  FileText,
  Plus,
  Search,
  Trash2,
  X,
  Clock
} from 'lucide-react';
import { gerarFichaManutencao } from '../utils/gerarFichaManutencao';

export default function MaintenanceList({
  maintenances = [],
  assets = [],
  employees = [],
  onCreateMaintenance,
  onUpdateMaintenance,
  onDeleteMaintenance,
  currentUser = null
}) {
  const userRole = currentUser?.role || 'Operador';
  const roleStr = String(userRole).trim().toLowerCase();
  const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer';
  const isAdmin = roleStr.includes('administrador') || roleStr === 'admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Em Aberto');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAssetTag, setSelectedAssetTag] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [provider, setProvider] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('');
  const [ticketNotes, setTicketNotes] = useState('');

  const [isFichaAvulsaModalOpen, setIsFichaAvulsaModalOpen] = useState(false);
  const [fichaAssetTag, setFichaAssetTag] = useState('');
  const [fichaProvider, setFichaProvider] = useState('');
  const [fichaIssue, setFichaIssue] = useState('');

  const [closingTicket, setClosingTicket] = useState(null);
  const [returnDestination, setReturnDestination] = useState('Estoque');
  const [assignedEmployee, setAssignedEmployee] = useState('');
  const [finalNotes, setFinalNotes] = useState('');

  const availableAssetsForMaintenance = assets.filter(
    (a) => a.status !== 'Manutenção' && a.status !== 'Baixado' && a.status !== 'decommissioned'
  );

  const openCreateModal = () => {
    setSelectedAssetTag(
      availableAssetsForMaintenance.length > 0 ? availableAssetsForMaintenance[0].tag : ''
    );
    setIssueDescription('');
    setProvider('');
    setExpectedReturn('');
    setTicketNotes('');
    setIsCreateModalOpen(true);
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!selectedAssetTag || !issueDescription.trim()) {
      alert('Por favor, selecione um patrimônio e descreva o motivo da manutenção.');
      return;
    }

    const assetObj = assets.find((a) => a.tag === selectedAssetTag);
    if (!assetObj) return;

    onCreateMaintenance({
      asset_id: assetObj.id,
      asset_tag: assetObj.tag,
      asset_name: assetObj.name,
      issue_description: issueDescription.trim(),
      provider: provider.trim() || null,
      expected_return_at: expectedReturn || null,
      notes: ticketNotes.trim() || null,
      employee_name: assetObj.employee || null
    });

    setIsCreateModalOpen(false);
  };

  const handleStartCloseTicket = (ticket) => {
    setClosingTicket(ticket);
    setReturnDestination(ticket.employee_name ? 'Colaborador' : 'Estoque');
    setAssignedEmployee(ticket.employee_name || '');
    setFinalNotes(ticket.notes || '');
  };

  const handleCloseTicketSubmit = (e) => {
    e.preventDefault();
    if (!closingTicket) return;

    onUpdateMaintenance(closingTicket.id, {
      status: 'Concluída',
      return_destination: returnDestination,
      employee_name: returnDestination === 'Colaborador' ? assignedEmployee : null,
      notes: finalNotes.trim() || null
    });

    setClosingTicket(null);
  };

  const handleDownloadTicketFicha = (ticket) => {
    const assetObj = assets.find((a) => a.tag === ticket.asset_tag || a.id === ticket.asset_id);
    gerarFichaManutencao(ticket, assetObj);
  };

  const handleGenerateFichaAvulsaSubmit = (e) => {
    e.preventDefault();
    const assetObj = assets.find((a) => a.tag === fichaAssetTag);
    if (!assetObj) {
      alert('Selecione um patrimônio para gerar a ficha técnica.');
      return;
    }
    gerarFichaManutencao(
      {
        id: 'AVULSO',
        asset_tag: assetObj.tag,
        asset_name: assetObj.name,
        provider: fichaProvider.trim() || 'Assistência Técnica Especializada',
        issue_description: fichaIssue.trim() || 'Diagnóstico técnico e reparos gerais',
        employee_name: assetObj.employee || 'Estoque Central',
        status: assetObj.status
      },
      assetObj
    );
    setIsFichaAvulsaModalOpen(false);
  };

  const filteredMaintenances = maintenances.filter((m) => {
    const matchesSearch =
      m.asset_tag.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.asset_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.issue_description && m.issue_description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.provider && m.provider.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.employee_name && m.employee_name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === 'Todos' ||
      (statusFilter === 'Em Aberto' && (m.status === 'Em Manutenção' || m.status === 'Em Aberto')) ||
      (statusFilter === 'Concluídas' && m.status === 'Concluída');

    return matchesSearch && matchesStatus;
  });

  const activeCount = maintenances.filter((m) => m.status !== 'Concluída').length;
  const completedCount = maintenances.filter((m) => m.status === 'Concluída').length;

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('pt-BR');
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="module-container">
      <header className="page-header">
        <div className="page-header-info">
          <h1>Controle de Manutenção</h1>
          <p>Acompanhamento de reparos, ordens de serviço e retorno ao patrimônio</p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setFichaAssetTag(assets.length > 0 ? assets[0].tag : '');
              setFichaProvider('');
              setFichaIssue('');
              setIsFichaAvulsaModalOpen(true);
            }}
          >
            <FileText size={14} />
            <span>Ficha Técnica Avulsa</span>
          </button>

          {!isReadOnly && (
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
              <Plus size={15} />
              <span>Abrir Chamado</span>
            </button>
          )}
        </div>
      </header>

      {/* KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card" onClick={() => setStatusFilter('Em Aberto')}>
          <div className="kpi-card-top">
            <span className="kpi-label">Equipamentos em Reparo</span>
            <div className="kpi-icon-box warning">
              <Wrench size={18} />
            </div>
          </div>
          <div className="kpi-value">{activeCount}</div>
          <div className="kpi-sub">Chamados em andamento</div>
        </div>

        <div className="kpi-card" onClick={() => setStatusFilter('Concluídas')}>
          <div className="kpi-card-top">
            <span className="kpi-label">Manutenções Concluídas</span>
            <div className="kpi-icon-box success">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="kpi-value">{completedCount}</div>
          <div className="kpi-sub">Reparos finalizados</div>
        </div>

        <div className="kpi-card" onClick={() => setStatusFilter('Todos')}>
          <div className="kpi-card-top">
            <span className="kpi-label">Histórico Total</span>
            <div className="kpi-icon-box primary">
              <Clock size={18} />
            </div>
          </div>
          <div className="kpi-value">{maintenances.length}</div>
          <div className="kpi-sub">Ordens de serviço registradas</div>
        </div>
      </div>

      {/* Tabs de Status */}
      <div className="inventory-tabs-bar">
        {[
          { label: 'Em Aberto', value: 'Em Aberto', count: activeCount },
          { label: 'Concluídas', value: 'Concluídas', count: completedCount },
          { label: 'Todas', value: 'Todos', count: maintenances.length }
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

      {/* Busca Compacta */}
      <div className="inventory-toolbar">
        <div className="inventory-search">
          <Search size={15} className="inventory-search-icon" />
          <input
            type="text"
            placeholder="Buscar por tag, equipamento, defeito ou fornecedor..."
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
      </div>

      {/* Tabela */}
      {filteredMaintenances.length > 0 ? (
        <div className="table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patrimônio</th>
                  <th>Equipamento</th>
                  <th>Defeito / Prestador</th>
                  <th>Envio / Previsão</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredMaintenances.map((ticket) => {
                  const isClosed = ticket.status === 'Concluída';

                  return (
                    <tr key={ticket.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className="tag-badge">#{ticket.asset_tag}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                          {ticket.asset_name}
                        </div>
                        {ticket.employee_name && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            Resp: {ticket.employee_name}
                          </div>
                        )}
                      </td>
                      <td style={{ maxWidth: '280px' }}>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-medium)' }}>
                          {ticket.issue_description}
                        </div>
                        {ticket.provider && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            Prestador: {ticket.provider}
                          </div>
                        )}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-main)' }}>
                          {formatDate(ticket.opened_at)}
                        </div>
                        {ticket.expected_return_at && (
                          <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                            Prev: {ticket.expected_return_at}
                          </div>
                        )}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className={`badge ${isClosed ? 'badge-success' : 'badge-warning'}`}>
                          <span className="badge-dot" />
                          {ticket.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <button
                            type="button"
                            className="actions-dropdown-btn"
                            onClick={() => handleDownloadTicketFicha(ticket)}
                            title="Baixar Ficha Técnica / OS em PDF"
                          >
                            <FileText size={14} />
                          </button>

                          {!isReadOnly && !isClosed && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleStartCloseTicket(ticket)}
                            >
                              Concluir
                            </button>
                          )}

                          {isAdmin && onDeleteMaintenance && (
                            <button
                              type="button"
                              className="actions-dropdown-btn"
                              style={{ color: 'var(--color-danger)' }}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Deseja excluir o registro de manutenção #${ticket.asset_tag} (${ticket.asset_name})?`
                                  )
                                ) {
                                  onDeleteMaintenance(ticket.id);
                                }
                              }}
                              title="Excluir chamado"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            Exibindo <strong>{filteredMaintenances.length}</strong> de{' '}
            <strong>{maintenances.length}</strong> chamados.
          </div>
        </div>
      ) : (
        <div className="table-card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Wrench size={24} />
            </div>
            <h3>Nenhum registro de manutenção</h3>
            <p>
              {searchTerm || statusFilter !== 'Em Aberto'
                ? 'Tente alterar os filtros de pesquisa.'
                : 'Nenhum equipamento está em manutenção no momento.'}
            </p>
          </div>
        </div>
      )}

      {/* Modal: Abrir Chamado */}
      {isCreateModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '520px' }}>
            <header className="modal-header">
              <h3>Novo Chamado de Manutenção</h3>
              <button className="modal-close-btn" onClick={() => setIsCreateModalOpen(false)}>
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handleCreateSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="maint-asset">Patrimônio *</label>
                  <select
                    id="maint-asset"
                    className="form-select"
                    value={selectedAssetTag}
                    onChange={(e) => setSelectedAssetTag(e.target.value)}
                    required
                  >
                    {availableAssetsForMaintenance.map((a) => (
                      <option key={a.id} value={a.tag}>
                        #{a.tag} - {a.name} ({a.status}
                        {a.employee ? ` • ${a.employee}` : ''})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="maint-issue">Problema / Motivo do Envio *</label>
                  <textarea
                    id="maint-issue"
                    className="form-textarea"
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder="Ex: Troca de tela, reparo na fonte, formatação..."
                    required
                  />
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label" htmlFor="maint-provider">Fornecedor / Técnico</label>
                    <input
                      type="text"
                      id="maint-provider"
                      className="form-input"
                      value={provider}
                      onChange={(e) => setProvider(e.target.value)}
                      placeholder="Ex: Dell Suporte, InfoTech..."
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="maint-return">Previsão de Retorno</label>
                    <input
                      type="date"
                      id="maint-return"
                      className="form-input"
                      value={expectedReturn}
                      onChange={(e) => setExpectedReturn(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <footer className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsCreateModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">Registrar Envio</button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Ficha Técnica Avulsa */}
      {isFichaAvulsaModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <header className="modal-header">
              <h3>Gerar Ficha Técnica / OS Avulsa</h3>
              <button className="modal-close-btn" onClick={() => setIsFichaAvulsaModalOpen(false)}>
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handleGenerateFichaAvulsaSubmit}>
              <div className="modal-body">
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Gere o documento oficial em PDF com checklist de diagnóstico para preenchimento técnico.
                </p>

                <div className="form-group">
                  <label className="form-label" htmlFor="ficha-asset">Patrimônio *</label>
                  <select
                    id="ficha-asset"
                    className="form-select"
                    value={fichaAssetTag}
                    onChange={(e) => setFichaAssetTag(e.target.value)}
                    required
                  >
                    {assets.map((a) => (
                      <option key={a.id} value={a.tag}>
                        #{a.tag} - {a.name} ({a.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="ficha-provider">Assistência Técnica / Prestador</label>
                  <input
                    type="text"
                    id="ficha-provider"
                    className="form-input"
                    value={fichaProvider}
                    onChange={(e) => setFichaProvider(e.target.value)}
                    placeholder="Ex: Suporte Autorizado..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="ficha-issue">Defeito Inicial / Observação</label>
                  <textarea
                    id="ficha-issue"
                    className="form-textarea"
                    value={fichaIssue}
                    onChange={(e) => setFichaIssue(e.target.value)}
                    placeholder="Ex: Tela trincada, teclado falhando..."
                  />
                </div>
              </div>

              <footer className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsFichaAvulsaModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <FileText size={14} />
                  <span>Baixar PDF da Ficha</span>
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Concluir Manutenção */}
      {closingTicket && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '480px' }}>
            <header className="modal-header">
              <h3>Concluir Manutenção</h3>
              <button className="modal-close-btn" onClick={() => setClosingTicket(null)}>
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handleCloseTicketSubmit}>
              <div className="modal-body">
                <p style={{ fontSize: '0.88rem', color: 'var(--text-medium)' }}>
                  Finalizar manutenção de <strong>#{closingTicket.asset_tag}</strong> ({closingTicket.asset_name}).
                </p>

                <div className="form-group">
                  <label className="form-label">Destino após Manutenção *</label>
                  <div style={{ display: 'flex', gap: '1.25rem', padding: '0.35rem 0' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="returnDest"
                        value="Estoque"
                        checked={returnDestination === 'Estoque'}
                        onChange={() => setReturnDestination('Estoque')}
                      />
                      <span>Devolver ao Estoque</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="returnDest"
                        value="Colaborador"
                        checked={returnDestination === 'Colaborador'}
                        onChange={() => setReturnDestination('Colaborador')}
                      />
                      <span>Devolver ao Colaborador</span>
                    </label>
                  </div>
                </div>

                {returnDestination === 'Colaborador' && (
                  <div className="form-group">
                    <label className="form-label" htmlFor="return-emp">Colaborador Destinatário *</label>
                    <select
                      id="return-emp"
                      className="form-select"
                      value={assignedEmployee}
                      onChange={(e) => setAssignedEmployee(e.target.value)}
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
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="final-notes">Notas da Assistência Técnica</label>
                  <textarea
                    id="final-notes"
                    className="form-textarea"
                    value={finalNotes}
                    onChange={(e) => setFinalNotes(e.target.value)}
                    placeholder="Ex: Peça substituída com garantia de 90 dias..."
                  />
                </div>
              </div>

              <footer className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setClosingTicket(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Concluir & Atualizar Patrimônio
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
