import React, { useState } from 'react';
import { Building2, Globe, Search, MapPin, CheckCircle2, Factory, MonitorUp } from 'lucide-react';
import { empresasBrasileiras, empresasEstrangeiras } from '../data/empresas';

export default function EmpresasModule({
  activeEmpresa,
  activeEmpresaExterior,
  setActiveEmpresa,
  setActiveEmpresaExterior,
}) {
  const [tab, setTab] = useState('BR'); // 'BR' ou 'EXT'
  const [searchText, setSearchText] = useState('');
  const [selected, setSelected] = useState(null);

  const filteredBR = empresasBrasileiras.filter(e => {
    if (!searchText) return true;
    const s = searchText.toLowerCase();
    return e.razaoSocial.toLowerCase().includes(s) || 
           e.nomeFantasia.toLowerCase().includes(s) || 
           e.cnpj.includes(s) ||
           e.atividade.toLowerCase().includes(s);
  });

  const filteredEXT = empresasEstrangeiras.filter(e => {
    if (!searchText) return true;
    const s = searchText.toLowerCase();
    return e.nome.toLowerCase().includes(s) || e.pais.toLowerCase().includes(s);
  });

  const handleSelectActive = (empresa) => {
    if (activeEmpresa?.id === empresa.id) {
      setActiveEmpresa(null); // Deselect
    } else {
      setActiveEmpresa(empresa);
    }
  };

  const handleSelectExterior = (empresa) => {
    if (activeEmpresaExterior?.id === empresa.id) {
      setActiveEmpresaExterior(null);
    } else {
      setActiveEmpresaExterior(empresa);
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Simulador de Empresas</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            Base de empresas cadastradas para simulação de operações
          </p>
        </div>
      </div>

      <div className="gov-tabs" style={{ marginBottom: 16 }}>
        <button className={`gov-tab ${tab === 'BR' ? 'active' : ''}`} onClick={() => setTab('BR')}>
          <Building2 size={16} /> Empresas Brasileiras (Exportadoras/Importadoras)
        </button>
        <button className={`gov-tab ${tab === 'EXT' ? 'active' : ''}`} onClick={() => setTab('EXT')}>
          <Globe size={16} /> Operadores Estrangeiros
        </button>
      </div>

      <div className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-body" style={{ padding: '12px 16px' }}>
          <input className="gov-input" placeholder="🔍 Buscar empresa por nome, CNPJ ou atividade..."
            value={searchText} onChange={e => setSearchText(e.target.value)} />
        </div>
      </div>

      {tab === 'BR' && (
        <div className="incoterm-grid">
          {filteredBR.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: '#888' }}>Nenhuma empresa encontrada.</div>
          ) : filteredBR.map(emp => {
            const isActive = activeEmpresa?.id === emp.id;
            return (
              <div key={emp.id} className="incoterm-card" style={{ 
                borderLeft: isActive ? '4px solid #168821' : '4px solid #1351B4',
                background: isActive ? '#f0fdf4' : 'white'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <h4 style={{ fontSize: 15, fontWeight: 700, color: '#071D41' }}>{emp.razaoSocial}</h4>
                    <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>{emp.cnpj}</div>
                  </div>
                  <span className={`gov-badge ${emp.tipo === 'Exportadora' ? 'gov-badge-info' : emp.tipo === 'Importadora' ? 'gov-badge-purple' : 'gov-badge-warning'}`}>
                    {emp.tipo}
                  </span>
                </div>
                
                <div style={{ fontSize: 13, color: '#333', marginBottom: 12, lineHeight: 1.5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Factory size={14} color="#888"/> {emp.atividade}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}><MapPin size={14} color="#888"/> {emp.endereco.cidade} - {emp.endereco.uf}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}><Globe size={14} color="#888"/> RADAR: {emp.radar}</div>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 12, borderTop: '1px solid #eee' }}>
                  <button className="gov-btn gov-btn-sm gov-btn-outline" style={{ flex: 1 }} onClick={() => setSelected({ ...emp, tipoEmpresa: 'BR' })}>
                    Ver Ficha Completa
                  </button>
                  <button 
                    className={`gov-btn gov-btn-sm ${isActive ? 'gov-btn-success' : 'gov-btn-primary'}`} 
                    style={{ flex: 1 }} 
                    onClick={() => handleSelectActive(emp)}
                  >
                    {isActive ? <><CheckCircle2 size={14} /> Ativa</> : <><MonitorUp size={14} /> Operar como</>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'EXT' && (
        <div className="gov-card">
          <table className="gov-table">
            <thead>
              <tr>
                <th>País</th>
                <th>Nome do Operador Estrangeiro</th>
                <th>Tipo</th>
                <th>VAT / ID Fiscal</th>
                <th>Cidade</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredEXT.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 20 }}>Nenhuma empresa encontrada.</td></tr>
              ) : filteredEXT.map(emp => (
                <tr key={emp.id} style={{ background: activeEmpresaExterior?.id === emp.id ? '#F0FDF4' : 'transparent' }}>
                  <td style={{ fontWeight: 700, fontSize: 16 }}>{emp.pais}</td>
                  <td style={{ fontWeight: 600, color: '#071D41' }}>{emp.nome}</td>
                  <td>
                    <span className={`gov-badge ${emp.tipo === 'Comprador' ? 'gov-badge-success' : emp.tipo === 'Fornecedor' ? 'gov-badge-info' : 'gov-badge-neutral'}`}>
                      {emp.tipo}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'monospace' }}>{emp.vat}</td>
                  <td>{emp.cidade}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="gov-btn gov-btn-sm gov-btn-outline" onClick={() => setSelected({ ...emp, tipoEmpresa: 'EXT' })}>Detalhes</button>
                      <button
                        className={`gov-btn gov-btn-sm ${activeEmpresaExterior?.id === emp.id ? 'gov-btn-success' : 'gov-btn-primary'}`}
                        onClick={() => handleSelectExterior(emp)}
                      >
                        {activeEmpresaExterior?.id === emp.id ? <><CheckCircle2 size={14} /> Ativa</> : <><MonitorUp size={14} /> Usar</>}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL DETALHES EMPRESA BR */}
      {selected && selected.tipoEmpresa === 'BR' && (
        <div className="gov-modal-overlay" onClick={() => setSelected(null)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <div className="gov-modal-header">
              <h3>Ficha Cadastral da Empresa</h3>
              <button className="gov-modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="gov-modal-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <h4 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>{selected.razaoSocial}</h4>
                  <div style={{ fontSize: 14, color: '#555' }}>Nome Fantasia: {selected.nomeFantasia}</div>
                </div>
                <span className={`gov-badge ${selected.tipo === 'Exportadora' ? 'gov-badge-info' : selected.tipo === 'Importadora' ? 'gov-badge-purple' : 'gov-badge-warning'}`}>
                  {selected.tipo}
                </span>
              </div>

              <div className="gov-form-row cols-2" style={{ marginBottom: 16 }}>
                <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 6 }}>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>CNPJ</div>
                  <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'monospace' }}>{selected.cnpj}</div>
                </div>
                <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 6 }}>
                  <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>Inscrição Estadual</div>
                  <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'monospace' }}>{selected.ie}</div>
                </div>
              </div>

              <div className="gov-field" style={{ marginBottom: 16 }}>
                <label className="gov-label">Endereço Completo</label>
                <div style={{ fontSize: 14, color: '#333' }}>
                  {selected.endereco.logradouro}, {selected.endereco.bairro}<br />
                  {selected.endereco.cidade} - {selected.endereco.uf}, CEP: {selected.endereco.cep}
                </div>
              </div>

              <div className="gov-form-row cols-2" style={{ marginBottom: 16 }}>
                <div className="gov-field">
                  <label className="gov-label">Responsável Legal</label>
                  <div style={{ fontSize: 14, color: '#333' }}>{selected.responsavel} <br/><span style={{fontSize: 12, color: '#888'}}>CPF: {selected.cpfResponsavel}</span></div>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Habilitação RADAR Siscomex</label>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#168821' }}>Modalidade {selected.radar}</div>
                </div>
              </div>

              <div className="gov-field" style={{ marginBottom: 16 }}>
                <label className="gov-label">Atividade / NCMs Principais</label>
                <div style={{ fontSize: 14, color: '#333', marginBottom: 4 }}>{selected.atividade}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {selected.ncmsPrincipais.map(ncm => (
                    <span key={ncm} className="gov-badge gov-badge-neutral">{ncm}</span>
                  ))}
                </div>
              </div>

              <div className="gov-field">
                <label className="gov-label">Bancos Vinculados para Câmbio</label>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: '#333' }}>
                  {selected.bancos.map(b => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setSelected(null)}>Fechar</button>
              <button 
                className={`gov-btn ${activeEmpresa?.id === selected.id ? 'gov-btn-success' : 'gov-btn-primary'}`}
                onClick={() => {
                  handleSelectActive(selected);
                }}
              >
                {activeEmpresa?.id === selected.id ? <><CheckCircle2 size={16} /> Empresa Ativa</> : <><MonitorUp size={16} /> Operar como esta empresa</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETALHES EMPRESA ESTRANGEIRA */}
      {selected && selected.vat && (
        <div className="gov-modal-overlay" onClick={() => setSelected(null)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="gov-modal-header">
              <h3>Detalhes Operador Estrangeiro</h3>
              <button className="gov-modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="gov-modal-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <h4 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>{selected.nome}</h4>
                  <div style={{ fontSize: 14, color: '#555' }}>País: {selected.pais} - {selected.cidade}</div>
                </div>
                <span className={`gov-badge ${selected.tipo === 'Comprador' ? 'gov-badge-success' : selected.tipo === 'Fornecedor' ? 'gov-badge-info' : 'gov-badge-neutral'}`}>
                  {selected.tipo}
                </span>
              </div>

              <div style={{ background: '#F8FAFB', padding: 12, borderRadius: 6, marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>ID Fiscal / VAT</div>
                <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'monospace' }}>{selected.vat}</div>
              </div>

              <div className="gov-field" style={{ marginBottom: 16 }}>
                <label className="gov-label">Endereço Completo</label>
                <div style={{ fontSize: 14, color: '#333' }}>{selected.endereco}</div>
              </div>

              <div className="gov-form-row cols-2" style={{ marginBottom: 16 }}>
                <div className="gov-field">
                  <label className="gov-label">E-mail</label>
                  <div style={{ fontSize: 14, color: '#333' }}>{selected.email}</div>
                </div>
                <div className="gov-field">
                  <label className="gov-label">Telefone</label>
                  <div style={{ fontSize: 14, color: '#333' }}>{selected.telefone}</div>
                </div>
              </div>

              <div className="gov-field">
                <label className="gov-label">Produtos Principais</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {selected.produtosPrincipais.map(p => (
                    <span key={p} className="gov-badge gov-badge-neutral">{p}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setSelected(null)}>Fechar</button>
              <button
                className={`gov-btn ${activeEmpresaExterior?.id === selected.id ? 'gov-btn-success' : 'gov-btn-primary'}`}
                onClick={() => handleSelectExterior(selected)}
              >
                {activeEmpresaExterior?.id === selected.id ? <><CheckCircle2 size={16} /> Operador Ativo</> : <><MonitorUp size={16} /> Usar nesta operação</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
