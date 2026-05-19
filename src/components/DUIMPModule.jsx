import { useState, useCallback, useEffect, useRef } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import {
  Plus, FileInput, Search, Eye, X, Trash2,
  CheckCircle2, AlertCircle, ChevronRight, Save, Send,
  Download, RefreshCw, Building2, CreditCard, ShieldCheck
} from 'lucide-react';
import {
  sampleDUIMPs, paises, moedas, cfopsImportacao,
  urfs, enquadramentos, incoterms, viasTransporte,
  situacoesDUIMP, gerarNumeroDUIMP, orgaosAnuentes,
  TAXA_SISCOMEX_FIXA, TAXA_SISCOMEX_ADICAO, ICMS_PADRAO
} from '../data/mockData';
import { getFullNCMList } from '../utils/useNCMList';
import { empresasBrasileiras, empresasEstrangeiras } from '../data/empresas';
import NCMCombobox from './NCMCombobox';
import DuimpErrorCasesSection from './duimp/DuimpErrorCasesSection';
import DuimpFiscalRequirementSection from './duimp/DuimpFiscalRequirementSection';
import DuimpGuidedPracticeSection from './duimp/DuimpGuidedPracticeSection';
import DuimpImportMissionSection from './duimp/DuimpImportMissionSection';
import DuimpPhysicalInspectionSection from './duimp/DuimpPhysicalInspectionSection';
import { DuimpTrainingTabSwitcher } from './duimp/DuimpTrainingControls';
import DuimpWizardHeader from './duimp/DuimpWizardHeader';
import DuimpWizardSteps from './duimp/DuimpWizardSteps';
import { readJsonStorage, STORAGE_KEYS, duimpDraftStorageKey, writeJsonStorage } from '../constants/storage';
import { exportSimplePdf } from '../utils/pdfExport';
import {
  DUIMP_DECISION_OPTIONS,
  DUIMP_ERROR_CASES,
  DUIMP_FISCAL_REQUIREMENT_CASE,
  DUIMP_IMPORT_MISSION,
  DUIMP_PHYSICAL_INSPECTION_CASE,
  DUIMP_TRAINING_FLOW,
  buildDuimpFiscalRequirementDocument,
  buildDuimpImportMissionReport,
  buildDuimpPhysicalInspectionReport,
  createDuimpImportMissionAttempt,
  createDuimpErrorCaseAttempt,
  createDuimpFiscalRequirementAttempt,
  createDuimpPhysicalInspectionAttempt,
  evaluateDuimpErrorCase,
  evaluateDuimpFiscalRequirement,
  evaluateDuimpImportMission,
  evaluateDuimpPhysicalInspection,
  evaluateDuimpTrainingAnswer,
  evaluateDuimpTrainingDecision,
  getDuimpTrainingReadiness,
  summarizeDuimpCaseAttempts,
  summarizeDuimpFiscalRequirementAttempts,
  summarizeDuimpImportMissionAttempts,
  summarizeDuimpPhysicalInspectionAttempts,
} from '../services/duimpTrainingService';

// ============================================================
// PARAMETRIZAÇÃO DE CANAIS — Simulação educacional
// ============================================================
const CANAIS_INFO = {
  VERDE: {
    label: 'Canal Verde',
    badge: 'gov-badge-success',
    cor: '#168821',
    bg: '#E6F4EA',
    emoji: '🟢',
    titulo: 'Desembaraço Automático',
    descricao: 'A DUIMP foi liberada automaticamente. Não há exigência de conferência documental nem física. A mercadoria pode ser retirada após o pagamento dos tributos.',
    prazo: 'Imediato após pagamento de tributos',
    acoes: ['Recolher tributos (II, IPI, PIS, COFINS, ICMS)', 'Retirar mercadoria no recinto'],
  },
  AMARELO: {
    label: 'Canal Amarelo',
    badge: 'gov-badge-warning',
    cor: '#D4A900',
    bg: '#FFF8E1',
    emoji: '🟡',
    titulo: 'Conferência Documental',
    descricao: 'A Receita Federal exige a análise dos documentos de importação. Não há inspeção física da carga, mas os documentos serão analisados pelo fiscal.',
    prazo: '2 a 5 dias úteis',
    acoes: ['Apresentar Invoice, Packing List, BL/AWB, Certificados', 'Aguardar análise documental', 'Responder exigências, se houver', 'Recolher tributos e retirar a mercadoria'],
  },
  VERMELHO: {
    label: 'Canal Vermelho',
    badge: 'gov-badge-danger',
    cor: '#E52207',
    bg: '#FDE8E8',
    emoji: '🔴',
    titulo: 'Conferência Documental e Física',
    descricao: 'A mercadoria será submetida à vistoria física pela Receita Federal, além da análise documental completa. A carga fica retida no recinto até conclusão.',
    prazo: '5 a 15 dias úteis',
    acoes: ['Apresentar todos os documentos', 'Agendar vistoria física no recinto', 'Estar presente ou representado por despachante na vistoria', 'Responder eventuais exigências', 'Recolher tributos após liberação'],
  },
  CINZA: {
    label: 'Canal Cinza',
    badge: 'gov-badge-purple',
    cor: '#6F42C1',
    bg: '#F0E8FF',
    emoji: '⚫',
    titulo: 'Procedimento Especial de Controle',
    descricao: 'A DUIMP foi selecionada para procedimento especial por suspeita de subfaturamento, fraude documental ou irregularidade cambial. Exige acompanhamento rigoroso.',
    prazo: 'Indeterminado — depende da apuração',
    acoes: ['Notificar o despachante aduaneiro imediatamente', 'Reunir toda a documentação de suporte (invoice original, contratos, transferências)', 'Aguardar intimação da RFB', 'Apresentar justificativas por escrito', 'Eventual lavratura de Auto de Infração, se confirmada irregularidade'],
  },
};

function sortearCanal(formData) {
  // Países com maior histórico de risco nas importações
  const highRiskCountries = ['NG', 'BD', 'PK', 'IR', 'KP'];
  const medRiskCountries = ['CN', 'VN', 'IN', 'TW'];
  const isHighRisk = highRiskCountries.includes(formData.paisOrigem);
  const isMedRisk = medRiskCountries.includes(formData.paisOrigem);

  // Valor CIF — importações de alto valor têm mais chances de conferência
  const totalCIF = formData.itens.reduce((s, i) =>
    s + (parseFloat(i.valorVMLE) || 0) + (parseFloat(i.valorFrete) || 0) + (parseFloat(i.valorSeguro) || 0), 0);
  const isHighValue = totalCIF > 100000;
  const isMedValue = totalCIF > 30000;

  // Pesos base: Verde 58%, Amarelo 22%, Vermelho 15%, Cinza 5%
  let [verde, amarelo, vermelho, cinza] = [0.58, 0.22, 0.15, 0.05];

  if (isHighRisk)  { verde -= 0.20; amarelo += 0.05; vermelho += 0.10; cinza += 0.05; }
  if (isMedRisk)   { verde -= 0.08; amarelo += 0.03; vermelho += 0.04; cinza += 0.01; }
  if (isHighValue) { verde -= 0.12; amarelo += 0.06; vermelho += 0.05; cinza += 0.01; }
  else if (isMedValue) { verde -= 0.05; amarelo += 0.03; vermelho += 0.02; }

  const rand = Math.random();
  if (rand < verde) return 'VERDE';
  if (rand < verde + amarelo) return 'AMARELO';
  if (rand < verde + amarelo + vermelho) return 'VERMELHO';
  return 'CINZA';
}

const STATUS_BADGE = {
  EM_ELABORACAO: 'gov-badge-warning',
  REGISTRADA: 'gov-badge-info',
  EM_ANALISE: 'gov-badge-purple',
  DESEMBARACADA: 'gov-badge-success',
  ENTREGUE: 'gov-badge-success',
  CANCELADA: 'gov-badge-danger',
};

const DUIMP_TRAINING_TABS = [
  { id: 'missao', label: 'Missão completa', detail: 'Importação do zero' },
  { id: 'pratica', label: 'Prática guiada', detail: 'Texto + decisão de registro' },
  { id: 'casos', label: 'Casos com erro', detail: 'Correção campo a campo' },
  { id: 'exigencia', label: 'Exigência fiscal', detail: 'Canal amarelo e resposta' },
  { id: 'vistoria', label: 'Canal vermelho', detail: 'Vistoria física' },
];

const DUIMP_MISSION_SHORTCUTS = [
  { id: 'proforma', label: 'Proforma', detail: 'Comece pela cotação comercial.', module: 'proforma' },
  { id: 'purchaseOrder', label: 'Purchase Order', detail: 'Formalize o pedido de compra.', module: 'purchaseOrder' },
  { id: 'li', label: 'LI', detail: 'Treine licença de importação.', module: 'li' },
  { id: 'lpco', label: 'LPCO', detail: 'Cheque tratamento administrativo.', module: 'lpco' },
  { id: 'custos', label: 'Custos', detail: 'Simule custo landed e tributos.', module: 'custos' },
  { id: 'duimpNova', label: 'Preencher DUIMP', detail: 'Abrir formulário de DUIMP.', action: 'open-duimp' },
  { id: 'exigencia', label: 'Exigência', detail: 'Praticar resposta fiscal.', action: 'tab-exigencia' },
  { id: 'vistoria', label: 'Vistoria', detail: 'Praticar canal vermelho.', action: 'tab-vistoria' },
  { id: 'notaFiscal', label: 'NF-e entrada', detail: 'Fechar nacionalização.', module: 'notaFiscal' },
];

function StatusBadge({ situacao }) {
  const sit = situacoesDUIMP.find(s => s.code === situacao);
  return <span className={`gov-badge ${STATUS_BADGE[situacao] || 'gov-badge-neutral'}`}>{sit?.label || situacao}</span>;
}

function Tip({ text }) {
  return (
    <span className="gov-tooltip-wrapper">
      <span className="gov-tooltip-icon">?</span>
      <span className="gov-tooltip-content">{text}</span>
    </span>
  );
}

function mapInvoiceItemsToDuimpItems(invoice) {
  if (!Array.isArray(invoice?.items)) return [];

  return invoice.items
    .filter(item => item?.desc || item?.descricao)
    .map((item, index) => {
      const quantidade = item.qty || item.quantidade || '';
      const total = item.total || item.valorVMLE || item.valorFOB || '';
      const valorVMLE = parseFloat(total) || 0;

      return {
        id: `invoice-${index + 1}`,
        ncm: item.ncm || '',
        descricao: item.desc || item.descricao || '',
        quantidade,
        unidade: item.unidade || 'UN',
        pesoLiq: item.pesoLiq || quantidade || '',
        pesoBruto: item.pesoBruto || item.pesoLiq || quantidade || '',
        valorVMLE: valorVMLE || '',
        valorFrete: item.valorFrete || '',
        valorSeguro: item.valorSeguro || '',
        descComplementar: `Item importado da fatura comercial ${invoice.number || ''}`.trim(),
      };
    });
}

function mergeDocumentsIntoDuimpForm(baseForm, activeOperation) {
  const documentos = activeOperation?.documentos || {};
  const invoice = documentos.invoice;
  const transportDoc = documentos.bl || documentos.awb;
  const invoiceItems = mapInvoiceItemsToDuimpItems(invoice);

  return {
    ...baseForm,
    incoterm: invoice?.incoterm || baseForm.incoterm,
    moeda: invoice?.moeda || invoice?.currency || baseForm.moeda,
    viaTransporte: documentos.awb ? '04' : documentos.bl ? '01' : baseForm.viaTransporte,
    conhecimentoCarga: transportDoc?.number || baseForm.conhecimentoCarga,
    dataChegada: transportDoc?.date || baseForm.dataChegada,
    nomeTransportador: transportDoc?.armadorNome || transportDoc?.airlineNome || baseForm.nomeTransportador,
    itens: invoiceItems.length ? invoiceItems : baseForm.itens,
  };
}

function uniqueDocumentsByNumber(docs) {
  const seen = new Set();
  return docs.filter(doc => {
    if (!doc) return false;
    const key = doc.numero || doc.number || doc.id;
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getInitialDuimpForm(activeEmpresa, activeEmpresaExterior, activeOperation) {
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const defaultPais = empresaExterior?.pais || 'CN';

  const baseForm = {
    cnpjImportador: empresaBR?.cnpj || '',
    razaoSocial: empresaBR?.razaoSocial || '',
    urDespacho: '',
    viaTransporte: '01',
    incoterm: 'CIF',
    moeda: 'USD',
    paisOrigem: defaultPais,
    paisProcedencia: defaultPais,
    paisAquisicao: defaultPais,
    enquadramento: '90000',
    fornecedorNome: empresaExterior?.nome || '',
    fornecedorEndereco: empresaExterior?.endereco || '',
    fornecedorPais: defaultPais,
    nomeTransportador: '',
    paisTransportador: '',
    conhecimentoCarga: '',
    dataChegada: '',
    formaPagamento: 'REMESSA',
    bancoNegociador: '',
    itens: [],
  };

  return mergeDocumentsIntoDuimpForm(baseForm, activeOperation);
}

function loadDuimpTrainingAttempts() {
  const parsed = readJsonStorage(STORAGE_KEYS.DUIMP_TRAINING, []);
  return Array.isArray(parsed) ? parsed : [];
}

function saveDuimpTrainingAttempts(attempts) {
  writeJsonStorage(STORAGE_KEYS.DUIMP_TRAINING, attempts);
}

function loadDuimpFiscalRequirementAttempts() {
  const parsed = readJsonStorage(STORAGE_KEYS.DUIMP_FISCAL_REQUIREMENT_TRAINING, []);
  return Array.isArray(parsed) ? parsed : [];
}

function saveDuimpFiscalRequirementAttempts(attempts) {
  writeJsonStorage(STORAGE_KEYS.DUIMP_FISCAL_REQUIREMENT_TRAINING, attempts);
}

function loadDuimpPhysicalInspectionAttempts() {
  const parsed = readJsonStorage(STORAGE_KEYS.DUIMP_PHYSICAL_INSPECTION_TRAINING, []);
  return Array.isArray(parsed) ? parsed : [];
}

function saveDuimpPhysicalInspectionAttempts(attempts) {
  writeJsonStorage(STORAGE_KEYS.DUIMP_PHYSICAL_INSPECTION_TRAINING, attempts);
}

function loadDuimpImportMissionAttempts() {
  const parsed = readJsonStorage(STORAGE_KEYS.DUIMP_IMPORT_MISSION_TRAINING, []);
  return Array.isArray(parsed) ? parsed : [];
}

function saveDuimpImportMissionAttempts(attempts) {
  writeJsonStorage(STORAGE_KEYS.DUIMP_IMPORT_MISSION_TRAINING, attempts);
}

function mergeDuimpPrefill(formData, activeEmpresa, activeEmpresaExterior, activeOperation) {
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const defaultPais = empresaExterior?.pais || 'CN';
  const documentsPrefill = mergeDocumentsIntoDuimpForm(formData, activeOperation);

  return {
    ...documentsPrefill,
    cnpjImportador: formData.cnpjImportador || empresaBR?.cnpj || '',
    razaoSocial: formData.razaoSocial || empresaBR?.razaoSocial || '',
    paisOrigem: formData.paisOrigem || defaultPais,
    paisProcedencia: formData.paisProcedencia || defaultPais,
    paisAquisicao: formData.paisAquisicao || defaultPais,
    fornecedorNome: formData.fornecedorNome || empresaExterior?.nome || '',
    fornecedorEndereco: formData.fornecedorEndereco || empresaExterior?.endereco || '',
    fornecedorPais: formData.fornecedorPais || defaultPais,
    itens: formData.itens?.length ? formData.itens : documentsPrefill.itens,
  };
}

export default function DUIMPModule({
  activeEmpresa,
  activeEmpresaExterior,
  activeOperation,
  saveDocument,
  addOperationEvent,
  updateFinanceiro,
  navigateTo,
}) {
  const [view, setView] = useState('list');
  const [duimps, setDuimps] = useState([...sampleDUIMPs]);
  const [selectedDUIMP, setSelectedDUIMP] = useState(null);
  const [filterSituacao, setFilterSituacao] = useState('');
  const [searchText, setSearchText] = useState('');

  const [step, setStep] = useState(() => {
    const draft = readJsonStorage(duimpDraftStorageKey(activeOperation?.id), null);
    const draftStep = Number(draft?.step);
    return Number.isInteger(draftStep) && draftStep >= 1 && draftStep <= 4 ? draftStep : 1;
  });
  const [formData, setFormData] = useState(() => {
    const initialForm = getInitialDuimpForm(activeEmpresa, activeEmpresaExterior, activeOperation);
    const draft = readJsonStorage(duimpDraftStorageKey(activeOperation?.id), null);
    if (draft?.formData && typeof draft.formData === 'object') {
      return { ...initialForm, ...draft.formData };
    }
    if (draft && typeof draft === 'object' && Object.keys(draft).length > 0) {
      return { ...initialForm, ...draft };
    }
    return initialForm;
  });
  const [currentItem, setCurrentItem] = useState({
    ncm: '', descricao: '', quantidade: '', unidade: 'KG',
    pesoLiq: '', pesoBruto: '', valorVMLE: '', valorFrete: '', valorSeguro: '',
    descComplementar: '',
  });
  const [errors, setErrors] = useState({});
  const [showItemModal, setShowItemModal] = useState(false);
  const [registrationModal, setRegistrationModal] = useState(null);
  const [canalAtribuido, setCanalAtribuido] = useState(null);
  const [treinoResposta, setTreinoResposta] = useState('');
  const [treinoDecisao, setTreinoDecisao] = useState('');
  const [treinoCasos, setTreinoCasos] = useState({});
  const [treinoTentativas, setTreinoTentativas] = useState(loadDuimpTrainingAttempts);
  const [treinoModoProva, setTreinoModoProva] = useState(true);
  const [treinoCasosFinalizados, setTreinoCasosFinalizados] = useState({});
  const [treinoSecaoAtiva, setTreinoSecaoAtiva] = useState('pratica');
  const [exigenciaDocs, setExigenciaDocs] = useState({});
  const [exigenciaResposta, setExigenciaResposta] = useState('');
  const [exigenciaFinalizada, setExigenciaFinalizada] = useState(false);
  const [exigenciaTentativas, setExigenciaTentativas] = useState(loadDuimpFiscalRequirementAttempts);
  const [exigenciaSalvaMessage, setExigenciaSalvaMessage] = useState('');
  const [vistoriaAcoes, setVistoriaAcoes] = useState({});
  const [vistoriaResposta, setVistoriaResposta] = useState('');
  const [vistoriaFinalizada, setVistoriaFinalizada] = useState(false);
  const [vistoriaTentativas, setVistoriaTentativas] = useState(loadDuimpPhysicalInspectionAttempts);
  const [vistoriaSalvaMessage, setVistoriaSalvaMessage] = useState('');
  const [missaoPassos, setMissaoPassos] = useState({});
  const [missaoDecisao, setMissaoDecisao] = useState('');
  const [missaoResposta, setMissaoResposta] = useState('');
  const [missaoFinalizada, setMissaoFinalizada] = useState(false);
  const [missaoTentativas, setMissaoTentativas] = useState(loadDuimpImportMissionAttempts);
  const [missaoSalvaMessage, setMissaoSalvaMessage] = useState('');
  const itemCounter = useRef(1);

  useEffect(() => {
    if (view !== 'new') return;
    setFormData(prev => mergeDuimpPrefill(prev, activeEmpresa, activeEmpresaExterior, activeOperation));
  }, [activeEmpresa, activeEmpresaExterior, activeOperation, view]);

  // Auto-save draft to localStorage with 800ms debounce
  useDebounce(() => {
    if (view === 'new' && formData && Object.keys(formData).length > 0) {
      writeJsonStorage(duimpDraftStorageKey(activeOperation?.id), { formData, step });
    }
  }, 800, [formData, step, view, activeOperation?.id]);

  const updateField = useCallback((f, v) => {
    setFormData(prev => ({ ...prev, [f]: v }));
    setErrors(prev => ({ ...prev, [f]: undefined }));
  }, []);

  const gerarAleatorio = () => {
    const randomEmpresaBR = empresasBrasileiras[Math.floor(Math.random() * empresasBrasileiras.length)];
    const randomEmpresaExt = empresasEstrangeiras[Math.floor(Math.random() * empresasEstrangeiras.length)];
    const ncmList = getFullNCMList();
    const randomNcm = ncmList[Math.floor(Math.random() * ncmList.length)];
    
    setFormData(prev => ({
      ...prev,
      cnpjImportador: randomEmpresaBR.cnpj,
      razaoSocial: randomEmpresaBR.razaoSocial,
      urDespacho: '0817800',
      viaTransporte: '01',
      enquadramento: '90000',
      paisOrigem: randomEmpresaExt.pais || 'CN',
      paisProcedencia: randomEmpresaExt.pais || 'CN',
      paisAquisicao: randomEmpresaExt.pais || 'CN',
      incoterm: 'CIF',
      moeda: 'USD',
      fornecedorNome: randomEmpresaExt.nome,
      fornecedorEndereco: randomEmpresaExt.endereco,
      fornecedorPais: randomEmpresaExt.pais || 'CN',
      nomeTransportador: 'MAERSK LINE',
      paisTransportador: 'DK',
      conhecimentoCarga: 'MAEU' + Math.floor(Math.random() * 10000000),
      dataChegada: new Date().toISOString().slice(0, 10),
      formaPagamento: 'REMESSA',
      bancoNegociador: 'Banco do Brasil',
      itens: [{
        id: itemCounter.current++,
        ncm: randomNcm.code,
        descricao: randomNcm.desc,
        quantidade: Math.floor(Math.random() * 1000) + 10,
        unidade: randomNcm.unit,
        pesoLiq: Math.floor(Math.random() * 5000) + 100,
        pesoBruto: Math.floor(Math.random() * 5200) + 120,
        valorVMLE: Math.floor(Math.random() * 50000) + 1000,
        valorFrete: Math.floor(Math.random() * 5000) + 500,
        valorSeguro: Math.floor(Math.random() * 500) + 50,
        descComplementar: 'Mercadoria de prática operacional no Simulador COMEX'
      }]
    }));
    setErrors({});
  };

  const updateItemField = useCallback((f, v) => {
    setCurrentItem(prev => ({ ...prev, [f]: v }));
  }, []);

  const toggleTreinoCaso = useCallback((caseId, issueId) => {
    setTreinoCasosFinalizados(prev => ({ ...prev, [caseId]: false }));
    setTreinoCasos(prev => {
      const currentCase = prev[caseId] || {};
      return {
        ...prev,
        [caseId]: {
          ...currentCase,
          [issueId]: !currentCase[issueId],
        },
      };
    });
  }, []);

  const salvarTentativaCaso = useCallback((caseId) => {
    const selectedMap = treinoCasos[caseId] || {};
    const selectedIssueIds = Object.entries(selectedMap)
      .filter(([, checked]) => checked)
      .map(([issueId]) => issueId);
    const attempt = createDuimpErrorCaseAttempt({ caseId, selectedIssueIds });
    const next = [attempt, ...treinoTentativas].slice(0, 40);
    setTreinoTentativas(next);
    saveDuimpTrainingAttempts(next);
    setTreinoCasosFinalizados(prev => ({ ...prev, [caseId]: true }));
  }, [treinoCasos, treinoTentativas]);

  const toggleExigenciaDoc = useCallback((documentId) => {
    setExigenciaFinalizada(false);
    setExigenciaSalvaMessage('');
    setExigenciaDocs(prev => ({
      ...prev,
      [documentId]: !prev[documentId],
    }));
  }, []);

  const updateExigenciaResposta = useCallback((value) => {
    setExigenciaFinalizada(false);
    setExigenciaSalvaMessage('');
    setExigenciaResposta(value);
  }, []);

  const finalizarExigenciaFiscal = useCallback(() => {
    const selectedDocumentIds = Object.entries(exigenciaDocs)
      .filter(([, checked]) => checked)
      .map(([documentId]) => documentId);
    const attempt = createDuimpFiscalRequirementAttempt({
      selectedDocumentIds,
      responseText: exigenciaResposta,
    });
    const next = [attempt, ...exigenciaTentativas].slice(0, 40);
    setExigenciaTentativas(next);
    saveDuimpFiscalRequirementAttempts(next);
    setExigenciaFinalizada(true);
  }, [exigenciaDocs, exigenciaResposta, exigenciaTentativas]);

  const salvarExigenciaFiscalNaOperacao = useCallback(() => {
    if (!exigenciaFinalizada) {
      setExigenciaSalvaMessage('Finalize a resposta da exigência antes de salvar na operação.');
      return;
    }

    if (!activeOperation || !saveDocument) {
      setExigenciaSalvaMessage('Selecione uma operação ativa para salvar a exigência fiscal de prática.');
      return;
    }

    const selectedDocumentIds = Object.entries(exigenciaDocs)
      .filter(([, checked]) => checked)
      .map(([documentId]) => documentId);
    const requirement = buildDuimpFiscalRequirementDocument({
      operation: activeOperation,
      selectedDocumentIds,
      responseText: exigenciaResposta,
    });

    saveDocument('exigenciasFiscais', requirement, { append: true });
    addOperationEvent?.({
      tipo: 'EXIGENCIA',
      descricao: `Exigência fiscal ${requirement.numero} criada a partir do treino DUIMP.`,
    });
    setExigenciaSalvaMessage(`Exigência ${requirement.numero} salva na operação ativa.`);
    navigateTo?.('exigenciasFiscais');
  }, [activeOperation, addOperationEvent, exigenciaDocs, exigenciaFinalizada, exigenciaResposta, navigateTo, saveDocument]);

  const toggleVistoriaAcao = useCallback((actionId) => {
    setVistoriaFinalizada(false);
    setVistoriaSalvaMessage('');
    setVistoriaAcoes(prev => ({
      ...prev,
      [actionId]: !prev[actionId],
    }));
  }, []);

  const updateVistoriaResposta = useCallback((value) => {
    setVistoriaFinalizada(false);
    setVistoriaSalvaMessage('');
    setVistoriaResposta(value);
  }, []);

  const finalizarVistoriaFisica = useCallback(() => {
    const selectedActionIds = Object.entries(vistoriaAcoes)
      .filter(([, checked]) => checked)
      .map(([actionId]) => actionId);
    const attempt = createDuimpPhysicalInspectionAttempt({
      selectedActionIds,
      responseText: vistoriaResposta,
    });
    const next = [attempt, ...vistoriaTentativas].slice(0, 40);
    setVistoriaTentativas(next);
    saveDuimpPhysicalInspectionAttempts(next);
    setVistoriaFinalizada(true);
    setVistoriaSalvaMessage('');
  }, [vistoriaAcoes, vistoriaResposta, vistoriaTentativas]);

  const salvarVistoriaFisicaNaOperacao = useCallback(() => {
    if (!vistoriaFinalizada) {
      setVistoriaSalvaMessage('Finalize o plano de vistoria antes de salvar na operação.');
      return;
    }

    if (!activeOperation || !saveDocument) {
      setVistoriaSalvaMessage('Selecione uma operação ativa para salvar o relatório de vistoria.');
      return;
    }

    const selectedActionIds = Object.entries(vistoriaAcoes)
      .filter(([, checked]) => checked)
      .map(([actionId]) => actionId);
    const report = buildDuimpPhysicalInspectionReport({
      operation: activeOperation,
      selectedActionIds,
      responseText: vistoriaResposta,
    });

    saveDocument('vistoriasFisicas', report, { append: true });
    addOperationEvent?.({
      tipo: 'VISTORIA',
      descricao: `Relatório de vistoria física ${report.numero} criado a partir do treino DUIMP.`,
    });
    setVistoriaSalvaMessage(`Relatório ${report.numero} salvo na operação ativa.`);
  }, [activeOperation, addOperationEvent, saveDocument, vistoriaAcoes, vistoriaFinalizada, vistoriaResposta]);

  const exportarVistoriaFisicaPdf = useCallback(() => {
    const selectedActionIds = Object.entries(vistoriaAcoes)
      .filter(([, checked]) => checked)
      .map(([actionId]) => actionId);
    const report = buildDuimpPhysicalInspectionReport({
      operation: activeOperation,
      selectedActionIds,
      responseText: vistoriaResposta,
    });

    exportSimplePdf({
      filename: `${report.numero || 'vistoria-fisica-duimp'}.pdf`,
      title: 'RELATORIO DE VISTORIA FISICA - CANAL VERMELHO',
      subtitle: 'Relatório operacional de prática no Simulador COMEX.',
      metadata: [
        { label: 'Numero', value: report.numero },
        { label: 'Status', value: report.status },
        { label: 'Canal', value: report.canal },
        { label: 'Operacao', value: activeOperation?.nome || activeOperation?.id || '-' },
        { label: 'Documento referencia', value: report.documentoReferencia },
        { label: 'Nota do treino', value: `${report.scoreTreino}/10` },
      ],
      sections: [
        {
          title: 'Intimação de prática',
          text: report.intimacao,
        },
        {
          title: 'Acoes executadas',
          text: report.acoesExecutadas.join('; ') || 'Nenhuma acao selecionada.',
        },
        {
          title: 'Acoes obrigatorias faltantes',
          text: report.acoesObrigatoriasFaltantes.join('; ') || 'Nenhuma acao obrigatoria faltante.',
        },
        {
          title: 'Acoes de risco selecionadas',
          text: report.acoesRiscoSelecionadas.join('; ') || 'Nenhuma acao de risco selecionada.',
        },
        {
          title: 'Plano operacional do aluno',
          text: report.planoOperacional || 'Plano nao preenchido.',
        },
        {
          title: 'Feedback',
          text: report.conclusaoTreino,
        },
      ],
      notes: [
        'Use este relatorio para revisar sua preparacao antes de simular nova vistoria fisica.',
      ],
    });
  }, [activeOperation, vistoriaAcoes, vistoriaResposta]);

  const toggleMissaoPasso = useCallback((stepId) => {
    setMissaoFinalizada(false);
    setMissaoSalvaMessage('');
    setMissaoPassos(prev => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  }, []);

  const updateMissaoDecisao = useCallback((decisionId) => {
    setMissaoFinalizada(false);
    setMissaoSalvaMessage('');
    setMissaoDecisao(decisionId);
  }, []);

  const updateMissaoResposta = useCallback((value) => {
    setMissaoFinalizada(false);
    setMissaoSalvaMessage('');
    setMissaoResposta(value);
  }, []);

  const finalizarMissaoImportacao = useCallback(() => {
    const completedStepIds = Object.entries(missaoPassos)
      .filter(([, checked]) => checked)
      .map(([stepId]) => stepId);
    const attempt = createDuimpImportMissionAttempt({
      completedStepIds,
      decisionId: missaoDecisao,
      responseText: missaoResposta,
    });
    const next = [attempt, ...missaoTentativas].slice(0, 40);
    setMissaoTentativas(next);
    saveDuimpImportMissionAttempts(next);
    setMissaoFinalizada(true);
    setMissaoSalvaMessage('');
  }, [missaoDecisao, missaoPassos, missaoResposta, missaoTentativas]);

  const salvarMissaoImportacaoNaOperacao = useCallback(() => {
    if (!missaoFinalizada) {
      setMissaoSalvaMessage('Finalize a missão completa antes de salvar na operação.');
      return;
    }

    if (!activeOperation || !saveDocument) {
      setMissaoSalvaMessage('Selecione uma operação ativa para salvar a missão de importação.');
      return;
    }

    const completedStepIds = Object.entries(missaoPassos)
      .filter(([, checked]) => checked)
      .map(([stepId]) => stepId);
    const report = buildDuimpImportMissionReport({
      operation: activeOperation,
      completedStepIds,
      decisionId: missaoDecisao,
      responseText: missaoResposta,
    });

    saveDocument('missoesImportacao', report, { append: true });
    addOperationEvent?.({
      tipo: 'MISSAO_IMPORTACAO',
      descricao: `Missão completa de importação ${report.numero} salva a partir do treino DUIMP.`,
    });
    setMissaoSalvaMessage(`Missão ${report.numero} salva na operação ativa.`);
  }, [activeOperation, addOperationEvent, missaoDecisao, missaoFinalizada, missaoPassos, missaoResposta, saveDocument]);

  const exportarMissaoImportacaoPdf = useCallback(() => {
    const completedStepIds = Object.entries(missaoPassos)
      .filter(([, checked]) => checked)
      .map(([stepId]) => stepId);
    const report = buildDuimpImportMissionReport({
      operation: activeOperation,
      completedStepIds,
      decisionId: missaoDecisao,
      responseText: missaoResposta,
    });

    exportSimplePdf({
      filename: `${report.numero || 'missao-importacao-duimp'}.pdf`,
      title: 'MISSAO COMPLETA DE IMPORTACAO COM DUIMP',
      subtitle: 'Relatório operacional de prática no Simulador COMEX.',
      metadata: [
        { label: 'Numero', value: report.numero },
        { label: 'Status', value: report.status },
        { label: 'Operacao', value: activeOperation?.nome || activeOperation?.id || '-' },
        { label: 'Documento referencia', value: report.documentoReferencia },
        { label: 'Nota do treino', value: `${report.scoreTreino}/10` },
      ],
      sections: [
        {
          title: 'Passos concluidos',
          text: report.passosConcluidos.join('; ') || 'Nenhum passo marcado.',
        },
        {
          title: 'Passos pendentes',
          text: report.passosFaltantes.join('; ') || 'Nenhum passo pendente.',
        },
        {
          title: 'Decisao antes do registro',
          text: report.decisao || 'Decisao nao selecionada.',
        },
        {
          title: 'Plano operacional do aluno',
          text: report.planoOperacional || 'Plano nao preenchido.',
        },
        {
          title: 'Feedback',
          text: report.conclusaoTreino,
        },
      ],
      notes: [
        'Use este relatorio para revisar sua linha de raciocinio antes de treinar novamente.',
      ],
    });
  }, [activeOperation, missaoDecisao, missaoPassos, missaoResposta]);

  // Calculate taxes for an item
  const calcTributos = (item) => {
    const ncmData = getFullNCMList().find(n => n.code === item.ncm);
    const vmle = parseFloat(item.valorVMLE) || 0;
    const frete = parseFloat(item.valorFrete) || 0;
    const seguro = parseFloat(item.valorSeguro) || 0;
    const cif = vmle + frete + seguro;
    const moedaObj = moedas.find(m => m.code === formData.moeda);
    const taxa = moedaObj?.taxaCambio || 1;
    const cifBRL = cif * taxa;

    const aliqII = ncmData?.tec || 0;
    const aliqIPI = ncmData?.ipi || 0;
    const aliqPIS = ncmData?.pis || 0;
    const aliqCOFINS = ncmData?.cofins || 0;

    const ii = cifBRL * (aliqII / 100);
    const ipi = (cifBRL + ii) * (aliqIPI / 100);
    const pis = cifBRL * (aliqPIS / 100);
    const cofins = cifBRL * (aliqCOFINS / 100);
    const icmsRate = Math.min(Math.max(ICMS_PADRAO, 0), 99);
    const baseICMS = (cifBRL + ii + ipi + pis + cofins) / (1 - icmsRate / 100);
    const icms = baseICMS * (icmsRate / 100);

    return { cif, cifBRL, ii, ipi, pis, cofins, icms, aliqII, aliqIPI, aliqPIS, aliqCOFINS, taxa };
  };

  const addItem = useCallback(() => {
    const itemErrors = {};
    if (!currentItem.ncm) itemErrors.itemNcm = 'Informe a NCM';
    if (!currentItem.descricao) itemErrors.itemDesc = 'Informe a descrição';
    if (!currentItem.quantidade) itemErrors.itemQtd = 'Informe a quantidade';
    if (!currentItem.pesoLiq) itemErrors.itemPeso = 'Informe o peso líquido';
    if (!currentItem.valorVMLE) itemErrors.itemValor = 'Informe o VMLE';
    if (Object.keys(itemErrors).length > 0) { setErrors(prev => ({ ...prev, ...itemErrors })); return; }
    setFormData(prev => ({ ...prev, itens: [...prev.itens, { ...currentItem, id: itemCounter.current++ }] }));
    setCurrentItem({ ncm: '', descricao: '', quantidade: '', unidade: 'KG', pesoLiq: '', pesoBruto: '', valorVMLE: '', valorFrete: '', valorSeguro: '', descComplementar: '' });
    setShowItemModal(false);
    setErrors({});
  }, [currentItem]);

  const removeItem = useCallback((id) => {
    setFormData(prev => ({ ...prev, itens: prev.itens.filter(i => i.id !== id) }));
  }, []);

  const validateStep = (s) => {
    const e = {};
    if (s === 1) {
      if (!formData.cnpjImportador) e.cnpjImportador = 'CNPJ obrigatório';
      if (!formData.razaoSocial) e.razaoSocial = 'Razão Social obrigatória';
      if (!formData.urDespacho) e.urDespacho = 'Selecione a URF';
      if (!formData.paisOrigem) e.paisOrigem = 'Selecione o país';
    } else if (s === 2) {
      if (!formData.fornecedorNome) e.fornecedorNome = 'Nome do fornecedor obrigatório';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => { if (validateStep(step)) setStep(step + 1); };
  const prevStep = () => { if (step > 1) setStep(step - 1); };

  const registrarDUIMP = () => {
    if (formData.itens.length === 0) { setErrors({ itensEmpty: 'Adicione pelo menos um item.' }); return; }
    const numero = gerarNumeroDUIMP();
    const totalCIF = formData.itens.reduce((s, i) => {
      return s + (parseFloat(i.valorVMLE) || 0) + (parseFloat(i.valorFrete) || 0) + (parseFloat(i.valorSeguro) || 0);
    }, 0);
    const canal = sortearCanal(formData);
    const nova = {
      numero, data: new Date().toISOString().slice(0, 10),
      importador: formData.razaoSocial, cnpj: formData.cnpjImportador,
      paisOrigem: paises.find(p => p.code === formData.paisOrigem)?.name || formData.paisOrigem,
      ncm: formData.itens[0].ncm, descMerc: formData.itens[0].descricao,
      pesoLiq: formData.itens.reduce((s, i) => s + parseFloat(i.pesoLiq || 0), 0),
      valorCIF: totalCIF, moeda: formData.moeda, situacao: 'REGISTRADA',
      urf: urfs.find(u => u.code === formData.urDespacho)?.name || formData.urDespacho,
      viaTransporte: viasTransporte.find(v => v.code === formData.viaTransporte)?.name || '',
      itens: formData.itens,
      canal,
    };
    setCanalAtribuido(canal);
    const totalTributos = formData.itens.reduce((sum, item) => {
      const tributos = calcTributos(item);
      return sum + tributos.ii + tributos.ipi + tributos.pis + tributos.cofins + tributos.icms;
    }, 0);
    setDuimps(prev => [nova, ...prev]);
    saveDocument?.('duimp', nova);
    addOperationEvent?.({
      tipo: 'DOCUMENTO',
      descricao: `DUIMP ${numero} registrada para ${nova.importador}.`,
    });
    updateFinanceiro?.({
      valorCIF: Number(totalCIF || 0),
      tributos: Number(totalTributos || 0),
      custoTotal: Number(totalCIF || 0) + Number(totalTributos || 0),
    });
    // Clear the auto-saved draft on successful registration
    try { localStorage.removeItem(duimpDraftStorageKey(activeOperation?.id)); } catch {}
    setRegistrationModal(numero);
  };

  const closeRegistration = () => {
    setRegistrationModal(null); setCanalAtribuido(null); setView('list'); setStep(1);
    setFormData(getInitialDuimpForm(activeEmpresa, activeEmpresaExterior, activeOperation));
    setErrors({});
  };

  const openNewDuimp = () => {
    setView('new');
    setStep(1);
    setErrors({});
    setFormData(getInitialDuimpForm(activeEmpresa, activeEmpresaExterior, activeOperation));
  };

  const handleMissaoShortcut = (shortcut) => {
    if (shortcut.action === 'open-duimp') {
      openNewDuimp();
      return;
    }

    if (shortcut.action === 'tab-exigencia') {
      setTreinoSecaoAtiva('exigencia');
      return;
    }

    if (shortcut.action === 'tab-vistoria') {
      setTreinoSecaoAtiva('vistoria');
      return;
    }

    if (shortcut.module) {
      navigateTo?.(shortcut.module);
    }
  };

  const operationDUIMPs = uniqueDocumentsByNumber([activeOperation?.documentos?.duimp]);
  const allDUIMPs = uniqueDocumentsByNumber([...operationDUIMPs, ...duimps]);
  const treinoReadiness = getDuimpTrainingReadiness(activeOperation);
  const treinoRespostaFeedback = evaluateDuimpTrainingAnswer(treinoResposta);
  const treinoDecisaoFeedback = evaluateDuimpTrainingDecision(treinoDecisao);
  const treinoTentativasResumo = summarizeDuimpCaseAttempts(treinoTentativas);
  const ncmOptions = getFullNCMList();
  const missaoCompletedSteps = Object.entries(missaoPassos)
    .filter(([, checked]) => checked)
    .map(([stepId]) => stepId);
  const missaoFeedback = evaluateDuimpImportMission({
    completedStepIds: missaoCompletedSteps,
    decisionId: missaoDecisao,
    responseText: missaoResposta,
  });
  const missaoResumo = summarizeDuimpImportMissionAttempts(missaoTentativas);
  const missaoRelatoriosSalvos = Array.isArray(activeOperation?.documentos?.missoesImportacao)
    ? activeOperation.documentos.missoesImportacao
    : [];
  const exigenciaSelectedDocs = Object.entries(exigenciaDocs)
    .filter(([, checked]) => checked)
    .map(([documentId]) => documentId);
  const exigenciaFeedback = evaluateDuimpFiscalRequirement({
    selectedDocumentIds: exigenciaSelectedDocs,
    responseText: exigenciaResposta,
  });
  const exigenciaResumo = summarizeDuimpFiscalRequirementAttempts(exigenciaTentativas);
  const vistoriaSelectedActions = Object.entries(vistoriaAcoes)
    .filter(([, checked]) => checked)
    .map(([actionId]) => actionId);
  const vistoriaFeedback = evaluateDuimpPhysicalInspection({
    selectedActionIds: vistoriaSelectedActions,
    responseText: vistoriaResposta,
  });
  const vistoriaResumo = summarizeDuimpPhysicalInspectionAttempts(vistoriaTentativas);
  const vistoriaRelatoriosSalvos = Array.isArray(activeOperation?.documentos?.vistoriasFisicas)
    ? activeOperation.documentos.vistoriasFisicas
    : [];
  const filteredDUIMPs = allDUIMPs.filter(d => {
    if (filterSituacao && d.situacao !== filterSituacao) return false;
    if (searchText) {
      const s = searchText.toLowerCase();
      return d.numero.toLowerCase().includes(s) || d.importador.toLowerCase().includes(s) ||
        d.descMerc.toLowerCase().includes(s) || d.ncm.includes(s);
    }
    return true;
  });

  // ==========================================
  // LIST VIEW
  // ==========================================
  if (view === 'list') {
    return (
      <div className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Declaração Única de Importação (DUIMP)</h2>
            <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Treine declaração, conferência, canal, exigência e nacionalização</p>
          </div>
          <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={openNewDuimp}>
            <Plus size={16} /> Elaborar Nova DUIMP
          </button>
        </div>

        <div className="gov-card" style={{ marginBottom: 16, overflow: 'hidden', border: '1px solid #1351B4' }}>
          <div style={{ height: 8, background: 'linear-gradient(90deg, #1351B4, #6F42C1, #168821)' }} />
          <div className="gov-card-body" style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 16, alignItems: 'start' }}>
              <div style={{ display: 'grid', gap: 12 }}>
                <div>
                  <span className="gov-badge gov-badge-info">Prioridade de treino</span>
                  <h3 style={{ margin: '8px 0 6px', color: '#071D41', fontSize: 22 }}>Treino intensivo DUIMP + Importação</h3>
                  <p style={{ margin: 0, color: '#555', fontSize: 13, lineHeight: 1.6 }}>
                    Rota curta para praticar o que mais importa agora: preparar base documental, preencher DUIMP, entender tributos, canal, exigência, desembaraço e NF-e.
                  </p>
                </div>

                <div style={{ padding: 12, borderRadius: 12, background: '#F0F7FF', border: '1px solid #B8D4FF' }}>
                  <strong style={{ display: 'block', color: '#071D41', fontSize: 13, marginBottom: 8 }}>
                    Prontidão da operação ativa: {treinoReadiness.score}% ({treinoReadiness.doneCount}/{treinoReadiness.total})
                  </strong>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {treinoReadiness.checklist.map(item => (
                      <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '20px 1fr', gap: 8, alignItems: 'start', fontSize: 12, color: item.done ? '#0C5621' : '#78350F', lineHeight: 1.4 }}>
                        {item.done ? <CheckCircle2 size={15} color="#168821" /> : <AlertCircle size={15} color="#D97706" />}
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 10, padding: 9, borderRadius: 9, background: '#fff', color: '#333', fontSize: 12, lineHeight: 1.45 }}>
                    <strong>Próxima ação:</strong> {treinoReadiness.nextAction}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="gov-btn gov-btn-primary" onClick={openNewDuimp}>
                    Treinar preenchimento da DUIMP
                  </button>
                  <button type="button" className="gov-btn gov-btn-secondary" onClick={() => { openNewDuimp(); setTimeout(() => gerarAleatorio(), 0); }}>
                    Gerar DUIMP de treino
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ display: 'grid', gap: 8 }}>
                  <strong style={{ color: '#071D41', fontSize: 14 }}>Roteiro de 45 minutos</strong>
                  {DUIMP_TRAINING_FLOW.map((item, index) => (
                    <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '26px 1fr', gap: 8, padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #E5E7EB' }}>
                      <span style={{ width: 22, height: 22, borderRadius: 99, background: '#E0EDFF', color: '#1351B4', display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 900 }}>{index + 1}</span>
                      <span style={{ fontSize: 12, color: '#333', lineHeight: 1.45 }}>
                        <strong style={{ display: 'block', color: '#071D41' }}>{item.label}</strong>
                        {item.detalhe}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DuimpTrainingTabSwitcher
              tabs={DUIMP_TRAINING_TABS}
              activeSection={treinoSecaoAtiva}
              onSelect={setTreinoSecaoAtiva}
            />

            {treinoSecaoAtiva === 'missao' && (
              <DuimpImportMissionSection
                mission={DUIMP_IMPORT_MISSION}
                shortcuts={DUIMP_MISSION_SHORTCUTS}
                completedSteps={missaoCompletedSteps}
                selectedSteps={missaoPassos}
                selectedDecision={missaoDecisao}
                response={missaoResposta}
                finalized={missaoFinalizada}
                attemptsSummary={missaoResumo}
                feedback={missaoFeedback}
                saveMessage={missaoSalvaMessage}
                savedReports={missaoRelatoriosSalvos}
                onShortcut={handleMissaoShortcut}
                onToggleStep={toggleMissaoPasso}
                onDecisionChange={updateMissaoDecisao}
                onResponseChange={updateMissaoResposta}
                onFinalize={finalizarMissaoImportacao}
                onSaveToOperation={salvarMissaoImportacaoNaOperacao}
                onExportPdf={exportarMissaoImportacaoPdf}
                onReset={() => {
                  setMissaoPassos({});
                  setMissaoDecisao('');
                  setMissaoResposta('');
                  setMissaoFinalizada(false);
                  setMissaoSalvaMessage('');
                }}
              />
            )}

            {treinoSecaoAtiva === 'pratica' && (
              <DuimpGuidedPracticeSection
                resposta={treinoResposta}
                respostaFeedback={treinoRespostaFeedback}
                decisao={treinoDecisao}
                decisaoFeedback={treinoDecisaoFeedback}
                decisionOptions={DUIMP_DECISION_OPTIONS}
                onRespostaChange={setTreinoResposta}
                onDecisaoChange={setTreinoDecisao}
              />

            )}

            {treinoSecaoAtiva === 'casos' && (
              <DuimpErrorCasesSection
                cases={DUIMP_ERROR_CASES}
                attemptsSummary={treinoTentativasResumo}
                selectedCases={treinoCasos}
                finalizedCases={treinoCasosFinalizados}
                examMode={treinoModoProva}
                onToggleExamMode={() => setTreinoModoProva(prev => !prev)}
                onToggleIssue={toggleTreinoCaso}
                onSaveAttempt={salvarTentativaCaso}
                evaluateCase={evaluateDuimpErrorCase}
              />

            )}

            {treinoSecaoAtiva === 'exigencia' && (
              <DuimpFiscalRequirementSection
                requirementCase={DUIMP_FISCAL_REQUIREMENT_CASE}
                selectedDocuments={exigenciaDocs}
                response={exigenciaResposta}
                finalized={exigenciaFinalizada}
                attemptsSummary={exigenciaResumo}
                feedback={exigenciaFeedback}
                saveMessage={exigenciaSalvaMessage}
                onToggleDocument={toggleExigenciaDoc}
                onResponseChange={updateExigenciaResposta}
                onFinalize={finalizarExigenciaFiscal}
                onSaveToOperation={salvarExigenciaFiscalNaOperacao}
                onReset={() => {
                  setExigenciaDocs({});
                  setExigenciaResposta('');
                  setExigenciaFinalizada(false);
                  setExigenciaSalvaMessage('');
                }}
              />
            )}

            {treinoSecaoAtiva === 'vistoria' && (
              <DuimpPhysicalInspectionSection
                inspectionCase={DUIMP_PHYSICAL_INSPECTION_CASE}
                selectedActions={vistoriaAcoes}
                response={vistoriaResposta}
                finalized={vistoriaFinalizada}
                attemptsSummary={vistoriaResumo}
                feedback={vistoriaFeedback}
                saveMessage={vistoriaSalvaMessage}
                savedReports={vistoriaRelatoriosSalvos}
                onToggleAction={toggleVistoriaAcao}
                onResponseChange={updateVistoriaResposta}
                onFinalize={finalizarVistoriaFisica}
                onSaveToOperation={salvarVistoriaFisicaNaOperacao}
                onExportPdf={exportarVistoriaFisicaPdf}
                onReset={() => {
                  setVistoriaAcoes({});
                  setVistoriaResposta('');
                  setVistoriaFinalizada(false);
                  setVistoriaSalvaMessage('');
                }}
              />
            )}
          </div>
        </div>

        <div className="gov-card" style={{ marginBottom: 16 }}>
          <div className="gov-card-body" style={{ padding: '12px 16px' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <input className="gov-input" placeholder="🔍 Buscar por número, importador, NCM ou descrição..."
                  value={searchText} onChange={e => setSearchText(e.target.value)} />
              </div>
              <select className="gov-input" style={{ width: 200 }} value={filterSituacao} onChange={e => setFilterSituacao(e.target.value)}>
                <option value="">Todas as Situações</option>
                {situacoesDUIMP.map(s => <option key={s.code} value={s.code}>{s.label}</option>)}
              </select>
              <button className="gov-btn gov-btn-secondary" onClick={() => { setSearchText(''); setFilterSituacao(''); }}>
                <RefreshCw size={14} /> Limpar
              </button>
            </div>
          </div>
        </div>

        <div className="gov-card">
          <div className="gov-table-wrapper" style={{ border: 'none' }}>
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Nº DUIMP</th>
                  <th>Data</th>
                  <th>Importador</th>
                  <th>NCM</th>
                  <th>País Origem</th>
                  <th>Via</th>
                  <th>Valor CIF</th>
                  <th>Canal</th>
                  <th>Situação</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredDUIMPs.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: 32, color: '#888' }}>Nenhuma DUIMP encontrada.</td></tr>
                ) : filteredDUIMPs.map(d => (
                  <tr key={d.numero} className="clickable">
                    <td style={{ fontWeight: 600, fontFamily: 'monospace', color: '#6F42C1' }}>{d.numero}</td>
                    <td>{new Date(d.data).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{d.importador}</div>
                      <div style={{ fontSize: 11, color: '#888' }}>{d.cnpj}</div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{d.ncm}</td>
                    <td>{d.paisOrigem}</td>
                    <td><span className="gov-badge gov-badge-neutral">{d.viaTransporte}</span></td>
                    <td style={{ fontWeight: 600 }}>{parseFloat(d.valorCIF).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} {d.moeda}</td>
                    <td>
                      {d.canal ? (
                        <span className={`gov-badge ${CANAIS_INFO[d.canal]?.badge || 'gov-badge-neutral'}`}
                          title={CANAIS_INFO[d.canal]?.titulo}>
                          {CANAIS_INFO[d.canal]?.emoji} {d.canal}
                        </span>
                      ) : <span style={{ color: '#aaa', fontSize: 12 }}>—</span>}
                    </td>
                    <td><StatusBadge situacao={d.situacao} /></td>
                    <td>
                      <button className="gov-btn gov-btn-sm gov-btn-outline" title="Visualizar"
                        onClick={() => { setSelectedDUIMP(d); setView('detail'); }}>
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // DETAIL VIEW
  // ==========================================
  if (view === 'detail' && selectedDUIMP) {
    return (
      <div className="fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>DUIMP: {selectedDUIMP.numero}</h2>
            <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Detalhes da Declaração Única de Importação</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="gov-btn gov-btn-secondary" onClick={() => { setView('list'); setSelectedDUIMP(null); }}>← Voltar</button>
            <button className="gov-btn gov-btn-outline"><Download size={14} /> Extrato</button>
          </div>
        </div>

        <div className="gov-card" style={{ marginBottom: 16 }}>
          <div className="gov-card-header"><h3>Informações Gerais</h3><StatusBadge situacao={selectedDUIMP.situacao} /></div>
          <div className="gov-card-body">
            <div className="gov-form-row cols-3">
              <div className="gov-field">
                <label className="gov-label">Nº DUIMP</label>
                <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 16, color: '#6F42C1' }}>{selectedDUIMP.numero}</div>
              </div>
              <div className="gov-field">
                <label className="gov-label">Data de Registro</label>
                <div style={{ fontWeight: 500 }}>{new Date(selectedDUIMP.data).toLocaleDateString('pt-BR')}</div>
              </div>
              <div className="gov-field">
                <label className="gov-label">Via de Transporte</label>
                <div>{selectedDUIMP.viaTransporte}</div>
              </div>
            </div>
            <div className="gov-form-row cols-2" style={{ marginTop: 12 }}>
              <div className="gov-field">
                <label className="gov-label">Importador</label>
                <div style={{ fontWeight: 600 }}>{selectedDUIMP.importador}</div>
                <div style={{ fontSize: 12, color: '#888' }}>CNPJ: {selectedDUIMP.cnpj}</div>
              </div>
              <div className="gov-field">
                <label className="gov-label">País de Origem</label>
                <div>{selectedDUIMP.paisOrigem}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="gov-card">
          <div className="gov-card-header"><h3>Mercadoria / Tributos Estimados</h3></div>
          <div className="gov-card-body">
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label">NCM</label>
                <div style={{ fontFamily: 'monospace', fontWeight: 600 }}>{selectedDUIMP.ncm}</div>
              </div>
              <div className="gov-field">
                <label className="gov-label">Valor CIF</label>
                <div style={{ fontWeight: 700, fontSize: 18, color: '#6F42C1' }}>
                  {selectedDUIMP.moeda} {parseFloat(selectedDUIMP.valorCIF).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
            <div className="gov-field" style={{ marginTop: 8 }}>
              <label className="gov-label">Descrição</label>
              <div>{selectedDUIMP.descMerc}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // NEW DUIMP (WIZARD 4 STEPS)
  // ==========================================
  const STEPS = [
    { num: 1, label: 'Identificação' },
    { num: 2, label: 'Carga' },
    { num: 3, label: 'Tratamento Admin / Itens' },
    { num: 4, label: 'Tributos' },
  ];

  return (
    <div className="fade-in">
      <DuimpWizardHeader
        onGenerateRandom={gerarAleatorio}
        onCancel={() => {
          setView('list');
          setStep(1);
          setFormData(getInitialDuimpForm(activeEmpresa, activeEmpresaExterior, activeOperation));
          setErrors({});
        }}
      />

      <DuimpWizardSteps steps={STEPS} currentStep={step} onSelectStep={setStep} />

      {/* STEP 1 */}
      {step === 1 && (
        <div className="gov-card fade-in">
          <div className="gov-card-header"><h3>Passo 1 — Identificação</h3></div>
          <div className="gov-card-body">
            <div className="gov-alert gov-alert-info"><AlertCircle size={16} /><span>Campos com <strong>*</strong> são obrigatórios.</span></div>

            <div className="section-title">Identificação do Importador</div>
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">CNPJ do Importador <Tip text="CNPJ habilitado no RADAR Siscomex para operações de importação." /></label>
                <input className={`gov-input ${errors.cnpjImportador ? 'error' : ''}`} placeholder="00.000.000/0000-00"
                  value={formData.cnpjImportador} onChange={e => updateField('cnpjImportador', e.target.value)} />
                {errors.cnpjImportador && <div className="gov-field-error">{errors.cnpjImportador}</div>}
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Razão Social</label>
                <input className={`gov-input ${errors.razaoSocial ? 'error' : ''}`} placeholder="Nome da empresa"
                  value={formData.razaoSocial} onChange={e => updateField('razaoSocial', e.target.value)} />
                {errors.razaoSocial && <div className="gov-field-error">{errors.razaoSocial}</div>}
              </div>
            </div>

            <div className="section-title" style={{ marginTop: 24 }}>Dados da Operação</div>
            <div className="gov-form-row cols-3">
              <div className="gov-field">
                <label className="gov-label gov-label-req">URF de Despacho <Tip text="Unidade da Receita Federal onde a mercadoria será desembaraçada." /></label>
                <select className={`gov-input ${errors.urDespacho ? 'error' : ''}`} value={formData.urDespacho} onChange={e => updateField('urDespacho', e.target.value)}>
                  <option value="">Selecione...</option>
                  {urfs.map(u => <option key={u.code} value={u.code}>{u.code} - {u.name}</option>)}
                </select>
                {errors.urDespacho && <div className="gov-field-error">{errors.urDespacho}</div>}
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Via de Transporte <Tip text="Meio de transporte utilizado na operação internacional." /></label>
                <select className="gov-input" value={formData.viaTransporte} onChange={e => updateField('viaTransporte', e.target.value)}>
                  {viasTransporte.map(v => <option key={v.code} value={v.code}>{v.code} - {v.name}</option>)}
                </select>
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Enquadramento</label>
                <select className="gov-input" value={formData.enquadramento} onChange={e => updateField('enquadramento', e.target.value)}>
                  {enquadramentos.filter(e => e.code.startsWith('9')).map(e => <option key={e.code} value={e.code}>{e.code} - {e.desc}</option>)}
                </select>
              </div>
            </div>
            <div className="gov-form-row cols-3">
              <div className="gov-field">
                <label className="gov-label gov-label-req">País de Origem <Tip text="País onde a mercadoria foi produzida ou manufaturada." /></label>
                <select className={`gov-input ${errors.paisOrigem ? 'error' : ''}`} value={formData.paisOrigem} onChange={e => updateField('paisOrigem', e.target.value)}>
                  <option value="">Selecione...</option>
                  {paises.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                </select>
                {errors.paisOrigem && <div className="gov-field-error">{errors.paisOrigem}</div>}
              </div>
              <div className="gov-field">
                <label className="gov-label">País de Procedência <Tip text="País de onde a mercadoria foi embarcada para o Brasil." /></label>
                <select className="gov-input" value={formData.paisProcedencia} onChange={e => updateField('paisProcedencia', e.target.value)}>
                  {paises.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                </select>
              </div>
              <div className="gov-field">
                <label className="gov-label">País de Aquisição <Tip text="País onde o exportador está sediado (pode diferir da origem)." /></label>
                <select className="gov-input" value={formData.paisAquisicao} onChange={e => updateField('paisAquisicao', e.target.value)}>
                  {paises.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                </select>
              </div>
            </div>
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">Incoterm</label>
                <select className="gov-input" value={formData.incoterm} onChange={e => updateField('incoterm', e.target.value)}>
                  {incoterms.map(i => <option key={i.sigla} value={i.sigla}>{i.sigla} - {i.nome}</option>)}
                </select>
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Moeda</label>
                <select className="gov-input" value={formData.moeda} onChange={e => updateField('moeda', e.target.value)}>
                  {moedas.map(m => <option key={m.code} value={m.code}>{m.code} - {m.name}</option>)}
                </select>
              </div>
            </div>

            <div className="form-actions">
              <div></div>
              <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={nextStep}>Avançar <ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 - Carga */}
      {step === 2 && (
        <div className="gov-card fade-in">
          <div className="gov-card-header"><h3>Passo 2 — Informações da Carga</h3></div>
          <div className="gov-card-body">
            <div className="section-title">Operador Estrangeiro (Fornecedor/Exportador)</div>
            <div className="gov-alert gov-alert-info"><AlertCircle size={16} /><span>O cadastro do operador estrangeiro no Catálogo de Produtos agiliza o preenchimento de futuras DUIMPs.</span></div>

            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label gov-label-req">Nome/Razão Social do Fornecedor</label>
                <input className={`gov-input ${errors.fornecedorNome ? 'error' : ''}`} placeholder="Nome do exportador estrangeiro"
                  value={formData.fornecedorNome} onChange={e => updateField('fornecedorNome', e.target.value)} />
                {errors.fornecedorNome && <div className="gov-field-error">{errors.fornecedorNome}</div>}
              </div>
              <div className="gov-field">
                <label className="gov-label">País do Fornecedor</label>
                <select className="gov-input" value={formData.fornecedorPais} onChange={e => updateField('fornecedorPais', e.target.value)}>
                  {paises.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                </select>
              </div>
            </div>
            <div className="gov-field">
              <label className="gov-label">Endereço do Fornecedor</label>
              <input className="gov-input" placeholder="Endereço completo no exterior"
                value={formData.fornecedorEndereco} onChange={e => updateField('fornecedorEndereco', e.target.value)} />
            </div>

            <div className="section-title" style={{ marginTop: 24 }}>Dados do Transporte</div>
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label">Nome do Transportador</label>
                <input className="gov-input" placeholder="Nome da companhia de transporte"
                  value={formData.nomeTransportador} onChange={e => updateField('nomeTransportador', e.target.value)} />
              </div>
              <div className="gov-field">
                <label className="gov-label">Conhecimento de Carga (BL/AWB)</label>
                <input className="gov-input" placeholder="Número do BL ou AWB"
                  value={formData.conhecimentoCarga} onChange={e => updateField('conhecimentoCarga', e.target.value)} />
              </div>
            </div>
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label">Data Prevista de Chegada</label>
                <input type="date" className="gov-input" value={formData.dataChegada} onChange={e => updateField('dataChegada', e.target.value)} />
              </div>
              <div className="gov-field">
                <label className="gov-label">País do Transportador</label>
                <select className="gov-input" value={formData.paisTransportador} onChange={e => updateField('paisTransportador', e.target.value)}>
                  <option value="">Selecione...</option>
                  {paises.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                </select>
              </div>
            </div>

            <div className="section-title" style={{ marginTop: 24 }}>Pagamento</div>
            <div className="gov-form-row cols-2">
              <div className="gov-field">
                <label className="gov-label">Forma de Pagamento <Tip text="Modalidade de pagamento ao exportador estrangeiro." /></label>
                <select className="gov-input" value={formData.formaPagamento} onChange={e => updateField('formaPagamento', e.target.value)}>
                  <option value="REMESSA">Remessa Sem Saque</option>
                  <option value="CARTA_CREDITO">Carta de Crédito</option>
                  <option value="COBRANCA">Cobrança Documentária</option>
                  <option value="ANTECIPADO">Pagamento Antecipado</option>
                  <option value="SEM_PAGAMENTO">Sem Pagamento</option>
                </select>
              </div>
              <div className="gov-field">
                <label className="gov-label">Banco Negociador</label>
                <input className="gov-input" placeholder="Nome do banco" value={formData.bancoNegociador}
                  onChange={e => updateField('bancoNegociador', e.target.value)} />
              </div>
            </div>

            <div className="form-actions">
              <button className="gov-btn gov-btn-secondary" onClick={prevStep}>← Voltar</button>
              <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={nextStep}>Avançar <ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3 - Tratamento Administrativo / Itens */}
      {step === 3 && (
        <div className="gov-card fade-in">
          <div className="gov-card-header">
            <h3>Passo 3 — Tratamento Administrativo e Itens</h3>
            <button className="gov-btn gov-btn-primary gov-btn-sm" onClick={() => setShowItemModal(true)}>
              <Plus size={14} /> Adicionar Item
            </button>
          </div>
          <div className="gov-card-body">
            {errors.itensEmpty && <div className="gov-alert gov-alert-danger"><AlertCircle size={16} /><span>{errors.itensEmpty}</span></div>}

            {formData.itens.length === 0 ? (
              <div className="gov-empty-state">
                <FileInput size={48} />
                <p>Nenhum item adicionado. Clique em "Adicionar Item".</p>
              </div>
            ) : (
              formData.itens.map((item, idx) => {
                const trib = calcTributos(item);
                return (
                  <div key={item.id} className="item-row">
                    <div style={{ fontWeight: 700, color: '#6F42C1', fontSize: 14, width: 30 }}>#{idx + 1}</div>
                    <div className="item-info">
                      <div className="item-ncm">{item.ncm}</div>
                      <div className="item-desc">{item.descricao}</div>
                      <div className="item-meta">
                        Qtd: {item.quantidade} {item.unidade} | VMLE: {parseFloat(item.valorVMLE).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} {formData.moeda}
                        | CIF: {trib.cif.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} {formData.moeda}
                        | II: {trib.aliqII}% | IPI: {trib.aliqIPI}%
                      </div>
                    </div>
                    <button className="gov-btn gov-btn-sm gov-btn-danger" onClick={() => removeItem(item.id)}><Trash2 size={14} /></button>
                  </div>
                );
              })
            )}

            <div className="form-actions">
              <button className="gov-btn gov-btn-secondary" onClick={prevStep}>← Voltar</button>
              <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={() => { if (formData.itens.length > 0) setStep(4); else setErrors({ itensEmpty: 'Adicione pelo menos um item.' }); }}>
                Avançar <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4 - Tributos */}
      {step === 4 && (
        <div className="gov-card fade-in">
          <div className="gov-card-header">
            <h3>Passo 4 — Cálculo de Tributos</h3></div>
          <div className="gov-card-body">
            <div className="gov-alert gov-alert-info">
              <ShieldCheck size={16} />
              <span>Os valores abaixo são <strong>estimativas didáticas</strong>. Em operações reais, o cálculo é realizado automaticamente pelo Siscomex com base em dados oficiais.</span>
            </div>

            {formData.itens.map((item, idx) => {
              const t = calcTributos(item);
              return (
                <div key={item.id} className="gov-card" style={{ marginBottom: 16 }}>
                  <div className="gov-card-header">
                    <h3 style={{ fontSize: 13 }}>Item #{idx + 1}: {item.ncm} — {item.descricao}</h3>
                  </div>
                  <div className="gov-card-body">
                    <div className="cost-result-grid">
                      <div>
                        <div className="cost-result-item"><label>VMLE ({formData.moeda})</label><span>{parseFloat(item.valorVMLE).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                        <div className="cost-result-item"><label>Frete ({formData.moeda})</label><span>{(parseFloat(item.valorFrete) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                        <div className="cost-result-item"><label>Seguro ({formData.moeda})</label><span>{(parseFloat(item.valorSeguro) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                        <div className="cost-result-item" style={{ fontWeight: 700 }}><label>CIF ({formData.moeda})</label><span>{t.cif.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                        <div className="cost-result-item"><label>Taxa de Câmbio</label><span>{t.taxa}</span></div>
                        <div className="cost-result-item" style={{ fontWeight: 700 }}><label>CIF (BRL)</label><span>R$ {t.cifBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                      </div>
                      <div>
                        <div className="cost-result-item"><label>II ({t.aliqII}%)</label><span>R$ {t.ii.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                        <div className="cost-result-item"><label>IPI ({t.aliqIPI}%)</label><span>R$ {t.ipi.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                        <div className="cost-result-item"><label>PIS ({t.aliqPIS}%)</label><span>R$ {t.pis.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                        <div className="cost-result-item"><label>COFINS ({t.aliqCOFINS}%)</label><span>R$ {t.cofins.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                        <div className="cost-result-item"><label>ICMS ({ICMS_PADRAO}%)</label><span>R$ {t.icms.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                        <div className="cost-result-item total"><label>Total Tributos</label><span>R$ {(t.ii + t.ipi + t.pis + t.cofins + t.icms).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Taxa Siscomex */}
            <div style={{ padding: 16, background: '#F0F3F7', borderRadius: 8, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 600 }}>Taxa Siscomex (fixa):</span>
                <span style={{ fontWeight: 700 }}>R$ {TAXA_SISCOMEX_FIXA.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600 }}>Taxa por adição ({formData.itens.length} itens):</span>
                <span style={{ fontWeight: 700 }}>R$ {(TAXA_SISCOMEX_FIXA + TAXA_SISCOMEX_ADICAO * Math.max(0, formData.itens.length - 1)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <div className="form-actions">
              <button className="gov-btn gov-btn-secondary" onClick={prevStep}>← Voltar</button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="gov-btn gov-btn-outline" onClick={() => {
                  writeJsonStorage(duimpDraftStorageKey(activeOperation?.id), { formData, step });
                }}><Save size={14} /> Salvar Rascunho</button>
                <button className="gov-btn gov-btn-success gov-btn-lg" onClick={registrarDUIMP}>
                  <Send size={16} /> Registrar DUIMP
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD ITEM MODAL */}
      {showItemModal && (
        <div className="gov-modal-overlay" onClick={() => setShowItemModal(false)}>
          <div className="gov-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 720 }}>
            <div className="gov-modal-header">
              <h3>Adicionar Item à DUIMP</h3>
              <button className="gov-modal-close" onClick={() => setShowItemModal(false)}><X size={18} /></button>
            </div>
            <div className="gov-modal-body">
              <div className="gov-form-row cols-2">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">NCM</label>
                  <NCMCombobox
                    value={currentItem.ncm}
                    ncmList={ncmOptions}
                    error={Boolean(errors.itemNcm)}
                    placeholder="Busque por NCM, produto ou descrição TIPI..."
                    onSelect={(ncm) => {
                      updateItemField('ncm', ncm?.code || '');
                      if (ncm) {
                        updateItemField('descricao', ncm.desc);
                        updateItemField('unidade', ncm.unit || 'KG');
                      }
                    }}
                  />
                  {errors.itemNcm && <div className="gov-field-error">{errors.itemNcm}</div>}
                </div>
                <div className="gov-field">
                  <label className="gov-label">Unidade</label>
                  <input className="gov-input" value={currentItem.unidade} onChange={e => updateItemField('unidade', e.target.value)} />
                </div>
              </div>
              <div className="gov-field">
                <label className="gov-label gov-label-req">Descrição</label>
                <textarea className={`gov-input ${errors.itemDesc ? 'error' : ''}`} rows={2} placeholder="Descrição da mercadoria"
                  value={currentItem.descricao} onChange={e => updateItemField('descricao', e.target.value)} />
                {errors.itemDesc && <div className="gov-field-error">{errors.itemDesc}</div>}
              </div>
              <div className="gov-form-row cols-3">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Quantidade</label>
                  <input type="number" className={`gov-input ${errors.itemQtd ? 'error' : ''}`} value={currentItem.quantidade} onChange={e => updateItemField('quantidade', e.target.value)} />
                  {errors.itemQtd && <div className="gov-field-error">{errors.itemQtd}</div>}
                </div>
                <div className="gov-field">
                  <label className="gov-label gov-label-req">Peso Líquido (KG)</label>
                  <input type="number" className={`gov-input ${errors.itemPeso ? 'error' : ''}`} value={currentItem.pesoLiq} onChange={e => updateItemField('pesoLiq', e.target.value)} />
                  {errors.itemPeso && <div className="gov-field-error">{errors.itemPeso}</div>}
                </div>
                <div className="gov-field">
                  <label className="gov-label">Peso Bruto (KG)</label>
                  <input type="number" className="gov-input" value={currentItem.pesoBruto} onChange={e => updateItemField('pesoBruto', e.target.value)} />
                </div>
              </div>
              <div className="gov-form-row cols-3">
                <div className="gov-field">
                  <label className="gov-label gov-label-req">VMLE <Tip text="Valor da Mercadoria no Local de Embarque, na moeda negociada." /></label>
                  <input type="number" className={`gov-input ${errors.itemValor ? 'error' : ''}`} placeholder="0.00"
                    value={currentItem.valorVMLE} onChange={e => updateItemField('valorVMLE', e.target.value)} />
                  {errors.itemValor && <div className="gov-field-error">{errors.itemValor}</div>}
                </div>
                <div className="gov-field">
                  <label className="gov-label">Valor do Frete</label>
                  <input type="number" className="gov-input" placeholder="0.00" value={currentItem.valorFrete} onChange={e => updateItemField('valorFrete', e.target.value)} />
                </div>
                <div className="gov-field">
                  <label className="gov-label">Valor do Seguro</label>
                  <input type="number" className="gov-input" placeholder="0.00" value={currentItem.valorSeguro} onChange={e => updateItemField('valorSeguro', e.target.value)} />
                </div>
              </div>
            </div>
            <div className="gov-modal-footer">
              <button className="gov-btn gov-btn-secondary" onClick={() => setShowItemModal(false)}>Cancelar</button>
              <button className="gov-btn gov-btn-primary" onClick={addItem}><Plus size={14} /> Adicionar Item</button>
            </div>
          </div>
        </div>
      )}

      {/* REGISTRATION SUCCESS */}
      {registrationModal && canalAtribuido && (() => {
        const canal = CANAIS_INFO[canalAtribuido];
        return (
          <div className="gov-modal-overlay">
            <div className="gov-modal" style={{ maxWidth: 600 }}>
              <div className="gov-modal-body" style={{ padding: 32 }}>
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                  <CheckCircle2 size={56} color="#6F42C1" style={{ marginBottom: 12 }} />
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: '#071D41', marginBottom: 4 }}>DUIMP Registrada!</h3>
                  <div style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 800, color: '#6F42C1' }}>{registrationModal}</div>
                </div>

                {/* Canal badge */}
                <div style={{ background: canal.bg, border: `2px solid ${canal.cor}`, borderRadius: 12, padding: 20, marginBottom: 20, textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{canal.emoji}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: canal.cor, marginBottom: 4 }}>{canal.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#071D41', marginBottom: 8 }}>{canal.titulo}</div>
                  <p style={{ fontSize: 13, color: '#555', lineHeight: 1.6, margin: 0 }}>{canal.descricao}</p>
                  <div style={{ marginTop: 12, fontSize: 12, color: '#888' }}>
                    ⏱ Prazo estimado: <strong>{canal.prazo}</strong>
                  </div>
                </div>

                {/* Próximos passos */}
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#071D41', marginBottom: 8 }}>📋 Próximos passos:</div>
                  <ol style={{ paddingLeft: 20, margin: 0 }}>
                    {canal.acoes.map((acao, i) => (
                      <li key={i} style={{ fontSize: 13, color: '#333', marginBottom: 6, lineHeight: 1.5 }}>{acao}</li>
                    ))}
                  </ol>
                </div>

                <div className="gov-alert gov-alert-info" style={{ marginBottom: 20 }}>
                  <AlertCircle size={14} />
                  <span style={{ fontSize: 12 }}>Canal atribuído para prática operacional. No Portal Único real, o sistema de parametrização da RFB define o canal automaticamente com base em perfil de risco.</span>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <button className="gov-btn gov-btn-primary gov-btn-lg" onClick={closeRegistration}>Ir para Lista de DUIMPs</button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
