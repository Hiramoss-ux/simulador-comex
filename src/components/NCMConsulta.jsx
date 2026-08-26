import React, { useState, useMemo, useCallback } from 'react';
import { Search, AlertCircle, ShieldCheck, Tag, Plus, Trash2, Edit3, Save, X, PackagePlus, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNCMList } from '../utils/useNCMList';
import { readJsonStorage, STORAGE_KEYS, writeJsonStorage } from '../constants/storage';
import { AVISO_TEC_DESCONHECIDA, rotularTEC, temTEC } from '../services/ncmTecService';

const PAGE_SIZE = 50;

function loadCustomNCMs() {
  return readJsonStorage(STORAGE_KEYS.CUSTOM_NCMS, []);
}

function saveCustomNCMs(list) {
  writeJsonStorage(STORAGE_KEYS.CUSTOM_NCMS, list);
}

const emptyNCM = {
  code: '', desc: '', unit: 'KG', tec: 0, ipi: 0, pis: 2.10, cofins: 9.65, lpco: false, custom: true,
};

const unitOptions = ['KG', 'UN', 'L', 'M3', 'G', 'PAR', 'M', 'M2', 'T', 'CX'];

function formatNCMCode(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return digits.slice(0, 4) + '.' + digits.slice(4);
  return digits.slice(0, 4) + '.' + digits.slice(4, 6) + '.' + digits.slice(6);
}

export default function NCMConsulta() {
  const [query, setQuery] = useState('');
  const [selectedNCM, setSelectedNCM] = useState(null);
  const [customNCMs, setCustomNCMs] = useState(loadCustomNCMs);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingNCM, setEditingNCM] = useState(null);
  const [form, setForm] = useState({ ...emptyNCM });
  const [formErrors, setFormErrors] = useState({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [page, setPage] = useState(0);

  // Use the full TIPI-based NCM list from the hook
  const { ncmList: fullNCMList, refresh: refreshHook } = useNCMList();

  const results = useMemo(() => {
    setPage(0); // reset page when query changes
    if (!query.trim()) return fullNCMList;
    const q = query.toLowerCase().replace(/\./g, '');
    return fullNCMList.filter(n =>
      n.code.replace(/\./g, '').includes(q) ||
      n.desc.toLowerCase().includes(q)
    );
  }, [query, fullNCMList]);

  const validateForm = useCallback((data) => {
    const errors = {};
    const digits = data.code.replace(/\D/g, '');
    if (digits.length !== 8) errors.code = 'O código NCM deve ter exatamente 8 dígitos';
    if (!data.desc.trim()) errors.desc = 'A descrição é obrigatória';
    if (data.desc.trim().length < 5) errors.desc = 'Descrição muito curta (mín. 5 caracteres)';
    if (data.tec < 0 || data.tec > 100) errors.tec = 'TEC deve ser entre 0% e 100%';
    if (data.ipi < 0 || data.ipi > 100) errors.ipi = 'IPI deve ser entre 0% e 100%';
    if (data.pis < 0 || data.pis > 100) errors.pis = 'PIS deve ser entre 0% e 100%';
    if (data.cofins < 0 || data.cofins > 100) errors.cofins = 'COFINS deve ser entre 0% e 100%';
    return errors;
  }, []);

  const openAddModal = () => {
    setForm({ ...emptyNCM });
    setFormErrors({});
    setEditingNCM(null);
    setShowAddModal(true);
  };

  const openEditModal = (ncm) => {
    setForm({ ...ncm });
    setFormErrors({});
    setEditingNCM(ncm.code);
    setShowAddModal(true);
    setSelectedNCM(null);
  };

  const handleSave = () => {
    const errors = validateForm(form);

    // Check for duplicate code (only if adding new or changing code)
    if (!editingNCM || editingNCM !== form.code) {
      const exists = fullNCMList.find(n => n.code === form.code);
      if (exists) errors.code = 'Este código NCM já existe na base de dados';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const newNCM = { ...form, custom: true };
    let updated;
    if (editingNCM) {
      updated = customNCMs.map(c => c.code === editingNCM ? newNCM : c);
    } else {
      updated = [...customNCMs, newNCM];
    }

    setCustomNCMs(updated);
    saveCustomNCMs(updated);
    refreshHook();
    setShowAddModal(false);
    setForm({ ...emptyNCM });
    setEditingNCM(null);
  };

  const handleDelete = (code) => {
    const updated = customNCMs.filter(c => c.code !== code);
    setCustomNCMs(updated);
    saveCustomNCMs(updated);
    refreshHook();
    setShowDeleteConfirm(null);
    setSelectedNCM(null);
  };

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
    }
  };

  const customCount = customNCMs.length;

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Classificação Fiscal de Mercadorias (NCM)</h2>
        <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Consulte códigos NCM, alíquotas TEC e necessidade de LPCO</p>
      </div>

      <div className="gov-card" style={{ marginBottom: 20 }}>
        <div className="gov-card-body" style={{ padding: '16px 20px' }}>
          <div className="ncm-search-bar">
            <input className="gov-input" placeholder="🔍 Buscar por código NCM ou descrição da mercadoria..."
              value={query} onChange={e => setQuery(e.target.value)} autoFocus />
            <button className="gov-btn gov-btn-primary"><Search size={16} /> Consultar</button>
            <button className="gov-btn gov-btn-success" onClick={openAddModal}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Plus size={16} /> Adicionar NCM
            </button>
          </div>
          <div style={{ fontSize: 12, color: '#888', marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>
              {results.length} resultado(s) encontrado(s) — Base contém {fullNCMList.length} NCMs
              {customCount > 0 && (
                <span style={{ marginLeft: 8 }}>
                  <span className="gov-badge gov-badge-info" style={{ fontSize: 10 }}>
                    <PackagePlus size={11} style={{ marginRight: 3, verticalAlign: 'middle' }} />
                    {customCount} personalizada{customCount > 1 ? 's' : ''}
                  </span>
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="gov-card">
        <div className="gov-table-wrapper" style={{ border: 'none' }}>
          <table className="gov-table">
            <thead>
              <tr>
                <th>Código NCM</th>
                <th>Descrição</th>
                <th>Unidade</th>
                <th>TEC (II) %</th>
                <th>IPI %</th>
                <th>PIS %</th>
                <th>COFINS %</th>
                <th>LPCO</th>
                <th style={{ width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {results.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 32, color: '#888' }}>Nenhum resultado encontrado para "{query}"</td></tr>
              ) : results.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(n => (
                <tr key={n.code} className="clickable" onClick={() => setSelectedNCM(n)}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1351B4', fontSize: 13 }}>
                    {n.code}
                    {(n.custom || n._custom) && (
                      <span className="ncm-custom-badge" title="NCM adicionada manualmente">✦</span>
                    )}
                  </td>
                  <td style={{ maxWidth: 300 }}>{n.desc}</td>
                  <td><span className="gov-badge gov-badge-neutral">{n.unit}</span></td>
                  <td style={{ fontWeight: 600, textAlign: 'center' }}>{rotularTEC(n)}</td>
                  <td style={{ textAlign: 'center' }}>{typeof n.ipiOriginal === 'string' && n.ipiOriginal === 'NT' ? 'NT' : `${n.ipi}%`}</td>
                  <td style={{ textAlign: 'center' }}>{n.pis}%</td>
                  <td style={{ textAlign: 'center' }}>{n.cofins}%</td>
                  <td style={{ textAlign: 'center' }}>
                    {n.lpco ?
                      <span className="gov-badge gov-badge-warning" title="Requer LPCO (anuência)">⚠ SIM</span> :
                      <span className="gov-badge gov-badge-success">NÃO</span>
                    }
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {(n.custom || n._custom) && (
                      <button
                        className="ncm-action-btn ncm-action-edit"
                        title="Editar NCM"
                        onClick={e => { e.stopPropagation(); openEditModal(n); }}
                      >
                        <Edit3 size={13} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {results.length > PAGE_SIZE && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderTop: '1px solid #E5E7EB', fontSize: 13 }}>
            <span style={{ color: '#555' }}>
              Mostrando {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, results.length)} de {results.length.toLocaleString('pt-BR')} NCMs
            </span>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                className="gov-btn gov-btn-sm gov-btn-outline"
                disabled={page === 0}
                onClick={() => setPage(p => p - 1)}
                style={{ display: 'flex', alignItems: 'center', gap: 4 }}
              >
                <ChevronLeft size={14} /> Anterior
              </button>
              <span style={{ color: '#071D41', fontWeight: 700, minWidth: 80, textAlign: 'center' }}>
                Página {page + 1} / {Math.ceil(results.length / PAGE_SIZE)}
              </span>
              <button
                className="gov-btn gov-btn-sm gov-btn-outline"
                disabled={(page + 1) * PAGE_SIZE >= results.length}
                onClick={() => setPage(p => p + 1)}
                style={{ display: 'flex', alignItems: 'center', gap: 4 }}
              >
                Próxima <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* NCM Detail Modal */}
      {selectedNCM && (
        <div className="gov-modal-overlay" onClick={() => setSelectedNCM(null)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="gov-modal-header">
              <h3>Detalhes NCM: {selectedNCM.code}</h3>
              <button className="gov-modal-close" onClick={() => setSelectedNCM(null)}>✕</button>
            </div>
            <div className="gov-modal-body">
              {selectedNCM.custom && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span className="gov-badge gov-badge-info" style={{ fontSize: 11, padding: '3px 10px' }}>
                    <PackagePlus size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    NCM Personalizada
                  </span>
                </div>
              )}

              <div style={{ background: '#E0EDFF', padding: 16, borderRadius: 8, marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#555', marginBottom: 4 }}>Código NCM</div>
                <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'monospace', color: '#1351B4' }}>{selectedNCM.code}</div>
              </div>

              <div className="gov-field">
                <label className="gov-label">Descrição</label>
                <div style={{ fontWeight: 500, fontSize: 15 }}>{selectedNCM.desc}</div>
              </div>

              <div className="gov-form-row cols-3" style={{ marginTop: 16 }}>
                <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 6, textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>Alíq. TEC (II)</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: temTEC(selectedNCM) ? '#071D41' : '#B45309' }}>{rotularTEC(selectedNCM)}</div>
                </div>
                <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 6, textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>Alíq. IPI</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#071D41' }}>{selectedNCM.ipi}%</div>
                </div>
                <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 6, textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>Unidade</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#071D41' }}>{selectedNCM.unit}</div>
                </div>
              </div>

              <div className="gov-form-row cols-2" style={{ marginTop: 12 }}>
                <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 6, textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>PIS-Importação</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{selectedNCM.pis}%</div>
                </div>
                <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 6, textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>COFINS-Importação</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{selectedNCM.cofins}%</div>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <label className="gov-label">Exigência de LPCO (Anuência)</label>
                {selectedNCM.lpco ? (
                  <div className="gov-alert gov-alert-warning" style={{ margin: '8px 0 0' }}>
                    <AlertCircle size={16} />
                    <span>Esta NCM <strong>requer LPCO</strong> — necessário obter licença/anuência de órgão(s) competente(s) antes do despacho aduaneiro.</span>
                  </div>
                ) : (
                  <div className="gov-alert gov-alert-success" style={{ margin: '8px 0 0' }}>
                    <ShieldCheck size={16} />
                    <span>Esta NCM <strong>não requer LPCO</strong> — dispensada de anuência prévia para importação/exportação padrão.</span>
                  </div>
                )}
              </div>
            </div>
            <div className="gov-modal-footer" style={{ display: 'flex', justifyContent: selectedNCM.custom ? 'space-between' : 'flex-end', gap: 8 }}>
              {selectedNCM.custom && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="gov-btn gov-btn-primary" onClick={() => openEditModal(selectedNCM)}
                    style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Edit3 size={14} /> Editar
                  </button>
                  <button className="gov-btn gov-btn-danger" onClick={() => setShowDeleteConfirm(selectedNCM.code)}
                    style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Trash2 size={14} /> Excluir
                  </button>
                </div>
              )}
              <button className="gov-btn gov-btn-secondary" onClick={() => setSelectedNCM(null)}>Fechar</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit NCM Modal */}
      {showAddModal && (
        <div className="gov-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="gov-modal ncm-add-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <div className="gov-modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {editingNCM ? <Edit3 size={18} /> : <Plus size={18} />}
                {editingNCM ? 'Editar NCM Personalizada' : 'Adicionar Nova NCM'}
              </h3>
              <button className="gov-modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <div className="gov-modal-body">
              <div className="gov-alert gov-alert-info" style={{ marginBottom: 20 }}>
                <Tag size={16} />
                <span>
                  Preencha os dados da NCM que deseja adicionar à base do simulador.
                  As NCMs personalizadas ficam salvas localmente no seu navegador.
                </span>
              </div>

              {/* Code + Unit Row */}
              <div className="gov-form-row cols-2" style={{ marginBottom: 16 }}>
                <div className="gov-field">
                  <label className="gov-label">Código NCM <span style={{ color: '#E52207' }}>*</span></label>
                  <input
                    className={`gov-input ${formErrors.code ? 'gov-input-error' : ''}`}
                    placeholder="0000.00.00"
                    value={form.code}
                    onChange={e => updateField('code', formatNCMCode(e.target.value))}
                    maxLength={10}
                    disabled={!!editingNCM}
                    style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, letterSpacing: 1 }}
                  />
                  {formErrors.code && <div className="ncm-field-error">{formErrors.code}</div>}
                  <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>Formato: 0000.00.00 (8 dígitos)</div>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Unidade Estatística <span style={{ color: '#E52207' }}>*</span></label>
                  <select
                    className="gov-input"
                    value={form.unit}
                    onChange={e => updateField('unit', e.target.value)}
                  >
                    {unitOptions.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="gov-field" style={{ marginBottom: 16 }}>
                <label className="gov-label">Descrição da Mercadoria <span style={{ color: '#E52207' }}>*</span></label>
                <input
                  className={`gov-input ${formErrors.desc ? 'gov-input-error' : ''}`}
                  placeholder="Ex: Café torrado, não descafeinado, em grão"
                  value={form.desc}
                  onChange={e => updateField('desc', e.target.value)}
                />
                {formErrors.desc && <div className="ncm-field-error">{formErrors.desc}</div>}
              </div>

              {/* Tax Row */}
              <div style={{ marginBottom: 16 }}>
                <label className="gov-label" style={{ marginBottom: 10, display: 'block' }}>Alíquotas Tributárias (%)</label>
                <div className="ncm-tax-grid">
                  <div className="ncm-tax-field">
                    <label className="ncm-tax-label">TEC (II)</label>
                    <input
                      className={`gov-input ncm-tax-input ${formErrors.tec ? 'gov-input-error' : ''}`}
                      type="number" min="0" max="100" step="0.01"
                      value={form.tec}
                      onChange={e => updateField('tec', parseFloat(e.target.value) || 0)}
                    />
                    {formErrors.tec && <div className="ncm-field-error">{formErrors.tec}</div>}
                  </div>
                  <div className="ncm-tax-field">
                    <label className="ncm-tax-label">IPI</label>
                    <input
                      className={`gov-input ncm-tax-input ${formErrors.ipi ? 'gov-input-error' : ''}`}
                      type="number" min="0" max="100" step="0.01"
                      value={form.ipi}
                      onChange={e => updateField('ipi', parseFloat(e.target.value) || 0)}
                    />
                    {formErrors.ipi && <div className="ncm-field-error">{formErrors.ipi}</div>}
                  </div>
                  <div className="ncm-tax-field">
                    <label className="ncm-tax-label">PIS</label>
                    <input
                      className={`gov-input ncm-tax-input ${formErrors.pis ? 'gov-input-error' : ''}`}
                      type="number" min="0" max="100" step="0.01"
                      value={form.pis}
                      onChange={e => updateField('pis', parseFloat(e.target.value) || 0)}
                    />
                    {formErrors.pis && <div className="ncm-field-error">{formErrors.pis}</div>}
                  </div>
                  <div className="ncm-tax-field">
                    <label className="ncm-tax-label">COFINS</label>
                    <input
                      className={`gov-input ncm-tax-input ${formErrors.cofins ? 'gov-input-error' : ''}`}
                      type="number" min="0" max="100" step="0.01"
                      value={form.cofins}
                      onChange={e => updateField('cofins', parseFloat(e.target.value) || 0)}
                    />
                    {formErrors.cofins && <div className="ncm-field-error">{formErrors.cofins}</div>}
                  </div>
                </div>
              </div>

              {/* LPCO Toggle */}
              <div className="ncm-lpco-toggle" style={{ marginBottom: 8 }}>
                <label className="gov-label" style={{ marginBottom: 0 }}>Exige LPCO (Anuência)?</label>
                <button
                  type="button"
                  className={`ncm-toggle-btn ${form.lpco ? 'active' : ''}`}
                  onClick={() => updateField('lpco', !form.lpco)}
                >
                  <span className="ncm-toggle-track">
                    <span className="ncm-toggle-thumb" />
                  </span>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{form.lpco ? 'SIM' : 'NÃO'}</span>
                </button>
              </div>
            </div>
            <div className="gov-modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowAddModal(false)}>
                <X size={14} /> Cancelar
              </button>
              <button className="gov-btn gov-btn-primary" onClick={handleSave}
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Save size={14} /> {editingNCM ? 'Salvar Alterações' : 'Adicionar NCM'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="gov-modal-overlay" onClick={() => setShowDeleteConfirm(null)} style={{ zIndex: 1100 }}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="gov-modal-header" style={{ background: '#FEF2F2' }}>
              <h3 style={{ color: '#E52207', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Trash2 size={18} /> Confirmar Exclusão
              </h3>
              <button className="gov-modal-close" onClick={() => setShowDeleteConfirm(null)}>✕</button>
            </div>
            <div className="gov-modal-body">
              <p style={{ fontSize: 14, marginBottom: 8 }}>
                Tem certeza que deseja excluir a NCM <strong style={{ fontFamily: 'monospace' }}>{showDeleteConfirm}</strong>?
              </p>
              <p style={{ fontSize: 13, color: '#888' }}>
                Esta ação não pode ser desfeita. A NCM será removida permanentemente da sua base personalizada.
              </p>
            </div>
            <div className="gov-modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowDeleteConfirm(null)}>Cancelar</button>
              <button className="gov-btn gov-btn-danger" onClick={() => handleDelete(showDeleteConfirm)}
                style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Trash2 size={14} /> Excluir Permanentemente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
