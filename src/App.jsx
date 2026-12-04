import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import AssetList from './components/AssetList';
import AssetForm from './components/AssetForm';
import StockList from './components/StockList';
import EmployeesList from './components/EmployeesList';
import MaintenanceList from './components/MaintenanceList';
import UsersList from './components/UsersList';
import Login from './components/Login';
import { logoutMsal } from './services/authConfig';
import './App.css';

// Constantes limpas para início em produção sem dados mockados
const initialSpaces = [];
const initialAssets = [];
const initialEmployees = [];
const initialMaintenances = [];

export default function App() {
  const [assets, setAssets] = useState(() => {
    try {
      const saved = localStorage.getItem('trynova_patrimonio');
      return saved ? JSON.parse(saved) : [];
    } catch (_) { return []; }
  });
  const [spaces, setSpaces] = useState(() => {
    try {
      const saved = localStorage.getItem('trynova_spaces');
      return saved ? JSON.parse(saved) : [];
    } catch (_) { return []; }
  });
  const [employees, setEmployees] = useState(() => {
    try {
      const saved = localStorage.getItem('trynova_employees');
      return saved ? JSON.parse(saved) : [];
    } catch (_) { return []; }
  });
  const [maintenances, setMaintenances] = useState(() => {
    try {
      const saved = localStorage.getItem('trynova_maintenances');
      return saved ? JSON.parse(saved) : [];
    } catch (_) { return []; }
  });
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('trynova_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.filter(u => u.username !== 'mateus' && u.email !== 'mateus.silva@trynova.com.br');
      }
      return [];
    } catch (_) { return []; }
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Filtros persistidos
  const [assetStatusFilter, setAssetStatusFilter] = useState('Todos');
  const [assetLocationFilter, setAssetLocationFilter] = useState('Todos');
  const [assetEquipmentFilter, setAssetEquipmentFilter] = useState('Todos');

  // Tema
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('trynova_theme') || 'light';
  });

  // Autenticação temporariamente desabilitada para preview (mantém dados e sessão se existir)
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  const [user, setUser] = useState(() => {
    const session = sessionStorage.getItem('trynova_session');
    return session ? JSON.parse(session) : { name: 'Administrador', role: 'Administrador', username: 'admin' };
  });

  // Gerenciador de Toasts (com deduplicação automática)
  const addToast = useCallback((message, type = 'info', title = '') => {
    setToasts(prev => {
      if (prev.some(t => t.message === message)) return prev;
      const id = Date.now() + Math.random().toString(36).substring(2, 9);
      setTimeout(() => {
        setToasts(current => current.filter(t => t.id !== id));
      }, 4500);
      return [...prev, { id, message, type, title }];
    });
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Aplica tema
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('trynova_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Carregamento de dados com fallback offline seguro
  const fetchAllData = useCallback(async () => {
    setIsLoading(true);

    // 1. Assets
    try {
      const resAssets = await fetch('/api/assets');
      if (resAssets.ok) {
        const data = await resAssets.json();
        const valid = Array.isArray(data) ? data : [];
        setAssets(valid);
        localStorage.setItem('trynova_patrimonio', JSON.stringify(valid));
      }
    } catch {
      const saved = localStorage.getItem('trynova_patrimonio');
      if (saved) setAssets(JSON.parse(saved));
    }

    // 2. Employees
    try {
      const resEmp = await fetch('/api/employees');
      if (resEmp.ok) {
        const data = await resEmp.json();
        const valid = Array.isArray(data) ? data : [];
        setEmployees(valid);
        localStorage.setItem('trynova_employees', JSON.stringify(valid));
      }
    } catch {
      const saved = localStorage.getItem('trynova_employees');
      if (saved) setEmployees(JSON.parse(saved));
    }

    // 3. Maintenances
    try {
      const resMaint = await fetch('/api/maintenances');
      if (resMaint.ok) {
        const data = await resMaint.json();
        const valid = Array.isArray(data) ? data : [];
        setMaintenances(valid);
        localStorage.setItem('trynova_maintenances', JSON.stringify(valid));
      }
    } catch {
      const saved = localStorage.getItem('trynova_maintenances');
      if (saved) setMaintenances(JSON.parse(saved));
    }

    // 4. Spaces / Ambientes Trynova
    try {
      const resSpaces = await fetch('/api/spaces');
      if (resSpaces.ok) {
        const data = await resSpaces.json();
        const valid = Array.isArray(data) ? data : [];
        setSpaces(valid);
        localStorage.setItem('trynova_spaces', JSON.stringify(valid));
      }
    } catch {
      const saved = localStorage.getItem('trynova_spaces');
      if (saved) setSpaces(JSON.parse(saved));
    }

    // 6. Users / Usuários do Sistema
    try {
      const resUsers = await fetch('/api/users');
      if (resUsers.ok) {
        const data = await resUsers.json();
        const valid = Array.isArray(data) ? data : [];
        setUsers(valid);
        localStorage.setItem('trynova_users', JSON.stringify(valid));
      }
    } catch {
      const saved = localStorage.getItem('trynova_users');
      if (saved) setUsers(JSON.parse(saved));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchAllData();
    } else {
      setIsLoading(false);
    }
  }, [isLoggedIn, fetchAllData]);

  // Persistência local contínua
  useEffect(() => {
    if (assets.length > 0) localStorage.setItem('trynova_patrimonio', JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem('trynova_spaces', JSON.stringify(spaces));
  }, [spaces]);

  useEffect(() => {
    if (employees.length > 0) localStorage.setItem('trynova_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    if (maintenances.length > 0) localStorage.setItem('trynova_maintenances', JSON.stringify(maintenances));
  }, [maintenances]);

  useEffect(() => {
    if (users.length > 0) {
      localStorage.setItem('trynova_users', JSON.stringify(users));
    }
  }, [users]);

  // ----------------------------------------------------
  // MANIPULADORES DE PATRIM�NIOS (ASSETS)
  // ----------------------------------------------------
  const isSpaceLocation = useCallback((loc) => {
    if (!loc) return false;
    const cleanLoc = loc.trim().toLowerCase();
    return cleanLoc !== 'estoque' && cleanLoc !== 'estoque central' &&
      spaces.some(s => s.name && s.name.trim().toLowerCase() === cleanLoc);
  }, [spaces]);

  const handleSaveAsset = async (savedAsset) => {
    const roleStr = String(user?.role || '').trim().toLowerCase();
    const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer' || roleStr.includes('recursos humanos') || roleStr === 'rh';
    if (isReadOnly) {
      addToast('Acesso somente leitura. Você não possui permissão para cadastrar ou alterar patrimônios.', 'error');
      setIsFormOpen(false);
      setEditingAsset(null);
      return;
    }

    try {
      const isSpace = isSpaceLocation(savedAsset.location);
      const assetToSave = {
        ...savedAsset,
        status: (isSpace && savedAsset.status === 'Em Estoque') ? 'Em Uso' : savedAsset.status,
        employee: isSpace ? (savedAsset.employee ? savedAsset.employee.trim() : null) : savedAsset.employee
      };

      if (editingAsset) {
        const response = await fetch(`/api/assets/${assetToSave.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(assetToSave)
        });
        
        let updated = assetToSave;
        if (response.ok) {
          updated = await response.json();
        }
        
        setAssets(prev => prev.map(item => item.id === updated.id ? updated : item));
        addToast(`Patrimônio #${assetToSave.tag} atualizado com sucesso!`, 'success');
      } else {
        const response = await fetch('/api/assets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(assetToSave)
        });

        let created = assetToSave;
        if (response.ok) {
          created = await response.json();
        } else {
          created = { ...assetToSave, id: Date.now() };
        }

        setAssets(prev => [created, ...prev]);
        addToast(`Patrimônio #${assetToSave.tag} cadastrado com sucesso!`, 'success');
      }
      setIsFormOpen(false);
      setEditingAsset(null);
    } catch (err) {
      console.error('Erro ao salvar patrimônio:', err);
      addToast('Erro ao processar cadastro no servidor. Salvo localmente.', 'warning');
    }
  };

  const handleEditAsset = (asset) => {
    const roleStr = String(user?.role || '').trim().toLowerCase();
    const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer' || roleStr.includes('recursos humanos') || roleStr === 'rh';
    if (isReadOnly) {
      addToast('Acesso de visualização. Não é permitido editar patrimônios.', 'warning');
      return;
    }
    setEditingAsset(asset);
    setIsFormOpen(true);
  };

  const handleDeleteAsset = async (id) => {
    const roleStr = String(user?.role || '').trim().toLowerCase();
    const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer' || roleStr.includes('recursos humanos') || roleStr === 'rh';
    if (isReadOnly) {
      addToast('Acesso de visualização. Não é permitido excluir patrimônios.', 'warning');
      return;
    }
    const target = assets.find(a => a.id === id);
    try {
      await fetch(`/api/assets/${id}`, { method: 'DELETE' });
      setAssets(prev => prev.filter(item => item.id !== id));
      addToast(`Patrimônio #${target ? target.tag : id} excluído.`, 'info');
    } catch {
      setAssets(prev => prev.filter(item => item.id !== id));
      addToast(`Patrimônio removido localmente.`, 'info');
    }
  };

  const handleDecommissionAsset = async (assetId, reason = '') => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;

    const updated = {
      ...asset,
      status: 'Baixado',
      employee: null,
      decommission_reason: reason || 'Baixa operacional',
      last_verified: new Date().toISOString()
    };

    try {
      const res = await fetch(`/api/assets/${assetId}/decommission`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      if (res.ok) {
        const data = await res.json();
        setAssets(prev => prev.map(a => a.id === assetId ? data : a));
      } else {
        setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
      }
    } catch (err) {
      console.warn('Falha na requisição de baixa, atualizando localmente:', err);
      setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
    }

    addToast(`Baixa confirmada no patrimônio #${asset.tag}.`, 'warning');
  };

  const handleReactivateAsset = async (assetId) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;

    const updated = {
      ...asset,
      status: 'Em Estoque',
      employee: null,
      decommission_reason: null,
      last_verified: new Date().toISOString()
    };

    try {
      const res = await fetch(`/api/assets/${assetId}/reactivate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        setAssets(prev => prev.map(a => a.id === assetId ? data : a));
      } else {
        setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
      }
    } catch (err) {
      console.warn('Falha na requisição de reativação, atualizando localmente:', err);
      setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
    }

    addToast(`Patrimônio #${asset.tag} reativado para o estoque!`, 'success');
  };

  const handleVerifyAsset = async (assetId) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;

    const nowIso = new Date().toISOString();
    const updated = { ...asset, last_verified: nowIso };

    try {
      await fetch(`/api/assets/${assetId}/verify`, { method: 'POST' });
    } catch (err) {
      console.warn('Falha na requisição de verificação física:', err);
    }

    setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
    addToast(`Patrimônio #${asset.tag} marcado como verificado fisicamente hoje!`, 'success');
  };

  const handleSendToStockAsset = async (id) => {
    const asset = assets.find(a => a.id === id);
    if (!asset) return;

    const updated = {
      ...asset,
      status: 'Em Estoque',
      employee: null,
      last_verified: new Date().toISOString()
    };

    try {
      await fetch(`/api/assets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.warn('Falha na devolução para estoque via API:', err);
    }

    setAssets(prev => prev.map(a => a.id === id ? updated : a));
    addToast(`Equipamento #${asset.tag} devolvido ao estoque!`, 'info');
  };

  const handleAssignAsset = async (id, employeeName, location) => {
    const asset = assets.find(a => a.id === id);
    if (!asset) return;

    const updated = {
      ...asset,
      status: 'Em Uso',
      employee: employeeName,
      location: location || asset.location,
      last_verified: new Date().toISOString()
    };

    try {
      await fetch(`/api/assets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.warn('Falha ao vincular patrimônio via API:', err);
    }

    setAssets(prev => prev.map(a => a.id === id ? updated : a));
    addToast(`Equipamento #${asset.tag} entregue para ${employeeName}!`, 'success');
  };

  const handleImportAssets = (newAssetsList) => {
    if (!newAssetsList || newAssetsList.length === 0) return;

    let addedCount = 0;
    setAssets(prev => {
      const existingTags = new Set(prev.map(a => a.tag.toUpperCase()));
      const validToAdd = [];

      newAssetsList.forEach((item, index) => {
        let tag = item.tag;
        if (existingTags.has(tag.toUpperCase())) {
          tag = `${tag}-IMP${index + 1}`;
        }
        existingTags.add(tag.toUpperCase());
        validToAdd.push({
          ...item,
          id: Date.now() + index,
          tag,
          last_verified: new Date().toISOString()
        });
      });

      addedCount = validToAdd.length;
      return [...validToAdd, ...prev];
    });

    addToast(`${addedCount} patrimônios importados com sucesso!`, 'success');
  };

  // ----------------------------------------------------
  // MANIPULADORES DE ESPA�!OS / AMBIENTES (SPACES)
  // ----------------------------------------------------
  const handleSaveSpace = async (savedSpace) => {
    try {
      if (savedSpace.isEdit && savedSpace.id) {
        const response = await fetch(`/api/spaces/${savedSpace.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(savedSpace)
        });

        let updated = savedSpace;
        if (response.ok) {
          updated = await response.json();
        }

        setSpaces(prev => prev.map(item => item.id === updated.id ? updated : item));

        // Se o nome mudou, atualiza a localização dos patrimônios da sala
        if (savedSpace.oldName && savedSpace.oldName !== updated.name) {
          setAssets(prev => prev.map(a => {
            if (a.location === savedSpace.oldName) {
              return { ...a, location: updated.name };
            }
            return a;
          }));
        }

        addToast(`Espaço "${updated.name}" atualizado com sucesso!`, 'success');
      } else {
        const response = await fetch('/api/spaces', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(savedSpace)
        });

        let created;
        if (response.ok) {
          created = await response.json();
        } else {
          const errorData = await response.json().catch(() => ({}));
          if (response.status === 400 || response.status === 409) {
            addToast(errorData.error || 'Já existe um espaço com esse nome.', 'warning');
            return;
          }
          created = { ...savedSpace, id: Date.now() };
        }

        setSpaces(prev => [...prev.filter(s => s.id !== created.id), created].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')));
        addToast(`Espaço "${created.name}" cadastrado com sucesso!`, 'success');
      }
    } catch (err) {
      console.error('Erro ao salvar espaço:', err);
      const created = { ...savedSpace, id: savedSpace.id || Date.now() };
      setSpaces(prev => [...prev.filter(s => s.id !== created.id), created].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')));
      addToast('Espaço salvo localmente.', 'info');
    }
  };

  const handleDeleteSpace = async (id) => {
    const target = spaces.find(s => s.id === id);
    try {
      await fetch(`/api/spaces/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.warn('Falha ao excluir espaço na API:', err);
    }

    setSpaces(prev => prev.filter(item => item.id !== id));

    if (target) {
      setAssets(prev => prev.map(asset => {
        if (asset.location === target.name) {
          return {
            ...asset,
            location: 'Estoque Central',
            status: 'Em Estoque',
            employee: null
          };
        }
        return asset;
      }));
      addToast(`Espaço "${target.name}" excluído. Equipamentos retornaram ao Estoque Central.`, 'info');
    }
  };

  const handleAllocateAssetToSpace = async (assetId, spaceName) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;

    const updated = {
      ...asset,
      location: spaceName,
      status: 'Em Uso',
      employee: null
    };

    try {
      await fetch(`/api/assets/${assetId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.warn('Falha ao alocar patrimônio no espaço via API:', err);
    }

    setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
    addToast(`Patrimônio #${asset.tag} alocado em "${spaceName}"!`, 'success');
  };

  const handleTransferAssetBetweenSpaces = async (assetId, newSpaceName) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;

    const oldLocation = asset.location;
    const updated = {
      ...asset,
      location: newSpaceName,
      status: 'Em Uso'
    };

    try {
      await fetch(`/api/assets/${assetId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.warn('Falha ao transferir patrimônio via API:', err);
    }

    setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
    addToast(`Patrimônio #${asset.tag} transferido para "${newSpaceName}"!`, 'success');
  };

  const handleRemoveAssetFromSpace = async (assetId) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;

    const oldLocation = asset.location;
    const updated = {
      ...asset,
      location: 'Estoque Central',
      status: 'Em Estoque',
      employee: null
    };

    try {
      await fetch(`/api/assets/${assetId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.warn('Falha ao desalocar patrimônio via API:', err);
    }

    setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
    addToast(`Patrimônio #${asset.tag} desalocado de "${oldLocation}" e retornado ao Estoque!`, 'info');
  };

  const handleBatchMoveToSpace = async (assetIds, targetLocation) => {
    const isTargetSpace = isSpaceLocation(targetLocation);
    const targetStatus = isTargetSpace ? 'Em Uso' : (targetLocation === 'Estoque Central' ? 'Em Estoque' : 'Em Uso');

    for (const id of assetIds) {
      const asset = assets.find(a => a.id === id);
      if (!asset) continue;

      const updated = {
        ...asset,
        location: targetLocation,
        status: targetStatus,
        employee: isTargetSpace ? null : asset.employee
      };

      try {
        await fetch(`/api/assets/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updated)
        });
      } catch (err) {
        console.warn('Falha ao mover em lote:', err);
      }

      setAssets(prev => prev.map(a => a.id === id ? updated : a));
    }

    addToast(`${assetIds.length} patrimônio(s) movidos para "${targetLocation}"!`, 'success');
  };

  const handleBatchReturnToStock = async (assetIds) => {
    await handleBatchMoveToSpace(assetIds, 'Estoque Central');
  };

  // ----------------------------------------------------
  // MANIPULADORES DE COLABORADORES (EMPLOYEES)
  // ----------------------------------------------------
  const handleSaveEmployee = async (savedEmployee) => {
    try {
      if (savedEmployee.id && typeof savedEmployee.id === 'number' && savedEmployee.id < 1500000000000) {
        const response = await fetch(`/api/employees/${savedEmployee.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(savedEmployee)
        });

        let updated = savedEmployee;
        if (response.ok) {
          updated = await response.json();
        }

        setEmployees(prev => prev.map(item => item.id === updated.id ? updated : item));
        
        // Atualiza referências caso o nome tenha mudado
        if (savedEmployee.oldName && savedEmployee.oldName !== updated.name) {
          setAssets(prev => prev.map(asset => {
            if (asset.employee === savedEmployee.oldName) {
              return { ...asset, employee: updated.name };
            }
            return asset;
          }));
        }

        addToast(`Colaborador ${updated.name} atualizado!`, 'success');
      } else {
        const response = await fetch('/api/employees', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(savedEmployee)
        });

        let created = savedEmployee;
        if (response.ok) {
          created = await response.json();
        } else {
          created = { ...savedEmployee, id: Date.now() };
        }

        setEmployees(prev => [...prev, created].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')));
        addToast(`Colaborador ${created.name} cadastrado!`, 'success');
      }
    } catch (err) {
      console.error('Erro ao salvar colaborador:', err);
    }
  };

  const handleDeleteEmployee = async (id, name) => {
    try {
      await fetch(`/api/employees/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.warn('Falha ao excluir colaborador na API:', err);
    }

    setEmployees(prev => prev.filter(item => item.id !== id));
    
    // Devolve equipamentos para o estoque
    setAssets(prev => prev.map(asset => {
      if (asset.employee === name) {
        return {
          ...asset,
          employee: null,
          status: asset.status === 'Em Uso' ? 'Em Estoque' : asset.status
        };
      }
      return asset;
    }));

    addToast(`Colaborador ${name} excluído. Equipamentos retornados ao estoque.`, 'info');
  };

  const handleOffboardEmployee = async ({ employee, returnedAssetIds = [], destination = 'Estoque Central', notes = '', removeEmployee = false }) => {
    for (const assetId of returnedAssetIds) {
      const asset = assets.find(a => a.id === assetId);
      if (!asset) continue;

      const updated = {
        ...asset,
        employee: null,
        status: destination === 'Em Manutenção' ? 'Em Manutenção' : 'Em Estoque',
        location: destination === 'Em Manutenção' ? 'Laboratório de TI / Manutenção' : 'Estoque Central',
        notes: notes ? `${asset.notes ? asset.notes + ' | ' : ''}Devolvido em offboarding (${new Date().toLocaleDateString('pt-BR')}): ${notes}` : asset.notes
      };

      try {
        await fetch(`/api/assets/${assetId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updated)
        });
      } catch (err) {
        console.warn('Falha ao atualizar ativo no offboarding:', err);
      }

      setAssets(prev => prev.map(a => a.id === assetId ? updated : a));
    }

    if (removeEmployee) {
      await handleDeleteEmployee(employee.id, employee.name);
    } else {
      addToast(`Offboarding concluído! ${returnedAssetIds.length} item(ns) devolvidos por ${employee.name}.`, 'success');
    }
  };

  // ----------------------------------------------------
  // MANIPULADORES DE MANUTEN�!ÒO (MAINTENANCES)
  // ----------------------------------------------------
  const handleCreateMaintenance = async (ticketData) => {
    try {
      const response = await fetch('/api/maintenances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketData)
      });

      let created = ticketData;
      if (response.ok) {
        created = await response.json();
      } else {
        created = { ...ticketData, id: Date.now(), status: 'Em Manutenção', opened_at: new Date().toISOString() };
      }

      setMaintenances(prev => [created, ...prev]);

      // Atualiza status do patrimônio correspondente
      setAssets(prev => prev.map(a => {
        if (a.tag === ticketData.asset_tag) {
          return {
            ...a,
            status: 'Manutenção',
            notes: a.notes ? `${a.notes} | Em Manutenção: ${ticketData.issue_description}` : `Em Manutenção: ${ticketData.issue_description}`
          };
        }
        return a;
      }));

      addToast(`Chamado de manutenção aberto para #${ticketData.asset_tag}!`, 'warning');
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateMaintenance = async (maintId, updateData) => {
    try {
      const existing = maintenances.find(m => m.id === maintId);
      const tag = existing ? existing.asset_tag : (updateData.asset_tag || '');

      // 1. Atualiza API de Manutenções
      try {
        await fetch(`/api/maintenances/${maintId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...updateData,
            asset_tag: tag,
            provider: updateData.provider || (existing ? existing.provider : null)
          })
        });
      } catch (apiErr) {
        console.warn('Falha na API de manutenção, salvando local:', apiErr);
      }

      // 2. Atualiza estado de manutenções e persiste imediatamente
      setMaintenances(prev => {
        const updated = prev.map(m => m.id === maintId ? { ...m, ...updateData, closed_at: new Date().toISOString() } : m);
        localStorage.setItem('trynova_maintenances', JSON.stringify(updated));
        return updated;
      });

      // 3. Atualiza o patrimônio correspondente (no banco e no estado)
      if (updateData.status === 'Concluída' && tag) {
        const targetAsset = assets.find(a => a.tag?.toUpperCase() === tag.toUpperCase());
        const isEmployee = updateData.return_destination === 'Colaborador' && updateData.employee_name;
        const newStatus = isEmployee ? 'Em Uso' : 'Em Estoque';
        const newEmployee = isEmployee ? updateData.employee_name : null;

        if (targetAsset) {
          const updatedAsset = {
            ...targetAsset,
            status: newStatus,
            employee: newEmployee,
            last_verified: new Date().toISOString()
          };

          setAssets(prev => {
            const nextAssets = prev.map(a => a.id === targetAsset.id ? updatedAsset : a);
            localStorage.setItem('trynova_patrimonio', JSON.stringify(nextAssets));
            return nextAssets;
          });

          try {
            await fetch(`/api/assets/${targetAsset.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updatedAsset)
            });
          } catch (err) { console.warn('Falha ao atualizar ativo:', err); }
        } else {
          setAssets(prev => {
            const nextAssets = prev.map(a => {
              if (a.tag?.toUpperCase() === tag.toUpperCase()) {
                return {
                  ...a,
                  status: newStatus,
                  employee: newEmployee,
                  last_verified: new Date().toISOString()
                };
              }
              return a;
            });
            localStorage.setItem('trynova_patrimonio', JSON.stringify(nextAssets));
            return nextAssets;
          });
        }
      }

      addToast(`Manutenção concluída para #${tag || maintId}!`, 'success');
    } catch (err) {
      console.error('Erro ao atualizar manutenção:', err);
      addToast('Erro ao atualizar manutenção.', 'error');
    }
  };

  const handleDeleteMaintenance = async (maintId) => {
    try {
      await fetch(`/api/maintenances/${maintId}`, { method: 'DELETE' });
    } catch (err) { console.warn('Falha ao excluir manutenção:', err); }

    setMaintenances(prev => {
      const updated = prev.filter(m => m.id !== maintId);
      localStorage.setItem('trynova_maintenances', JSON.stringify(updated));
      return updated;
    });

    addToast('Chamado de manutenção excluído.', 'info');
  };

  // ----------------------------------------------------
  // MANIPULADORES DE USUÁRIOS & ACESSOS (USERS)
  // ----------------------------------------------------
  const handleCreateUser = async (userData) => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Erro ao criar usuário');
      }
      const created = await response.json();
      setUsers(prev => [created, ...prev.filter(u => u.id !== created.id)]);
      addToast(`Usuário "${created.name}" criado com sucesso!`, 'success');
      if (userData.send_email) {
        addToast(`E-mail com dados de acesso disparado para ${created.email}`, 'info');
      }
      return created;
    } catch (err) {
      addToast(err.message || 'Erro ao criar usuário', 'error');
      throw err;
    }
  };

  const handleUpdateUser = async (id, updateData) => {
    // Se receber o objeto já atualizado (ex: retornado de /approve ou /reject)
    if (typeof id === 'object' && id !== null && id.id) {
      const updated = id;
      setUsers(prev => prev.map(u => u.id === updated.id ? { ...u, ...updated } : u));
      return updated;
    }

    try {
      const response = await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Erro ao atualizar usuário');
      }
      const updated = await response.json();
      setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updated } : u));
      addToast(`Usuário "${updated.name}" atualizado!`, 'success');
    } catch (err) {
      addToast(err.message || 'Erro ao atualizar usuário.', 'error');
      throw err;
    }
  };

  const handleDeleteUser = async (id) => {
    const target = users.find(u => u.id === id);
    try {
      const response = await fetch(`/api/users/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Erro ao excluir usuário');
      }
      setUsers(prev => prev.filter(u => u.id !== id));
      addToast(`Usuário "${target ? target.name : id}" excluído com sucesso.`, 'info');
    } catch (err) {
      addToast(err.message || 'Erro ao excluir usuário.', 'error');
      throw err;
    }
  };

  // ----------------------------------------------------
  // NAVEGA�!ÒO & ATALHOS
  // ----------------------------------------------------
  useEffect(() => {
    const roleStr = String(user?.role || '').trim().toLowerCase();
    const isUserAdmin = 
      roleStr === 'administrador' || 
      roleStr === 'admin' || 
      user?.username?.toLowerCase() === 'admin' || 
      user?.email?.toLowerCase() === 'gabriel.ferezin@trynova.com.br' || 
      user?.email?.toLowerCase() === 'gabriel.ferezim@trynova.com.br' || 
      !user;
    const isUserRH = roleStr === 'recursos humanos' || roleStr === 'rh' || roleStr === 'dp';

    if (activeTab === 'users' && user && !isUserAdmin) {
      setActiveTab('dashboard');
      addToast('Acesso restrito: seu perfil de acesso não permite gerenciar usuários.', 'error');
    } else if (isUserRH && user && !['dashboard', 'employees'].includes(activeTab)) {
      setActiveTab('employees');
    }
  }, [activeTab, user, addToast]);

  const handleNavigateToAssetsWithFilter = (filterType, filterValue) => {
    if (filterType === 'status') setAssetStatusFilter(filterValue);
    if (filterType === 'location') setAssetLocationFilter(filterValue);
    if (filterType === 'equipment') setAssetEquipmentFilter(filterValue);
    setActiveTab('assets');
  };

  const handleLoginSuccess = useCallback((userData) => {
    sessionStorage.setItem('trynova_session', JSON.stringify(userData));
    localStorage.removeItem('trynova_session'); // Remove resquício antigo
    setUser(userData);
    setIsLoggedIn(true);
    const roleStr = String(userData?.role || '').trim().toLowerCase();
    if (roleStr === 'recursos humanos' || roleStr === 'rh' || roleStr === 'dp') {
      setActiveTab('employees');
    }
    addToast(`Bem-vindo de volta, ${userData.name || 'Usuário'}!`, 'success');
  }, [addToast]);

  const handleLogout = async () => {
    if (window.confirm('Tem certeza de que deseja sair do sistema?')) {
      sessionStorage.clear();
      localStorage.removeItem('trynova_session');
      try {
        await logoutMsal();
      } catch (err) { console.warn('Falha ao sair do MSAL:', err); }
      if (typeof window !== 'undefined' && window.history) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      setUser(null);
      setIsLoggedIn(false);
      addToast('Sessão encerrada com segurança.', 'info');
    }
  };

  const existingTags = assets.map(a => a.tag);

  const assetCounts = {
    total: assets.length,
    stock: assets.filter(a => a.status === 'Em Estoque' && !isSpaceLocation(a.location)).length,
    maintenance: assets.filter(a => a.status === 'Manutenção').length,
    employees: employees.length,
    users: users.length
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <Layout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onLogout={handleLogout}
      theme={theme}
      toggleTheme={toggleTheme}
      user={user}
      onAddNewAsset={() => {
        const roleStr = String(user?.role || '').trim().toLowerCase();
        const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer' || roleStr.includes('recursos humanos') || roleStr === 'rh';
        if (isReadOnly) {
          addToast('Acesso de visualização. Não é permitido cadastrar patrimônios.', 'warning');
          return;
        }
        setEditingAsset(null);
        setIsFormOpen(true);
      }}
      toasts={toasts}
      onDismissToast={removeToast}
      assetCounts={assetCounts}
    >
      {isLoading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p>Carregando dados do acervo patrimonial...</p>
        </div>
      ) : activeTab === 'dashboard' ? (
        <Dashboard
          assets={assets}
          employees={employees}
          maintenances={maintenances}
          spaces={spaces}
          onNavigateToAssets={handleNavigateToAssetsWithFilter}
          onNavigateToTab={setActiveTab}
          onAddNewAsset={() => {
            const roleStr = String(user?.role || '').trim().toLowerCase();
            const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer' || roleStr.includes('recursos humanos') || roleStr === 'rh';
            if (isReadOnly) {
              addToast('Acesso de visualização. Não é permitido cadastrar patrimônios.', 'warning');
              return;
            }
            setEditingAsset(null);
            setIsFormOpen(true);
          }}
          currentUser={user}
        />
      ) : activeTab === 'stock' ? (
        <StockList
          assets={assets}
          employees={employees}
          spaces={spaces}
          onAssign={handleAssignAsset}
          onDecommission={handleDecommissionAsset}
          currentUser={user}
        />
      ) : activeTab === 'employees' ? (
        <EmployeesList
          assets={assets}
          employees={employees}
          onSaveEmployee={handleSaveEmployee}
          onDeleteEmployee={handleDeleteEmployee}
          onDecommission={handleDecommissionAsset}
          onSendToStock={handleSendToStockAsset}
          onOffboardEmployee={handleOffboardEmployee}
          currentUser={user}
        />
      ) : activeTab === 'maintenance' ? (
        <MaintenanceList
          maintenances={maintenances}
          assets={assets}
          employees={employees}
          onCreateMaintenance={handleCreateMaintenance}
          onUpdateMaintenance={handleUpdateMaintenance}
          onDeleteMaintenance={handleDeleteMaintenance}
          currentUser={user}
        />
      ) : activeTab === 'users' ? (
        <UsersList
          users={users}
          currentUser={user}
          onCreateUser={handleCreateUser}
          onUpdateUser={handleUpdateUser}
          onDeleteUser={handleDeleteUser}
          addToast={addToast}
        />
      ) : (
        <AssetList
          assets={assets}
          employees={employees}
          spaces={spaces}
          onEdit={handleEditAsset}
          onDelete={handleDeleteAsset}
          onDecommission={handleDecommissionAsset}
          onReactivate={handleReactivateAsset}
          onAddNew={() => {
            setEditingAsset(null);
            setIsFormOpen(true);
          }}
          onSendToStock={handleSendToStockAsset}
          onSendToMaintenance={(asset) => {
            handleCreateMaintenance({
              asset_id: asset.id,
              asset_tag: asset.tag,
              asset_name: asset.name,
              issue_description: 'Encaminhado para manutenção preventiva/corretiva',
              employee_name: asset.employee
            });
            setActiveTab('maintenance');
          }}
          onImportAssets={handleImportAssets}
          onBatchMoveToSpace={handleBatchMoveToSpace}
          onBatchReturnToStock={handleBatchReturnToStock}
          statusFilter={assetStatusFilter}
          setStatusFilter={setAssetStatusFilter}
          locationFilter={assetLocationFilter}
          setLocationFilter={setAssetLocationFilter}
          equipmentFilter={assetEquipmentFilter}
          setEquipmentFilter={setAssetEquipmentFilter}
          currentUser={user}
        />
      )}

      {/* Modal de Formulário de Patrimônio */}
      {isFormOpen && (
        <AssetForm
          asset={editingAsset}
          existingTags={existingTags}
          employees={employees}
          spaces={spaces}
          onSave={handleSaveAsset}
          onClose={() => {
            setIsFormOpen(false);
            setEditingAsset(null);
          }}
        />
      )}
    </Layout>
  );
}
