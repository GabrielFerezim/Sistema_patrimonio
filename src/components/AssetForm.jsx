import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function AssetForm({ asset, onSave, onClose, existingTags = [], employees = [], spaces = [] }) {
  const isEdit = !!asset;

  const [formData, setFormData] = useState({
    name: '',
    equipment: 'Notebook',
    tag: '',
    employee: '',
    location: 'Estoque Central',
    status: 'Em Estoque',
    condition: 'Novo',
    serial_number: '',
    purchase_date: '',
    value: '',
    notes: ''
  });

  const [errors, setErrors] = useState({});

  const defaultSectors = [
    'Tecnologia da Informação',
    'Recursos Humanos',
    'Financeiro',
    'Marketing',
    'Vendas',
    'Operações',
    'Diretoria',
    'Administração'
  ];

  const dynamicSectors = Array.from(
    new Set([...defaultSectors, ...employees.map((e) => e.sector).filter(Boolean)])
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  useEffect(() => {
    if (asset) {
      setFormData({
        name: asset.name || '',
        equipment: asset.equipment || 'Notebook',
        tag: asset.tag || '',
        employee: asset.employee || '',
        location: asset.location || 'Estoque Central',
        status: asset.status || 'Em Estoque',
        condition: asset.condition || 'Novo',
        serial_number: asset.serial_number || '',
        purchase_date: asset.purchase_date || '',
        value: asset.value ? String(asset.value) : '',
        notes: asset.notes || ''
      });
    } else {
      const numericTags = existingTags
        .map((t) => {
          const match = String(t).match(/\d+/);
          return match ? parseInt(match[0], 10) : 0;
        })
        .filter((n) => !isNaN(n));
      const maxTagNum = numericTags.length > 0 ? Math.max(...numericTags) : existingTags.length;
      const nextTag = `PAT-${String(maxTagNum + 1).padStart(3, '0')}`;
      setFormData((prev) => ({
        ...prev,
        tag: nextTag,
        location: 'Estoque Central',
        status: 'Em Estoque'
      }));
    }
  }, [asset, existingTags]);

  const isSpaceLocation = (loc) => {
    if (!loc) return false;
    const cleanLoc = loc.trim().toLowerCase();
    return (
      cleanLoc !== 'estoque' &&
      cleanLoc !== 'estoque central' &&
      spaces.some((s) => s.name && s.name.trim().toLowerCase() === cleanLoc)
    );
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === 'status') {
        if (value !== 'Em Uso') {
          updated.employee = '';
        }
        if (value === 'Em Estoque' && prev.location !== 'Estoque Central') {
          updated.location = 'Estoque Central';
        }
      }

      if (name === 'location') {
        if (isSpaceLocation(value)) {
          if (updated.status === 'Em Estoque') {
            updated.status = 'Em Uso';
          }
          updated.employee = '';
        } else if (value === 'Estoque Central') {
          updated.status = 'Em Estoque';
          updated.employee = '';
        }
      }

      if (name === 'employee' && value.trim() !== '') {
        if (prev.status !== 'Em Uso') {
          updated.status = 'Em Uso';
        }
        const selectedEmp = employees.find((emp) => emp.name === value);
        if (selectedEmp && selectedEmp.sector) {
          updated.location = selectedEmp.sector;
        }
      }

      return updated;
    });

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'O nome do patrimônio é obrigatório.';
    if (!formData.equipment.trim()) newErrors.equipment = 'O tipo de equipamento é obrigatório.';

    if (!formData.tag.trim()) {
      newErrors.tag = 'A tag/código do patrimônio é obrigatória.';
    } else {
      const cleanTag = formData.tag.trim().toUpperCase();
      const isDuplicate = existingTags.some(
        (t) =>
          String(t).toUpperCase() === cleanTag && (!isEdit || String(asset.tag).toUpperCase() !== cleanTag)
      );
      if (isDuplicate) {
        newErrors.tag = 'Este número de patrimônio já está cadastrado.';
      }
    }

    if (!formData.location || !formData.location.trim()) {
      newErrors.location = 'Selecione a localização ou setor.';
    }

    if (formData.status === 'Em Uso' && !formData.employee.trim() && !isSpaceLocation(formData.location)) {
      newErrors.employee = 'Defina um colaborador responsável ou aloque em uma sala/espaço.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const isSpace = isSpaceLocation(formData.location);
      let finalStatus = formData.status;
      if (isSpace && finalStatus === 'Em Estoque') {
        finalStatus = 'Em Uso';
      }

      onSave({
        ...(isEdit ? asset : {}),
        ...formData,
        status: finalStatus,
        id: isEdit ? asset.id : Date.now(),
        tag: formData.tag.trim().toUpperCase(),
        name: formData.name.trim(),
        location: formData.location.trim(),
        employee: finalStatus === 'Em Uso' ? (formData.employee ? formData.employee.trim() : null) : null,
        serial_number: formData.serial_number ? formData.serial_number.trim() : null,
        value: formData.value ? parseFloat(formData.value) : null,
        notes: formData.notes ? formData.notes.trim() : null
      });
    }
  };

  const errStyle = { fontSize: '0.75rem', color: 'var(--color-danger)' };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '620px' }}>
        <header className="modal-header">
          <div>
            <h3>{isEdit ? 'Editar Patrimônio' : 'Cadastrar Novo Patrimônio'}</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              Preencha os dados e especificações técnicas do equipamento
            </p>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="tag">Nº Patrimônio (Tag) *</label>
                <input
                  type="text"
                  id="tag"
                  name="tag"
                  className="form-input"
                  value={formData.tag}
                  onChange={handleChange}
                  placeholder="Ex: PAT-001"
                />
                {errors.tag && <span style={errStyle}>{errors.tag}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="equipment">Categoria *</label>
                <select
                  id="equipment"
                  name="equipment"
                  className="form-select"
                  value={formData.equipment}
                  onChange={handleChange}
                >
                  <option value="Notebook">Notebook</option>
                  <option value="Desktop">Desktop (Computador)</option>
                  <option value="Monitor">Monitor</option>
                  <option value="Teclado/Mouse">Teclado / Mouse</option>
                  <option value="Celular/Smartphone">Celular / Smartphone</option>
                  <option value="Cadeira Ergonômica">Cadeira Ergonômica</option>
                  <option value="Impressora">Impressora</option>
                  <option value="Servidor/Rede">Equipamento de Rede / Servidor</option>
                  <option value="Nobreak/Filtro">Nobreak / Estabilizador</option>
                  <option value="Outros">Outros</option>
                </select>
                {errors.equipment && <span style={errStyle}>{errors.equipment}</span>}
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="name">Nome / Modelo do Equipamento *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-input"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ex: Dell Latitude 3420 14'' Core i5 16GB"
                />
                {errors.name && <span style={errStyle}>{errors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="serial_number">Número de Série (S/N)</label>
                <input
                  type="text"
                  id="serial_number"
                  name="serial_number"
                  className="form-input"
                  value={formData.serial_number}
                  onChange={handleChange}
                  placeholder="Ex: BR-DL-3420-XX"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="value">Valor Estimado (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  id="value"
                  name="value"
                  className="form-input"
                  value={formData.value}
                  onChange={handleChange}
                  placeholder="0.00"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="location">Localização / Setor *</label>
                <select
                  id="location"
                  name="location"
                  className="form-select"
                  value={formData.location}
                  onChange={handleChange}
                >
                  <optgroup label="Armazenamento">
                    <option value="Estoque Central">Estoque Central</option>
                  </optgroup>

                  {spaces && spaces.length > 0 && (
                    <optgroup label="Salas e Espaços Trynova">
                      {spaces.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name} ({s.floor})
                        </option>
                      ))}
                    </optgroup>
                  )}

                  <optgroup label="Setores da Empresa">
                    {dynamicSectors.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </optgroup>

                  {formData.location &&
                    formData.location !== 'Estoque Central' &&
                    !spaces.some((s) => s.name === formData.location) &&
                    !dynamicSectors.includes(formData.location) && (
                      <optgroup label="Local Atual">
                        <option value={formData.location}>{formData.location}</option>
                      </optgroup>
                    )}
                </select>
                {errors.location && <span style={errStyle}>{errors.location}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="status">Status *</label>
                <select
                  id="status"
                  name="status"
                  className="form-select"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Em Estoque">Em Estoque (Disponível)</option>
                  <option value="Em Uso">Em Uso (Alocado)</option>
                  <option value="Manutenção">Em Manutenção</option>
                  <option value="Baixado">Baixado (Inativo)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Estado de Conservação *</label>
                <div style={{ display: 'flex', gap: '1.25rem', padding: '0.45rem 0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="condition"
                      value="Novo"
                      checked={formData.condition === 'Novo'}
                      onChange={handleChange}
                    />
                    <span>Novo</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="condition"
                      value="Usado"
                      checked={formData.condition === 'Usado'}
                      onChange={handleChange}
                    />
                    <span>Usado</span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="employee">
                  Responsável {formData.status === 'Em Uso' ? '*' : '(Quando Em Uso)'}
                </label>
                <select
                  id="employee"
                  name="employee"
                  className="form-select"
                  value={formData.employee}
                  onChange={handleChange}
                  disabled={formData.status !== 'Em Uso'}
                >
                  <option value="">
                    {employees.length === 0 ? 'Nenhum colaborador' : 'Selecione um colaborador...'}
                  </option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.name}>
                      {emp.name} ({emp.sector})
                    </option>
                  ))}
                </select>
                {errors.employee && <span style={errStyle}>{errors.employee}</span>}
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="notes">Observações / Especificações</label>
                <textarea
                  id="notes"
                  name="notes"
                  className="form-textarea"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Ex: SSD 512GB, 16GB RAM, carregador original..."
                />
              </div>
            </div>
          </div>

          <footer className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? 'Salvar Alterações' : 'Cadastrar Patrimônio'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
