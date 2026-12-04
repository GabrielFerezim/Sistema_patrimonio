import React, { useState, useRef, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  Download,
  Pencil,
  Trash2,
  Package,
  UserMinus,
  ChevronDown,
  ChevronRight,
  Layers,
  ArchiveX,
  X,
  FileCheck2
} from 'lucide-react';
import { gerarTermoResponsabilidade } from '../utils/gerarTermo';
import { gerarTermoDevolucao } from '../utils/gerarTermoDevolucao';
import { exportEmployeesToCSV } from '../utils/csvHelper';
import TermActionsDropdown from './TermActionsDropdown';

export default function EmployeesList({
  assets = [],
  employees = [],
  onSaveEmployee,
  onDeleteEmployee,
  onDecommission,
  onSendToStock,
  onOffboardEmployee,
  currentUser = null
}) {
  const userRole = currentUser?.role || 'Operador';
  const roleStr = String(userRole).trim().toLowerCase();
  const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer';
  const isAdmin = roleStr.includes('administrador') || roleStr === 'admin';
  const isRH = roleStr === 'recursos humanos' || roleStr === 'rh' || roleStr === 'dp';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSectorTab, setSelectedSectorTab] = useState('Todos');
  const [selectedTeamTab, setSelectedTeamTab] = useState('Todos');
  const [custodyFilter, setCustodyFilter] = useState('Todos'); // 'Todos' | 'ComAtivos' | 'TermoPendente'

  const [offboardingEmployee, setOffboardingEmployee] = useState(null);
  const [offboardSelectedAssetIds, setOffboardSelectedAssetIds] = useState([]);
  const [offboardDestination, setOffboardDestination] = useState('Estoque Central');
  const [offboardNotes, setOffboardNotes] = useState('');
  const [offboardRemoveEmp, setOffboardRemoveEmp] = useState(false);

  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [employeeName, setEmployeeName] = useState('');
  const [employeeSector, setEmployeeSector] = useState('Tecnologia da Informação');
  const [employeeRole, setEmployeeRole] = useState('');
  const [employeeRamal, setEmployeeRamal] = useState('');
  const [employeeTeam, setEmployeeTeam] = useState('Nenhuma');
  const [validationError, setValidationError] = useState('');

  const [decommissionAsset, setDecommissionAsset] = useState(null);
  const [decommissionReason, setDecommissionReason] = useState('');
  const [expandedRows, setExpandedRows] = useState({});

  const termFileInputRef = useRef(null);
  const [pendingTermEmpId, setPendingTermEmpId] = useState(null);
  const [termData, setTermData] = useState({});

  useEffect(() => {
    const initialMap = {};
    employees.forEach((emp) => {
      if (emp.signed_term_name) {
        initialMap[emp.id] = {
          signed_term_name: emp.signed_term_name,
          signed_term_at: emp.signed_term_at,
          signed_term: emp.signed_term
        };
      }
    });
    setTermData((prev) => ({ ...initialMap, ...prev }));
  }, [employees]);

  const handleDownloadTermo = (emp) => {
    gerarTermoResponsabilidade(emp, assets);
  };

  const handleUploadTermClick = (empId) => {
    setPendingTermEmpId(empId);
    if (termFileInputRef.current) {
      termFileInputRef.current.value = '';
      termFileInputRef.current.click();
    }
  };

  const handleTermFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !pendingTermEmpId) return;

    if (file.size > 8 * 1024 * 1024) {
      alert('Arquivo muito grande. O tamanho máximo permitido é 8MB.');
      return;
    }

    try {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const base64 = ev.target.result;
        try {
          const res = await fetch(`/api/employees/${pendingTermEmpId}/term`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fileBase64: base64, fileName: file.name })
          });

          if (res.ok) {
            const data = await res.json();
            setTermData((prev) => ({
              ...prev,
              [pendingTermEmpId]: {
                signed_term_name: data.signed_term_name,
                signed_term_at: data.signed_term_at,
                signed_term: base64
              }
            }));
          } else {
            setTermData((prev) => ({
              ...prev,
              [pendingTermEmpId]: {
                signed_term_name: file.name,
                signed_term_at: new Date().toISOString(),
                signed_term: base64
              }
            }));
          }
        } catch {
          setTermData((prev) => ({
            ...prev,
            [pendingTermEmpId]: {
              signed_term_name: file.name,
              signed_term_at: new Date().toISOString(),
              signed_term: base64
            }
          }));
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.warn('Erro ao processar arquivo de termo:', err);
    }
  };

  const handleRemoveTerm = async (empId) => {
    if (!window.confirm('Deseja remover o termo assinado deste colaborador?')) return;
    try {
      await fetch(`/api/employees/${empId}/term`, { method: 'DELETE' });
    } catch (err) {
      console.warn('Erro ao remover termo via API:', err);
    }
    setTermData((prev) => {
      const updated = { ...prev };
      delete updated[empId];
      return updated;
    });
  };

  const handleDownloadSignedTerm = async (empId) => {
    let t = termData[empId];
    if (!t || !t.signed_term) {
      try {
        const res = await fetch(`/api/employees/${empId}/term`);
        if (res.ok) {
          const data = await res.json();
          t = {
            ...t,
            signed_term: data.signed_term,
            signed_term_name: data.signed_term_name || t?.signed_term_name,
            signed_term_at: data.signed_term_at || t?.signed_term_at
          };
          setTermData((prev) => ({ ...prev, [empId]: t }));
        } else {
          alert('Nenhum arquivo de termo encontrado.');
          return;
        }
      } catch {
        alert('Erro ao carregar termo assinado do servidor.');
        return;
      }
    }

    if (!t || !t.signed_term) {
      alert('Nenhum termo em anexo encontrado.');
      return;
    }

    const link = document.createElement('a');
    link.href = t.signed_term;
    link.download = t.signed_term_name || 'termo_assinado.pdf';
    link.click();
  };

  const toggleRowExpanded = (id) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setEmployeeName('');
    setEmployeeSector('Tecnologia da Informação');
    setEmployeeRole('');
    setEmployeeRamal('');
    setEmployeeTeam('Nenhuma');
    setValidationError('');
    setIsEmployeeModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setEmployeeName(emp.name);
    setEmployeeSector(emp.sector || 'Tecnologia da Informação');
    setEmployeeRole(emp.role || '');
    setEmployeeRamal(emp.ramal || '');
    setEmployeeTeam(emp.team || 'Nenhuma');
    setValidationError('');
    setIsEmployeeModalOpen(true);
  };

  const handleEmployeeSubmit = (e) => {
    e.preventDefault();
    if (!employeeName.trim() || !employeeSector.trim()) {
      setValidationError('Nome e Setor são campos obrigatórios.');
      return;
    }

    const isDuplicate = employees.some(
      (emp) =>
        emp.name.toLowerCase().trim() === employeeName.toLowerCase().trim() &&
        (!editingEmployee || emp.id !== editingEmployee.id)
    );

    if (isDuplicate) {
      setValidationError('Já existe um colaborador cadastrado com este nome.');
      return;
    }

    const payload = {
      name: employeeName.trim(),
      sector: employeeSector.trim(),
      role: employeeRole.trim(),
      ramal: employeeRamal.trim(),
      team: employeeTeam || 'Nenhuma'
    };

    if (editingEmployee) {
      payload.id = editingEmployee.id;
      payload.oldName = editingEmployee.name;
    }

    onSaveEmployee(payload);
    setIsEmployeeModalOpen(false);
  };

  const handleDeleteClick = (emp) => {
    if (
      window.confirm(
        `Tem certeza de que deseja excluir o colaborador "${emp.name}"? Todos os equipamentos em posse voltarão automaticamente para o estoque.`
      )
    ) {
      onDeleteEmployee(emp.id, emp.name);
    }
  };

  const handleOpenOffboard = (emp) => {
    setOffboardingEmployee(emp);
    setOffboardSelectedAssetIds((emp.assets || []).map((a) => a.id));
    setOffboardDestination('Estoque Central');
    setOffboardNotes('Equipamentos conferidos e devolvidos em bom estado.');
    setOffboardRemoveEmp(false);
  };

  const handleToggleOffboardAsset = (assetId) => {
    setOffboardSelectedAssetIds((prev) =>
      prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]
    );
  };

  const handleDownloadTermoDevolucao = async (emp) => {
    if (!emp) return;
    try {
      await gerarTermoDevolucao(
        emp,
        emp.assets || [],
        'Termo avulso de conferência e devolução de equipamentos.'
      );
    } catch (err) {
      console.error('Erro ao gerar termo de devolução:', err);
    }
  };

  const handleConfirmOffboard = async () => {
    if (!offboardingEmployee) return;
    const empAssets = offboardingEmployee.assets || [];
    const returnedAssetsList = empAssets.filter((a) => offboardSelectedAssetIds.includes(a.id));

    const empCopy = { ...offboardingEmployee };
    const notesCopy = offboardNotes;
    const assetIdsCopy = [...offboardSelectedAssetIds];
    const destinationCopy = offboardDestination;
    const removeEmployeeCopy = offboardRemoveEmp;

    try {
      await gerarTermoDevolucao(empCopy, returnedAssetsList, notesCopy);
    } catch (err) {
      console.error('Erro ao gerar PDF de devolução:', err);
    }

    if (onOffboardEmployee) {
      await onOffboardEmployee({
        employee: empCopy,
        returnedAssetIds: assetIdsCopy,
        destination: destinationCopy,
        notes: notesCopy,
        removeEmployee: removeEmployeeCopy
      });
    }

    setOffboardingEmployee(null);
  };

  const highlightText = (text, search) => {
    if (!text) return '-';
    if (!search || !search.trim()) return text;
    const regex = new RegExp(`(${search.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, index) =>
      regex.test(part) ? <mark key={index} className="search-highlight">{part}</mark> : part
    );
  };

  const employeesWithAssets = employees.map((emp) => {
    const empAssets = assets.filter(
      (a) =>
        a.status === 'Em Uso' &&
        a.employee &&
        a.employee.trim().toLowerCase() === emp.name.trim().toLowerCase()
    );
    return { ...emp, assets: empAssets };
  });

  const allSectors = Array.from(new Set(employees.map((e) => e.sector).filter(Boolean))).sort();
  const allTeams = Array.from(new Set(employees.map((e) => e.team).filter(Boolean))).sort();

  const filteredEmployees = employeesWithAssets.filter((emp) => {
    const matchesSector = selectedSectorTab === 'Todos' || emp.sector === selectedSectorTab;
    const matchesTeam = selectedTeamTab === 'Todos' || (emp.team || 'Nenhuma') === selectedTeamTab;
    const hasSignedTerm = !!termData[emp.id]?.signed_term_name;
    const matchesCustody =
      custodyFilter === 'Todos' ||
      (custodyFilter === 'ComAtivos' && emp.assets.length > 0) ||
      (custodyFilter === 'TermoPendente' && emp.assets.length > 0 && !hasSignedTerm);

    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.sector.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (emp.role && emp.role.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (emp.team && emp.team.toLowerCase().includes(searchTerm.toLowerCase())) ||
      emp.assets.some(
        (a) =>
          a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.tag.toLowerCase().includes(searchTerm.toLowerCase())
      );

    return matchesSector && matchesTeam && matchesCustody && matchesSearch;
  });

  const totalAssetsInCustody = employeesWithAssets.reduce((acc, e) => acc + e.assets.length, 0);
  const signedTermsCount = employeesWithAssets.filter((e) => !!termData[e.id]?.signed_term_name).length;
  const pendingTermsCount = employeesWithAssets.filter(
    (e) => e.assets.length > 0 && !termData[e.id]?.signed_term_name
  ).length;

  return (
    <div className="module-container">
      <input
        ref={termFileInputRef}
        type="file"
        accept=".pdf,image/*"
        style={{ display: 'none' }}
        onChange={handleTermFileChange}
      />

      <header className="page-header">
        <div className="page-header-info">
          <h1>Colaboradores & Custódia</h1>
          <p>Controle de equipamentos em posse da equipe, termos assinados e desligamentos</p>
        </div>

        <div className="page-header-actions">
          {employees.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => exportEmployeesToCSV(employeesWithAssets)}
            >
              <Download size={14} />
              <span>Exportar CSV</span>
            </button>
          )}
          {!isReadOnly && (
            <button type="button" className="btn btn-primary btn-sm" onClick={openAddModal}>
              <Plus size={15} />
              <span>Novo Colaborador</span>
            </button>
          )}
        </div>
      </header>

      {/* KPIs Executivos */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">Colaboradores Ativos</span>
            <div className="kpi-icon-box primary">
              <Users size={18} />
            </div>
          </div>
          <div className="kpi-value">{employees.length}</div>
          <div className="kpi-sub">{allSectors.length} setores cadastrados</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">Ativos em Custódia</span>
            <div className="kpi-icon-box info">
              <Package size={18} />
            </div>
          </div>
          <div className="kpi-value">{totalAssetsInCustody}</div>
          <div className="kpi-sub">Equipamentos sob responsabilidade</div>
        </div>

        <div
          className="kpi-card"
          onClick={() => setCustodyFilter(custodyFilter === 'TermoPendente' ? 'Todos' : 'TermoPendente')}
          title="Filtrar termos pendentes"
        >
          <div className="kpi-card-top">
            <span className="kpi-label">Termos Assinados</span>
            <div className="kpi-icon-box success">
              <FileCheck2 size={18} />
            </div>
          </div>
          <div className="kpi-value">
            {signedTermsCount}{' '}
            <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>
              / {employees.length}
            </span>
          </div>
          <div className="kpi-sub">
            {pendingTermsCount > 0 ? (
              <span style={{ color: 'var(--color-warning)' }}>
                {pendingTermsCount} com termo pendente
              </span>
            ) : (
              <span>Todos os termos em dia</span>
            )}
          </div>
        </div>
      </div>

      {/* Toolbar Full-Width */}
      <div className="inventory-toolbar">
        <div className="inventory-search">
          <Search size={15} className="inventory-search-icon" />
          <input
            type="text"
            placeholder="Buscar colaborador, setor, cargo ou patrimônio..."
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

        <div className="inventory-toolbar-actions" style={{ flexWrap: 'wrap' }}>
          <select
            className="sort-select"
            style={{ paddingLeft: '0.75rem', maxWidth: '200px' }}
            value={selectedSectorTab}
            onChange={(e) => setSelectedSectorTab(e.target.value)}
          >
            <option value="Todos">Todos os setores</option>
            {allSectors.map((sector) => (
              <option key={sector} value={sector}>{sector}</option>
            ))}
          </select>

          {allTeams.length > 0 && (
            <select
              className="sort-select"
              style={{ paddingLeft: '0.75rem', maxWidth: '170px' }}
              value={selectedTeamTab}
              onChange={(e) => setSelectedTeamTab(e.target.value)}
            >
              <option value="Todos">Todas equipes</option>
              {allTeams.map((team) => (
                <option key={team} value={team}>{team}</option>
              ))}
            </select>
          )}

          <select
            className="sort-select"
            style={{ paddingLeft: '0.75rem' }}
            value={custodyFilter}
            onChange={(e) => setCustodyFilter(e.target.value)}
          >
            <option value="Todos">Toda a equipe</option>
            <option value="ComAtivos">Com equipamentos</option>
            <option value="TermoPendente">Termo pendente</option>
          </select>

          {(searchTerm || selectedSectorTab !== 'Todos' || selectedTeamTab !== 'Todos' || custodyFilter !== 'Todos') && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSearchTerm('');
                setSelectedSectorTab('Todos');
                setSelectedTeamTab('Todos');
                setCustodyFilter('Todos');
              }}
            >
              <X size={14} />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabela Full-Width */}
      {filteredEmployees.length > 0 ? (
        <div className="table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '36px' }} />
                  <th>Colaborador</th>
                  <th>Setor / Cargo</th>
                  <th>Equipamentos</th>
                  <th>Termo</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => {
                  const isExpanded = !!expandedRows[emp.id];
                  const empTerm = termData[emp.id];
                  const hasSigned = !!empTerm?.signed_term_name;
                  const hasTeam = emp.team && emp.team !== 'Nenhuma';

                  return (
                    <React.Fragment key={emp.id}>
                      <tr>
                        <td>
                          <button
                            type="button"
                            className="actions-dropdown-btn"
                            onClick={() => toggleRowExpanded(emp.id)}
                            title={isExpanded ? 'Recolher equipamentos' : 'Ver equipamentos'}
                          >
                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <div className="topbar-avatar" style={{ width: '30px', height: '30px' }}>
                              {emp.name.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                                {highlightText(emp.name, searchTerm)}
                              </div>
                              {(hasTeam || emp.ramal) && (
                                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                                  {[hasTeam ? emp.team : null, emp.ramal ? `Ramal ${emp.ramal}` : null]
                                    .filter(Boolean)
                                    .join(' • ')}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500, color: 'var(--text-main)' }}>
                            {highlightText(emp.sector, searchTerm)}
                          </div>
                          {emp.role && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {highlightText(emp.role, searchTerm)}
                            </div>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '0.25rem 0.5rem' }}
                            onClick={() => toggleRowExpanded(emp.id)}
                          >
                            <Package size={14} />
                            <span>
                              {emp.assets.length} {emp.assets.length === 1 ? 'item' : 'itens'}
                            </span>
                          </button>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                            <span
                              className={`badge ${
                                hasSigned
                                  ? 'badge-success'
                                  : emp.assets.length > 0
                                  ? 'badge-warning'
                                  : 'badge-neutral'
                              }`}
                            >
                              {hasSigned ? 'Assinado' : emp.assets.length > 0 ? 'Pendente' : 'Sem itens'}
                            </span>
                            <TermActionsDropdown
                              emp={emp}
                              hasSignedTerm={hasSigned}
                              signedTermName={empTerm?.signed_term_name}
                              onDownloadBlank={() => handleDownloadTermo(emp)}
                              onDownloadReturn={() => handleDownloadTermoDevolucao(emp)}
                              onUploadSigned={() => handleUploadTermClick(emp.id)}
                              onDownloadSigned={() => handleDownloadSignedTerm(emp.id)}
                              onRemoveSigned={() => handleRemoveTerm(emp.id)}
                              isReadOnly={isReadOnly}
                            />
                          </div>
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          {!isReadOnly && (
                            <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                              <button
                                type="button"
                                className="actions-dropdown-btn"
                                onClick={() => openEditModal(emp)}
                                title="Editar Colaborador"
                              >
                                <Pencil size={14} />
                              </button>
                              {!isRH && emp.assets.length > 0 && (
                                <button
                                  type="button"
                                  className="actions-dropdown-btn"
                                  style={{ color: 'var(--color-warning)' }}
                                  onClick={() => handleOpenOffboard(emp)}
                                  title="Offboarding / Devolução"
                                >
                                  <UserMinus size={14} />
                                </button>
                              )}
                              {isAdmin && (
                                <button
                                  type="button"
                                  className="actions-dropdown-btn"
                                  style={{ color: 'var(--color-danger)' }}
                                  onClick={() => handleDeleteClick(emp)}
                                  title="Excluir Colaborador"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td
                            colSpan={6}
                            style={{ backgroundColor: 'var(--bg-subtle)', padding: '0.85rem 1.25rem' }}
                          >
                            {emp.assets.length > 0 ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                                <strong style={{ fontSize: '0.78rem', color: 'var(--text-main)' }}>
                                  Equipamentos sob responsabilidade de {emp.name}:
                                </strong>
                                {emp.assets.map((asset) => (
                                  <div
                                    key={asset.id}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: '0.75rem',
                                      backgroundColor: 'var(--bg-card)',
                                      padding: '0.5rem 0.85rem',
                                      borderRadius: 'var(--radius-md)',
                                      border: '1px solid var(--border-color)'
                                    }}
                                  >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                                      <span className="tag-badge">#{asset.tag}</span>
                                      <span style={{ fontWeight: 500, color: 'var(--text-main)' }}>{asset.name}</span>
                                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                        {asset.equipment}
                                      </span>
                                    </div>
                                    {!isReadOnly && !isRH && (
                                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                                        <button
                                          type="button"
                                          className="btn btn-secondary btn-sm"
                                          onClick={() => onSendToStock(asset.id)}
                                          title="Devolver ao Estoque"
                                        >
                                          <Layers size={13} />
                                          <span>Devolver</span>
                                        </button>
                                        <button
                                          type="button"
                                          className="btn btn-secondary btn-sm"
                                          style={{ color: 'var(--color-warning)' }}
                                          onClick={() => setDecommissionAsset(asset)}
                                          title="Dar Baixa"
                                        >
                                          <ArchiveX size={13} />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                Nenhum equipamento alocado a este colaborador no momento.
                              </span>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            Exibindo <strong>{filteredEmployees.length}</strong> de <strong>{employees.length}</strong> colaboradores.
          </div>
        </div>
      ) : (
        <div className="table-card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Users size={24} />
            </div>
            <h3>Nenhum colaborador encontrado</h3>
            <p>Tente alterar os filtros ou cadastre um novo colaborador.</p>
          </div>
        </div>
      )}

      {/* Modal: Cadastrar / Editar Colaborador */}
      {isEmployeeModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <header className="modal-header">
              <h3>{editingEmployee ? 'Editar Colaborador' : 'Novo Colaborador'}</h3>
              <button className="modal-close-btn" onClick={() => setIsEmployeeModalOpen(false)}>
                <X size={18} />
              </button>
            </header>
            <form onSubmit={handleEmployeeSubmit}>
              <div className="modal-body">
                {validationError && <div className="login-error-box">{validationError}</div>}
                <div className="form-group">
                  <label className="form-label">Nome Completo *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                    placeholder="Ex: Maria Oliveira"
                    required
                  />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Setor *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={employeeSector}
                      onChange={(e) => setEmployeeSector(e.target.value)}
                      placeholder="Ex: Tecnologia da Informação"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Cargo</label>
                    <input
                      type="text"
                      className="form-input"
                      value={employeeRole}
                      onChange={(e) => setEmployeeRole(e.target.value)}
                      placeholder="Ex: Analista"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ramal</label>
                    <input
                      type="text"
                      className="form-input"
                      value={employeeRamal}
                      onChange={(e) => setEmployeeRamal(e.target.value)}
                      placeholder="Ex: 1024"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Equipe / Cliente</label>
                    <input
                      type="text"
                      className="form-input"
                      value={employeeTeam}
                      onChange={(e) => setEmployeeTeam(e.target.value)}
                      placeholder="Ex: Nenhuma"
                    />
                  </div>
                </div>
              </div>
              <footer className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsEmployeeModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEmployee ? 'Salvar Alterações' : 'Cadastrar'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Offboarding */}
      {offboardingEmployee && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '540px' }}>
            <header className="modal-header">
              <div>
                <h3>Offboarding & Devolução</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  {offboardingEmployee.name} ({offboardingEmployee.sector})
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setOffboardingEmployee(null)}>
                <X size={18} />
              </button>
            </header>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Itens devolvidos:</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {(offboardingEmployee.assets || []).map((a) => (
                    <label
                      key={a.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.85rem',
                        cursor: 'pointer'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={offboardSelectedAssetIds.includes(a.id)}
                        onChange={() => handleToggleOffboardAsset(a.id)}
                      />
                      <span className="tag-badge">#{a.tag}</span>
                      <span>{a.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Destino dos equipamentos</label>
                <select
                  className="form-select"
                  value={offboardDestination}
                  onChange={(e) => setOffboardDestination(e.target.value)}
                >
                  <option value="Estoque Central">Estoque Central</option>
                  <option value="Manutenção">Manutenção / Triagem</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Observações do Termo de Devolução</label>
                <textarea
                  className="form-textarea"
                  value={offboardNotes}
                  onChange={(e) => setOffboardNotes(e.target.value)}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={offboardRemoveEmp}
                  onChange={(e) => setOffboardRemoveEmp(e.target.checked)}
                />
                <span>Remover cadastro do colaborador após devolução</span>
              </label>
            </div>
            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setOffboardingEmployee(null)}>
                Cancelar
              </button>
              <button type="button" className="btn btn-primary" onClick={handleConfirmOffboard}>
                Confirmar Devolução & Gerar PDF
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Modal: Baixa rápida */}
      {decommissionAsset && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '460px' }}>
            <header className="modal-header">
              <h3>Dar Baixa no Equipamento</h3>
              <button className="modal-close-btn" onClick={() => setDecommissionAsset(null)}>
                <X size={18} />
              </button>
            </header>
            <div className="modal-body">
              <p style={{ fontSize: '0.86rem', color: 'var(--text-medium)' }}>
                Confirmar baixa para <strong>{decommissionAsset.name}</strong> (#{decommissionAsset.tag})?
              </p>
              <div className="form-group">
                <label className="form-label">Motivo da Baixa (Opcional)</label>
                <textarea
                  className="form-textarea"
                  value={decommissionReason}
                  onChange={(e) => setDecommissionReason(e.target.value)}
                  placeholder="Ex: Defeito irreparável..."
                />
              </div>
            </div>
            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setDecommissionAsset(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ backgroundColor: 'var(--color-warning)' }}
                onClick={() => {
                  onDecommission(decommissionAsset.id, decommissionReason);
                  setDecommissionAsset(null);
                  setDecommissionReason('');
                }}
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
