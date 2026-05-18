import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardList, FileText, Save } from 'lucide-react';
import { DOSSIER_TEMPLATES } from '../data/dossiesOperacionais';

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

export default function DossiesOperacionaisModule({
  activeOperation,
  saveDocument,
  addOperationEvent,
  navigateTo,
}) {
  const [templateId, setTemplateId] = useState(DOSSIER_TEMPLATES[0].id);
  const [objetivo, setObjetivo] = useState('');
  const [diagnostico, setDiagnostico] = useState('');
  const [riscos, setRiscos] = useState('');
  const [acao, setAcao] = useState('');
  const [status, setStatus] = useState('');

  const template = useMemo(() => (
    DOSSIER_TEMPLATES.find(item => item.id === templateId) || DOSSIER_TEMPLATES[0]
  ), [templateId]);

  const savedCount = Array.isArray(activeOperation?.documentos?.dossiesOperacionais)
    ? activeOperation.documentos.dossiesOperacionais.length
    : 0;

  const salvarDossie = () => {
    if (!saveDocument || !activeOperation) return;
    const dossie = {
      id: `${template.id}-${Date.now()}`,
      tipo: 'dossieOperacional',
      templateId: template.id,
      titulo: template.titulo,
      disciplina: template.disciplina,
      foco: template.foco,
      operacaoId: activeOperation.id,
      criadoEm: new Date().toISOString(),
      objetivo,
      diagnostico,
      riscos,
      acao,
      checklist: template.checklist,
      modulos: template.modulos,
    };

    saveDocument('dossiesOperacionais', dossie, { append: true });
    addOperationEvent?.({
      tipo: 'DOSSIE',
      descricao: `${template.titulo} salvo como evidencia operacional.`,
    });
    setStatus('Dossie salvo na operacao ativa. Use-o como evidencia na aula correspondente da trilha.');
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ClipboardList size={20} color="#1351B4" /> Dossies Operacionais
        </h2>
        <p style={{ fontSize: 13, color: '#666', marginTop: 4, maxWidth: 980 }}>
          Laboratorio-sintese das disciplinas 5 a 9. Transforme documentos, calculos e decisoes em uma evidencia
          profissional salva na operacao ativa.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginBottom: 16 }}>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge>Operacao ativa</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{activeOperation?.id || 'sem OP'}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>os dossies ficam armazenados dentro da operacao selecionada.</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color="#0C5621" background="#DCEFD8">Evidencias</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{savedCount}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>dossie(s) operacional(is) ja salvos nesta operacao.</p>
          </div>
        </div>
        <div className="gov-card">
          <div className="gov-card-body">
            <Badge color="#92400E" background="#FDE68A">Cobertura</Badge>
            <h3 style={{ margin: '8px 0 4px', color: '#071D41', fontSize: 22 }}>{DOSSIER_TEMPLATES.length}</h3>
            <p style={{ color: '#555', fontSize: 12 }}>modelos para aduana, logistica, cambio, importacao e exportacao.</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(270px, 380px) 1fr', gap: 16, alignItems: 'start' }}>
        <section className="gov-card">
          <div className="gov-card-header">
            <h3>Escolha o dossie</h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 9 }}>
            {DOSSIER_TEMPLATES.map(item => {
              const active = item.id === templateId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTemplateId(item.id);
                    setStatus('');
                  }}
                  style={{
                    border: active ? '2px solid #1351B4' : '1px solid #D9E3F0',
                    background: active ? '#E0EDFF' : '#fff',
                    borderRadius: 9,
                    padding: 12,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <Badge>{item.disciplina}</Badge>
                  <strong style={{ display: 'block', color: '#071D41', marginTop: 7, fontSize: 14 }}>{item.titulo}</strong>
                  <span style={{ display: 'block', color: '#555', fontSize: 12, marginTop: 5, lineHeight: 1.45 }}>{item.foco}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="gov-card">
          <div className="gov-card-body" style={{ display: 'grid', gap: 14 }}>
            <div>
              <Badge color="#0C5621" background="#DCEFD8">{template.disciplina}</Badge>
              <h3 style={{ color: '#071D41', margin: '8px 0 6px', fontSize: 22 }}>{template.titulo}</h3>
              <p style={{ color: '#333', fontSize: 13, lineHeight: 1.6 }}>{template.foco}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              {template.checklist.map(item => (
                <div key={item} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: 11, border: '1px solid #E5E7EB', borderRadius: 9 }}>
                  <CheckCircle2 size={16} color="#168821" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ color: '#333', fontSize: 13, lineHeight: 1.5 }}>{item}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gap: 11 }}>
              <textarea className="gov-input" rows={3} placeholder={template.campos.objetivo} value={objetivo} onChange={event => setObjetivo(event.target.value)} />
              <textarea className="gov-input" rows={4} placeholder={template.campos.diagnostico} value={diagnostico} onChange={event => setDiagnostico(event.target.value)} />
              <textarea className="gov-input" rows={4} placeholder={template.campos.riscos} value={riscos} onChange={event => setRiscos(event.target.value)} />
              <textarea className="gov-input" rows={4} placeholder={template.campos.acao} value={acao} onChange={event => setAcao(event.target.value)} />
            </div>

            <div>
              <strong style={{ color: '#071D41', fontSize: 13 }}>Modulos de apoio</strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {template.modulos.map(modulo => (
                  <button key={modulo} type="button" className="gov-btn gov-btn-secondary gov-btn-sm" onClick={() => navigateTo?.(modulo)}>
                    {modulo} <ArrowRight size={13} />
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ color: '#555', fontSize: 12 }}>
                Entrega avaliavel: um dossie curto com decisao, diagnostico, riscos e acao recomendada.
              </p>
              <button className="gov-btn gov-btn-primary" type="button" onClick={salvarDossie} disabled={!activeOperation}>
                <Save size={14} /> Salvar dossie
              </button>
            </div>

            {status && (
              <div style={{ padding: 11, borderRadius: 8, background: '#DCEFD8', color: '#0C5621', fontSize: 13, fontWeight: 700 }}>
                {status}
              </div>
            )}
          </div>
        </section>
      </div>

      {savedCount > 0 && (
        <section className="gov-card" style={{ marginTop: 16 }}>
          <div className="gov-card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={16} /> Dossies salvos nesta operacao
            </h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 10 }}>
            {activeOperation.documentos.dossiesOperacionais.slice().reverse().map(item => (
              <div key={item.id} style={{ padding: 12, border: '1px solid #E5E7EB', borderRadius: 10, background: '#fff' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 7 }}>
                  <Badge>{item.disciplina}</Badge>
                  <Badge color="#555" background="#F1F5F9">{new Date(item.criadoEm).toLocaleString('pt-BR')}</Badge>
                </div>
                <strong style={{ color: '#071D41', fontSize: 14 }}>{item.titulo}</strong>
                <p style={{ margin: '6px 0 0', color: '#555', fontSize: 12, lineHeight: 1.5 }}>{item.acao || item.objetivo || item.foco}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
