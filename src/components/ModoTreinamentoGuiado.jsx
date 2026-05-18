import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Award, BookOpen, CheckCircle2, Compass, Download, ExternalLink, GraduationCap, History, Loader2, Lock, RefreshCw, Send, Target, Unlock, WifiOff } from 'lucide-react';
import { COMPETENCIAS_COMEX, PERFIS_DIAGNOSTICO, TRILHA_TREINAMENTO } from '../data/treinamentoGuiado';
import { avaliarAula, listAvaliacoes } from '../services/evaluatorService';
import { getBibliografiaSearchUrl, getLessonStudyResources, getTopicResources, getTopicSearchUrl } from '../services/learningResources';
import { getOperacaoAtiva, listOperacoes } from '../services/operationRepository';
import {
  AULA_ZERO_CHECKLIST,
  AULA_ZERO_MIN_QUIZ_SCORE,
  AULA_ZERO_QUIZ,
  getAulaZeroStatus,
  normalizeProgress,
} from '../services/trainingProgress';
import {
  AULA_ZERO_COURSE,
  AULA_ZERO_LAB_TASKS,
  buildAulaZeroApostilaPdfDefinition,
} from '../services/aulaZeroCourse';
import {
  buildGuidedLessonApostilaPdfDefinition,
  getGuidedLessonCourse,
  getGuidedLessonPracticeStatus,
} from '../services/guidedLessonCourse';
import LessonCoursePanel from './training/LessonCoursePanel';
import { exportSimplePdf } from '../utils/pdfExport';
import { readJsonStorage, STORAGE_EVENTS, STORAGE_KEYS, writeJsonStorage } from '../constants/storage';

const STATUS_LABELS = {
  'nao-iniciada': 'Não iniciada',
  'em-pratica': 'Em prática',
  'avaliada': 'Avaliada',
  'aprovada': 'Aprovada',
  'aprovada-legado': 'Aprovada (legado)',
};

const STATUS_COLORS = {
  'nao-iniciada': { fg: '#555', bg: '#F1F5F9' },
  'em-pratica': { fg: '#92400E', bg: '#FEF3C7' },
  'avaliada': { fg: '#1351B4', bg: '#E0EDFF' },
  'aprovada': { fg: '#0C5621', bg: '#DCEFD8' },
  'aprovada-legado': { fg: '#5B6470', bg: '#E5E7EB' },
};

const GATE_MODES = {
  livre: {
    label: 'Modo livre',
    descricao: 'Todas as aulas ficam acessíveis para consulta, revisão e estudo fora de ordem.',
  },
  sequencial: {
    label: 'Modo sequencial',
    descricao: 'A próxima aula só libera depois que a anterior for aprovada na ordem oficial da grade.',
  },
};

function isApprovedStatus(status) {
  return status === 'aprovada' || status === 'aprovada-legado';
}

function getLessonStatus(aula, avaliacoes, completedLegacy) {
  const avaliacao = avaliacoes && avaliacoes[aula.id];
  if (avaliacao && avaliacao.status && avaliacao.status !== 'nao-iniciada') {
    return avaliacao.status;
  }
  if (completedLegacy && completedLegacy[aula.id]) {
    return aula.rubrica ? 'em-pratica' : 'aprovada-legado';
  }
  return 'nao-iniciada';
}

function loadProgress() {
  return normalizeProgress(readJsonStorage(STORAGE_KEYS.TREINAMENTO_GUIADO, null));
}

function saveProgress(next) {
  writeJsonStorage(STORAGE_KEYS.TREINAMENTO_GUIADO, next, STORAGE_EVENTS.TRAINING_PROGRESS);
}

function flattenLessons() {
  return TRILHA_TREINAMENTO.flatMap(stage => stage.aulas.map(aula => ({
    ...aula,
    stageId: stage.id,
    stageTitle: stage.titulo,
    stageLabel: stage.etapa,
  })));
}

function getLessonGateInfo(aulaId, lessons, avaliacoes, completedLegacy, gateMode) {
  if (gateMode !== 'sequencial') {
    return { locked: false, reason: '' };
  }

  const index = lessons.findIndex(aula => aula.id === aulaId);
  if (index <= 0) {
    return { locked: false, reason: '' };
  }

  const previous = lessons[index - 1];
  const previousStatus = getLessonStatus(previous, avaliacoes, completedLegacy);
  if (isApprovedStatus(previousStatus)) {
    return { locked: false, reason: '' };
  }

  return {
    locked: true,
    reason: `Conclua primeiro: ${previous.titulo}`,
    previous,
  };
}

function getStageProgress(stage, avaliacoes, completedLegacy) {
  const done = stage.aulas.filter(aula => {
    const status = getLessonStatus(aula, avaliacoes, completedLegacy);
    return status === 'aprovada' || status === 'aprovada-legado';
  }).length;
  return {
    done,
    total: stage.aulas.length,
    percent: stage.aulas.length ? Math.round((done / stage.aulas.length) * 100) : 0,
  };
}

function getTrainingSummary(avaliacoes, completedLegacy) {
  const stages = TRILHA_TREINAMENTO.map(stage => {
    const progress = getStageProgress(stage, avaliacoes, completedLegacy);
    const notas = stage.aulas
      .map(aula => avaliacoes?.[aula.id]?.melhorNota)
      .filter(nota => typeof nota === 'number');
    const media = notas.length
      ? Math.round((notas.reduce((acc, nota) => acc + nota, 0) / notas.length) * 10) / 10
      : null;

    return {
      id: stage.id,
      etapa: stage.etapa,
      titulo: stage.titulo,
      done: progress.done,
      total: progress.total,
      percent: progress.percent,
      media,
      complete: progress.done === progress.total,
    };
  });

  const total = stages.reduce((acc, stage) => acc + stage.total, 0);
  const done = stages.reduce((acc, stage) => acc + stage.done, 0);
  const notas = TRILHA_TREINAMENTO
    .flatMap(stage => stage.aulas)
    .map(aula => avaliacoes?.[aula.id]?.melhorNota)
    .filter(nota => typeof nota === 'number');

  return {
    stages,
    total,
    done,
    percent: total ? Math.round((done / total) * 100) : 0,
    mediaGeral: notas.length ? Math.round((notas.reduce((acc, nota) => acc + nota, 0) / notas.length) * 10) / 10 : null,
    certificadoElegivel: total > 0 && done === total,
    pendentes: total - done,
  };
}

function getAttemptSummary(avaliacoes) {
  const registros = Object.values(avaliacoes || {});
  const tentativas = registros.flatMap(registro => Array.isArray(registro?.tentativas) ? registro.tentativas : []);
  const notas = tentativas
    .map(tentativa => tentativa?.resultado?.notaGeral)
    .filter(nota => typeof nota === 'number');

  return {
    totalTentativas: tentativas.length,
    avaliacoesIA: tentativas.filter(tentativa => !tentativa?.offline).length,
    avaliacoesOffline: tentativas.filter(tentativa => tentativa?.offline).length,
    aulasComTentativa: registros.filter(registro => Array.isArray(registro?.tentativas) && registro.tentativas.length > 0).length,
    mediaTentativas: notas.length ? Math.round((notas.reduce((acc, nota) => acc + nota, 0) / notas.length) * 10) / 10 : null,
  };
}

function buildTrainingPdfDefinition({ summary, profile }) {
  const now = new Date();
  const title = summary.certificadoElegivel
    ? 'Certificado de Conclusão - Simulador COMEX'
    : 'Relatório Parcial de Progresso - Simulador COMEX';

  return {
    filename: summary.certificadoElegivel ? 'certificado-simulador-comex.pdf' : 'relatorio-progresso-simulador-comex.pdf',
    title,
    subtitle: 'Formação prática em comércio exterior: importação, exportação, documentos, câmbio, logística, regulação e compliance.',
    metadata: [
      { label: 'Emitido em', value: now.toLocaleString('pt-BR') },
      { label: 'Perfil escolhido', value: profile?.label || 'Não informado' },
      { label: 'Progresso', value: `${summary.done}/${summary.total} aulas (${summary.percent}%)` },
      { label: 'Média geral avaliada', value: summary.mediaGeral === null ? 'Sem notas suficientes' : `${summary.mediaGeral.toFixed(1)} / 10` },
      { label: 'Status', value: summary.certificadoElegivel ? 'Elegível a certificado' : `${summary.pendentes} aula(s) pendente(s)` },
    ],
    sections: [
      {
        title: 'Declaração de conclusão',
        text: summary.certificadoElegivel
          ? 'O aluno concluiu todas as aulas da trilha guiada do Simulador COMEX, com evidências avaliadas por rubricas de aprendizagem.'
          : 'Este relatório mostra o progresso parcial na trilha guiada. Para emitir certificado, conclua e aprove todas as aulas obrigatórias.',
      },
    ],
    tables: [
      {
        title: 'Resumo por disciplina',
        columns: [
          { key: 'etapa', label: 'Etapa', width: 14 },
          { key: 'titulo', label: 'Disciplina', width: 42 },
          { key: 'progresso', label: 'Progresso', width: 16 },
          { key: 'media', label: 'Média', width: 12 },
          { key: 'status', label: 'Status', width: 16 },
        ],
        rows: summary.stages.map(stage => ({
          etapa: stage.etapa,
          titulo: stage.titulo,
          progresso: `${stage.done}/${stage.total}`,
          media: stage.media === null ? '-' : stage.media.toFixed(1),
          status: stage.complete ? 'Concluida' : 'Pendente',
        })),
      },
    ],
    notes: [
      'Documento gerado pelo Simulador COMEX para acompanhar progresso e evidencias de aprendizagem.',
      'Use este relatorio como apoio de estudo e valide operacoes reais nos sistemas oficiais com profissionais habilitados.',
    ],
  };
}

function buildAttemptAuditPdfDefinition({ avaliacoes, attemptSummary, profile }) {
  const lessons = flattenLessons();
  const lessonMap = Object.fromEntries(lessons.map(aula => [aula.id, aula]));
  const now = new Date();
  const registros = Object.entries(avaliacoes || {})
    .flatMap(([aulaId, registro]) => {
      const aula = lessonMap[aulaId];
      const tentativas = Array.isArray(registro?.tentativas) ? registro.tentativas : [];
      return tentativas.map((tentativa, index) => ({
        id: `${aulaId}-${index}`,
        data: tentativa?.createdAt || tentativa?.data || '',
        disciplina: aula?.stageLabel || '-',
        aula: aula?.titulo || aulaId,
        nota: typeof tentativa?.resultado?.notaGeral === 'number' ? tentativa.resultado.notaGeral.toFixed(1) : '-',
        status: tentativa?.offline ? 'Simulador' : 'IA',
        feedback: tentativa?.resultado?.feedbackGeral || '-',
        evidencia: tentativa?.evidenciaUsuario || tentativa?.evidencia || '',
      }));
    })
    .sort((a, b) => new Date(b.data || 0) - new Date(a.data || 0));

  return {
    filename: 'auditoria-tentativas-simulador-comex.pdf',
    title: 'Auditoria de Tentativas - Simulador COMEX',
    subtitle: 'Histórico exportável das submissões, notas, fonte da avaliação e feedbacks do Modo Treinamento Guiado.',
    metadata: [
      { label: 'Emitido em', value: now.toLocaleString('pt-BR') },
      { label: 'Perfil escolhido', value: profile?.label || 'Não informado' },
      { label: 'Total de tentativas', value: attemptSummary.totalTentativas },
      { label: 'Aulas com tentativa', value: attemptSummary.aulasComTentativa },
      { label: 'Média das tentativas', value: attemptSummary.mediaTentativas === null ? 'Sem notas suficientes' : `${attemptSummary.mediaTentativas.toFixed(1)} / 10` },
      { label: 'Fonte da avaliação', value: `IA: ${attemptSummary.avaliacoesIA} / Simulador: ${attemptSummary.avaliacoesOffline}` },
    ],
    sections: [
      {
        title: 'Finalidade do relatório',
        text: 'Este documento permite acompanhar evolução, repetições, feedbacks e evidências enviadas durante a formação.',
      },
    ],
    tables: [
      {
        title: 'Últimas tentativas registradas',
        columns: [
          { key: 'data', label: 'Data', width: 18 },
          { key: 'disciplina', label: 'Disc.', width: 10 },
          { key: 'aula', label: 'Aula', width: 35 },
          { key: 'nota', label: 'Nota', width: 8 },
          { key: 'status', label: 'Fonte', width: 10 },
          { key: 'feedback', label: 'Feedback', width: 42 },
        ],
        rows: registros.length
          ? registros.map(item => ({
            data: formatDateTime(item.data),
            disciplina: item.disciplina,
            aula: item.aula,
            nota: item.nota,
            status: item.status,
            feedback: item.feedback,
          }))
          : [{ data: '-', disciplina: '-', aula: 'Nenhuma tentativa registrada', nota: '-', status: '-', feedback: '-' }],
      },
    ],
    notes: [
      'As evidências completas continuam salvas no armazenamento local do navegador, quando disponíveis.',
      'Para auditoria pedagógica, considere combinar este relatório com o relatório de progresso ou certificado.',
    ],
  };
}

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

function ResourceLink({ resource, compact = false }) {
  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noreferrer"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        width: 'fit-content',
        padding: compact ? '4px 7px' : '6px 9px',
        borderRadius: 999,
        background: '#E0EDFF',
        color: '#1351B4',
        border: '1px solid #B8D4FF',
        textDecoration: 'none',
        fontSize: compact ? 11 : 12,
        fontWeight: 800,
      }}
      title={resource.descricao}
      aria-label={`Abrir ${resource.titulo}`}
    >
      {resource.titulo} <ExternalLink size={compact ? 11 : 12} />
    </a>
  );
}

function formatDateTime(value) {
  if (!value) return 'Sem data';
  try {
    return new Date(value).toLocaleString('pt-BR');
  } catch {
    return 'Sem data';
  }
}

function EvaluationResult({ attempt, status }) {
  if (!attempt?.resultado) return null;
  const resultado = attempt.resultado;
  const statusMeta = STATUS_COLORS[status] || STATUS_COLORS['nao-iniciada'];

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))',
        gap: 12,
        alignItems: 'stretch',
      }}>
        <div style={{ borderRadius: 12, padding: 16, background: statusMeta.bg, color: statusMeta.fg, border: `1px solid ${statusMeta.fg}` }}>
          <span style={{ display: 'block', fontSize: 11, fontWeight: 900, textTransform: 'uppercase' }}>Nota geral</span>
          <strong style={{ display: 'block', fontSize: 36, lineHeight: 1, marginTop: 8 }}>{Number(resultado.notaGeral || 0).toFixed(1)}</strong>
          <span style={{ display: 'block', marginTop: 8, fontSize: 12, fontWeight: 800 }}>
            {resultado.aprovado ? 'Aprovado' : 'Revisar e reenviar'}
          </span>
        </div>

        <div style={{ borderRadius: 12, padding: 14, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <Badge color={attempt.offline ? '#92400E' : '#0C5621'} background={attempt.offline ? '#FEF3C7' : '#DCEFD8'}>
              {attempt.offline ? 'apoio do simulador' : 'IA avaliadora'}
            </Badge>
            {attempt.modeloIA && <Badge color="#1351B4" background="#E0EDFF">{attempt.modeloIA}</Badge>}
            <Badge color="#555" background="#F1F5F9">{formatDateTime(attempt.ts)}</Badge>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: '#333', lineHeight: 1.6 }}>
            {resultado.feedbackGeral || 'Sem feedback geral registrado.'}
          </p>
          {attempt.avisos?.length > 0 && (
            <div style={{ display: 'grid', gap: 4, marginTop: 10 }}>
              {attempt.avisos.map(aviso => (
                <p key={aviso} style={{ margin: 0, fontSize: 12, color: '#92400E', display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                  <AlertCircle size={14} /> {aviso}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ color: '#071D41', fontSize: 13 }}>Breakdown por criterio</strong>
        {resultado.criterios?.map(criterio => (
          <div key={criterio.id} style={{ border: '1px solid #E5E7EB', borderRadius: 10, padding: 12, background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <strong style={{ color: '#071D41', fontSize: 13 }}>{criterio.nome || criterio.id}</strong>
              <Badge color={criterio.nota >= 7 ? '#0C5621' : '#7F1D1D'} background={criterio.nota >= 7 ? '#DCEFD8' : '#FEE2E2'}>
                {Number(criterio.nota || 0).toFixed(1)} / 10
              </Badge>
            </div>
            {criterio.comentario && (
              <p style={{ margin: '8px 0 0', fontSize: 13, color: '#333', lineHeight: 1.55 }}>{criterio.comentario}</p>
            )}
            {criterio.evidenciaCitada && (
              <p style={{ margin: '8px 0 0', fontSize: 12, color: '#555', lineHeight: 1.5 }}>
                <strong>Evidência citada:</strong> {criterio.evidenciaCitada}
              </p>
            )}
            {criterio.gaps?.length > 0 && (
              <div style={{ marginTop: 8, display: 'grid', gap: 4 }}>
                {criterio.gaps.map(gap => (
                  <p key={gap} style={{ margin: 0, fontSize: 12, color: '#7F1D1D', lineHeight: 1.45 }}>- {gap}</p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {resultado.proximosPassos?.length > 0 && (
        <div style={{ padding: 12, borderRadius: 10, background: '#FFF8E1', border: '1px solid #FDE68A' }}>
          <strong style={{ display: 'block', color: '#5C4600', fontSize: 13, marginBottom: 6 }}>Próximos passos</strong>
          {resultado.proximosPassos.map(item => (
            <p key={item} style={{ margin: '4px 0 0', fontSize: 13, color: '#4B3A00', lineHeight: 1.5 }}>- {item}</p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ModoTreinamentoGuiado({ navigateTo, activeOperation }) {
  const [progress, setProgress] = useState(loadProgress);
  const [avaliacoes, setAvaliacoes] = useState(() => listAvaliacoes());
  const [operacoes, setOperacoes] = useState(() => listOperacoes());
  const [operacaoAtiva, setOperacaoAtiva] = useState(() => activeOperation || getOperacaoAtiva());
  const [evidenciaInput, setEvidenciaInput] = useState('');
  const [operacaoSelecionada, setOperacaoSelecionada] = useState(() => activeOperation?.id || getOperacaoAtiva()?.id || '');
  const [avaliando, setAvaliando] = useState(false);
  const [erroAvaliacao, setErroAvaliacao] = useState('');
  const [erroAulaZero, setErroAulaZero] = useState('');
  const lessons = useMemo(() => flattenLessons(), []);
  const aprovadasCount = lessons.filter(aula => {
    const status = getLessonStatus(aula, avaliacoes, progress.completed);
    return status === 'aprovada' || status === 'aprovada-legado';
  }).length;
  const totalLessons = lessons.length;
  const globalPercent = totalLessons ? Math.round((aprovadasCount / totalLessons) * 100) : 0;
  const trainingSummary = useMemo(() => getTrainingSummary(avaliacoes, progress.completed), [avaliacoes, progress.completed]);
  const attemptSummary = useMemo(() => getAttemptSummary(avaliacoes), [avaliacoes]);

  const profile = PERFIS_DIAGNOSTICO.find(item => item.id === progress.profile) || null;
  const aulaZeroStatus = getAulaZeroStatus(progress);
  const aulaZeroDone = aulaZeroStatus.done;
  const aulaZeroRequired = aulaZeroStatus.required;
  const aulaZeroChecklistCount = aulaZeroStatus.checklistCount;
  const aulaZeroChecklistDone = aulaZeroStatus.checklistDone;
  const aulaZeroQuizScore = aulaZeroStatus.quizScore;
  const aulaZeroQuizDone = aulaZeroStatus.quizDone;
  const aulaZeroReflexaoTexto = aulaZeroStatus.reflexaoTexto;
  const aulaZeroReflexaoDone = aulaZeroStatus.reflexaoDone;
  const aulaZeroPraticas = progress.aulaZeroPraticas || {};
  const aulaZeroPracticeStatus = aulaZeroStatus.praticas;
  const aulaZeroPracticeDone = aulaZeroStatus.praticaDone;
  const aulaZeroFluxoPratica = AULA_ZERO_COURSE.praticas.find(pratica => pratica.id === 'fluxoOperacional');
  const aulaZeroCoerenciaPratica = AULA_ZERO_COURSE.praticas.find(pratica => pratica.id === 'coerenciaDocumental');
  const aulaZeroLaboratorioPratica = AULA_ZERO_COURSE.praticas.find(pratica => pratica.id === 'primeiroLaboratorio');
  const aulaZeroCanComplete = aulaZeroStatus.canComplete;
  const initialStage = profile?.startStage || 'fundamentos';
  const firstOpenLesson = lessons.find(aula => {
    const status = getLessonStatus(aula, avaliacoes, progress.completed);
    return status !== 'aprovada' && status !== 'aprovada-legado';
  }) || lessons[0];
  const [selectedLessonId, setSelectedLessonId] = useState(firstOpenLesson?.id);
  const selectedLesson = lessons.find(aula => aula.id === selectedLessonId) || lessons[0];
  const studyResources = useMemo(() => getLessonStudyResources(selectedLesson), [selectedLesson]);
  const selectedLessonCourse = useMemo(() => getGuidedLessonCourse(selectedLesson?.id), [selectedLesson?.id]);
  const selectedLessonPractice = selectedLesson?.id
    ? (progress.lessonPractices?.[selectedLesson.id] || {})
    : {};
  const selectedLessonPracticeStatus = selectedLesson?.id
    ? getGuidedLessonPracticeStatus(selectedLesson.id, selectedLessonPractice)
    : null;
  const selectedGate = selectedLesson
    ? getLessonGateInfo(selectedLesson.id, lessons, avaliacoes, progress.completed, progress.gateMode)
    : { locked: false, reason: '' };
  const avaliacaoAtual = selectedLesson ? (avaliacoes[selectedLesson.id] || null) : null;
  const tentativasAula = Array.isArray(avaliacaoAtual?.tentativas) ? avaliacaoAtual.tentativas : [];
  const ultimaTentativa = avaliacaoAtual && avaliacaoAtual.tentativas?.[0] ? avaliacaoAtual.tentativas[0] : null;
  const statusAtual = selectedLesson ? getLessonStatus(selectedLesson, avaliacoes, progress.completed) : 'nao-iniciada';

  useEffect(() => {
    setEvidenciaInput('');
    setErroAvaliacao('');
    const opsAtuais = listOperacoes();
    setOperacoes(opsAtuais);
    const ativa = activeOperation || getOperacaoAtiva();
    setOperacaoAtiva(ativa);
    setOperacaoSelecionada(ativa?.id || (opsAtuais[0]?.id || ''));
  }, [activeOperation, selectedLessonId]);

  const setProfile = (profileId) => {
    const next = { ...progress, profile: profileId };
    if (profileId === 'iniciante') {
      next.gateMode = 'livre';
    }
    setProgress(next);
    saveProgress(next);
    const nextProfile = PERFIS_DIAGNOSTICO.find(item => item.id === profileId);
    const firstLesson = lessons.find(aula => aula.stageId === nextProfile?.startStage);
    if (firstLesson) setSelectedLessonId(firstLesson.id);
  };

  const completeAulaZeroAndStart = () => {
    if (!aulaZeroDone && !aulaZeroCanComplete) {
      setErroAulaZero('Complete a prática guiada, o checklist, acerte pelo menos 3 perguntas e escreva uma reflexão curta antes de liberar a trilha.');
      return;
    }

    const beginnerProfile = PERFIS_DIAGNOSTICO.find(item => item.id === 'iniciante');
    const next = {
      ...progress,
      profile: 'iniciante',
      gateMode: 'livre',
      aulaZeroDone: true,
    };
    setErroAulaZero('');
    setProgress(next);
    saveProgress(next);

    const firstLesson = lessons.find(aula => aula.stageId === beginnerProfile?.startStage);
    if (firstLesson) {
      setSelectedLessonId(firstLesson.id);
    }
  };

  const updateAulaZeroChecklist = (itemId) => {
    const next = {
      ...progress,
      aulaZeroChecklist: {
        ...(progress.aulaZeroChecklist || {}),
        [itemId]: !progress.aulaZeroChecklist?.[itemId],
      },
    };
    setErroAulaZero('');
    setProgress(next);
    saveProgress(next);
  };

  const updateAulaZeroQuiz = (questionId, optionId) => {
    const next = {
      ...progress,
      aulaZeroQuiz: {
        ...(progress.aulaZeroQuiz || {}),
        [questionId]: optionId,
      },
    };
    setErroAulaZero('');
    setProgress(next);
    saveProgress(next);
  };

  const updateAulaZeroReflexao = (value) => {
    const next = { ...progress, aulaZeroReflexao: value };
    setErroAulaZero('');
    setProgress(next);
    saveProgress(next);
  };

  const updateAulaZeroPractice = (field, value) => {
    const next = {
      ...progress,
      aulaZeroPraticas: {
        ...(progress.aulaZeroPraticas || {}),
        [field]: value,
      },
    };
    setErroAulaZero('');
    setProgress(next);
    saveProgress(next);
  };

  const updateAulaZeroLabTask = (taskId) => {
    const currentLab = progress.aulaZeroPraticas?.primeiroLaboratorio || {};
    updateAulaZeroPractice('primeiroLaboratorio', {
      ...currentLab,
      [taskId]: !currentLab[taskId],
    });
  };

  const exportAulaZeroApostila = () => {
    exportSimplePdf(buildAulaZeroApostilaPdfDefinition());
  };

  const updateSelectedLessonPractice = (field, value) => {
    if (!selectedLesson?.id) return;
    const currentLessonPractice = progress.lessonPractices?.[selectedLesson.id] || {};
    const next = {
      ...progress,
      lessonPractices: {
        ...(progress.lessonPractices || {}),
        [selectedLesson.id]: {
          ...currentLessonPractice,
          [field]: value,
        },
      },
    };
    setProgress(next);
    saveProgress(next);
  };

  const updateSelectedLessonChecklistTask = (practiceId, taskId) => {
    if (!selectedLesson?.id) return;
    const currentLessonPractice = progress.lessonPractices?.[selectedLesson.id] || {};
    const currentChecklist = currentLessonPractice[practiceId] || {};
    updateSelectedLessonPractice(practiceId, {
      ...currentChecklist,
      [taskId]: !currentChecklist[taskId],
    });
  };

  const exportSelectedLessonApostila = () => {
    if (!selectedLessonCourse) return;
    exportSimplePdf(buildGuidedLessonApostilaPdfDefinition(selectedLessonCourse.id));
  };

  const setGateMode = (gateMode) => {
    const nextMode = gateMode === 'sequencial' ? 'sequencial' : 'livre';
    const next = { ...progress, gateMode: nextMode };
    setProgress(next);
    saveProgress(next);

    const currentGate = selectedLesson
      ? getLessonGateInfo(selectedLesson.id, lessons, avaliacoes, next.completed, nextMode)
      : { locked: false };

    if (currentGate.locked) {
      const firstAvailable = lessons.find(aula => {
        const gate = getLessonGateInfo(aula.id, lessons, avaliacoes, next.completed, nextMode);
        const status = getLessonStatus(aula, avaliacoes, next.completed);
        return !gate.locked && !isApprovedStatus(status);
      }) || lessons[0];
      setSelectedLessonId(firstAvailable?.id);
    }
  };

  const toggleLesson = (lessonId) => {
    const next = {
      ...progress,
      completed: {
        ...progress.completed,
        [lessonId]: !progress.completed[lessonId],
      },
    };
    if (!next.completed[lessonId]) {
      delete next.completed[lessonId];
    }
    setProgress(next);
    saveProgress(next);
  };

  const resetProgress = () => {
    const next = normalizeProgress({ profile: progress.profile || '', gateMode: progress.gateMode || 'livre' });
    setProgress(next);
    saveProgress(next);
    setSelectedLessonId(lessons[0]?.id);
  };

  const handleSubmitAvaliacao = async () => {
    if (!selectedLesson || !selectedLesson.rubrica) return;
    if (selectedGate.locked) {
      setErroAvaliacao(selectedGate.reason || 'Aula bloqueada pelo modo sequencial.');
      return;
    }
    if (aulaZeroRequired && !aulaZeroDone) {
      setErroAvaliacao('Conclua a Aula 0 antes da primeira avaliação. Ela garante que importação, exportação, documentos e fluxo operacional façam sentido antes do feedback.');
      return;
    }
    setAvaliando(true);
    setErroAvaliacao('');
    try {
      const operacaoParaAvaliacao = operacaoSelecionada
        ? operacoes.find(op => op.id === operacaoSelecionada) || null
        : null;
      await avaliarAula({
        aulaId: selectedLesson.id,
        evidenciaUsuario: evidenciaInput,
        operacaoId: operacaoSelecionada || null,
        operacao: operacaoParaAvaliacao,
        operacoes,
        operacaoAtiva,
      });
      setAvaliacoes(listAvaliacoes());
      setEvidenciaInput('');
    } catch (err) {
      setErroAvaliacao(err?.message || 'Falha inesperada ao avaliar.');
    } finally {
      setAvaliando(false);
    }
  };

  const exportTrainingReport = () => {
    exportSimplePdf(buildTrainingPdfDefinition({ summary: trainingSummary, profile }));
  };

  const exportAttemptAuditReport = () => {
    exportSimplePdf(buildAttemptAuditPdfDefinition({ avaliacoes, attemptSummary, profile }));
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
          <GraduationCap size={22} color="#1351B4" /> Modo Treinamento Guiado
        </h2>
        <p style={{ fontSize: 13, color: '#555', marginTop: 4, maxWidth: 880, lineHeight: 1.6 }}>
          Uma trilha do zero ao profissional: fundamentos, simulações reais, documentos, fiscal, câmbio, logística,
          compliance, casos e avaliação final. A meta não é decorar telas; é formar critério operacional.
        </p>
      </div>

      <section className="gov-card" style={{ marginBottom: 18, overflow: 'hidden', border: aulaZeroDone ? '1px solid #B7E4C7' : '1px solid #F59E0B' }}>
        <div style={{ height: 8, background: aulaZeroDone ? '#168821' : 'linear-gradient(90deg, #F59E0B, #1351B4)' }} />
        <div className="gov-card-body" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 18, alignItems: 'start' }}>
            <div>
              <Badge color={aulaZeroDone ? '#0C5621' : '#92400E'} background={aulaZeroDone ? '#DCEFD8' : '#FEF3C7'}>
                {aulaZeroDone ? 'Aula 0 concluída' : 'Aula 0 obrigatória'}
              </Badge>
              <h3 style={{ margin: '8px 0 6px', color: '#071D41', fontSize: 24 }}>
                Comércio exterior em 15 minutos
              </h3>
              <p style={{ margin: 0, color: '#555', fontSize: 13, lineHeight: 1.6 }}>
                Antes dos módulos técnicos, o aluno precisa enxergar a operação inteira. Esta aula cria a base para entender documentos, aduana, logística, câmbio e avaliação.
              </p>
            </div>

            <div style={{ display: 'grid', gap: 8 }}>
              {AULA_ZERO_COURSE.partes.map((parte, index) => (
                <div key={parte.id} style={{ display: 'grid', gridTemplateColumns: '28px 1fr', gap: 10, alignItems: 'start', padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #E5E7EB' }}>
                  <span style={{ width: 24, height: 24, borderRadius: 99, background: aulaZeroDone ? '#DCEFD8' : '#E0EDFF', color: aulaZeroDone ? '#0C5621' : '#1351B4', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 900 }}>
                    {aulaZeroDone ? <CheckCircle2 size={14} /> : index + 1}
                  </span>
                  <span style={{ fontSize: 13, color: '#333', lineHeight: 1.5 }}>
                    <strong style={{ display: 'block', color: '#071D41' }}>{parte.titulo} <small style={{ color: '#64748B', fontWeight: 800 }}>({parte.duracao})</small></strong>
                    {parte.resumo}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14, alignItems: 'start' }}>
            <article style={{ padding: 16, borderRadius: 14, background: '#fff', border: '1px solid #D9E3F0', display: 'grid', gap: 14 }}>
              <div>
                <strong style={{ display: 'block', color: '#071D41', fontSize: 15 }}>Texto da aula</strong>
                <p style={{ margin: '4px 0 0', color: '#555', fontSize: 12, lineHeight: 1.5 }}>
                  Conteúdo base para o aluno ler dentro do app antes de tocar em documentos, simuladores e avaliações.
                </p>
              </div>
              {AULA_ZERO_COURSE.secoes.map(secao => (
                <section key={secao.titulo} style={{ display: 'grid', gap: 6 }}>
                  <h4 style={{ margin: 0, color: '#1351B4', fontSize: 14 }}>{secao.titulo}</h4>
                  {secao.paragrafos.map(paragrafo => (
                    <p key={paragrafo.slice(0, 48)} style={{ margin: 0, color: '#333', fontSize: 13, lineHeight: 1.65 }}>
                      {paragrafo}
                    </p>
                  ))}
                </section>
              ))}
            </article>

            <aside style={{ display: 'grid', gap: 12 }}>
              <div style={{ padding: 16, borderRadius: 14, background: '#F8FAFC', border: '1px solid #D9E3F0', display: 'grid', gap: 10 }}>
                <strong style={{ color: '#071D41', fontSize: 15 }}>Apostila da Aula 0</strong>
                <p style={{ margin: 0, color: '#555', fontSize: 13, lineHeight: 1.55 }}>
                  Material de consulta com resumo, checklist profissional e exercício. Serve para revisar fora da tela.
                </p>
                <button type="button" className="gov-btn gov-btn-primary" onClick={exportAulaZeroApostila}>
                  <Download size={14} /> Baixar apostila em PDF
                </button>
              </div>
            </aside>
          </div>

          <div style={{ display: 'grid', gap: 12, padding: 14, borderRadius: 14, background: '#F8FAFC', border: '1px solid #D9E3F0' }}>
            <div>
              <strong style={{ display: 'block', color: '#071D41', fontSize: 15 }}>Práticas com feedback imediato</strong>
              <p style={{ margin: '4px 0 0', color: '#555', fontSize: 12, lineHeight: 1.45 }}>
                Aqui o aluno aplica a aula e recebe orientação objetiva do simulador.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 12, alignItems: 'start' }}>
              <div style={{ padding: 12, borderRadius: 12, background: '#fff', border: '1px solid #D9E3F0', display: 'grid', gap: 8 }}>
                <strong style={{ color: '#071D41', fontSize: 13 }}>{aulaZeroFluxoPratica?.titulo}</strong>
                <p style={{ margin: 0, color: '#555', fontSize: 12, lineHeight: 1.45 }}>{aulaZeroFluxoPratica?.enunciado}</p>
                <textarea
                  className="gov-input"
                  rows={6}
                  value={aulaZeroPraticas.fluxoOperacional || ''}
                  onChange={event => updateAulaZeroPractice('fluxoOperacional', event.target.value)}
                  placeholder="Ex.: a importação começa pelo produto e NCM, passa por Incoterm, documentos, transporte, aduana, câmbio, pagamento e conciliação dos dados."
                  style={{ resize: 'vertical', lineHeight: 1.5, fontWeight: 400 }}
                />
                <div style={{ padding: 10, borderRadius: 10, background: aulaZeroPracticeStatus.fluxo.approved ? '#ECFDF3' : '#FEF3C7', color: aulaZeroPracticeStatus.fluxo.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
                  <strong>Feedback:</strong> nota {aulaZeroPracticeStatus.fluxo.score}/10. {aulaZeroPracticeStatus.fluxo.feedback}
                </div>
              </div>

              <div style={{ padding: 12, borderRadius: 12, background: '#fff', border: '1px solid #D9E3F0', display: 'grid', gap: 8 }}>
                <strong style={{ color: '#071D41', fontSize: 13 }}>{aulaZeroCoerenciaPratica?.titulo}</strong>
                <p style={{ margin: 0, color: '#555', fontSize: 12, lineHeight: 1.45 }}>{aulaZeroCoerenciaPratica?.enunciado}</p>
                <div style={{ display: 'grid', gap: 7 }}>
                  {aulaZeroCoerenciaPratica?.opcoes.map(option => {
                    const selected = aulaZeroPraticas.coerenciaDocumental === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => updateAulaZeroPractice('coerenciaDocumental', option.id)}
                        style={{
                          padding: '9px 10px',
                          borderRadius: 9,
                          border: selected ? '2px solid #1351B4' : '1px solid #D9E3F0',
                          background: selected && option.correct ? '#ECFDF3' : selected ? '#FEF3C7' : '#fff',
                          color: '#333',
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontSize: 12,
                          lineHeight: 1.4,
                        }}
                      >
                        {option.texto}
                      </button>
                    );
                  })}
                </div>
                <div style={{ padding: 10, borderRadius: 10, background: aulaZeroPracticeStatus.coerencia.approved ? '#ECFDF3' : '#FEF3C7', color: aulaZeroPracticeStatus.coerencia.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
                  <strong>Feedback:</strong> {aulaZeroPracticeStatus.coerencia.feedback}
                </div>
              </div>

              <div style={{ padding: 12, borderRadius: 12, background: '#fff', border: '1px solid #D9E3F0', display: 'grid', gap: 8 }}>
                <strong style={{ color: '#071D41', fontSize: 13 }}>{aulaZeroLaboratorioPratica?.titulo}</strong>
                <p style={{ margin: 0, color: '#555', fontSize: 12, lineHeight: 1.45 }}>{aulaZeroLaboratorioPratica?.enunciado}</p>
                {AULA_ZERO_LAB_TASKS.map(task => {
                  const checked = Boolean(aulaZeroPraticas.primeiroLaboratorio?.[task.id]);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => updateAulaZeroLabTask(task.id)}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '24px 1fr',
                        gap: 8,
                        alignItems: 'start',
                        textAlign: 'left',
                        padding: 9,
                        borderRadius: 9,
                        border: checked ? '1px solid #B7E4C7' : '1px solid #D9E3F0',
                        background: checked ? '#ECFDF3' : '#fff',
                        color: '#333',
                        cursor: 'pointer',
                        fontSize: 12,
                        lineHeight: 1.4,
                      }}
                    >
                      <span style={{ width: 20, height: 20, borderRadius: 99, display: 'grid', placeItems: 'center', background: checked ? '#168821' : '#E5E7EB', color: '#fff' }}>
                        {checked ? <CheckCircle2 size={12} /> : null}
                      </span>
                      {task.label}
                    </button>
                  );
                })}
                <button type="button" className="gov-btn gov-btn-outline" onClick={() => navigateTo?.('cenarios')}>
                  Abrir cenários para praticar
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14, alignItems: 'start' }}>
            <div style={{ display: 'grid', gap: 10, padding: 14, borderRadius: 12, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
              <div>
                <strong style={{ display: 'block', color: '#071D41', fontSize: 14 }}>Checklist de entendimento</strong>
                <p style={{ margin: '4px 0 0', color: '#555', fontSize: 12, lineHeight: 1.45 }}>
                  Marque apenas quando conseguir explicar com suas palavras.
                </p>
              </div>
              {AULA_ZERO_CHECKLIST.map(item => {
                const checked = Boolean(progress.aulaZeroChecklist?.[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateAulaZeroChecklist(item.id)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '28px 1fr',
                      gap: 10,
                      alignItems: 'start',
                      textAlign: 'left',
                      padding: 11,
                      borderRadius: 10,
                      border: checked ? '1px solid #B7E4C7' : '1px solid #D9E3F0',
                      background: checked ? '#ECFDF3' : '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ width: 22, height: 22, borderRadius: 99, display: 'grid', placeItems: 'center', background: checked ? '#168821' : '#E5E7EB', color: checked ? '#fff' : '#64748B' }}>
                      {checked ? <CheckCircle2 size={14} /> : null}
                    </span>
                    <span>
                      <strong style={{ display: 'block', color: '#071D41', fontSize: 13 }}>{item.label}</strong>
                      <small style={{ display: 'block', marginTop: 3, color: '#555', lineHeight: 1.4 }}>{item.detalhe}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gap: 10, padding: 14, borderRadius: 12, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
              <div>
                <strong style={{ display: 'block', color: '#071D41', fontSize: 14 }}>Quiz rápido</strong>
                <p style={{ margin: '4px 0 0', color: '#555', fontSize: 12, lineHeight: 1.45 }}>
                  Acerte pelo menos {AULA_ZERO_MIN_QUIZ_SCORE} de {AULA_ZERO_QUIZ.length}. Placar atual: {aulaZeroQuizScore}/{AULA_ZERO_QUIZ.length}.
                </p>
              </div>
              {AULA_ZERO_QUIZ.map(question => (
                <div key={question.id} style={{ padding: 11, borderRadius: 10, background: '#fff', border: '1px solid #D9E3F0' }}>
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 13, marginBottom: 8 }}>{question.pergunta}</strong>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {question.opcoes.map(option => {
                      const selected = progress.aulaZeroQuiz?.[question.id] === option.id;
                      const isCorrect = selected && option.id === question.resposta;
                      const isWrong = selected && option.id !== question.resposta;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => updateAulaZeroQuiz(question.id, option.id)}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 8,
                            border: selected ? '2px solid #1351B4' : '1px solid #D9E3F0',
                            background: isCorrect ? '#ECFDF3' : isWrong ? '#FEF3C7' : '#fff',
                            color: '#333',
                            textAlign: 'left',
                            cursor: 'pointer',
                            fontSize: 12,
                            lineHeight: 1.4,
                          }}
                        >
                          {option.texto}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <label style={{ display: 'grid', gap: 6, fontSize: 12, fontWeight: 800, color: '#071D41' }}>
            Reflexão curta: explique o que é uma operação COMEX em uma frase operacional
            <textarea
              className="gov-input"
              rows={3}
              value={aulaZeroReflexaoTexto}
              onChange={event => updateAulaZeroReflexao(event.target.value)}
              placeholder="Ex.: uma operação COMEX começa com negociação e produto, passa por documentos, transporte, aduana, câmbio e termina com entrega e pagamento conciliados."
              style={{ resize: 'vertical', lineHeight: 1.5, fontWeight: 400 }}
            />
            <span style={{ color: aulaZeroReflexaoDone ? '#0C5621' : '#666', fontSize: 11, fontWeight: 700 }}>
              {aulaZeroReflexaoTexto.trim().length}/40 caracteres mínimos
            </span>
          </label>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Badge color={aulaZeroChecklistDone ? '#0C5621' : '#92400E'} background={aulaZeroChecklistDone ? '#DCEFD8' : '#FEF3C7'}>
              Checklist {aulaZeroChecklistCount}/{AULA_ZERO_CHECKLIST.length}
            </Badge>
            <Badge color={aulaZeroQuizDone ? '#0C5621' : '#92400E'} background={aulaZeroQuizDone ? '#DCEFD8' : '#FEF3C7'}>
              Quiz {aulaZeroQuizScore}/{AULA_ZERO_QUIZ.length}
            </Badge>
            <Badge color={aulaZeroPracticeDone ? '#0C5621' : '#92400E'} background={aulaZeroPracticeDone ? '#DCEFD8' : '#FEF3C7'}>
              Prática {aulaZeroPracticeStatus.done ? 'ok' : 'pendente'}
            </Badge>
            <Badge color={aulaZeroReflexaoDone ? '#0C5621' : '#92400E'} background={aulaZeroReflexaoDone ? '#DCEFD8' : '#FEF3C7'}>
              Reflexão {aulaZeroReflexaoDone ? 'ok' : 'pendente'}
            </Badge>
          </div>

          {erroAulaZero && (
            <div style={{ padding: 10, borderRadius: 8, background: '#FEE2E2', color: '#7F1D1D', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <AlertCircle size={16} /> {erroAulaZero}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="gov-btn gov-btn-primary" onClick={completeAulaZeroAndStart} disabled={!aulaZeroDone && !aulaZeroCanComplete}>
              {aulaZeroDone ? 'Ir para importação guiada' : 'Concluir Aula 0 e iniciar importação'} <ArrowRight size={14} />
            </button>
            <button type="button" className="gov-btn gov-btn-outline" onClick={() => navigateTo?.('cenarios')}>
              Criar simulação operacional
            </button>
            <span style={{ fontSize: 12, color: '#666' }}>
              Para iniciantes, a primeira avaliação fica bloqueada até esta etapa ser marcada como concluída.
            </span>
          </div>
        </div>
      </section>

      <section className="gov-card" style={{ marginBottom: 18, overflow: 'hidden' }}>
        <div style={{ height: 8, background: 'linear-gradient(90deg, #1351B4, #168821, #FFCD07)' }} />
        <div className="gov-card-body" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 18, alignItems: 'center' }}>
            <div>
          <span style={{ fontSize: 12, color: '#1351B4', fontWeight: 900, textTransform: 'uppercase' }}>Plano de formação</span>
          <h3 style={{ margin: '6px 0', color: '#071D41', fontSize: 24 }}>Do zero a analista COMEX operacional</h3>
          <p style={{ margin: 0, color: '#555', fontSize: 13, lineHeight: 1.6 }}>
                Complete as missões, gere evidências, use os módulos e volte para a trilha. Cada etapa cria uma camada de autonomia.
          </p>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <strong style={{ color: '#071D41' }}>Progresso geral</strong>
                <span style={{ fontSize: 13, color: '#555' }}>{aprovadasCount} de {totalLessons} aulas</span>
              </div>
              <div style={{ height: 12, borderRadius: 99, background: '#E5E7EB', overflow: 'hidden' }}>
                <span style={{ display: 'block', height: '100%', width: `${globalPercent}%`, background: '#168821' }} />
              </div>
              <strong style={{ fontSize: 30, color: '#168821' }}>{globalPercent}%</strong>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
            {COMPETENCIAS_COMEX.map((competencia, index) => (
              <div key={competencia} style={{ border: '1px solid #D9E3F0', borderRadius: 9, padding: 10, background: '#fff' }}>
                <span style={{ display: 'block', fontSize: 11, color: '#1351B4', fontWeight: 900 }}>Competência {index + 1}</span>
                <strong style={{ fontSize: 12, color: '#071D41' }}>{competencia}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="gov-card" style={{ marginBottom: 18, overflow: 'hidden' }}>
        <div style={{ height: 6, background: trainingSummary.certificadoElegivel ? '#168821' : '#1351B4' }} />
        <div className="gov-card-body" style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#071D41', fontSize: 16 }}>
                <Award size={18} color={trainingSummary.certificadoElegivel ? '#168821' : '#1351B4'} />
                {trainingSummary.certificadoElegivel ? 'Certificado liberado' : 'Certificado em progresso'}
              </strong>
              <p style={{ margin: '6px 0 0', color: '#555', fontSize: 13, lineHeight: 1.55 }}>
                {trainingSummary.certificadoElegivel
                  ? 'Todas as aulas obrigatórias foram aprovadas. Você pode exportar a declaração de conclusão da trilha.'
                  : `Faltam ${trainingSummary.pendentes} aula(s) aprovada(s) para liberar a declaração de conclusão completa.`}
              </p>
            </div>
            <button type="button" className="gov-btn gov-btn-outline" onClick={exportTrainingReport}>
              <Download size={14} />
              {trainingSummary.certificadoElegivel ? 'Exportar certificado PDF' : 'Exportar relatorio PDF'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
            {trainingSummary.stages.map(stage => (
              <div key={stage.id} style={{ border: '1px solid #D9E3F0', borderRadius: 10, padding: 11, background: stage.complete ? '#F0FDF4' : '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                  <strong style={{ color: '#071D41', fontSize: 12 }}>{stage.etapa}</strong>
                  <Badge color={stage.complete ? '#0C5621' : '#555'} background={stage.complete ? '#DCEFD8' : '#F1F5F9'}>
                    {stage.done}/{stage.total}
                  </Badge>
                </div>
                <p style={{ margin: '6px 0 8px', color: '#555', fontSize: 12, lineHeight: 1.35 }}>{stage.titulo}</p>
                <div style={{ height: 6, borderRadius: 99, background: '#E5E7EB', overflow: 'hidden' }}>
                  <span style={{ display: 'block', height: '100%', width: `${stage.percent}%`, background: stage.complete ? '#168821' : '#1351B4' }} />
                </div>
                <span style={{ display: 'block', marginTop: 6, color: '#666', fontSize: 11 }}>
                  Média: {stage.media === null ? '-' : stage.media.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="gov-card" style={{ marginBottom: 18 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <History size={16} /> Histórico e rastreabilidade
          </h3>
          <button type="button" className="gov-btn gov-btn-outline" onClick={exportAttemptAuditReport}>
            <Download size={14} /> Exportar auditoria PDF
          </button>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
          <div style={{ padding: 12, border: '1px solid #D9E3F0', borderRadius: 10, background: '#fff' }}>
            <span style={{ display: 'block', color: '#555', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Tentativas</span>
            <strong style={{ color: '#071D41', fontSize: 26 }}>{attemptSummary.totalTentativas}</strong>
            <p style={{ margin: 0, color: '#666', fontSize: 12 }}>submissões registradas</p>
          </div>
          <div style={{ padding: 12, border: '1px solid #D9E3F0', borderRadius: 10, background: '#fff' }}>
            <span style={{ display: 'block', color: '#555', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Aulas avaliadas</span>
            <strong style={{ color: '#071D41', fontSize: 26 }}>{attemptSummary.aulasComTentativa}</strong>
            <p style={{ margin: 0, color: '#666', fontSize: 12 }}>com ao menos uma tentativa</p>
          </div>
          <div style={{ padding: 12, border: '1px solid #D9E3F0', borderRadius: 10, background: '#fff' }}>
            <span style={{ display: 'block', color: '#555', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Média das tentativas</span>
            <strong style={{ color: '#071D41', fontSize: 26 }}>{attemptSummary.mediaTentativas === null ? '-' : attemptSummary.mediaTentativas.toFixed(1)}</strong>
            <p style={{ margin: 0, color: '#666', fontSize: 12 }}>considera todas as notas</p>
          </div>
          <div style={{ padding: 12, border: '1px solid #D9E3F0', borderRadius: 10, background: '#fff' }}>
            <span style={{ display: 'block', color: '#555', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Fonte</span>
            <strong style={{ color: '#071D41', fontSize: 26 }}>{attemptSummary.avaliacoesIA}/{attemptSummary.avaliacoesOffline}</strong>
            <p style={{ margin: 0, color: '#666', fontSize: 12 }}>IA / apoio do simulador</p>
          </div>
        </div>
      </section>

      <section className="gov-card" style={{ marginBottom: 18 }}>
        <div className="gov-card-header">
          <h3>Diagnóstico inicial</h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: 12 }}>
          {PERFIS_DIAGNOSTICO.map(item => {
            const active = progress.profile === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setProfile(item.id)}
                style={{
                  border: active ? '2px solid #1351B4' : '1px solid #D9E3F0',
                  borderRadius: 10,
                  padding: 14,
                  background: active ? '#E0EDFF' : '#fff',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <strong style={{ display: 'block', color: '#071D41', marginBottom: 5 }}>{item.label}</strong>
                <span style={{ fontSize: 12, color: '#555', lineHeight: 1.5 }}>{item.descricao}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="gov-card" style={{ marginBottom: 18 }}>
        <div className="gov-card-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {progress.gateMode === 'sequencial' ? <Lock size={16} /> : <Unlock size={16} />} Modo de progressão
          </h3>
        </div>
        <div className="gov-card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 12 }}>
          {Object.entries(GATE_MODES).map(([mode, meta]) => {
            const active = (progress.gateMode || 'livre') === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setGateMode(mode)}
                style={{
                  border: active ? '2px solid #1351B4' : '1px solid #D9E3F0',
                  borderRadius: 10,
                  padding: 14,
                  background: active ? '#E0EDFF' : '#fff',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <strong style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#071D41', marginBottom: 5 }}>
                  {mode === 'sequencial' ? <Lock size={15} /> : <Unlock size={15} />}
                  {meta.label}
                </strong>
                <span style={{ fontSize: 12, color: '#555', lineHeight: 1.5 }}>{meta.descricao}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 18, alignItems: 'start' }}>
        <section className="gov-card">
          <div className="gov-card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Compass size={16} /> Trilha de formação
            </h3>
          </div>
          <div className="gov-card-body" style={{ display: 'grid', gap: 14 }}>
            {TRILHA_TREINAMENTO.map(stage => {
              const stageProgress = getStageProgress(stage, avaliacoes, progress.completed);
              const suggested = stage.id === initialStage;
              return (
                <div key={stage.id} style={{ border: '1px solid #D9E3F0', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
                  <div style={{ padding: 13, background: suggested ? '#E0EDFF' : '#F8FAFC', borderBottom: '1px solid #E5E7EB' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div>
                        <Badge color="#1351B4" background="#E0EDFF">{stage.etapa}</Badge>
                        {suggested && <Badge color="#0C5621" background="#DCEFD8">início sugerido</Badge>}
                      </div>
                      <span style={{ fontSize: 12, color: '#555' }}>{stageProgress.done}/{stageProgress.total}</span>
                    </div>
                    <h4 style={{ margin: '8px 0 4px', fontSize: 15, color: '#071D41' }}>{stage.titulo}</h4>
                    <p style={{ margin: 0, fontSize: 12, color: '#555', lineHeight: 1.5 }}>{stage.objetivo}</p>
                    <div style={{ height: 7, borderRadius: 99, background: '#E5E7EB', overflow: 'hidden', marginTop: 10 }}>
                      <span style={{ display: 'block', height: '100%', width: `${stageProgress.percent}%`, background: '#168821' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid' }}>
                    {stage.aulas.map(aula => {
                      const active = selectedLesson?.id === aula.id;
                      const status = getLessonStatus(aula, avaliacoes, progress.completed);
                      const aprovada = status === 'aprovada' || status === 'aprovada-legado';
                      const gate = getLessonGateInfo(aula.id, lessons, avaliacoes, progress.completed, progress.gateMode);
                      const iconColor = aprovada ? '#168821' : status === 'avaliada' ? '#1351B4' : status === 'em-pratica' ? '#B45309' : '#A0AEC0';
                      const melhor = avaliacoes?.[aula.id]?.melhorNota;
                      return (
                        <button
                          key={aula.id}
                          type="button"
                          disabled={gate.locked}
                          title={gate.reason}
                          onClick={() => {
                            if (!gate.locked) setSelectedLessonId(aula.id);
                          }}
                          style={{
                            border: 'none',
                            borderTop: '1px solid #EEF2F7',
                            background: active ? '#FFF8E1' : '#fff',
                            padding: 12,
                            display: 'grid',
                            gridTemplateColumns: '22px 1fr',
                            gap: 8,
                            textAlign: 'left',
                            cursor: gate.locked ? 'not-allowed' : 'pointer',
                            opacity: gate.locked ? 0.55 : 1,
                          }}
                        >
                          {gate.locked ? <Lock size={18} color="#A0AEC0" /> : <CheckCircle2 size={18} color={iconColor} />}
                          <div>
                            <strong style={{ color: '#071D41', fontSize: 13 }}>{aula.titulo}</strong>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 5 }}>
                              <Badge color="#555" background="#F1F5F9">{aula.duracao}</Badge>
                              <Badge color="#555" background="#F1F5F9">{aula.nivel}</Badge>
                              {gate.locked && <Badge color="#7F1D1D" background="#FEE2E2">bloqueada</Badge>}
                              {aula.rubrica && (
                                <Badge color={STATUS_COLORS[status].fg} background={STATUS_COLORS[status].bg}>
                                  {STATUS_LABELS[status]}{typeof melhor === 'number' ? ` (${melhor.toFixed(1)})` : ''}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {selectedLesson && (
          <section className="gov-card" style={{ overflow: 'hidden' }}>
            <div style={{ height: 8, background: 'linear-gradient(90deg, #071D41, #1351B4)' }} />
            <div className="gov-card-body" style={{ display: 'grid', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                  <Badge color="#1351B4" background="#E0EDFF">{selectedLesson.stageLabel}</Badge>
                  <Badge color="#555" background="#F1F5F9">{selectedLesson.stageTitle}</Badge>
                  <Badge color="#555" background="#F1F5F9">{selectedLesson.duracao}</Badge>
                </div>
                <h3 style={{ margin: 0, color: '#071D41', fontSize: 23 }}>{selectedLesson.titulo}</h3>
              </div>

              {selectedGate.locked && (
                <div style={{ padding: 12, borderRadius: 10, background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#7F1D1D', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <Lock size={16} /> {selectedGate.reason}
                </div>
              )}

              {aulaZeroRequired && !aulaZeroDone && (
                <div style={{ padding: 12, borderRadius: 10, background: '#FEF3C7', border: '1px solid #F59E0B', color: '#78350F', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <AlertCircle size={16} />
                  <span>
                    Conclua a Aula 0 antes de submeter avaliações. Ela organiza a base de importação, exportação, documentos e fluxo operacional.
                  </span>
                </div>
              )}

              {selectedLessonCourse && (
                <LessonCoursePanel
                  course={selectedLessonCourse}
                  practiceValues={selectedLessonPractice}
                  practiceStatus={selectedLessonPracticeStatus}
                  onPracticeChange={updateSelectedLessonPractice}
                  onChecklistTaskToggle={updateSelectedLessonChecklistTask}
                  onExportApostila={exportSelectedLessonApostila}
                  navigateTo={navigateTo}
                />
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: 12 }}>
                <div style={{ padding: 13, borderRadius: 9, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#071D41', fontSize: 13 }}>
                    <Target size={16} color="#1351B4" /> Objetivos
                  </strong>
                  <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                    {selectedLesson.objetivos.map(item => (
                      <p key={item} style={{ margin: 0, fontSize: 13, color: '#333', lineHeight: 1.5 }}>- {item}</p>
                    ))}
                  </div>
                </div>

                <div style={{ padding: 13, borderRadius: 9, background: '#F8FAFC', border: '1px solid #E5E7EB' }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#071D41', fontSize: 13 }}>
                    <BookOpen size={16} color="#1351B4" /> Evidência esperada
                  </strong>
                  <p style={{ margin: '8px 0 0', fontSize: 13, color: '#333', lineHeight: 1.5 }}>{selectedLesson.evidencia}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                <strong style={{ color: '#071D41', fontSize: 14 }}>Missões práticas</strong>
                {selectedLesson.missoes.map((missao, index) => (
                  <div key={missao} style={{ display: 'grid', gridTemplateColumns: '28px 1fr', gap: 10, alignItems: 'start', padding: 10, borderRadius: 8, background: '#FFF', border: '1px solid #E5E7EB' }}>
                    <span style={{ width: 24, height: 24, borderRadius: 99, background: '#E0EDFF', color: '#1351B4', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 900 }}>
                      {index + 1}
                    </span>
                    <span style={{ fontSize: 13, color: '#333', lineHeight: 1.55 }}>{missao}</span>
                  </div>
                ))}
              </div>

              {selectedLesson.topicos?.length > 0 && (
                <div style={{ display: 'grid', gap: 10 }}>
                  <strong style={{ color: '#071D41', fontSize: 14 }}>Tópicos da grade oficial</strong>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {selectedLesson.topicos.map(topico => {
                      const topicResources = getTopicResources(topico, { limit: 2 });
                      return (
                        <div key={topico} style={{ display: 'grid', gap: 8, padding: 10, borderRadius: 8, background: '#F8FAFC', border: '1px solid #E5E7EB', fontSize: 13, color: '#333', lineHeight: 1.55 }}>
                          <span>- {topico}</span>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {topicResources.map(resource => (
                              <ResourceLink key={resource.id} resource={resource} compact />
                            ))}
                            <a
                              href={getTopicSearchUrl(topico)}
                              target="_blank"
                              rel="noreferrer"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, width: 'fit-content', padding: '4px 7px', borderRadius: 999, background: '#fff', color: '#555', border: '1px solid #CBD5E1', textDecoration: 'none', fontSize: 11, fontWeight: 800 }}
                              aria-label={`Pesquisar topico: ${topico}`}
                            >
                              Pesquisar no gov.br <ExternalLink size={11} />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedLesson.bibliografia?.length > 0 && (
                <div style={{ display: 'grid', gap: 10 }}>
                  <strong style={{ color: '#071D41', fontSize: 14 }}>Bibliografia indicada</strong>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {selectedLesson.bibliografia.map(item => (
                      <div key={item} style={{ display: 'grid', gap: 5, padding: '8px 10px', borderRadius: 8, background: '#fff', border: '1px solid #E5E7EB' }}>
                        <p style={{ margin: 0, fontSize: 12, color: '#555', lineHeight: 1.5 }}>- {item}</p>
                        <a
                          href={getBibliografiaSearchUrl(item)}
                          target="_blank"
                          rel="noreferrer"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, width: 'fit-content', color: '#1351B4', fontSize: 11, fontWeight: 800, textDecoration: 'none' }}
                          aria-label={`Pesquisar referencia bibliografica: ${item}`}
                        >
                          Pesquisar referência <ExternalLink size={11} />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {studyResources.length > 0 && (
                <div style={{ display: 'grid', gap: 10, padding: 14, borderRadius: 12, background: '#F0F7FF', border: '1px solid #B8D4FF' }}>
                  <div>
                    <strong style={{ color: '#071D41', fontSize: 14 }}>Fontes e pesquisas guiadas</strong>
                    <p style={{ margin: '4px 0 0', color: '#555', fontSize: 12, lineHeight: 1.5 }}>
                      Atalhos gerados a partir dos termos da aula para o aluno sair do texto estático e conferir fontes oficiais, bases de dados e pesquisas úteis.
                    </p>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 10 }}>
                    {studyResources.map(resource => (
                      <a
                        key={resource.id}
                        href={resource.url}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'grid', gap: 6, padding: 11, borderRadius: 10, background: '#fff', border: '1px solid #D9E3F0', textDecoration: 'none' }}
                        aria-label={`Abrir fonte de estudo: ${resource.titulo}`}
                      >
                        <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', color: '#1351B4', fontSize: 12, fontWeight: 900 }}>
                          {resource.titulo} <ExternalLink size={13} />
                        </span>
                        <span style={{ color: '#334155', fontSize: 12, lineHeight: 1.45 }}>{resource.descricao}</span>
                        <span style={{ color: '#64748B', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.4 }}>{resource.tipo}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gap: 10 }}>
                <strong style={{ color: '#071D41', fontSize: 14 }}>Abrir módulos da aula</strong>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {selectedLesson.modulos.map(modulo => (
                    <button key={modulo} type="button" className="gov-btn gov-btn-secondary gov-btn-sm" onClick={() => navigateTo?.(modulo)}>
                      {modulo} <ArrowRight size={13} />
                    </button>
                  ))}
                </div>
              </div>

              {selectedLesson.rubrica ? (
                <div style={{ display: 'grid', gap: 12, padding: 14, borderRadius: 12, background: '#F8FAFC', border: '1px solid #D9E3F0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <strong style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#071D41', fontSize: 15 }}>
                        <Award size={18} color="#1351B4" /> Avaliação IA com rubrica
                      </strong>
                      <p style={{ margin: '5px 0 0', fontSize: 12, color: '#555', lineHeight: 1.5 }}>
                        Escreva sua entrega e submeta para avaliação. A aprovação exige nota mínima {Number(selectedLesson.rubrica.notaMinima || 7).toFixed(1)}.
                      </p>
                    </div>
                    <Badge color={STATUS_COLORS[statusAtual].fg} background={STATUS_COLORS[statusAtual].bg}>
                      {STATUS_LABELS[statusAtual]}
                    </Badge>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12 }}>
                    <label style={{ display: 'grid', gap: 6, fontSize: 12, fontWeight: 800, color: '#071D41' }}>
                      Operação usada como evidência automática
                      <select
                        className="gov-input"
                        value={operacaoSelecionada}
                        onChange={event => setOperacaoSelecionada(event.target.value)}
                      >
                        <option value="">Sem operação ativa</option>
                        {operacoes.map(op => (
                          <option key={op.id} value={op.id}>
                            {op.id} - {op.tipo || 'OPERACAO'}{op.id === operacaoAtiva?.id ? ' (ativa)' : ''}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div style={{ display: 'grid', gap: 6 }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: '#071D41' }}>Rubrica da aula</span>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {selectedLesson.rubrica.criterios.map(criterio => (
                          <Badge key={criterio.id} color="#1351B4" background="#E0EDFF">
                            {criterio.nome} ({Math.round((Number(criterio.peso) || 0) * 100)}%)
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <label style={{ display: 'grid', gap: 6, fontSize: 12, fontWeight: 800, color: '#071D41' }}>
                    Sua entrega / evidência
                    <textarea
                      className="gov-input"
                      rows={7}
                      value={evidenciaInput}
                      onChange={event => setEvidenciaInput(event.target.value)}
                      placeholder="Cole aqui sua resposta, justificativa, checklist ou conclusão profissional. A IA vai comparar com a rubrica e com os documentos da operação selecionada."
                      style={{ resize: 'vertical', lineHeight: 1.55 }}
                    />
                  </label>

                  {erroAvaliacao && (
                    <div style={{ padding: 10, borderRadius: 8, background: '#FEE2E2', color: '#7F1D1D', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <AlertCircle size={16} /> {erroAvaliacao}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="gov-btn gov-btn-primary"
                      onClick={handleSubmitAvaliacao}
                      disabled={avaliando || selectedGate.locked}
                    >
                      {avaliando ? <Loader2 size={14} /> : <Send size={14} />}
                      {avaliando ? 'Avaliando...' : 'Submeter para avaliação'}
                    </button>
                    <button
                      type="button"
                      className="gov-btn gov-btn-secondary"
                      onClick={() => {
                        const opsAtuais = listOperacoes();
                        const ativa = activeOperation || getOperacaoAtiva();
                        setOperacoes(opsAtuais);
                        setOperacaoAtiva(ativa);
                        setOperacaoSelecionada(ativa?.id || (opsAtuais[0]?.id || ''));
                      }}
                    >
                      <RefreshCw size={14} /> Atualizar operações
                    </button>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#666' }}>
                    <WifiOff size={14} /> Se a IA local não estiver disponível, o app usa avaliação de apoio do simulador.
                    </span>
                  </div>

                  {ultimaTentativa ? (
                    <EvaluationResult attempt={ultimaTentativa} status={statusAtual} />
                  ) : (
                    <div style={{ padding: 12, borderRadius: 10, background: '#fff', border: '1px dashed #CBD5E1', color: '#555', fontSize: 13 }}>
                      Nenhuma tentativa registrada nesta aula. Submeta uma evidência para receber nota, pontos de melhoria e próximos passos.
                    </div>
                  )}

                  {tentativasAula.length > 0 && (
                    <div style={{ display: 'grid', gap: 10 }}>
                      <strong style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#071D41', fontSize: 14 }}>
                        <History size={16} color="#1351B4" /> Histórico desta aula
                      </strong>
                      <div style={{ display: 'grid', gap: 8 }}>
                        {tentativasAula.map((tentativa, index) => {
                          const nota = tentativa?.resultado?.notaGeral;
                          const aprovado = Boolean(tentativa?.resultado?.aprovado);
                          const evidencia = String(tentativa?.evidenciaUsuario || '').trim();
                          return (
                            <div key={`${tentativa.ts || index}-${index}`} style={{ border: '1px solid #E5E7EB', borderRadius: 10, padding: 12, background: '#fff' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                  <Badge color={aprovado ? '#0C5621' : '#92400E'} background={aprovado ? '#DCEFD8' : '#FEF3C7'}>
                                    Tentativa {tentativasAula.length - index}
                                  </Badge>
                                  <Badge color={tentativa.offline ? '#92400E' : '#1351B4'} background={tentativa.offline ? '#FEF3C7' : '#E0EDFF'}>
                                    {tentativa.offline ? 'simulador' : 'IA'}
                                  </Badge>
                                  <Badge color="#555" background="#F1F5F9">{formatDateTime(tentativa.ts)}</Badge>
                                </div>
                                <strong style={{ color: aprovado ? '#0C5621' : '#071D41', fontSize: 15 }}>
                                  {typeof nota === 'number' ? `${nota.toFixed(1)} / 10` : 'Sem nota'}
                                </strong>
                              </div>
                              <p style={{ margin: '8px 0 0', color: '#333', fontSize: 13, lineHeight: 1.5 }}>
                                {tentativa?.resultado?.feedbackGeral || 'Sem feedback registrado.'}
                              </p>
                              {evidencia && (
                                <p style={{ margin: '8px 0 0', color: '#666', fontSize: 12, lineHeight: 1.45 }}>
                                  <strong>Evidência enviada:</strong> {evidencia.slice(0, 260)}{evidencia.length > 260 ? '...' : ''}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ padding: 12, borderRadius: 10, background: '#F8FAFC', border: '1px solid #E5E7EB', color: '#555', fontSize: 13 }}>
                  Registre a conclusão da aula para manter o progresso atualizado.
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {!selectedLesson.rubrica && (
                  <button
                    type="button"
                    className={`gov-btn ${progress.completed[selectedLesson.id] ? 'gov-btn-secondary' : 'gov-btn-primary'}`}
                    onClick={() => toggleLesson(selectedLesson.id)}
                  >
                    {progress.completed[selectedLesson.id] ? 'Marcar como pendente' : 'Concluir aula'}
                  </button>
                )}
                <button type="button" className="gov-btn gov-btn-secondary" onClick={resetProgress}>
                  Reiniciar progresso
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
