import React, { useState } from 'react';
import { Building2, ChevronDown, Globe, Package, Plus } from 'lucide-react';
import { useOperation } from '../context/OperationContext';

const TYPE_LABELS = {
  EXPORTACAO: 'Exportação',
  IMPORTACAO: 'Importação',
};

function formatCompanySummary(operation) {
  const parts = [];

  if (operation?.empresaBR?.razaoSocial) {
    parts.push(operation.empresaBR.razaoSocial);
  }

  if (operation?.empresaExterior?.nome) {
    parts.push(operation.empresaExterior.nome);
  }

  if (parts.length === 0) {
    return 'Sem empresas vinculadas';
  }

  return parts.join(' → ');
}

export default function OperationSwitcher({ collapsed = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const {
    operations,
    activeOperation,
    createOperation,
    setActiveOperationId,
  } = useOperation();

  if (!activeOperation) {
    return null;
  }

  const handleCreateOperation = (tipo) => {
    createOperation(tipo, { status: 'RASCUNHO' });
    setIsOpen(false);
  };

  const handleSelectOperation = (operationId) => {
    setActiveOperationId(operationId);
    setIsOpen(false);
  };

  if (collapsed) {
    return (
      <div className="operation-switcher operation-switcher-collapsed">
        <button
          className="operation-switcher-icon-btn"
          onClick={() => setIsOpen(prev => !prev)}
          title={`${activeOperation.id} — ${TYPE_LABELS[activeOperation.tipo] || 'Operação'}`}
        >
          <Package size={18} />
        </button>

        {isOpen && (
          <div className="operation-switcher-popover">
            <div className="operation-switcher-popover-header">{activeOperation.id}</div>
            <button className="operation-switcher-mini-action" onClick={() => handleCreateOperation('EXPORTACAO')}>
              <Globe size={14} /> Nova exportação
            </button>
            <button className="operation-switcher-mini-action" onClick={() => handleCreateOperation('IMPORTACAO')}>
              <Building2 size={14} /> Nova importação
            </button>
            <div className="operation-switcher-mini-list">
              {operations.map(operation => (
                <button
                  key={operation.id}
                  className={`operation-switcher-mini-item ${operation.id === activeOperation.id ? 'active' : ''}`}
                  onClick={() => handleSelectOperation(operation.id)}
                >
                  {operation.id}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`operation-switcher ${isOpen ? 'open' : ''}`}>
      <button className="operation-switcher-toggle" onClick={() => setIsOpen(prev => !prev)}>
        <div className="operation-switcher-label">OPERAÇÃO ATIVA</div>
        <div className="operation-switcher-main">
          <div className="operation-switcher-code-row">
            <span className="operation-switcher-code">{activeOperation.id}</span>
            <span className={`operation-switcher-badge ${activeOperation.tipo === 'EXPORTACAO' ? 'exportacao' : 'importacao'}`}>
              {TYPE_LABELS[activeOperation.tipo] || activeOperation.tipo}
            </span>
          </div>
          <div className="operation-switcher-name">{activeOperation.nome}</div>
          <div className="operation-switcher-summary">{formatCompanySummary(activeOperation)}</div>
        </div>
        <ChevronDown size={14} className="operation-switcher-chevron" />
      </button>

      {isOpen && (
        <div className="operation-switcher-panel">
          <div className="operation-switcher-actions">
            <button className="operation-switcher-action exportacao" onClick={() => handleCreateOperation('EXPORTACAO')}>
              <Plus size={14} /> Nova exportação
            </button>
            <button className="operation-switcher-action importacao" onClick={() => handleCreateOperation('IMPORTACAO')}>
              <Plus size={14} /> Nova importação
            </button>
          </div>

          <div className="operation-switcher-list">
            {operations.map(operation => (
              <button
                key={operation.id}
                className={`operation-switcher-item ${operation.id === activeOperation.id ? 'active' : ''}`}
                onClick={() => handleSelectOperation(operation.id)}
              >
                <div className="operation-switcher-item-row">
                  <span className="operation-switcher-item-code">{operation.id}</span>
                  <span className={`operation-switcher-badge ${operation.tipo === 'EXPORTACAO' ? 'exportacao' : 'importacao'}`}>
                    {TYPE_LABELS[operation.tipo] || operation.tipo}
                  </span>
                </div>
                <div className="operation-switcher-item-name">{operation.nome}</div>
                <div className="operation-switcher-item-summary">{formatCompanySummary(operation)}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
