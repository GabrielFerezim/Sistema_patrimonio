import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  MoreHorizontal,
  Pencil,
  Layers,
  Wrench,
  FileText,
  RotateCcw,
  ArchiveX,
  Trash2
} from 'lucide-react';
import { gerarFichaManutencao } from '../utils/gerarFichaManutencao';

export default function AssetActionsDropdown({
  asset,
  onEdit,
  onSendToStock,
  onSendToMaintenance,
  onDecommission,
  onReactivate,
  onDelete,
  userRole = 'Administrador'
}) {
  const roleStr = String(userRole || '').trim().toLowerCase();
  const isReadOnly = roleStr.includes('visualizador') || roleStr === 'viewer';
  const isAdmin = roleStr.includes('administrador') || roleStr === 'admin';
  const [open, setOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (isReadOnly) return;
    const handleClickOutside = (e) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target) &&
        menuRef.current &&
        !menuRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleScroll = () => {
      if (open) setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [open, isReadOnly]);

  if (isReadOnly) {
    return <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Somente leitura</span>;
  }

  const toggleDropdown = (e) => {
    e.stopPropagation();
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const menuWidth = 210;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpwards = spaceBelow < 260 && rect.top > 260;

      const top = openUpwards ? rect.top - 8 : rect.bottom + 6;
      let right = window.innerWidth - rect.right;

      if (right + menuWidth > window.innerWidth) {
        right = 16;
      }

      setDropdownStyle({
        position: 'fixed',
        top: openUpwards ? 'auto' : `${top}px`,
        bottom: openUpwards ? `${window.innerHeight - rect.top + 6}px` : 'auto',
        right: `${Math.max(12, right)}px`,
        zIndex: 99999
      });
    }
    setOpen((prev) => !prev);
  };

  const isDecommissioned = asset.status === 'Baixado' || asset.status === 'decommissioned';
  const isInUse = asset.status === 'Em Uso';
  const isInMaintenance = asset.status === 'Manutenção';

  return (
    <div style={{ position: 'relative', display: 'inline-block' }} ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        className="actions-dropdown-btn"
        onClick={toggleDropdown}
        title="Mais ações"
        aria-expanded={open}
      >
        <MoreHorizontal size={15} />
      </button>

      {open &&
        createPortal(
          <div
            className="actions-dropdown-portal"
            style={dropdownStyle}
            ref={menuRef}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: '0.4rem 0.65rem',
                borderBottom: '1px solid var(--border-color)',
                marginBottom: '0.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.74rem'
              }}
            >
              <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-main)' }}>
                #{asset.tag}
              </strong>
              <span style={{ color: 'var(--text-muted)' }}>{asset.status}</span>
            </div>

            {onEdit && (
              <button
                type="button"
                className="actions-dropdown-item"
                onClick={() => {
                  setOpen(false);
                  onEdit(asset);
                }}
              >
                <Pencil size={14} />
                <span>Editar Dados</span>
              </button>
            )}

            {isInUse && onSendToStock && (
              <button
                type="button"
                className="actions-dropdown-item"
                onClick={() => {
                  setOpen(false);
                  onSendToStock(asset.id);
                }}
              >
                <Layers size={14} />
                <span>Devolver ao Estoque</span>
              </button>
            )}

            {!isInMaintenance && !isDecommissioned && onSendToMaintenance && (
              <button
                type="button"
                className="actions-dropdown-item"
                onClick={() => {
                  setOpen(false);
                  onSendToMaintenance(asset);
                }}
              >
                <Wrench size={14} />
                <span>Enviar p/ Manutenção</span>
              </button>
            )}

            <button
              type="button"
              className="actions-dropdown-item"
              onClick={() => {
                setOpen(false);
                gerarFichaManutencao(null, asset);
              }}
            >
              <FileText size={14} />
              <span>Ficha Técnica / OS</span>
            </button>

            {isDecommissioned && onReactivate && (
              <button
                type="button"
                className="actions-dropdown-item"
                onClick={() => {
                  setOpen(false);
                  onReactivate(asset.id);
                }}
              >
                <RotateCcw size={14} />
                <span>Reativar no Estoque</span>
              </button>
            )}

            <div className="actions-dropdown-divider" />

            {!isDecommissioned && onDecommission && (
              <button
                type="button"
                className="actions-dropdown-item"
                style={{ color: 'var(--color-warning)' }}
                onClick={() => {
                  setOpen(false);
                  onDecommission(asset);
                }}
              >
                <ArchiveX size={14} />
                <span>Dar Baixa (Inativar)</span>
              </button>
            )}

            {isAdmin && onDelete && (
              <button
                type="button"
                className="actions-dropdown-item danger"
                onClick={() => {
                  setOpen(false);
                  onDelete(asset);
                }}
              >
                <Trash2 size={14} />
                <span>Excluir Patrimônio</span>
              </button>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
