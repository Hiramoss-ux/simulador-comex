import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe2,
  Lightbulb,
  Megaphone,
  Save,
  Target,
} from 'lucide-react';
import {
  CRITERIOS_MERCADO,
  FONTES_MARKETING_INTERNACIONAL,
  MERCADOS_MODELO,
  MIX_INTERNACIONAL,
  MODOS_ENTRADA,
  ROTEIRO_PLANO_INTERNACIONALIZACAO,
} from '../data/marketingInternacional';
import { exportSimplePdf } from '../utils/pdfExport';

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

function calcularScore(notas) {
  return CRITERIOS_MERCADO.reduce((total, criterio) => {
    return total + Number(notas[criterio.id] || 0) * criterio.peso;
  }, 0);
}

function getScoreLabel(score) {
  if (score >= 8) return { label: 'prioritario', color: '#0C5621', bg: '#DCEFD8' };
  if (score >= 6.5) return { label: 'promissor', color: '#92400E', bg: '#FDE68A' };
  return { label: 'exploratorio', color: '#7F1D1D', bg: '#FEE2E2' };
}

export default function MarketingInternacionalModule({
  activeOperation,
  activeEmpresa,
  saveDocument,
  addOperationEvent,
  navigateTo,
}) {
  const [produto, setProduto] = useState(activeOperation?.documentos?.planoInternacionalizacao?.produto || '');
  const [propostaValor, setPropostaValor] = useState(activeOperation?.documentos?.planoInternacionalizacao?.propostaValor || '');
  const [mercadoId, setMercadoId] = useState(activeOperation?.documentos?.planoInternacionalizacao?.mercadoId || MERCADOS_MODELO[0].id);
  const [modoEntradaId, setModoEntradaId] = useState(activeOperation?.documentos?.planoInternacionalizacao?.modoEntradaId || MODOS_ENTRADA[1].id);
  const [canal, setCanal] = useState(activeOperation?.documentos?.planoInternacionalizacao?.canal || '');
  const [preco, setPreco] = useState(activeOperation?.documentos?.planoInternacionalizacao?.preco || '');
  const [promocao, setPromocao] = useState(activeOperation?.documentos?.planoInternacionalizacao?.promocao || '');
  const [status, setStatus] = useState('');

  const ranking = useMemo(() => (
    MERCADOS_MODELO
      .map(mercado => ({
        ...mercado,
        score: calcularScore(mercado.notas),
      }))
      .sort((a, b) => b.score - a.score)
  ), []);

  const mercado = useMemo(() => (
    MERCADOS_MODELO.find(item => item.id === mercadoId) || MERCADOS_MODELO[0]
  ), [mercadoId]);

  const modoEntrada = useMemo(() => (
    MODOS_ENTRADA.find(item => item.id === modoEntradaId) || MODOS_ENTRADA[0]
  ), [modoEntradaId]);

  const score = calcularScore(mercado.notas);
  const scoreMeta = getScoreLabel(score);

  const plano = useMemo(() => ({
    tipo: 'planoInternacionalizacao',
    criadoEm: new Date().toISOString(),
    empresa: activeEmpresa?.razaoSocial || activeOperation?.empresaBR?.razaoSocial || '',
    operacaoId: activeOperation?.id || '',
    produto,
    propostaValor,
    mercadoId,
    mercado: mercado.pais,
    mercadoScore: Number(score.toFixed(2)),
    modoEntradaId,
    modoEntrada: modoEntrada.titulo,
    canal,
    preco,
    promocao,
    roteiro: ROTEIRO_PLANO_INTERNACIONALIZACAO,
  }), [
    activeEmpresa,
    activeOperation,
    canal,
    mercado,
    mercadoId,
    modoEntrada,
    modoEntradaId,
    preco,
    produto,
    promocao,
    propostaValor,
    score,
  ]);

  const salvarPlano = () => {
    if (!saveDocument) return;
    saveDocument('planoInternacionalizacao', plano);
    addOperationEvent?.({
      tipo: 'MARKETING',
      descricao: `Plano de internacionalizacao salvo para ${plano.mercado || 'mercado alvo'}.`,
    });
    setStatus('Plano salvo na operacao ativa. Use-o como evidencia nas aulas mkt-01 a mkt-04.');
  };

  const exportarPdf = () => {
    exportSimplePdf({
      filename: `plano-internacionalizacao-${activeOperation?.id || 'simulador-comex'}.pdf`,
      title: 'Plano de Internacionalizacao',
      subtitle: activeOperation?.id ? `Operacao ${activeOperation.id}` : 'Simulador COMEX',
      metadata: [
        { label: 'Empresa brasileira', value: plano.empresa || '-' },
        { label: 'Produto', value: produto || '-' },
        { label: 'Mercado alvo', value: mercado.pais },
      ],
      sections: [
        {
          title: 'Proposta e mercado',
          rows: [
            { label: 'Produto ou NCM', value: produto || '-' },
            { label: 'Proposta de valor', value: propostaValor || '-' },
            { label: 'Mercado selecionado', value: mercado.pais },
            { label: 'Score do mercado', value: `${score.toFixed(1)}/10 - ${scoreMeta.label}` },
            { label: 'Recomendacao', value: mercado.recomendacao },
          ],
        },
        {
          title: 'Modo de entrada',
          rows: [
            { label: 'Modelo', value: modoEntrada.titulo },
            { label: 'Quando usar', value: modoEntrada.quandoUsar },
            { label: 'Controle', value: modoEntrada.controle },
            { label: 'Investimento', value: modoEntrada.investimento },
            { label: 'Risco', value: modoEntrada.risco },
            { label: 'Cuidado', value: modoEntrada.cuidado },
          ],
        },
        {
          title: 'Go-to-market inicial',
          rows: [
            { label: 'Canal ou parceiro', value: canal || '-' },
            { label: 'Politica de preco', value: preco || '-' },
            { label: 'Promocao', value: promocao || '-' },
          ],
        },
      ],
      tables: [
        {
          title: 'Ranking de mercados modelo',
          columns: [
            { key: 'pais', label: 'Mercado', width: 24 },
            { key: 'score', label: 'Score', width: 12 },
            { key: 'perfil', label: 'Perfil', width: 64 },
          ],
          rows: ranking.map(item => ({
            pais: item.pais,
            score: item.score.toFixed(1),
            perfil: item.perfil,
          })),
        },
        {
          title: 'Mix internacional',
          columns: [
            { key: 'titulo', label: 'Pilar', width: 18 },
            { key: 'pergunta', label: 'Pergunta', width: 54 },
            { key: 'decisoes', label: 'Decisoes', width: 38 },
          ],
          rows: MIX_INTERNACIONAL.map(item => ({
            titulo: item.titulo,
            pergunta: item.pergunta,
            decisoes: item.decisoes.join(', '),
          })),
        },
        {
          title: 'Roteiro do plano',
          columns: [
            { key: 'item', label: 'Etapa', width: 96 },
          ],
          rows: ROTEIRO_PLANO_INTERNACIONALIZACAO.map(item => ({ item })),
        },
      ],
      notes: [
        'Este PDF e uma evidencia didatica. Valide dados reais de mercado, tarifas, barreiras e canais antes de executar a entrada internacional.',
      ],
    });
    setStatus('PDF do plano de internacionalizacao gerado para download.');
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Megaphone size={20} color="#1351B4" /> Marketing Internacional
        </h2>
        <p style={{ fontSize: 13, color: '#666', marginTop: 4, maxWidth: 980 }}>
          Laboratorio da Disciplina 2: transforme um produto brasileiro em plano de entrada internacional com mercado,
          canal, preco, adaptacao e promocao.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginBottom: 16 }}>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge>Diagnostico</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{CRITERIOS_MERCADO.length}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>criterios ponderados para escolher mercado com metodo.</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color="#0C5621" background="#DCEFD8">Mercado alvo</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{mercado.pais}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>score {score.toFixed(1)}/10 para o perfil escolhido.</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color="#92400E" background="#FDE68A">Evidencia</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{activeOperation?.id || 'sem OP'}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>o plano pode ser salvo na operacao ativa para avaliacao IA.</p>
          </div>
        </div>
      </div>

      <section className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={16} /> Briefing do produto
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            <input
              className="gov-input"
              placeholder="Produto ou NCM (ex.: cafe especial, cosmetico, software)"
              value={produto}
              onChange={event => setProduto(event.target.value)}
            />
            <input
              className="gov-input"
              placeholder="Proposta de valor internacional"
              value={propostaValor}
              onChange={event => setPropostaValor(event.target.value)}
            />
          </div>
          <p style={{ color: '#555', fontSize: 12 }}>
            Pense como profissional: nao basta querer exportar. O produto precisa de argumento, mercado, canal, preco,
            adaptacao e rotina comercial.
          </p>
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 420px) 1fr', gap: 16, alignItems: 'start' }}>
        <section className="gov-card">
          <div className="gov-card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BarChart3 size={16} /> Ranking de mercados
            </h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 10 }}>
            {ranking.map(item => {
              const active = item.id === mercadoId;
              const meta = getScoreLabel(item.score);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMercadoId(item.id)}
                  style={{
                    border: active ? '2px solid #1351B4' : '1px solid #D9E3F0',
                    background: active ? '#E0EDFF' : '#fff',
                    borderRadius: 9,
                    padding: 12,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                    <strong style={{ color: '#071D41', fontSize: 14 }}>{item.pais}</strong>
                    <Badge color={meta.color} background={meta.bg}>{item.score.toFixed(1)} - {meta.label}</Badge>
                  </div>
                  <p style={{ color: '#555', fontSize: 12, marginTop: 6, lineHeight: 1.45 }}>{item.perfil}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="gov-card" style={{ overflow: 'hidden' }}>
          <div style={{ height: 8, background: 'linear-gradient(90deg, #1351B4, #FFCD07)' }} />
          <div className="gov-card-body" style={{ display: 'grid', gap: 15 }}>
            <div>
              <Badge color={scoreMeta.color} background={scoreMeta.bg}>{scoreMeta.label}</Badge>
              <h3 style={{ color: '#071D41', margin: '8px 0 6px', fontSize: 22 }}>{mercado.pais}</h3>
              <p style={{ color: '#333', lineHeight: 1.65 }}>{mercado.recomendacao}</p>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              {CRITERIOS_MERCADO.map(criterio => {
                const nota = mercado.notas[criterio.id] || 0;
                return (
                  <div key={criterio.id} style={{ display: 'grid', gap: 5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                      <strong style={{ color: '#071D41', fontSize: 13 }}>{criterio.nome}</strong>
                      <span style={{ color: '#555', fontSize: 12 }}>{nota}/10</span>
                    </div>
                    <div style={{ height: 8, background: '#E5E7EB', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${nota * 10}%`, height: '100%', background: '#1351B4' }} />
                    </div>
                    <span style={{ color: '#666', fontSize: 12 }}>{criterio.pergunta}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Globe2 size={16} /> Modo de entrada
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {MODOS_ENTRADA.map(item => {
            const active = item.id === modoEntradaId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setModoEntradaId(item.id)}
                style={{
                  border: active ? '2px solid #0C5621' : '1px solid #D9E3F0',
                  background: active ? '#DCEFD8' : '#fff',
                  borderRadius: 10,
                  padding: 13,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <strong style={{ display: 'block', color: '#071D41', fontSize: 14 }}>{item.titulo}</strong>
                <p style={{ color: '#333', fontSize: 12, margin: '7px 0', lineHeight: 1.5 }}>{item.quandoUsar}</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <Badge color="#555" background="#F1F5F9">controle {item.controle}</Badge>
                  <Badge color="#555" background="#F1F5F9">invest. {item.investimento}</Badge>
                  <Badge color="#555" background="#F1F5F9">risco {item.risco}</Badge>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lightbulb size={16} /> Mix internacional
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {MIX_INTERNACIONAL.map(item => (
            <div key={item.id} style={{ padding: 14, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' }}>
              <Badge>{item.titulo}</Badge>
              <p style={{ margin: '9px 0', color: '#333', fontSize: 13, lineHeight: 1.55 }}>{item.pergunta}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {item.decisoes.map(decisao => (
                  <Badge key={decisao} color="#555" background="#F1F5F9">{decisao}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Save size={16} /> Plano de internacionalizacao
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <input
              className="gov-input"
              placeholder="Canal/parceiro pretendido"
              value={canal}
              onChange={event => setCanal(event.target.value)}
            />
            <input
              className="gov-input"
              placeholder="Politica de preco (ex.: FOB premium, distribuidor 35%)"
              value={preco}
              onChange={event => setPreco(event.target.value)}
            />
            <input
              className="gov-input"
              placeholder="Promocao (feira, rodada, amostra, catalogo)"
              value={promocao}
              onChange={event => setPromocao(event.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
            {ROTEIRO_PLANO_INTERNACIONALIZACAO.map(item => (
              <div key={item} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: 11, border: '1px solid #E5E7EB', borderRadius: 9 }}>
                <CheckCircle2 size={16} color="#168821" style={{ flexShrink: 0, marginTop: 1 }} />
                <span style={{ color: '#333', fontSize: 13, lineHeight: 1.5 }}>{item}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ color: '#555', fontSize: 12 }}>
              Entrega avaliavel: plano curto com produto, mercado, justificativa, modo de entrada, mix e primeiras acoes.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="gov-btn gov-btn-outline gov-btn-sm" type="button" onClick={exportarPdf}>
                <Download size={14} /> Exportar PDF
              </button>
              <button className="gov-btn gov-btn-primary gov-btn-sm" type="button" onClick={salvarPlano} disabled={!activeOperation}>
                Salvar na operacao
              </button>
              <button className="gov-btn gov-btn-secondary gov-btn-sm" type="button" onClick={() => navigateTo?.('treinamentoGuiado')}>
                Enviar na trilha
              </button>
            </div>
          </div>

          {status && (
            <div style={{ padding: 11, borderRadius: 8, background: '#DCEFD8', color: '#0C5621', fontSize: 13, fontWeight: 700 }}>
              {status}
            </div>
          )}
        </div>
      </section>

      <section style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {FONTES_MARKETING_INTERNACIONAL.map(fonte => (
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
