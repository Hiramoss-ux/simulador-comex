import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Gavel,
  Save,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  CLAUSULAS_ESSENCIAIS,
  FONTES_DIREITO_COMEX,
  FONTES_DIREITO_INTERNACIONAL,
  MATRIZ_RISCOS_JURIDICOS,
  MODELOS_DISPUTA,
} from '../data/direitoInternacional';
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

function getDocumentCount(operation) {
  if (!operation?.documentos) return 0;
  return Object.values(operation.documentos).filter(value => {
    if (Array.isArray(value)) return value.length > 0;
    return Boolean(value);
  }).length;
}

export default function DireitoInternacionalModule({
  activeOperation,
  activeEmpresa,
  activeEmpresaExterior,
  saveDocument,
  addOperationEvent,
  navigateTo,
}) {
  const salvo = activeOperation?.documentos?.matrizJuridica || {};
  const [fonteId, setFonteId] = useState(salvo.fonteId || FONTES_DIREITO_COMEX[0].id);
  const [disputaId, setDisputaId] = useState(salvo.disputaId || MODELOS_DISPUTA[1].id);
  const [produto, setProduto] = useState(salvo.produto || '');
  const [contraparte, setContraparte] = useState(salvo.contraparte || activeEmpresaExterior?.nome || '');
  const [paisContraparte, setPaisContraparte] = useState(salvo.paisContraparte || '');
  const [leiAplicavel, setLeiAplicavel] = useState(salvo.leiAplicavel || '');
  const [foroSede, setForoSede] = useState(salvo.foroSede || '');
  const [idioma, setIdioma] = useState(salvo.idioma || '');
  const [incoterm, setIncoterm] = useState(salvo.incoterm || '');
  const [pagamento, setPagamento] = useState(salvo.pagamento || '');
  const [clausulasFaltantes, setClausulasFaltantes] = useState(salvo.clausulasFaltantes || '');
  const [riscosEspecificos, setRiscosEspecificos] = useState(salvo.riscosEspecificos || '');
  const [status, setStatus] = useState('');

  const fonte = useMemo(() => (
    FONTES_DIREITO_COMEX.find(item => item.id === fonteId) || FONTES_DIREITO_COMEX[0]
  ), [fonteId]);

  const disputa = useMemo(() => (
    MODELOS_DISPUTA.find(item => item.id === disputaId) || MODELOS_DISPUTA[0]
  ), [disputaId]);

  const docsCount = getDocumentCount(activeOperation);

  const matriz = useMemo(() => ({
    tipo: 'matrizJuridica',
    criadoEm: new Date().toISOString(),
    operacaoId: activeOperation?.id || '',
    empresa: activeEmpresa?.razaoSocial || activeOperation?.empresaBR?.razaoSocial || '',
    contraparte,
    paisContraparte,
    produto,
    fonteId,
    fonte: fonte.titulo,
    disputaId,
    disputa: disputa.titulo,
    leiAplicavel,
    foroSede,
    idioma,
    incoterm,
    pagamento,
    clausulasFaltantes,
    riscosEspecificos,
    clausulasEssenciais: CLAUSULAS_ESSENCIAIS.map(item => item.titulo),
    riscosPadrao: MATRIZ_RISCOS_JURIDICOS,
  }), [
    activeEmpresa,
    activeOperation,
    clausulasFaltantes,
    contraparte,
    disputa,
    disputaId,
    fonte,
    fonteId,
    foroSede,
    idioma,
    incoterm,
    leiAplicavel,
    pagamento,
    paisContraparte,
    produto,
    riscosEspecificos,
  ]);

  const salvarMatriz = () => {
    if (!saveDocument) return;
    saveDocument('matrizJuridica', matriz);
    addOperationEvent?.({
      tipo: 'JURIDICO',
      descricao: `Matriz jurídica salva para ${contraparte || 'contraparte internacional'}.`,
    });
    setStatus('Matriz jurídica salva na operação ativa. Use-a como evidência nas aulas dir-01 a dir-04.');
  };

  const exportarPdf = () => {
    exportSimplePdf({
      filename: `matriz-juridica-${activeOperation?.id || 'simulador-comex'}.pdf`,
      title: 'Matriz Juridica de Comercio Exterior',
      subtitle: activeOperation?.id ? `Operacao ${activeOperation.id}` : 'Simulador COMEX',
      metadata: [
        { label: 'Empresa brasileira', value: matriz.empresa || '-' },
        { label: 'Contraparte', value: contraparte || '-' },
        { label: 'Pais da contraparte', value: paisContraparte || '-' },
      ],
      sections: [
        {
          title: 'Briefing da operação',
          rows: [
            { label: 'Produto ou objeto', value: produto || '-' },
            { label: 'Lei aplicavel', value: leiAplicavel || '-' },
            { label: 'Foro ou sede arbitral', value: foroSede || '-' },
            { label: 'Idioma', value: idioma || '-' },
            { label: 'Incoterm', value: incoterm || '-' },
            { label: 'Pagamento e documentos', value: pagamento || '-' },
          ],
        },
        {
          title: 'Fonte jurídica prioritária',
          rows: [
            { label: 'Instituto', value: fonte.titulo },
            { label: 'Fonte', value: fonte.fonte },
            { label: 'Uso', value: fonte.uso },
            { label: 'Pergunta profissional', value: fonte.pergunta },
            { label: 'Risco se ignorar', value: fonte.risco },
          ],
        },
        {
          title: 'Solucao de controversias',
          rows: [
            { label: 'Modelo', value: disputa.titulo },
            { label: 'Quando usar', value: disputa.quandoUsar },
            { label: 'Vantagem', value: disputa.vantagem },
            { label: 'Cuidado', value: disputa.cuidado },
          ],
        },
        {
          title: 'Fragilidades apontadas pelo aluno',
          rows: [
            { label: 'Clausulas faltantes', value: clausulasFaltantes || '-' },
            { label: 'Riscos especificos', value: riscosEspecificos || '-' },
          ],
        },
      ],
      tables: [
        {
          title: 'Clausulas essenciais',
          columns: [
            { key: 'titulo', label: 'Clausula', width: 26 },
            { key: 'objetivo', label: 'Objetivo', width: 72 },
          ],
          rows: CLAUSULAS_ESSENCIAIS.map(item => ({
            titulo: item.titulo,
            objetivo: item.objetivo,
          })),
        },
        {
          title: 'Riscos jurídicos e controles',
          columns: [
            { key: 'area', label: 'Area', width: 20 },
            { key: 'risco', label: 'Risco', width: 38 },
            { key: 'controle', label: 'Controle', width: 46 },
          ],
          rows: MATRIZ_RISCOS_JURIDICOS.map(item => ({
            area: item.area,
            risco: item.risco,
            controle: item.controle,
          })),
        },
      ],
      notes: [
        'Matriz gerada para estudo e revisão operacional. Valide contratos reais com assessoria jurídica especializada.',
      ],
    });
    setStatus('PDF da matriz jurídica gerado para download.');
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Gavel size={20} color="#1351B4" /> Direito, Contratos e Arbitragem
        </h2>
        <p style={{ fontSize: 13, color: '#666', marginTop: 4, maxWidth: 980 }}>
          Laboratório da Disciplina 4: organize riscos jurídicos de contratos internacionais,
          CISG, Incoterms, lei aplicável, foro, arbitragem, PI e compliance.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginBottom: 16 }}>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge>Contrato</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{CLAUSULAS_ESSENCIAIS.length}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>clausulas essenciais para revisar antes de assinar.</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color="#0C5621" background="#DCEFD8">Risco</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{MATRIZ_RISCOS_JURIDICOS.length}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>riscos jurídicos padrão com controles preventivos.</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color="#92400E" background="#FDE68A">Operação ativa</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{activeOperation?.id || 'sem OP'}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>{docsCount} documento(s) podem apoiar a matriz jurídica.</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 390px) 1fr', gap: 16, alignItems: 'start' }}>
        <section className="gov-card">
          <div className="gov-card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={16} /> Fontes e institutos
            </h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 9 }}>
            {FONTES_DIREITO_COMEX.map(item => {
              const active = item.id === fonteId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFonteId(item.id)}
                  style={{
                    border: active ? '2px solid #1351B4' : '1px solid #D9E3F0',
                    background: active ? '#E0EDFF' : '#fff',
                    borderRadius: 9,
                    padding: 11,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 13 }}>{item.titulo}</strong>
                  <span style={{ color: '#555', fontSize: 12 }}>{item.uso}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="gov-card" style={{ overflow: 'hidden' }}>
          <div style={{ height: 8, background: 'linear-gradient(90deg, #1351B4, #7F1D1D)' }} />
          <div className="gov-card-body" style={{ display: 'grid', gap: 14 }}>
            <div>
              <Badge>{fonte.fonte}</Badge>
              <h3 style={{ color: '#071D41', margin: '8px 0 6px', fontSize: 22 }}>{fonte.titulo}</h3>
              <p style={{ color: '#333', lineHeight: 1.65 }}>{fonte.uso}</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div style={{ padding: 13, borderRadius: 9, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#071D41', fontSize: 13 }}>
                  <Scale size={16} color="#1351B4" /> Pergunta profissional
                </strong>
                <p style={{ marginTop: 8, color: '#333', fontSize: 13, lineHeight: 1.6 }}>{fonte.pergunta}</p>
              </div>
              <div style={{ padding: 13, borderRadius: 9, background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#7C2D12', fontSize: 13 }}>
                  <AlertTriangle size={16} /> Risco se ignorar
                </strong>
                <p style={{ marginTop: 8, color: '#7C2D12', fontSize: 13, lineHeight: 1.6 }}>{fonte.risco}</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={16} /> Briefing jurídico da operação
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <input className="gov-input" placeholder="Produto/NCM ou objeto contratual" value={produto} onChange={event => setProduto(event.target.value)} />
            <input className="gov-input" placeholder="Contraparte" value={contraparte} onChange={event => setContraparte(event.target.value)} />
            <input className="gov-input" placeholder="Pais da contraparte" value={paisContraparte} onChange={event => setPaisContraparte(event.target.value)} />
            <input className="gov-input" placeholder="Lei aplicavel pretendida" value={leiAplicavel} onChange={event => setLeiAplicavel(event.target.value)} />
            <input className="gov-input" placeholder="Foro/sede arbitral" value={foroSede} onChange={event => setForoSede(event.target.value)} />
            <input className="gov-input" placeholder="Idioma do contrato/procedimento" value={idioma} onChange={event => setIdioma(event.target.value)} />
            <input className="gov-input" placeholder="Incoterm e local nomeado" value={incoterm} onChange={event => setIncoterm(event.target.value)} />
            <input className="gov-input" placeholder="Pagamento/documentos" value={pagamento} onChange={event => setPagamento(event.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            <textarea className="gov-input" rows={3} placeholder="Clausulas faltantes ou fragilidades do contrato/proforma/PO" value={clausulasFaltantes} onChange={event => setClausulasFaltantes(event.target.value)} />
            <textarea className="gov-input" rows={3} placeholder="Riscos especificos: PI, compliance, sancoes, disputa, pagamento, qualidade" value={riscosEspecificos} onChange={event => setRiscosEspecificos(event.target.value)} />
          </div>
        </div>
      </section>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} /> Checklist de clausulas essenciais
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {CLAUSULAS_ESSENCIAIS.map(item => (
            <div key={item.id} style={{ padding: 13, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' }}>
              <Badge>{item.titulo}</Badge>
              <p style={{ margin: '9px 0', color: '#333', fontSize: 13, lineHeight: 1.55 }}>{item.objetivo}</p>
              <ul style={{ margin: '0 0 0 18px', color: '#555', fontSize: 12, lineHeight: 1.55 }}>
                {item.perguntas.map(pergunta => <li key={pergunta}>{pergunta}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 390px) 1fr', gap: 16, alignItems: 'start', marginTop: 16 }}>
        <section className="gov-card">
          <div className="gov-card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Gavel size={16} /> Solucao de controversias
            </h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 9 }}>
            {MODELOS_DISPUTA.map(item => {
              const active = item.id === disputaId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDisputaId(item.id)}
                  style={{
                    border: active ? '2px solid #0C5621' : '1px solid #D9E3F0',
                    background: active ? '#DCEFD8' : '#fff',
                    borderRadius: 9,
                    padding: 11,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 13 }}>{item.titulo}</strong>
                  <span style={{ color: '#555', fontSize: 12 }}>{item.quandoUsar}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="gov-card">
          <div className="gov-card-body" style={{ display: 'grid', gap: 13 }}>
            <div>
              <Badge color="#0C5621" background="#DCEFD8">{disputa.titulo}</Badge>
              <h3 style={{ color: '#071D41', margin: '8px 0 6px', fontSize: 20 }}>Clausula recomendada para analisar</h3>
              <p style={{ color: '#333', lineHeight: 1.65 }}>{disputa.vantagem}</p>
            </div>
            <div style={{ padding: 13, borderRadius: 9, background: '#FFF7ED', border: '1px solid #FED7AA' }}>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#7C2D12', fontSize: 13 }}>
                <AlertTriangle size={16} /> Cuidado
              </strong>
              <p style={{ marginTop: 8, color: '#7C2D12', fontSize: 13, lineHeight: 1.6 }}>{disputa.cuidado}</p>
            </div>
            <p style={{ color: '#555', fontSize: 12 }}>
              Exemplo de cláusula: "Controvérsias decorrentes deste contrato serão resolvidas por arbitragem administrada
              por instituição escolhida pelas partes, com sede, idioma, número de árbitros e lei aplicável expressamente definidos."
            </p>
          </div>
        </section>
      </div>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} /> Matriz de riscos jurídicos
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {MATRIZ_RISCOS_JURIDICOS.map(item => (
            <div key={item.id} style={{ padding: 13, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' }}>
              <Badge color="#7F1D1D" background="#FEE2E2">{item.area}</Badge>
              <h3 style={{ color: '#071D41', margin: '8px 0 6px', fontSize: 15 }}>{item.risco}</h3>
              <p style={{ color: '#333', fontSize: 13, lineHeight: 1.55 }}>{item.controle}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="gov-card" style={{ marginTop: 16 }}>
        <div className="gov-card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ color: '#071D41', fontSize: 16, marginBottom: 4 }}>Entrega avaliavel</h3>
            <p style={{ color: '#555', fontSize: 13 }}>
              Salve a matriz jurídica e use como evidência nas aulas dir-01 a dir-04. Depois ela pode alimentar contrato,
              Proforma, PO, L/C e avaliação final.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="gov-btn gov-btn-outline gov-btn-sm" type="button" onClick={exportarPdf}>
              <Download size={14} /> Exportar PDF
            </button>
            <button className="gov-btn gov-btn-primary gov-btn-sm" type="button" onClick={salvarMatriz} disabled={!activeOperation}>
              <Save size={14} /> Salvar matriz
            </button>
            <button className="gov-btn gov-btn-secondary gov-btn-sm" type="button" onClick={() => navigateTo?.('treinamentoGuiado')}>
              Enviar na trilha
            </button>
          </div>
          {status && (
            <div style={{ flexBasis: '100%', padding: 11, borderRadius: 8, background: '#DCEFD8', color: '#0C5621', fontSize: 13, fontWeight: 700 }}>
              {status}
            </div>
          )}
        </div>
      </section>

      <section style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {FONTES_DIREITO_INTERNACIONAL.map(fonteLink => (
          <a
            key={fonteLink.url}
            href={fonteLink.url}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#1351B4', fontSize: 12, fontWeight: 700 }}
          >
            {fonteLink.label} <ExternalLink size={12} />
          </a>
        ))}
      </section>
    </div>
  );
}
