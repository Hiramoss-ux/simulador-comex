import React, { useState } from 'react';
import { Plus, Package, Edit3, Trash2, Eye, X, Search, AlertCircle, CheckCircle2 } from 'lucide-react';
import { orgaosAnuentes } from '../data/declarationSamples';
import { getFullNCMList } from '../utils/useNCMList';
import NCMCombobox from './NCMCombobox';

export default function CatalogoProdutos() {
  const [produtos, setProdutos] = useState([
    { id: 1, ncm: '0901.21.00', descricao: 'Café torrado, não descafeinado, em grão', marca: 'Café Premium Brasil', modelo: 'Grão Arábica Especial', atributos: 'Torrefação média, origem Minas Gerais, safra 2024', status: 'ATIVO' },
    { id: 2, ncm: '1201.90.00', descricao: 'Soja em grãos, não triturada', marca: 'AgriBrasil', modelo: 'Soja Tipo 1', atributos: 'Transgênica, umidade máx. 14%', status: 'ATIVO' },
    { id: 3, ncm: '8517.12.31', descricao: 'Telefones celulares portáteis', marca: 'Xiaomi', modelo: 'Redmi Note 13 Pro', atributos: 'Tela 6.67", 256GB, 5G', status: 'ATIVO' },
    { id: 4, ncm: '8703.23.10', descricao: 'Automóveis de passageiros, motor 2.0L turbo', marca: 'BMW', modelo: '320i Sport GP', atributos: 'Motor 2.0 turbo, 184cv, automático', status: 'INATIVO' },
    { id: 5, ncm: '2601.11.00', descricao: 'Minérios de ferro não aglomerados', marca: 'Vale Mineração', modelo: 'Finos de Carajás', atributos: 'Teor Fe 65%, umidade 8%', status: 'ATIVO' },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [formData, setFormData] = useState({
    ncm: '', descricao: '', marca: '', modelo: '', atributos: '',
  });
  const ncmOptions = getFullNCMList();

  const update = (f, v) => setFormData(prev => ({ ...prev, [f]: v }));

  const openNew = () => {
    setFormData({ ncm: '', descricao: '', marca: '', modelo: '', atributos: '' });
    setEditingId(null);
    setShowModal(true);
  };
  const openEdit = (p) => {
    setFormData({ ncm: p.ncm, descricao: p.descricao, marca: p.marca, modelo: p.modelo, atributos: p.atributos });
    setEditingId(p.id);
    setShowModal(true);
  };
  const save = () => {
    if (!formData.ncm || !formData.descricao) return;
    if (editingId) {
      setProdutos(prev => prev.map(p => p.id === editingId ? { ...p, ...formData } : p));
    } else {
      setProdutos(prev => [{ id: Date.now(), ...formData, status: 'ATIVO' }, ...prev]);
    }
    setShowModal(false);
  };
  const remove = (id) => setProdutos(prev => prev.filter(p => p.id !== id));
  const toggle = (id) => setProdutos(prev => prev.map(p => p.id === id ? { ...p, status: p.status === 'ATIVO' ? 'INATIVO' : 'ATIVO' } : p));

  const filtered = produtos.filter(p => {
    if (!searchText) return true;
    const s = searchText.toLowerCase();
    return p.ncm.includes(s) || p.descricao.toLowerCase().includes(s) || p.marca.toLowerCase().includes(s) || p.modelo.toLowerCase().includes(s);
  });

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Catálogo de Produtos</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Cadastre produtos com NCM, atributos e descrições para agilizar o preenchimento de DU-E e DUIMP
          </p>
        </div>
        <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={openNew}>
          <Plus size={16} /> Novo Produto
        </button>
      </div>

      <div className="gov-alert gov-alert-info">
        <AlertCircle size={16} />
        <span>O Catálogo de Produtos centraliza as informações das suas mercadorias. Ao elaborar uma DU-E ou DUIMP, os dados cadastrados aqui podem ser reutilizados automaticamente.</span>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-body" style={{ padding: '12px 16px' }}>
          <input className="gov-input" placeholder="🔍 Buscar por NCM, descrição, marca ou modelo..."
            value={searchText} onChange={e => setSearchText(e.target.value)} />
        </div>
      </div>

      <div className="gov-card">
        <div className="gov-table-wrapper" style={{ border: 'none' }}>
          <table className="gov-table">
            <thead>
              <tr>
                <th>NCM</th>
                <th>Descrição</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: '#888' }}>Nenhum produto cadastrado.</td></tr>
              ) : filtered.map(p => (
                <tr key={p.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1351B4' }}>{p.ncm}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{p.descricao}</div>
                    {p.atributos && <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{p.atributos}</div>}
                  </td>
                  <td>{p.marca}</td>
                  <td>{p.modelo}</td>
                  <td>
                    <span className={`gov-badge ${p.status === 'ATIVO' ? 'gov-badge-success' : 'gov-badge-neutral'}`}
                      style={{ cursor: 'pointer' }} onClick={() => toggle(p.id)}>
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="gov-btn gov-btn-sm gov-btn-outline" onClick={() => openEdit(p)} title="Editar">
                        <Edit3 size={14} />
                      </button>
                      <button className="gov-btn gov-btn-sm gov-btn-danger" onClick={() => remove(p.id)} title="Excluir">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="gov-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <div className="gov-modal-header">
              <h3>{editingId ? 'Editar Produto' : 'Novo Produto no Catálogo'}</h3>
              <button className="gov-modal-close" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <div className="gov-modal-body">
              <div className="gov-field">
                <label className="gov-label gov-label-req">NCM</label>
                <NCMCombobox
                  value={formData.ncm}
                  ncmList={ncmOptions}
                  placeholder="Busque por NCM, produto ou descrição TIPI..."
                  onSelect={(ncm) => {
                    update('ncm', ncm?.code || '');
                    if (ncm && !formData.descricao) update('descricao', ncm.desc);
                  }}
                />
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Descrição da Mercadoria</label>
                <textarea className="gov-input" rows={2} placeholder="Descrição detalhada"
                  value={formData.descricao} onChange={e => update('descricao', e.target.value)} />
              </div>
              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label">Marca</label>
                  <input className="gov-input" placeholder="Marca do produto" value={formData.marca} onChange={e => update('marca', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Modelo</label>
                  <input className="gov-input" placeholder="Modelo/Referência" value={formData.modelo} onChange={e => update('modelo', e.target.value)} />
                </div>
              </div>
              <div className="gov-field">
                <label className="gov-label">Atributos / Especificações</label>
                <textarea className="gov-input" rows={2} placeholder="Composição, dimensões, especificações técnicas..."
                  value={formData.atributos} onChange={e => update('atributos', e.target.value)} />
                <div className="gov-field-hint">Informações adicionais que facilitam a classificação fiscal e o preenchimento de declarações.</div>
              </div>
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="gov-btn gov-btn-primary" onClick={save}>
                <CheckCircle2 size={14} /> {editingId ? 'Salvar Alterações' : 'Cadastrar Produto'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
