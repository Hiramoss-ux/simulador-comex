import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Globe2,
  Handshake,
  Lightbulb,
  Download,
  Save,
  Scale,
  Target,
} from 'lucide-react';
import {
  CHECKLIST_FECHAMENTO,
  ETAPAS_NEGOCIACAO,
  FONTES_NEGOCIACAO,
  PERFIS_CULTURAIS,
  TATICAS_NEGOCIACAO,
  VARIAVEIS_CONCESSAO,
} from '../data/negociacaoInternacional';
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

function toNumber(value) {
  const parsed = Number(String(value || '').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function calcularZopa({ papel, limiteAceitavel, limiteContraparte }) {
  const nossoLimite = toNumber(limiteAceitavel);
  const limiteOutro = toNumber(limiteContraparte);
  if (!nossoLimite || !limiteOutro) {
    return {
      existe: false,
      texto: 'Preencha seu limite aceitável e o limite estimado da contraparte.',
      faixa: '',
    };
  }

  if (papel === 'VENDEDOR') {
    const existe = limiteOutro >= nossoLimite;
    return {
      existe,
      texto: existe
        ? 'Há ZOPA: o máximo estimado do comprador cobre seu mínimo aceitável.'
        : 'Não há ZOPA aparente: o máximo estimado do comprador está abaixo do seu mínimo.',
      faixa: existe ? `${nossoLimite.toLocaleString('pt-BR')} a ${limiteOutro.toLocaleString('pt-BR')}` : '',
    };
  }

  const existe = nossoLimite >= limiteOutro;
  return {
    existe,
    texto: existe
      ? 'Há ZOPA: seu máximo aceitável cobre o mínimo estimado do vendedor.'
      : 'Não há ZOPA aparente: seu máximo está abaixo do mínimo estimado do vendedor.',
    faixa: existe ? `${limiteOutro.toLocaleString('pt-BR')} a ${nossoLimite.toLocaleString('pt-BR')}` : '',
  };
}

export default function NegociacaoInternacionalModule({
  activeOperation,
  activeEmpresa,
  activeEmpresaExterior,
  saveDocument,
  addOperationEvent,
  navigateTo,
}) {
  const documentoSalvo = activeOperation?.documentos?.planoNegociacao || {};
  const [papel, setPapel] = useState(documentoSalvo.papel || (activeOperation?.tipo === 'IMPORTACAO' ? 'COMPRADOR' : 'VENDEDOR'));
  const [produto, setProduto] = useState(documentoSalvo.produto || '');
  const [contraparte, setContraparte] = useState(documentoSalvo.contraparte || activeEmpresaExterior?.nome || '');
  const [mercado, setMercado] = useState(documentoSalvo.mercado || '');
  const [precoAlvo, setPrecoAlvo] = useState(documentoSalvo.precoAlvo || '');
  const [limiteAceitavel, setLimiteAceitavel] = useState(documentoSalvo.limiteAceitavel || '');
  const [limiteContraparte, setLimiteContraparte] = useState(documentoSalvo.limiteContraparte || '');
  const [batna, setBatna] = useState(documentoSalvo.batna || '');
  const [watna, setWatna] = useState(documentoSalvo.watna || '');
  const [interessesNossos, setInteressesNossos] = useState(documentoSalvo.interessesNossos || '');
  const [interessesContraparte, setInteressesContraparte] = useState(documentoSalvo.interessesContraparte || '');
  const [perfilCulturalId, setPerfilCulturalId] = useState(documentoSalvo.perfilCulturalId || PERFIS_CULTURAIS[0].id);
  const [concessoes, setConcessoes] = useState(documentoSalvo.concessoes || '');
  const [agenda, setAgenda] = useState(documentoSalvo.agenda || '');
  const [status, setStatus] = useState('');

  const perfilCultural = useMemo(() => (
    PERFIS_CULTURAIS.find(item => item.id === perfilCulturalId) || PERFIS_CULTURAIS[0]
  ), [perfilCulturalId]);

  const zopa = useMemo(() => calcularZopa({ papel, limiteAceitavel, limiteContraparte }), [
    papel,
    limiteAceitavel,
    limiteContraparte,
  ]);

  const plano = useMemo(() => ({
    tipo: 'planoNegociacao',
    criadoEm: new Date().toISOString(),
    operacaoId: activeOperation?.id || '',
    empresa: activeEmpresa?.razaoSocial || activeOperation?.empresaBR?.razaoSocial || '',
    papel,
    produto,
    contraparte,
    mercado,
    precoAlvo,
    limiteAceitavel,
    limiteContraparte,
    zopa,
    batna,
    watna,
    interessesNossos,
    interessesContraparte,
    perfilCulturalId,
    perfilCultural: perfilCultural.regiao,
    concessoes,
    agenda,
    checklistFechamento: CHECKLIST_FECHAMENTO,
  }), [
    activeEmpresa,
    activeOperation,
    agenda,
    batna,
    concessoes,
    contraparte,
    interessesContraparte,
    interessesNossos,
    limiteAceitavel,
    limiteContraparte,
    mercado,
    papel,
    perfilCultural,
    perfilCulturalId,
    precoAlvo,
    produto,
    watna,
    zopa,
  ]);

  const salvarPlano = () => {
    if (!saveDocument) return;
    saveDocument('planoNegociacao', plano);
    addOperationEvent?.({
      tipo: 'NEGOCIACAO',
      descricao: `Plano de negociação salvo para ${contraparte || 'contraparte internacional'}.`,
    });
    setStatus('Plano de negociação salvo na operação ativa. Use-o como evidência nas aulas neg-01 a neg-04.');
  };

  const exportarPdf = () => {
    exportSimplePdf({
      filename: `plano-negociacao-${activeOperation?.id || 'simulador-comex'}.pdf`,
      title: 'Plano de Negociacao Internacional',
      subtitle: activeOperation?.id ? `Operacao ${activeOperation.id}` : 'Simulador COMEX',
      metadata: [
        { label: 'Empresa brasileira', value: plano.empresa || '-' },
        { label: 'Contraparte', value: contraparte || '-' },
        { label: 'Mercado', value: mercado || '-' },
      ],
      sections: [
        {
          title: 'Resumo comercial',
          rows: [
            { label: 'Papel', value: papel === 'VENDEDOR' ? 'Vendedor/exportador' : 'Comprador/importador' },
            { label: 'Produto', value: produto || '-' },
            { label: 'Preco alvo', value: precoAlvo || '-' },
            { label: 'Limite proprio', value: limiteAceitavel || '-' },
            { label: 'Limite estimado da contraparte', value: limiteContraparte || '-' },
          ],
        },
        {
          title: 'ZOPA',
          rows: [
            { label: 'Diagnostico', value: zopa.texto },
            { label: 'Faixa estimada', value: zopa.faixa || 'Não estimada' },
          ],
        },
        {
          title: 'BATNA e WATNA',
          rows: [
            { label: 'BATNA', value: batna || '-' },
            { label: 'WATNA', value: watna || '-' },
          ],
        },
        {
          title: 'Interesses e concessões',
          rows: [
            { label: 'Nossos interesses', value: interessesNossos || '-' },
            { label: 'Interesses da contraparte', value: interessesContraparte || '-' },
            { label: 'Concessoes condicionais', value: concessoes || '-' },
          ],
        },
        {
          title: 'Perfil cultural',
          rows: [
            { label: 'Regiao', value: perfilCultural.regiao },
            { label: 'Estilo', value: perfilCultural.estilo },
            { label: 'Cuidado', value: perfilCultural.cuidado },
          ],
        },
        {
          title: 'Roteiro de reunião',
          text: agenda || 'Agenda ainda não preenchida.',
        },
      ],
      tables: [
        {
          title: 'Checklist de fechamento',
          columns: [
            { key: 'item', label: 'Item', width: 92 },
          ],
          rows: CHECKLIST_FECHAMENTO.map(item => ({ item })),
        },
      ],
      notes: [
        'Este PDF é uma evidência didática do plano de negociação. Revise valores, limites e compromissos antes de usar em uma operação real.',
      ],
    });
    setStatus('PDF do plano de negociação gerado para download.');
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Handshake size={20} color="#1351B4" /> Negociacao Internacional
        </h2>
        <p style={{ fontSize: 13, color: '#666', marginTop: 4, maxWidth: 980 }}>
          Laboratório da Disciplina 3: prepare uma negociação real de COMEX com BATNA, WATNA, ZOPA,
          concessões, cultura e fechamento documental.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginBottom: 16 }}>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge>Metodo</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{ETAPAS_NEGOCIACAO.length}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>etapas para sair de improviso e negociar com critério.</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color={zopa.existe ? '#0C5621' : '#7F1D1D'} background={zopa.existe ? '#DCEFD8' : '#FEE2E2'}>ZOPA</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{zopa.existe ? 'viavel' : 'alerta'}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>{zopa.texto}</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color="#92400E" background="#FDE68A">Operação ativa</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{activeOperation?.id || 'sem OP'}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>o plano salvo vira evidência para a avaliação IA.</p>
          </div>
        </div>
      </div>

      <section className="gov-card" style={{ marginBottom: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={16} /> Preparação: alvo, BATNA e ZOPA
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
            <select className="gov-input" value={papel} onChange={event => setPapel(event.target.value)}>
              <option value="VENDEDOR">Sou vendedor/exportador</option>
              <option value="COMPRADOR">Sou comprador/importador</option>
            </select>
            <input className="gov-input" placeholder="Produto/NCM negociado" value={produto} onChange={event => setProduto(event.target.value)} />
            <input className="gov-input" placeholder="Contraparte" value={contraparte} onChange={event => setContraparte(event.target.value)} />
            <input className="gov-input" placeholder="Pais/mercado" value={mercado} onChange={event => setMercado(event.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
            <input className="gov-input" placeholder="Preco alvo" value={precoAlvo} onChange={event => setPrecoAlvo(event.target.value)} />
            <input
              className="gov-input"
              placeholder={papel === 'VENDEDOR' ? 'Meu mínimo aceitável' : 'Meu máximo aceitável'}
              value={limiteAceitavel}
              onChange={event => setLimiteAceitavel(event.target.value)}
            />
            <input
              className="gov-input"
              placeholder={papel === 'VENDEDOR' ? 'Maximo estimado do comprador' : 'Minimo estimado do vendedor'}
              value={limiteContraparte}
              onChange={event => setLimiteContraparte(event.target.value)}
            />
          </div>

          <div style={{
            padding: 13,
            borderRadius: 9,
            background: zopa.existe ? '#DCEFD8' : '#FFF7ED',
            border: zopa.existe ? '1px solid #9BCB96' : '1px solid #FED7AA',
          }}>
            <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: zopa.existe ? '#0C5621' : '#7C2D12', fontSize: 13 }}>
              {zopa.existe ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />} {zopa.texto}
            </strong>
            {zopa.faixa && (
              <p style={{ marginTop: 7, color: '#333', fontSize: 13 }}>Faixa estimada: {zopa.faixa}</p>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            <textarea className="gov-input" rows={3} placeholder="BATNA: melhor alternativa se não houver acordo" value={batna} onChange={event => setBatna(event.target.value)} />
            <textarea className="gov-input" rows={3} placeholder="WATNA: pior alternativa plausivel" value={watna} onChange={event => setWatna(event.target.value)} />
          </div>
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 390px) 1fr', gap: 16, alignItems: 'start' }}>
        <section className="gov-card">
          <div className="gov-card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Globe2 size={16} /> Cultura e protocolo
            </h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 9 }}>
            {PERFIS_CULTURAIS.map(item => {
              const active = item.id === perfilCulturalId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPerfilCulturalId(item.id)}
                  style={{
                    border: active ? '2px solid #1351B4' : '1px solid #D9E3F0',
                    background: active ? '#E0EDFF' : '#fff',
                    borderRadius: 9,
                    padding: 11,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 13 }}>{item.regiao}</strong>
                  <span style={{ color: '#555', fontSize: 12 }}>{item.estilo}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="gov-card" style={{ overflow: 'hidden' }}>
          <div style={{ height: 8, background: 'linear-gradient(90deg, #1351B4, #FFCD07)' }} />
          <div className="gov-card-body" style={{ display: 'grid', gap: 14 }}>
            <div>
              <Badge>{perfilCultural.regiao}</Badge>
              <h3 style={{ color: '#071D41', margin: '8px 0 6px', fontSize: 22 }}>Ajuste intercultural</h3>
              <p style={{ color: '#333', lineHeight: 1.65 }}>{perfilCultural.estilo}</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div style={{ padding: 13, borderRadius: 9, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#071D41', fontSize: 13 }}>
                  <Lightbulb size={16} color="#D4A900" /> Adaptar
                </strong>
                <ul style={{ margin: '8px 0 0 18px', color: '#333', fontSize: 13, lineHeight: 1.6 }}>
                  {perfilCultural.adaptar.map(item => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div style={{ padding: 13, borderRadius: 9, background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#7C2D12', fontSize: 13 }}>
                  <AlertTriangle size={16} /> Cuidado
                </strong>
                <p style={{ marginTop: 8, color: '#7C2D12', fontSize: 13, lineHeight: 1.6 }}>{perfilCultural.cuidado}</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Scale size={16} /> Concessões e interesses
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            <textarea className="gov-input" rows={3} placeholder="Nossos interesses reais, alem de preco" value={interessesNossos} onChange={event => setInteressesNossos(event.target.value)} />
            <textarea className="gov-input" rows={3} placeholder="Interesses provaveis da contraparte" value={interessesContraparte} onChange={event => setInteressesContraparte(event.target.value)} />
            <textarea className="gov-input" rows={3} placeholder="Concessoes condicionais: se eu concedo X, peço Y" value={concessoes} onChange={event => setConcessoes(event.target.value)} />
          </div>
          <div>
            <strong style={{ color: '#071D41', fontSize: 13 }}>Variáveis que podem virar troca, não desconto puro</strong>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              {VARIAVEIS_CONCESSAO.map(item => (
                <Badge key={item} color="#555" background="#F1F5F9">{item}</Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={16} /> Roteiro e fechamento
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gap: 12 }}>
          <textarea
            className="gov-input"
            rows={4}
            placeholder="Agenda da reunião: abertura, perguntas, pontos de barganha, fechamento e follow-up"
            value={agenda}
            onChange={event => setAgenda(event.target.value)}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            {ETAPAS_NEGOCIACAO.map(item => (
              <div key={item.id} style={{ padding: 13, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' }}>
                <Badge color="#071D41" background="#EEF2F7">{item.titulo}</Badge>
                <p style={{ margin: '9px 0 7px', color: '#333', fontSize: 13, lineHeight: 1.55 }}>{item.objetivo}</p>
                <strong style={{ color: '#0C5621', fontSize: 12 }}>Entrega: {item.entrega}</strong>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
            {CHECKLIST_FECHAMENTO.map(item => (
              <div key={item} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: 11, border: '1px solid #E5E7EB', borderRadius: 9 }}>
                <CheckCircle2 size={16} color="#168821" style={{ flexShrink: 0, marginTop: 1 }} />
                <span style={{ color: '#333', fontSize: 13, lineHeight: 1.5 }}>{item}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ color: '#555', fontSize: 12 }}>
              Entrega avaliável: plano de negociação com BATNA, ZOPA, interesses, concessões, ajuste cultural e fechamento.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="gov-btn gov-btn-outline gov-btn-sm" type="button" onClick={exportarPdf}>
                <Download size={14} /> Exportar PDF
              </button>
              <button className="gov-btn gov-btn-primary gov-btn-sm" type="button" onClick={salvarPlano} disabled={!activeOperation}>
                <Save size={14} /> Salvar na operação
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

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lightbulb size={16} /> Táticas com critério profissional
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
          {TATICAS_NEGOCIACAO.map(item => (
            <div key={item.id} style={{ padding: 13, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' }}>
              <Badge>{item.tipo}</Badge>
              <h3 style={{ color: '#071D41', margin: '8px 0 6px', fontSize: 15 }}>{item.titulo}</h3>
              <p style={{ color: '#333', fontSize: 13, lineHeight: 1.55 }}>{item.usoEtico}</p>
              <p style={{ color: '#7C2D12', fontSize: 12, lineHeight: 1.5, marginTop: 7 }}>Risco: {item.risco}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {FONTES_NEGOCIACAO.map(fonte => (
          <Badge key={fonte} color="#555" background="#F1F5F9">{fonte}</Badge>
        ))}
      </section>
    </div>
  );
}
