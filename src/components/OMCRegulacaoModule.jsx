import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Filter,
  Globe,
  Lightbulb,
  Search,
  ShieldAlert,
  Target,
} from 'lucide-react';
import {
  ACORDOS_OMC,
  CENARIOS_REGULATORIOS,
  FONTES_REGULACAO,
  PLAYBOOK_REGULACAO,
  PRINCIPIOS_OMC,
} from '../data/omcRegulacao';

function Badge({ children, color = '#1351B4', background = '#E0EDFF' }) {
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      borderRadius: 999,
      padding: '3px 9px',
      fontSize: 11,
      fontWeight: 800,
      color,
      background,
    }}>
      {children}
    </span>
  );
}

function normalize(value) {
  return String(value || '').toLowerCase();
}

function getDocumentCount(operation) {
  if (!operation?.documentos) return 0;
  return Object.values(operation.documentos).filter(value => {
    if (Array.isArray(value)) return value.length > 0;
    return Boolean(value);
  }).length;
}

function inferCenario(texto) {
  const normalizado = normalize(texto);
  const found = CENARIOS_REGULATORIOS.find(cenario => (
    cenario.gatilhos.some(gatilho => normalizado.includes(gatilho))
  ));

  return found || CENARIOS_REGULATORIOS[1];
}

export default function OMCRegulacaoModule({ activeOperation, navigateTo }) {
  const [principioId, setPrincipioId] = useState(PRINCIPIOS_OMC[0].id);
  const [acordoId, setAcordoId] = useState(ACORDOS_OMC[0].id);
  const [produto, setProduto] = useState('');
  const [mercado, setMercado] = useState('');
  const [tipoOperacao, setTipoOperacao] = useState(activeOperation?.tipo || 'EXPORTACAO');

  const principio = useMemo(() => (
    PRINCIPIOS_OMC.find(item => item.id === principioId) || PRINCIPIOS_OMC[0]
  ), [principioId]);

  const acordo = useMemo(() => (
    ACORDOS_OMC.find(item => item.id === acordoId) || ACORDOS_OMC[0]
  ), [acordoId]);

  const textoDiagnostico = [
    produto,
    mercado,
    activeOperation?.empresaBR?.razaoSocial,
    activeOperation?.empresaExterior?.nome,
    activeOperation?.tipo,
  ].join(' ');

  const cenario = useMemo(() => inferCenario(textoDiagnostico), [textoDiagnostico]);
  const acordosRecomendados = useMemo(() => (
    cenario.acordos
      .map(id => ACORDOS_OMC.find(item => item.id === id))
      .filter(Boolean)
  ), [cenario]);

  const docsCount = getDocumentCount(activeOperation);

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Globe size={20} color="#1351B4" /> OMC e Regulação Internacional
        </h2>
        <p style={{ fontSize: 13, color: '#666', marginTop: 4, maxWidth: 980 }}>
          Laboratório da Disciplina 1: aprenda a transformar regras multilaterais em decisão operacional de importação,
          exportação, custo, documento, origem e risco.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginBottom: 16 }}>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge>Fundacao</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{PRINCIPIOS_OMC.length}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>principios que governam a leitura profissional de uma barreira comercial.</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color="#0C5621" background="#DCEFD8">Matriz</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{ACORDOS_OMC.length}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>acordos-chave para classificar riscos de bens, serviços e propriedade intelectual.</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color="#92400E" background="#FDE68A">Operação ativa</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{activeOperation?.id || 'sem OP'}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>{docsCount} documento(s) já salvos podem virar evidência na avaliação IA.</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 380px) 1fr', gap: 16, alignItems: 'start' }}>
        <section className="gov-card">
          <div className="gov-card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={16} /> Principios da OMC
            </h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 10 }}>
            {PRINCIPIOS_OMC.map(item => {
              const active = item.id === principioId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPrincipioId(item.id)}
                  style={{
                    border: active ? '2px solid #1351B4' : '1px solid #D9E3F0',
                    background: active ? '#E0EDFF' : '#fff',
                    borderRadius: 8,
                    padding: 12,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 13 }}>{item.titulo}</strong>
                  <span style={{ color: '#555', fontSize: 12 }}>Pergunta-chave: {item.perguntaProfissional}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="gov-card" style={{ overflow: 'hidden' }}>
          <div style={{ height: 8, background: 'linear-gradient(90deg, #1351B4, #DCEFD8)' }} />
          <div className="gov-card-body" style={{ display: 'grid', gap: 16 }}>
            <div>
              <Badge>{principio.fonte}</Badge>
              <h3 style={{ color: '#071D41', fontSize: 22, margin: '10px 0 6px' }}>{principio.titulo}</h3>
              <p style={{ color: '#333', lineHeight: 1.65 }}>{principio.resumo}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div style={{ padding: 13, borderRadius: 9, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#071D41', fontSize: 13 }}>
                  <Target size={16} color="#1351B4" /> Como pensar
                </strong>
                <p style={{ marginTop: 8, color: '#333', fontSize: 13, lineHeight: 1.55 }}>{principio.perguntaProfissional}</p>
              </div>
              <div style={{ padding: 13, borderRadius: 9, background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#7C2D12', fontSize: 13 }}>
                  <AlertTriangle size={16} /> Riscos operacionais
                </strong>
                <ul style={{ margin: '8px 0 0 18px', color: '#7C2D12', fontSize: 13, lineHeight: 1.6 }}>
                  {principio.riscos.map(risco => <li key={risco}>{risco}</li>)}
                </ul>
              </div>
            </div>

            <div>
              <strong style={{ color: '#071D41', fontSize: 13 }}>Sinais para investigar</strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {principio.sinais.map(sinal => (
                  <Badge key={sinal} color="#555" background="#F1F5F9">{sinal}</Badge>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Search size={16} /> Diagnostico regulatorio rapido
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <input
              className="gov-input"
              placeholder="Produto, NCM ou setor (ex.: cafe, pneu, software)"
              value={produto}
              onChange={event => setProduto(event.target.value)}
            />
            <input
              className="gov-input"
              placeholder="Mercado/origem/destino (ex.: UE, China, EUA)"
              value={mercado}
              onChange={event => setMercado(event.target.value)}
            />
            <select className="gov-input" value={tipoOperacao} onChange={event => setTipoOperacao(event.target.value)}>
              <option value="EXPORTACAO">Exportacao</option>
              <option value="IMPORTACAO">Importacao</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 34%) 1fr', gap: 14 }}>
            <div style={{ padding: 14, borderRadius: 10, background: '#E0EDFF', border: '1px solid #C5D4EB' }}>
              <Badge>Perfil sugerido</Badge>
              <h3 style={{ color: '#071D41', margin: '8px 0 6px', fontSize: 18 }}>{cenario.titulo}</h3>
              <p style={{ color: '#333', fontSize: 13, lineHeight: 1.6 }}>
                Tipo: {tipoOperacao === 'EXPORTACAO' ? 'exportação' : 'importação'}. Use esta leitura como primeiro filtro,
                depois valide com NCM, origem, destino e tratamento administrativo.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {cenario.checklist.map(item => (
                <div key={item} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: 12, border: '1px solid #E5E7EB', borderRadius: 9 }}>
                  <CheckCircle2 size={16} color="#168821" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ color: '#333', fontSize: 13, lineHeight: 1.5 }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#071D41', fontSize: 13 }}>
              <Filter size={15} /> Acordos que voce deve abrir primeiro
            </strong>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 9 }}>
              {acordosRecomendados.map(item => (
                <button
                  key={item.id}
                  className="gov-btn gov-btn-outline gov-btn-sm"
                  type="button"
                  onClick={() => setAcordoId(item.id)}
                >
                  {item.sigla}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 420px) 1fr', gap: 16, alignItems: 'start', marginTop: 16 }}>
        <section className="gov-card">
          <div className="gov-card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert size={16} /> Matriz de acordos
            </h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 8 }}>
            {ACORDOS_OMC.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setAcordoId(item.id)}
                style={{
                  border: item.id === acordoId ? '2px solid #0C5621' : '1px solid #D9E3F0',
                  background: item.id === acordoId ? '#DCEFD8' : '#fff',
                  borderRadius: 8,
                  padding: 11,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <strong style={{ display: 'block', color: '#071D41', fontSize: 13 }}>{item.sigla} - {item.nome}</strong>
                <span style={{ color: '#555', fontSize: 12 }}>{item.quandoUsar}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="gov-card">
          <div className="gov-card-body" style={{ display: 'grid', gap: 14 }}>
            <div>
              <Badge color="#0C5621" background="#DCEFD8">{acordo.sigla}</Badge>
              <h3 style={{ color: '#071D41', margin: '8px 0 6px', fontSize: 22 }}>{acordo.nome}</h3>
              <p style={{ color: '#333', lineHeight: 1.65 }}>{acordo.quandoUsar}</p>
            </div>
            <div style={{ padding: 13, borderRadius: 9, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#071D41', fontSize: 13 }}>
                <Lightbulb size={16} color="#D4A900" /> Decisao profissional
              </strong>
              <p style={{ marginTop: 8, color: '#333', fontSize: 13, lineHeight: 1.6 }}>{acordo.decisao}</p>
            </div>
            <div>
              <strong style={{ color: '#071D41', fontSize: 13 }}>Exemplos de aplicacao</strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {acordo.exemplos.map(item => (
                  <Badge key={item} color="#555" background="#F1F5F9">{item}</Badge>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={16} /> Como operacionalizar na aula
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {PLAYBOOK_REGULACAO.map(item => (
            <div key={item.etapa} style={{ padding: 14, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' }}>
              <Badge color="#071D41" background="#EEF2F7">{item.etapa}</Badge>
              <p style={{ margin: '10px 0 8px', color: '#333', fontSize: 13, lineHeight: 1.55 }}>{item.objetivo}</p>
              <strong style={{ color: '#0C5621', fontSize: 12 }}>Entrega: {item.entrega}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ color: '#071D41', fontSize: 16, marginBottom: 4 }}>Proximo passo recomendado</h3>
            <p style={{ color: '#555', fontSize: 13 }}>
              Use este laboratório, gere sua matriz regulatória e envie a evidência na Disciplina 1 do Modo Treinamento Guiado.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="gov-btn gov-btn-primary gov-btn-sm" type="button" onClick={() => navigateTo?.('treinamentoGuiado')}>
              Abrir treinamento
            </button>
            <button className="gov-btn gov-btn-secondary gov-btn-sm" type="button" onClick={() => navigateTo?.('linhaTempoLegislativa')}>
              Ver linha do tempo
            </button>
            <button className="gov-btn gov-btn-secondary gov-btn-sm" type="button" onClick={() => navigateTo?.('estudosCaso')}>
              Estudar casos
            </button>
          </div>
        </div>
      </section>

      <section style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {FONTES_REGULACAO.map(fonte => (
          <a
            key={fonte.url}
            href={fonte.url}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#1351B4', fontSize: 12, fontWeight: 700 }}
          >
            {fonte.label} <ExternalLink size={12} />
          </a>
        ))}
      </section>
    </div>
  );
}
