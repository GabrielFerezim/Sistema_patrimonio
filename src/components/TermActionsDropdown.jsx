import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronDown,
  FileText,
  FileDown,
  Upload,
  CheckCircle2,
  Trash2
} from 'lucide-react';

export default function TermActionsDropdown({
  emp,
  hasSignedTerm = false,
  signedTermName = '',
  onDownloadBlank,
  onDownloadReturn,
  onUploadSigned,
  onDownloadSigned,
  onRemoveSigned,
  isReadOnly = false
}) {
  const [open, setOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const containerRef = useRef(null);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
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
    const handleScroll = () => setOpen(false);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpwards = spaceBelow < 240 && spaceAbove > spaceBelow;

    setDropdownStyle({
      position: 'fixed',
      right: Math.max(12, window.innerWidth - rect.right),
      top: openUpwards ? 'auto' : `${rect.bottom + 6}px`,
      bottom: openUpwards ? `${window.innerHeight - rect.top + 6}px` : 'auto',
      zIndex: 99999
    });
  };

  const toggleOpen = (e) => {
    e.stopPropagation();
    if (!open) updatePosition();
    setOpen((o) => !o);
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block' }} ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={toggleOpen}
        title={hasSignedTerm ? `Termo assinado: ${signedTermName}` : 'Opções de Termo'}
        style={{ gap: '0.35rem' }}
      >
        {hasSignedTerm && (
          <span
            style={{
              width: '7px',
              height: '7px',
              backgroundColor: 'var(--color-success)',
              borderRadius: '50%',
              display: 'inline-block'
            }}
          />
        )}
        <span>Termos</span>
        <ChevronDown size={13} />
      </button>

      {open &&
        createPortal(
          <div className="actions-dropdown-portal" style={dropdownStyle} ref={menuRef}>
            {hasSignedTerm && onDownloadSigned && (
              <button
                type="button"
                className="actions-dropdown-item"
                style={{ color: 'var(--color-success)', fontWeight: 600 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onDownloadSigned(emp?.id);
                  setOpen(false);
                }}
              >
                <CheckCircle2 size={14} />
                <span>Baixar Termo Assinado</span>
              </button>
            )}

            {onDownloadBlank && (
              <button
                type="button"
                className="actions-dropdown-item"
                onClick={(e) => {
                  e.stopPropagation();
                  onDownloadBlank(emp);
                  setOpen(false);
                }}
              >
                <FileText size={14} />
                <span>Termo de Responsabilidade</span>
              </button>
            )}

            {onDownloadReturn && (
              <button
                type="button"
                className="actions-dropdown-item"
                onClick={(e) => {
                  e.stopPropagation();
                  onDownloadReturn(emp);
                  setOpen(false);
                }}
              >
                <FileDown size={14} />
                <span>Termo de Devolução PDF</span>
              </button>
            )}

            {!isReadOnly && onUploadSigned && (
              <button
                type="button"
                className="actions-dropdown-item"
                onClick={(e) => {
                  e.stopPropagation();
                  onUploadSigned(emp?.id);
                  setOpen(false);
                }}
              >
                <Upload size={14} />
                <span>Anexar Termo Assinado</span>
              </button>
            )}

            {!isReadOnly && hasSignedTerm && onRemoveSigned && (
              <>
                <div className="actions-dropdown-divider" />
                <button
                  type="button"
                  className="actions-dropdown-item danger"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveSigned(emp?.id);
                    setOpen(false);
                  }}
                >
                  <Trash2 size={14} />
                  <span>Remover Anexo</span>
                </button>
              </>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
