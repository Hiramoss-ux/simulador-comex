import React, { useState } from 'react';
import { ShieldAlert, FileCheck, Search, Plus, Filter, AlertTriangle, Building, X, Check, FileText } from 'lucide-react';
import { orgaosAnuentes, modelosLPCO, sampleLPCOs, gerarNumeroLPCO } from '../data/lpco';

export default function LPCOModule({ activeEmpresa, activeOperation, saveDocument, addOperationEvent }) {
  const [tab, setTab] = useState('lista');
  const [lpcos, setLpcos] = useState([...sampleLPCOs]);
  const [showNovo, setShowNovo] = useState(false);
  const [novoLPCO, setNovoLPCO] = useState({
    modeloId: '', mercadoria: '', descDetalhada: '', ncm: '',
  });

  const getOrgaoBadgeColor = (orgao) => {
    const colors = {
      MAPA: 'gov-badge-success',
      ANVISA: 'gov-badge-info',
      SECEX: 'gov-badge-warning',
      IBAMA: 'gov-badge-success',
      EXERCITO: 'gov-badge-danger',
    };
    return colors[orgao] || 'gov-badge-neutral';
  };

  const getStatusBadgeColor = (status) => {
    if (status === 'DEFERIDO') return 'gov-badge-success';
    if (status === 'INDEFERIDO') return 'gov-badge-danger';
    if (status === 'EM_ANALISE') return 'gov-badge-warning';
    return 'gov-badge-neutral';
  };

  const solicitarLPCO = () => {
    const modelo = modelosLPCO.find(m => m.id === novoLPCO.modeloId);
    if (!modelo) return;

    const novo = {
      numero: gerarNumeroLPCO(modelo.orgao),
      modelo: modelo.id,
      nome: modelo.nome,
      orgao: modelo.orgao,
      operacao: modelo.operacao,
      dataRegistro: new Date().toISOString().slice(0, 10),
      status: 'EM_ANALISE',
      empresa: activeEmpresa?.razaoSocial || 'Empresa do Simulador',
      mercadoria: novoLPCO.mercadoria + (novoLPCO.ncm ? ` (NCM ${novoLPCO.ncm})` : ''),
      vinculo: null,
    };

    setLpcos(prev => [novo, ...prev]);
    saveDocument?.('lpco', novo, { append: true });
    addOperationEvent?.({
      tipo: 'LPCO',
      descricao: `Solicitação LPCO ${novo.numero} criada para ${novo.empresa}.`,
    });
    setShowNovo(false);
    setNovoLPCO({ modeloId: '', mercadoria: '', descDetalhada: '', ncm: '' });
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Módulo LPCO</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Licenças, Permissões, Certificados e Outros Documentos (Tratamento Administrativo)</p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operação vinculada: <strong>{activeOperation.id}</strong>
            </div>
          )}
        </div>
        <button className="gov-btn gov-btn-primary" onClick={() => setShowNovo(true)}>
          <Plus size={16} /> Solicitar LPCO
        </button>
      </div>

      <div className="gov-alert gov-alert-warning" style={{ marginBottom: 16 }}>
        <AlertTriangle size={16} />
        <span>O tratamento administrativo verifica se a mercadoria possui restrições ou controle por <strong>Órgãos Anuentes</strong>. A obtenção do LPCO (se exigido) é <strong>obrigatória</strong> antes do registro ou desembaraço da declaração.</span>
      </div>

      <div className="gov-tabs" style={{ marginBottom: 16 }}>
        <button className={`gov-tab ${tab === 'lista' ? 'active' : ''}`} onClick={() => setTab('lista')}>
          <FileCheck size={16} /> Meus LPCOs
        </button>
        <button className={`gov-tab ${tab === 'orgaos' ? 'active' : ''}`} onClick={() => setTab('orgaos')}>
          <Building size={16} /> Órgãos Anuentes
        </button>
        <button className={`gov-tab ${tab === 'modelos' ? 'active' : ''}`} onClick={() => setTab('modelos')}>
          <FileText size={16} /> Modelos de LPCO
        </button>
      </div>

      {tab === 'lista' && (
        <div className="gov-card">
          <table className="gov-table">
            <thead>
              <tr>
                <th>Nº LPCO</th>
                <th>Órgão</th>
                <th>Operação</th>
                <th>Documento</th>
                <th>Mercadoria</th>
                <th>DataRegistro</th>
                <th>Situação</th>
              </tr>
            </thead>
            <tbody>
              {lpcos.map((l, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600, fontFamily: 'monospace', color: '#1351B4' }}>{l.numero}</td>
                  <td><span className={`gov-badge ${getOrgaoBadgeColor(l.orgao)}`}>{l.orgao}</span></td>
                  <td>{l.operacao}</td>
                  <td style={{ fontSize: 12 }}>{l.nome}</td>
                  <td style={{ fontSize: 12 }}>{l.mercadoria}</td>
                  <td>{new Date(l.dataRegistro).toLocaleDateString('pt-BR')}</td>
                  <td><span className={`gov-badge ${getStatusBadgeColor(l.status)}`}>{l.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orgaos' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
          {orgaosAnuentes.map(o => (
            <div key={o.code} className="gov-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 18, fontWeight: 800, color: '#1351B4' }}>{o.code}</span>
              </div>
              <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13 }}>{o.nome}</div>
              <div style={{ fontSize: 12, color: '#555', lineHeight: 1.5 }}>{o.desc}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'modelos' && (
        <div className="gov-card">
          <table className="gov-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome do Modelo</th>
                <th>Órgão Anuente</th>
                <th>Operação</th>
                <th>Exige Vistoria</th>
              </tr>
            </thead>
            <tbody>
              {modelosLPCO.map(m => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 600 }}>{m.id}</td>
                  <td>{m.nome}</td>
                  <td><span className={`gov-badge ${getOrgaoBadgeColor(m.orgao)}`}>{m.orgao}</span></td>
                  <td>{m.operacao}</td>
                  <td>{m.exigeVistoria ? 'Sim' : 'Não'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showNovo && (
        <div className="gov-modal-overlay" onClick={() => setShowNovo(false)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="gov-modal-header">
              <h3>Solicitar LPCO</h3>
              <button className="gov-modal-close" onClick={() => setShowNovo(false)}>✕</button>
            </div>
            <div className="gov-modal-body">
              <div className="gov-alert gov-alert-info" style={{ marginBottom: 16 }}>
                Preencha os dados básicos para requerer o tratamento administrativo.
              </div>
              
              <div className="gov-form-row cols-1">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Modelo de LPCO</label>
                  <select className="gov-input" value={novoLPCO.modeloId} onChange={e => setNovoLPCO(p => ({ ...p, modeloId: e.target.value }))}>
                    <option value="">Selecione o modelo adequado à sua operação...</option>
                    {modelosLPCO.map(m => (
                      <option key={m.id} value={m.id}>[{m.operacao.charAt(0)}] {m.orgao} - {m.nome}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Mercadoria (Resumo)</label>
                  <input className="gov-input" placeholder="Ex: Carne bovina in natura" 
                    value={novoLPCO.mercadoria} onChange={e => setNovoLPCO(p => ({ ...p, mercadoria: e.target.value }))} />
                </div>
                <div className="gov-field">
                  <label className="gov-label gov-label-req">NCM</label>
                  <input className="gov-input" placeholder="Ex: 0201.20.20" 
                    value={novoLPCO.ncm} onChange={e => setNovoLPCO(p => ({ ...p, ncm: e.target.value }))} />
                </div>
              </div>

              <div className="gov-field">
                <label className="gov-label">Descrição Detalhada e Justificativa</label>
                <textarea className="gov-input" rows={3} placeholder="Informações adicionais para a análise do órgão anuente..."
                  value={novoLPCO.descDetalhada} onChange={e => setNovoLPCO(p => ({ ...p, descDetalhada: e.target.value }))} />
              </div>

              <div className="gov-field">
                <label className="gov-label">Empresa Solicitante</label>
                <input className="gov-input" readOnly value={activeEmpresa?.razaoSocial || 'Empresa Padrão (Selecione no Simulador de Empresas)'} style={{ background: '#F8FAFB' }} />
              </div>

            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowNovo(false)}>Cancelar</button>
              <button className="gov-btn gov-btn-primary" onClick={solicitarLPCO} disabled={!novoLPCO.modeloId || !novoLPCO.mercadoria}>
                <Check size={16} /> Solicitar LPCO
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
