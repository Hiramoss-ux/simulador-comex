import React, { useState } from 'react';
import { Minus, Plus, ChevronRight, Info } from 'lucide-react';

/**
 * Reproduz uma tela do Portal Único a partir da descrição em telasPortalUnico.
 *
 * A tela é renderizada dentro de uma moldura clara e fixa, porque é a
 * reprodução de um sistema real: o Portal não muda de cor com o tema do
 * simulador. A moldura deixa explícito que é uma réplica de estudo, não a
 * tela viva.
 */

const CORES = {
  fundo: '#FFFFFF',
  rotulo: '#5B7C99',
  rotuloObrigatorio: '#E52207',
  input: '#E4E4E4',
  inputTexto: '#454545',
  secao: '#4A6B8A',
  regua: '#D9D9D9',
  abaAtivaTexto: '#1351B4',
  abaInativaFundo: '#9E9E9E',
  primario: '#1351B4',
  escuro: '#6E6E6E',
  gradeCabecalho: '#2E5C87',
};

function Rotulo({ campo }) {
  return (
    <div style={{ fontSize: 12, color: CORES.rotulo, marginBottom: 4 }}>
      {campo.obrigatorio && <span style={{ color: CORES.rotuloObrigatorio, marginRight: 3 }}>*</span>}
      {campo.label}:
    </div>
  );
}

function Campo({ campo }) {
  const larguraPct = `${((campo.largura || 12) / 12) * 100}%`;

  const base = {
    padding: '0 8px',
    boxSizing: 'border-box',
    flex: `0 0 ${larguraPct}`,
    maxWidth: larguraPct,
    marginBottom: 14,
  };

  if (campo.tipo === 'rotulo') {
    return (
      <div style={base}>
        <div style={{ fontSize: 12, color: CORES.rotulo, marginBottom: 4 }}>{campo.label}:</div>
        <div style={{ fontSize: 11, color: '#9AA5AD', fontStyle: 'italic' }}>{campo.valor}</div>
      </div>
    );
  }

  if (campo.tipo === 'radio') {
    return (
      <div style={base}>
        <Rotulo campo={campo} />
        <div style={{ display: 'flex', gap: 22 }}>
          {campo.opcoes.map(opcao => {
            const marcada = opcao === campo.marcada;
            return (
              <span key={opcao} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: CORES.inputTexto }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: 13, height: 13, borderRadius: '50%', display: 'inline-block',
                    border: `1px solid ${marcada ? CORES.primario : '#B0B0B0'}`,
                    background: '#fff', position: 'relative',
                  }}
                >
                  {marcada && (
                    <span style={{
                      position: 'absolute', inset: 3, borderRadius: '50%', background: CORES.primario,
                    }} />
                  )}
                </span>
                {opcao}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  const ehSelect = campo.tipo === 'select';
  const ehData = campo.tipo === 'data';
  const placeholder = campo.valor && !campo.somenteLeitura;

  return (
    <div style={base}>
      <Rotulo campo={campo} />
      <div
        style={{
          background: CORES.input,
          height: 28,
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 8px',
          fontSize: 12,
          color: campo.valor ? CORES.inputTexto : 'transparent',
        }}
      >
        <span style={{
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          color: placeholder && /Selecione|Digite/.test(campo.valor) ? '#8A8A8A' : CORES.inputTexto,
        }}>
          {campo.valor || ' '}
        </span>
        {ehSelect && <span style={{ color: '#6E6E6E', fontSize: 9 }}>▼</span>}
        {ehData && <span style={{ color: '#D9A400', fontSize: 11 }}>▦</span>}
      </div>
      {campo.ajuda && (
        <div style={{ fontSize: 10.5, color: '#7B8794', marginTop: 4, lineHeight: 1.5 }}>{campo.ajuda}</div>
      )}
    </div>
  );
}

function Grade({ grade }) {
  return (
    <div style={{ overflowX: 'auto', marginTop: 10 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5, minWidth: 420 }}>
        <thead>
          <tr>
            {grade.colunas.map(coluna => (
              <th
                key={coluna}
                style={{
                  background: CORES.gradeCabecalho, color: '#fff', textAlign: 'left',
                  padding: '6px 10px', fontWeight: 600, whiteSpace: 'nowrap',
                }}
              >
                {coluna}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grade.linhas
            ? grade.linhas.map((linha, i) => (
                <tr key={i} style={{ background: i % 2 ? '#F2F2F2' : '#FAFAFA' }}>
                  {linha.map((celula, j) => (
                    <td key={j} style={{ padding: '6px 10px', color: CORES.inputTexto, borderBottom: `1px solid ${CORES.regua}` }}>
                      {celula}
                    </td>
                  ))}
                </tr>
              ))
            : (
              <tr>
                <td colSpan={grade.colunas.length} style={{ padding: '10px', textAlign: 'center', color: '#8A8A8A', background: '#FAFAFA' }}>
                  {grade.vazia}
                </td>
              </tr>
            )}
        </tbody>
      </table>
    </div>
  );
}

function Arvore({ itens }) {
  return (
    <div style={{ margin: '12px 0' }}>
      {itens.map(item => (
        <div
          key={item.codigo}
          style={{
            display: 'flex', alignItems: 'baseline', gap: 8,
            paddingLeft: item.nivel * 22, marginBottom: 6, fontSize: 12,
          }}
        >
          {!item.folha && <ChevronRight size={11} style={{ color: '#6E6E6E', flexShrink: 0 }} />}
          <span style={{ fontFamily: 'monospace', color: item.folha ? CORES.inputTexto : CORES.abaAtivaTexto, fontWeight: 600 }}>
            {item.codigo}
          </span>
          <span style={{ color: item.folha ? CORES.inputTexto : CORES.abaAtivaTexto, lineHeight: 1.45 }}>{item.texto}</span>
        </div>
      ))}
    </div>
  );
}

function Secao({ secao }) {
  const [aberta, setAberta] = useState(!secao.expansivel);

  return (
    <div style={{ marginBottom: 18 }}>
      {secao.titulo && (
        secao.expansivel ? (
          <button
            type="button"
            onClick={() => setAberta(prev => !prev)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7, background: 'none', border: 'none',
              padding: 0, cursor: 'pointer', marginBottom: 10,
            }}
          >
            <span style={{
              width: 15, height: 15, background: '#E8A317', color: '#fff', borderRadius: 2,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {aberta ? <Minus size={10} /> : <Plus size={10} />}
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: CORES.secao }}>{secao.titulo}</span>
          </button>
        ) : (
          <div style={{
            fontSize: 12.5, color: CORES.secao, paddingBottom: 5, marginBottom: 12,
            borderBottom: `1px solid ${CORES.regua}`,
          }}>
            {secao.titulo}
          </div>
        )
      )}

      {aberta && (
        <>
          {secao.campos && (
            <div style={{ display: 'flex', flexWrap: 'wrap', margin: '0 -8px' }}>
              {secao.campos.map((campo, i) => <Campo key={`${campo.label}-${i}`} campo={campo} />)}
            </div>
          )}

          {secao.botoes && (
            <div style={{ display: 'flex', gap: 8, marginTop: 4, paddingLeft: 8 }}>
              {secao.botoes.map(botao => (
                <span
                  key={botao.label}
                  style={{
                    background: CORES.escuro, color: '#fff', fontSize: 12,
                    padding: '7px 14px', borderRadius: 2,
                  }}
                >
                  {botao.label}
                </span>
              ))}
            </div>
          )}

          {secao.grade && <Grade grade={secao.grade} />}

          {secao.nota && (
            <div style={{ fontSize: 11, color: '#7B8794', marginTop: 8, paddingLeft: 8, lineHeight: 1.55 }}>
              {secao.nota}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function MockupTelaPortal({ tela }) {
  if (!tela) return null;

  return (
    <div style={{ marginBottom: 18 }}>
      {tela.nota && (
        <div className="gov-alert gov-alert-info" style={{ marginBottom: 10, alignItems: 'flex-start' }}>
          <Info size={15} />
          <span style={{ fontSize: 12, lineHeight: 1.6 }}>{tela.nota}</span>
        </div>
      )}

      <div
        style={{
          background: CORES.fundo,
          border: `1px solid ${CORES.regua}`,
          borderRadius: 4,
          padding: 18,
          boxShadow: '0 1px 3px rgba(0,0,0,.08)',
          overflowX: 'auto',
        }}
      >
        <div style={{ fontSize: 16, color: '#3D3D3D', marginBottom: 4 }}>{tela.titulo}</div>
        {tela.subtitulo && (
          <div style={{ fontSize: 12, color: '#8A8A8A', marginBottom: 12 }}>{tela.subtitulo}</div>
        )}

        {tela.abas && (
          <div style={{ display: 'flex', gap: 3, borderBottom: `1px solid ${CORES.regua}`, marginBottom: 16 }}>
            {tela.abas.map(aba => (
              <span
                key={aba.nome}
                style={{
                  fontSize: 12,
                  padding: '7px 16px',
                  borderRadius: '3px 3px 0 0',
                  background: aba.ativa ? '#fff' : CORES.abaInativaFundo,
                  color: aba.ativa ? CORES.abaAtivaTexto : '#fff',
                  border: aba.ativa ? `1px solid ${CORES.regua}` : 'none',
                  borderBottom: aba.ativa ? '1px solid #fff' : 'none',
                  marginBottom: -1,
                }}
              >
                {aba.nome}
              </span>
            ))}
          </div>
        )}

        {tela.secoes?.map((secao, i) => <Secao key={secao.titulo || i} secao={secao} />)}

        {tela.arvore && <Arvore itens={tela.arvore} />}

        {tela.grade && <Grade grade={tela.grade} />}

        {tela.acoes && (
          <div style={{
            display: 'flex', gap: 10, justifyContent: 'flex-end',
            borderTop: `1px solid ${CORES.regua}`, paddingTop: 14, marginTop: 6,
          }}>
            {tela.acoes.map(acao => (
              <span
                key={acao.label}
                style={{
                  fontSize: 12.5, padding: '9px 22px', borderRadius: 2,
                  background: acao.tipo === 'primario' ? CORES.primario : '#fff',
                  color: acao.tipo === 'primario' ? '#fff' : CORES.inputTexto,
                  border: acao.tipo === 'primario' ? 'none' : `1px solid ${CORES.regua}`,
                }}
              >
                {acao.label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div style={{ fontSize: 10.5, color: '#8A8A8A', marginTop: 6 }}>
        Reprodução da tela do Portal Único conforme {tela.fonte}. Campos com <span style={{ color: CORES.rotuloObrigatorio }}>*</span> são de preenchimento obrigatório.
      </div>
    </div>
  );
}
