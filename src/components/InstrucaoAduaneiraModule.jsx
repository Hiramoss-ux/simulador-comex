import React, { useMemo, useState } from 'react';
import {
  BookOpen, FileText, ShieldAlert, Package, Globe, AlertTriangle,
  ExternalLink, ListChecks, XCircle, Hash, Layers, Info,
} from 'lucide-react';
import { AMBIENTE_TREINAMENTO, TRILHAS, getTrilha } from '../data/instrucaoAduaneira';
import { telasDaTrilha } from '../data/telasPortalUnico';
import MockupTelaPortal from './MockupTelaPortal';

const ICONES = {
  due: FileText,
  lpco: ShieldAlert,
  catalogo: Package,
  operador: Globe,
};

function Bloco({ titulo, icone: Icone, children }) {
  return (
    <div className="gov-card" style={{ padding: 18, marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        {Icone && <Icone size={16} style={{ color: '#1351B4' }} />}
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#071D41', margin: 0 }}>{titulo}</h3>
      </div>
      {children}
    </div>
  );
}

function ListaCampos({ campos }) {
  return (
    <div>
      {campos.map(campo => (
        <div key={campo.nome} style={{ padding: '9px 0', borderBottom: '1px solid #F0F0F0' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 13, color: '#071D41' }}>{campo.nome}</strong>
            {campo.obrigatorio === true && <span className="gov-badge gov-badge-danger" style={{ fontSize: 9 }}>obrigatório</span>}
            {campo.obrigatorio === false && <span className="gov-badge gov-badge-neutral" style={{ fontSize: 9 }}>opcional</span>}
          </div>
          <div style={{ fontSize: 12, color: '#555', lineHeight: 1.6, marginTop: 3 }}>{campo.regra}</div>
          {campo.atencao && (
            <div style={{ fontSize: 11, color: '#B45309', lineHeight: 1.6, marginTop: 4, display: 'flex', gap: 6 }}>
              <AlertTriangle size={12} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{campo.atencao}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ListaRegras({ regras }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {regras.map(regra => (
        <div key={regra.titulo} style={{ paddingLeft: 12, borderLeft: '3px solid #E0EDFF' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1351B4', marginBottom: 4 }}>{regra.titulo}</div>
          <p style={{ fontSize: 12, color: '#555', lineHeight: 1.65, margin: 0 }}>{regra.texto}</p>
        </div>
      ))}
    </div>
  );
}

export default function InstrucaoAduaneiraModule({ navigateTo }) {
  const [trilhaId, setTrilhaId] = useState('due');
  const trilha = useMemo(() => getTrilha(trilhaId), [trilhaId]);
  const telas = useMemo(() => telasDaTrilha(trilhaId), [trilhaId]);

  if (!trilha) return null;

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Instrução Aduaneira</h2>
        <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
          Os módulos do Portal Único campo a campo, a partir dos manuais oficiais
        </p>
      </div>

      <div className="gov-alert gov-alert-info" style={{ marginBottom: 16, alignItems: 'flex-start' }}>
        <BookOpen size={16} />
        <span>
          Todo o conteúdo desta trilha vem dos <strong>manuais oficiais do Siscomex</strong>, com a versão declarada em cada
          seção. Os manuais são atualizados a cada release — confira a versão vigente antes de usar em operação real.
          O Portal tem <strong>ambiente de treinamento</strong> em{' '}
          <a href={AMBIENTE_TREINAMENTO} target="_blank" rel="noopener noreferrer" style={{ color: '#1351B4' }}>
            val.portalunico.siscomex.gov.br
          </a>, com os mesmos perfis da produção e base de dados separada.
        </span>
      </div>

      <div className="gov-tabs" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        {TRILHAS.map(item => {
          const Icone = ICONES[item.id] || BookOpen;
          return (
            <button
              key={item.id}
              className={`gov-tab ${trilhaId === item.id ? 'active' : ''}`}
              onClick={() => setTrilhaId(item.id)}
            >
              <Icone size={16} /> {item.id === 'due' ? 'DU-E' : item.id === 'lpco' ? 'LPCO' : item.id === 'catalogo' ? 'Catálogo' : 'Operador Estr.'}
            </button>
          );
        })}
      </div>

      <div className="gov-card" style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#071D41', margin: 0 }}>{trilha.titulo}</h3>
            <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{trilha.subtitulo}</div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <a className="gov-btn gov-btn-outline gov-btn-sm" href={trilha.fonte.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={12} /> Manual oficial
            </a>
            {trilha.fonte.video && (
              <a className="gov-btn gov-btn-outline gov-btn-sm" href={trilha.fonte.video} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={12} /> Vídeo
              </a>
            )}
          </div>
        </div>

        <p style={{ fontSize: 13, color: '#555', lineHeight: 1.65, margin: '0 0 10px' }}>{trilha.resumo}</p>

        <div style={{ fontSize: 11, color: '#888', paddingTop: 10, borderTop: '1px solid #F0F0F0' }}>
          <strong>Fonte:</strong> {trilha.fonte.manual} — {trilha.fonte.versao}
        </div>
      </div>

      {trilha.alertaPrincipal && (
        <div className="gov-alert gov-alert-warning" style={{ marginBottom: 16, alignItems: 'flex-start' }}>
          <AlertTriangle size={16} />
          <div>
            <strong>{trilha.alertaPrincipal.titulo}</strong>
            <p style={{ fontSize: 12, lineHeight: 1.65, margin: '5px 0 0' }}>{trilha.alertaPrincipal.texto}</p>
          </div>
        </div>
      )}

      {telas.length > 0 && (
        <Bloco titulo="A tela real do Portal Único" icone={Layers}>
          <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6, marginBottom: 14 }}>
            Reprodução das telas que aparecem no manual: ordem dos campos, agrupamento, abas, quais campos são
            obrigatórios e onde ficam os botões. O texto do manual perde o asterisco de obrigatoriedade — a tela não.
          </p>
          {telas.map(tela => <MockupTelaPortal key={tela.id} tela={tela} />)}
        </Bloco>
      )}

      {trilha.passos && (
        <Bloco titulo="Passo a passo do preenchimento" icone={ListChecks}>
          {trilha.passos.map(passo => (
            <div key={passo.numero} style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 8 }}>
                <span style={{
                  width: 24, height: 24, borderRadius: '50%', background: '#1351B4', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0,
                }}>
                  {passo.numero}
                </span>
                <strong style={{ fontSize: 13, color: '#071D41' }}>{passo.titulo}</strong>
              </div>

              <ListaCampos campos={passo.campos} />

              {passo.validacoes && (
                <div style={{ marginTop: 10, padding: 10, background: '#F0F6FF', borderRadius: 6 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#1351B4', marginBottom: 5 }}>
                    Validações do sistema
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11.5, color: '#555', lineHeight: 1.7 }}>
                    {passo.validacoes.map((v, i) => <li key={i}>{v}</li>)}
                  </ul>
                </div>
              )}

              {passo.atencao && (
                <div style={{ marginTop: 8, fontSize: 11.5, color: '#B45309', lineHeight: 1.65, display: 'flex', gap: 6 }}>
                  <Info size={12} style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>{passo.atencao}</span>
                </div>
              )}
            </div>
          ))}
        </Bloco>
      )}

      {trilha.numeracao && (
        <Bloco titulo="Numeração" icone={Hash}>
          <div className="gov-table-wrapper">
            <table className="gov-table">
              <thead>
                <tr><th>Tipo</th><th>Formato</th><th>Exemplo</th></tr>
              </thead>
              <tbody>
                {trilha.numeracao.map(item => (
                  <tr key={item.tipo}>
                    <td style={{ fontSize: 12 }}>{item.tipo}</td>
                    <td style={{ fontSize: 12 }}>{item.formato}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12, color: '#1351B4' }}>{item.exemplo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Bloco>
      )}

      {trilha.abas && (
        <Bloco titulo="Abas do módulo" icone={Layers}>
          {trilha.abas.map(aba => (
            <div key={aba.nome} style={{ padding: '8px 0', borderBottom: '1px solid #F0F0F0' }}>
              <strong style={{ fontSize: 12.5, color: '#071D41' }}>{aba.nome}</strong>
              <div style={{ fontSize: 12, color: '#555', lineHeight: 1.6, marginTop: 2 }}>{aba.conteudo}</div>
            </div>
          ))}
        </Bloco>
      )}

      {trilha.metadadosModelo && (
        <Bloco titulo="O que a aba Informações Gerais revela sobre o modelo" icone={Info}>
          <p style={{ fontSize: 12, color: '#555', lineHeight: 1.6, marginBottom: 8 }}>
            É aqui que se descobre como aquele LPCO se comporta. Antes de pedir, leia estes campos:
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#555', lineHeight: 1.8 }}>
            {trilha.metadadosModelo.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </Bloco>
      )}

      {trilha.situacoes && (
        <Bloco titulo="Situações do produto" icone={Layers}>
          {trilha.situacoes.map(s => (
            <div key={s.nome} style={{ padding: '8px 0', borderBottom: '1px solid #F0F0F0' }}>
              <strong style={{ fontSize: 12.5, color: '#071D41' }}>{s.nome}</strong>
              <div style={{ fontSize: 12, color: '#555', lineHeight: 1.6, marginTop: 2 }}>{s.descricao}</div>
            </div>
          ))}
        </Bloco>
      )}

      {trilha.campos && !trilha.passos && (
        <Bloco titulo="Campos" icone={ListChecks}>
          <ListaCampos campos={trilha.campos} />
        </Bloco>
      )}

      {trilha.atributos && (
        <Bloco titulo="Atributos" icone={Layers}>
          <p style={{ fontSize: 12, color: '#555', lineHeight: 1.65 }}>{trilha.atributos.resumo}</p>

          <div style={{ margin: '10px 0' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#1351B4', marginBottom: 5 }}>Formatos aceitos</div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {trilha.atributos.formatos.map(f => (
                <span key={f} className="gov-badge gov-badge-neutral" style={{ fontSize: 10 }}>{f}</span>
              ))}
            </div>
          </div>

          {trilha.atributos.tipos.map(tipo => (
            <div key={tipo.nome} style={{ padding: '8px 0', borderBottom: '1px solid #F0F0F0' }}>
              <strong style={{ fontSize: 12.5, color: '#071D41' }}>{tipo.nome}</strong>
              <div style={{ fontSize: 12, color: '#555', lineHeight: 1.6, marginTop: 2 }}>{tipo.descricao}</div>
            </div>
          ))}

          <div style={{ marginTop: 10, padding: 10, background: '#F0F6FF', borderRadius: 6, fontSize: 11.5, color: '#555', lineHeight: 1.65 }}>
            {trilha.atributos.quandoNaoSeAplica}
          </div>
        </Bloco>
      )}

      {trilha.versionamento && (
        <div className="gov-alert gov-alert-danger" style={{ marginBottom: 16, alignItems: 'flex-start' }}>
          <AlertTriangle size={16} />
          <div>
            <strong>{trilha.versionamento.titulo}</strong>
            <p style={{ fontSize: 12, lineHeight: 1.65, margin: '5px 0 0' }}>{trilha.versionamento.texto}</p>
          </div>
        </div>
      )}

      {trilha.identicoSemelhante && (
        <Bloco titulo="Produto idêntico x semelhante" icone={Layers}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            <div style={{ padding: 12, background: '#FFF5F5', border: '1px solid #FFD6D6', borderRadius: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#B91C1C', marginBottom: 5 }}>Idêntico — bloqueado</div>
              <div style={{ fontSize: 11.5, color: '#555', lineHeight: 1.6 }}>{trilha.identicoSemelhante.identico}</div>
            </div>
            <div style={{ padding: 12, background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#B45309', marginBottom: 5 }}>Semelhante — permitido com aviso</div>
              <div style={{ fontSize: 11.5, color: '#555', lineHeight: 1.6 }}>{trilha.identicoSemelhante.semelhante}</div>
            </div>
          </div>
        </Bloco>
      )}

      {trilha.acoes && (
        <Bloco titulo="Botões de ação e o que cada um faz" icone={ListChecks}>
          {trilha.acoes.map(acao => (
            <div key={acao.nome} style={{ padding: '8px 0', borderBottom: '1px solid #F0F0F0' }}>
              <strong style={{ fontSize: 12.5, color: '#071D41' }}>{acao.nome}</strong>
              <div style={{ fontSize: 12, color: '#555', lineHeight: 1.6, marginTop: 2 }}>{acao.efeito}</div>
            </div>
          ))}
        </Bloco>
      )}

      {trilha.perfilGestor && (
        <div className="gov-alert gov-alert-info" style={{ marginBottom: 16, alignItems: 'flex-start' }}>
          <Info size={16} />
          <div>
            <strong>Perfil Gestor</strong>
            <p style={{ fontSize: 12, lineHeight: 1.65, margin: '5px 0 0' }}>{trilha.perfilGestor}</p>
          </div>
        </div>
      )}

      {trilha.regras && (
        <Bloco titulo="Regras do sistema" icone={ShieldAlert}>
          <ListaRegras regras={trilha.regras} />
        </Bloco>
      )}

      {trilha.enquadramentos && (
        <Bloco titulo="Códigos de enquadramento citados no manual" icone={Hash}>
          <div className="gov-table-wrapper">
            <table className="gov-table">
              <thead><tr><th>Código</th><th>O que aciona</th></tr></thead>
              <tbody>
                {trilha.enquadramentos.map(item => (
                  <tr key={item.codigo}>
                    <td style={{ fontFamily: 'monospace', fontSize: 12, color: '#1351B4', whiteSpace: 'nowrap' }}>{item.codigo}</td>
                    <td style={{ fontSize: 12 }}>{item.descricao}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Bloco>
      )}

      {trilha.limites && (
        <Bloco titulo="Limites operacionais" icone={Info}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#555', lineHeight: 1.8 }}>
            {trilha.limites.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </Bloco>
      )}

      {trilha.erros && (
        <Bloco titulo="Erros que o manual permite antecipar" icone={XCircle}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#555', lineHeight: 1.8 }}>
            {trilha.erros.map((erro, i) => <li key={i}>{erro}</li>)}
          </ul>
        </Bloco>
      )}

      {navigateTo && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 20 }}>
          <button className="gov-btn gov-btn-primary gov-btn-sm" onClick={() => navigateTo('lpco')}>
            Praticar LPCO
          </button>
          <button className="gov-btn gov-btn-outline gov-btn-sm" onClick={() => navigateTo('duimp')}>
            Praticar DUIMP
          </button>
          <button className="gov-btn gov-btn-outline gov-btn-sm" onClick={() => navigateTo('due')}>
            Praticar DU-E
          </button>
        </div>
      )}
    </div>
  );
}
