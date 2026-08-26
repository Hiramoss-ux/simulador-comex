import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard, FileText, FileInput, Search, Calculator,
  BookOpen, Package, Globe, Building2, ChevronDown, ChevronRight,
  Menu, X, Bell, User, LogOut, HelpCircle, Settings,
  DollarSign, Ship, ShieldAlert, Landmark, Dices, CreditCard, Award
} from 'lucide-react';

// Dashboard fica eager - é a tela inicial e precisa pintar imediatamente.
import Dashboard from './components/Dashboard';

// OperationSwitcher e NextStepCoach são chrome global (renderizam em todas as telas).
import NextStepCoach from './components/NextStepCoach';
import OperationSwitcher from './components/OperationSwitcher';
import ErrorBoundary from './components/ErrorBoundary';
import CommandPalette from './components/CommandPalette';
import ToastManager from './components/ToastManager';
import { generateNotifications } from './services/notificationService';

// AIChat é lazy — maioria dos usuários não abre o chat na primeira interação.
const AIChat = lazy(() => import('./components/AIChat'));

// Demais módulos: lazy. Cada um vira um chunk próprio sob demanda.
const DUEModule           = lazy(() => import('./components/DUEModule'));
const DUIMPModule         = lazy(() => import('./components/DUIMPModule'));
const DIModule            = lazy(() => import('./components/DIModule'));
const NCMConsulta         = lazy(() => import('./components/NCMConsulta'));
const CustoSimulador      = lazy(() => import('./components/CustoSimulador'));
const IncotermRef         = lazy(() => import('./components/IncotermRef'));
const CatalogoProdutos    = lazy(() => import('./components/CatalogoProdutos'));
const EmpresasModule      = lazy(() => import('./components/EmpresasModule'));
const CambioModule        = lazy(() => import('./components/CambioModule'));
const LogisticaModule     = lazy(() => import('./components/LogisticaModule'));
const LPCOModule          = lazy(() => import('./components/LPCOModule'));
const SiscargaModule      = lazy(() => import('./components/SiscargaModule'));
const LIModule            = lazy(() => import('./components/LIModule'));
const RegimesComplianceModule = lazy(() => import('./components/RegimesComplianceModule'));
const ExigenciasFiscaisModule = lazy(() => import('./components/ExigenciasFiscaisModule'));
const FinanceiroModule    = lazy(() => import('./components/FinanceiroModule'));
const CenariosModule      = lazy(() => import('./components/CenariosModule'));
const OperationTimeline   = lazy(() => import('./components/OperationTimeline'));
const NotaFiscalModule    = lazy(() => import('./components/NotaFiscalModule'));
const ProformaModule      = lazy(() => import('./components/ProformaModule'));
const PurchaseOrderModule = lazy(() => import('./components/PurchaseOrderModule'));
const CartaCreditoModule  = lazy(() => import('./components/CartaCreditoModule'));
const Glossario           = lazy(() => import('./components/Glossario'));
const Quiz                = lazy(() => import('./components/Quiz'));
const EstudosCaso         = lazy(() => import('./components/EstudosCaso'));
const LinhaTempoLegislativa = lazy(() => import('./components/LinhaTempoLegislativa'));
const ModoTreinamentoGuiado = lazy(() => import('./components/ModoTreinamentoGuiado'));
const InstrucaoAduaneiraModule = lazy(() => import('./components/InstrucaoAduaneiraModule'));
const CertificadoOrigemModule = lazy(() => import('./components/CertificadoOrigemModule'));
const OMCRegulacaoModule  = lazy(() => import('./components/OMCRegulacaoModule'));
const MarketingInternacionalModule = lazy(() => import('./components/MarketingInternacionalModule'));
const NegociacaoInternacionalModule = lazy(() => import('./components/NegociacaoInternacionalModule'));
const DireitoInternacionalModule = lazy(() => import('./components/DireitoInternacionalModule'));
const DossiesOperacionaisModule = lazy(() => import('./components/DossiesOperacionaisModule'));

import { useOperation } from './context/OperationContext';
import { buildOperationContext } from './services/aiService';
import { MENU_STRUCTURE, MODULE_DEFINITIONS } from './navigation/appNavigation';
import { auditOperation } from './services/operationAuditService';

// Fallback exibido enquanto o chunk do módulo carrega.
function ModuleFallback() {
  return (
    <div className="fade-in" role="status" aria-live="polite" style={{ padding: '40px 20px', textAlign: 'center' }}>
      <div style={{
        display: 'inline-block', width: 32, height: 32, border: '3px solid #E0EDFF',
        borderTopColor: '#1351B4', borderRadius: '50%', animation: 'spin 0.8s linear infinite',
      }} />
      <div style={{ marginTop: 12, fontSize: 13, color: '#555' }}>Carregando módulo…</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

const MODULE_COMPONENTS = {
  dashboard: { icon: LayoutDashboard, component: Dashboard },
  empresas: { icon: Building2, component: EmpresasModule },
  cenarios: { icon: Dices, component: CenariosModule },
  timeline: { icon: Globe, component: OperationTimeline },
  proforma: { icon: FileText, component: ProformaModule },
  purchaseOrder: { icon: FileText, component: PurchaseOrderModule },
  cartaCredito: { icon: CreditCard, component: CartaCreditoModule },
  notaFiscal: { icon: FileText, component: NotaFiscalModule },
  certificadoOrigem: { icon: Award, component: CertificadoOrigemModule },
  due: { icon: FileText, component: DUEModule },
  duimp: { icon: FileInput, component: DUIMPModule },
  di: { icon: FileInput, component: DIModule },
  li: { icon: ShieldAlert, component: LIModule },
  lpco: { icon: ShieldAlert, component: LPCOModule },
  siscarga: { icon: Ship, component: SiscargaModule },
  regimesCompliance: { icon: ShieldAlert, component: RegimesComplianceModule },
  exigenciasFiscais: { icon: ShieldAlert, component: ExigenciasFiscaisModule },
  logistica: { icon: Ship, component: LogisticaModule },
  cambio: { icon: DollarSign, component: CambioModule },
  financeiro: { icon: Landmark, component: FinanceiroModule },
  catalogo: { icon: Package, component: CatalogoProdutos },
  ncm: { icon: Search, component: NCMConsulta },
  custos: { icon: Calculator, component: CustoSimulador },
  incoterms: { icon: BookOpen, component: IncotermRef },
  estudosCaso: { icon: BookOpen, component: EstudosCaso },
  linhaTempoLegislativa: { icon: BookOpen, component: LinhaTempoLegislativa },
  omcRegulacao: { icon: Globe, component: OMCRegulacaoModule },
  marketingInternacional: { icon: Globe, component: MarketingInternacionalModule },
  negociacaoInternacional: { icon: Globe, component: NegociacaoInternacionalModule },
  direitoInternacional: { icon: ShieldAlert, component: DireitoInternacionalModule },
  dossiesOperacionais: { icon: FileText, component: DossiesOperacionaisModule },
  treinamentoGuiado: { icon: BookOpen, component: ModoTreinamentoGuiado },
  instrucaoAduaneira: { icon: BookOpen, component: InstrucaoAduaneiraModule },
  glossario: { icon: BookOpen, component: Glossario },
  quiz: { icon: HelpCircle, component: Quiz },
};

const MENU_GROUP_ICONS = {
  BookOpen,
  Calculator,
  Dices,
  FileText,
  ShieldAlert,
};

const MODULES = Object.fromEntries(
  Object.entries(MODULE_DEFINITIONS).map(([key, definition]) => [
    key,
    { ...definition, ...MODULE_COMPONENTS[key] },
  ])
);

const OPERATION_TYPE_LABELS = {
  EXPORTACAO: 'Exportação',
  IMPORTACAO: 'Importação',
};

function isMobileViewport() {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;
}

function OperationContextBar({ operation }) {
  if (!operation) return null;

  const companyBR = operation.empresaBR?.razaoSocial || 'Empresa BR não definida';
  const companyExterior = operation.empresaExterior?.nome || 'Sem contraparte exterior';

  return (
    <div className="operation-context-bar">
      <div className="operation-context-primary">
        <span className="operation-context-kicker">Operação em edição</span>
        <strong>{operation.id}</strong>
        <span className={`operation-context-type ${operation.tipo === 'EXPORTACAO' ? 'exportacao' : 'importacao'}`}>
          {OPERATION_TYPE_LABELS[operation.tipo] || operation.tipo}
        </span>
        <span className="operation-context-status">{operation.status}</span>
      </div>
      <div className="operation-context-summary">
        <span>{companyBR}</span>
        <span>→</span>
        <span>{companyExterior}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(() => !isMobileViewport());
  const mainContentRef = useRef(null);
  const userMenuRef = useRef(null);
  const notifMenuRef = useRef(null);
  const [expandedGroups, setExpandedGroups] = useState({
    aprender: true,
    simular: true,
    documentos: false,
    bancada: false,
    avancado: false,
  });
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Close dropdowns on click-outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (showUserMenu && userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
      if (showNotifications && notifMenuRef.current && !notifMenuRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserMenu, showNotifications]);

  const {
    activeOperation,
    activeEmpresa,
    activeEmpresaExterior,
    setActiveEmpresa,
    setActiveEmpresaExterior,
    saveDocument,
    addOperationEvent,
    updateFinanceiro,
    ensureOperationType,
    createOperation,
  } = useOperation();

  const toggleGroup = useCallback((key) => {
    setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // Módulos que só existem de um lado da operação puxam o contexto para esse
  // lado. O LPCO precisa estar aqui: seus modelos são todos de importação
  // (numeração "I", manual Visão Importador). Sem isso, deferir um LPCO e ir
  // para a carga criava uma segunda operação e deixava a anuência órfã —
  // a cadeia do despacho na DUIMP nunca enxergava o LPCO.
  const MODULOS_IMPORTACAO = ['duimp', 'li', 'di', 'siscarga', 'lpco'];

  const navigateTo = useCallback((key) => {
    if (key === 'due') {
      ensureOperationType('EXPORTACAO');
    }
    if (MODULOS_IMPORTACAO.includes(key)) {
      ensureOperationType('IMPORTACAO');
    }

    setActiveModule(key);
    setShowUserMenu(false);
    setShowNotifications(false);
    if (isMobileViewport()) {
      setSidebarOpen(false);
    }
  }, [ensureOperationType]);

  const activeModuleLabel = MODULES[activeModule]?.label || 'Visão Geral';
  const ActiveComponent = MODULES[activeModule]?.component || Dashboard;

  const sharedModuleProps = useMemo(() => ({
    navigateTo,
    activeEmpresa,
    activeEmpresaExterior,
    activeOperation,
    setActiveEmpresa,
    setActiveEmpresaExterior,
    saveDocument,
    addOperationEvent,
    updateFinanceiro,
    createOperation,
    ensureOperationType,
  }), [
    activeEmpresa,
    activeEmpresaExterior,
    activeOperation,
    addOperationEvent,
    createOperation,
    ensureOperationType,
    navigateTo,
    saveDocument,
    setActiveEmpresa,
    setActiveEmpresaExterior,
    updateFinanceiro,
  ]);

  const aiOperationContext = useMemo(() => {
    return buildOperationContext(activeOperation, activeModuleLabel);
  }, [activeModuleLabel, activeOperation]);

  const dynamicNotifications = useMemo(() => {
    return generateNotifications(activeOperation);
  }, [activeOperation]);

  const notifBadgeCount = dynamicNotifications.filter(n => n.unread).length;

  const operationProgress = useMemo(() => {
    if (!activeOperation) return 0;
    return auditOperation(activeOperation).score;
  }, [activeOperation]);

  useEffect(() => {
    mainContentRef.current?.focus({ preventScroll: true });
  }, [activeModule]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)');
    const syncSidebar = () => {
      setSidebarOpen(!media.matches);
    };

    syncSidebar();
    media.addEventListener('change', syncSidebar);
    return () => media.removeEventListener('change', syncSidebar);
  }, []);

  return (
    <div className="app-root">
      <a className="skip-link" href="#conteudo-principal">Pular para o conteúdo principal</a>
      <div className="gov-topbar" role="region" aria-label="Barra superior Gov.br">
        <div className="gov-topbar-inner">
          <div className="gov-topbar-left">
            <div className="gov-flag-stripe">
              <span className="stripe-green"></span>
              <span className="stripe-yellow"></span>
            </div>
            <span className="gov-topbar-text">Governo Federal</span>
          </div>
          <div className="gov-topbar-right">
            <span className="gov-topbar-link">Órgãos do Governo</span>
            <span className="gov-topbar-link">Acesso à Informação</span>
            <span className="gov-topbar-link">Legislação</span>
          </div>
        </div>
      </div>

      <header className="main-header" role="banner">
        <div className="main-header-inner">
          <div className="header-left">
            <button
              type="button"
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(prev => !prev)}
              title={sidebarOpen ? 'Recolher menu' : 'Expandir menu'}
              aria-label={sidebarOpen ? 'Recolher menu lateral' : 'Expandir menu lateral'}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="header-logo">
              <div className="logo-icon">
                <Globe size={28} />
              </div>
              <div className="logo-text">
                <h1>Portal Único Siscomex</h1>
                <span className="logo-subtitle">SIMULADOR — Ambiente de Treinamento</span>
              </div>
            </div>
          </div>

          <div className="header-right">
            <div className="header-env-badge">TREINAMENTO</div>
            {activeOperation && (
              <div className="header-env-badge" style={{ background: 'rgba(255,255,255,0.15)', fontSize: 10 }}>
                {operationProgress}%
              </div>
            )}

            <div ref={notifMenuRef} style={{ position: 'relative' }}>
              <div className="header-icon-btn-group">
                <button
                  type="button"
                  className="header-icon-btn"
                  onClick={() => setShowNotifications(prev => !prev)}
                  title="Notificações"
                  aria-label="Abrir notificações"
                  aria-haspopup="true"
                  aria-expanded={showNotifications}
                >
                  <Bell size={18} />
                  {notifBadgeCount > 0 && <span className="notif-badge">{notifBadgeCount}</span>}
                </button>
                <button type="button" className="header-icon-btn" title="Ajuda" aria-label="Abrir ajuda">
                  <HelpCircle size={18} />
                </button>
              </div>

              {showNotifications && (
                <div className="notif-dropdown slide-down">
                  <div className="notif-dropdown-header">Notificações</div>
                  {dynamicNotifications.map(notif => (
                    <div
                      key={notif.id}
                      className={`notif-item ${notif.unread ? 'unread' : ''}`}
                      role={notif.module ? 'button' : undefined}
                      tabIndex={notif.module ? 0 : undefined}
                      onClick={() => { if (notif.module) { navigateTo(notif.module); setShowNotifications(false); } }}
                      onKeyDown={e => { if (e.key === 'Enter' && notif.module) { navigateTo(notif.module); setShowNotifications(false); } }}
                      style={notif.module ? { cursor: 'pointer' } : undefined}
                    >
                      {notif.unread && <span className="notif-dot"></span>}
                      <div>
                        <strong>{notif.title}</strong>
                        <p>{notif.message}</p>
                        <span className="notif-time">{notif.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div ref={userMenuRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className="header-user-area"
              onClick={() => setShowUserMenu(prev => !prev)}
              aria-label="Abrir menu do operador"
              aria-haspopup="true"
              aria-expanded={showUserMenu}
            >
              <div className="user-avatar">
                <User size={16} />
              </div>
              <div className="user-info">
                <span className="user-name">Operador Treinamento</span>
                <span className="user-cpf">CPF: ***.456.789-**</span>
              </div>
              <ChevronDown size={14} />
            </button>

            {showUserMenu && (
              <div className="user-dropdown slide-down">
                <div className="user-dropdown-item">
                  <User size={14} /> <span>Meu Perfil</span>
                </div>
                <div className="user-dropdown-item">
                  <Settings size={14} /> <span>Configurações</span>
                </div>
                <div className="user-dropdown-divider"></div>
                <div className="user-dropdown-item logout">
                  <LogOut size={14} /> <span>Sair</span>
                </div>
              </div>
            )}
            </div>

          </div>
        </div>
        {activeOperation && (
          <div className="header-progress-bar" title={`Operação ${operationProgress}% concluída`}>
            <div
              className="header-progress-fill"
              role="progressbar"
              aria-valuenow={operationProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              style={{
                width: `${operationProgress}%`,
                background: operationProgress >= 85 ? '#4ADE80' : operationProgress >= 50 ? '#60A5FA' : '#FBBF24',
              }}
            />
          </div>
        )}
      </header>

      <div className="app-body">
        <aside className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'}`} aria-label="Menu lateral">
          <nav className="sidebar-nav" aria-label="Jornadas e módulos do simulador">
            <OperationSwitcher collapsed={!sidebarOpen} />
            <div className="sidebar-section-title" id="sidebar-jornadas-title">JORNADAS</div>

            {MENU_STRUCTURE.map(item => {
              if (item.type === 'group') {
                const IconComp = MENU_GROUP_ICONS[item.icon] || BookOpen;
                const isExpanded = expandedGroups[item.key];
                const hasActiveChild = item.children.some(child => child.key === activeModule);

                return (
                  <div key={item.key} className="sidebar-group">
                    <button
                      type="button"
                      className={`sidebar-group-btn ${hasActiveChild ? 'active-parent' : ''}`}
                      onClick={() => toggleGroup(item.key)}
                      aria-expanded={isExpanded}
                      aria-controls={`sidebar-group-${item.key}`}
                      aria-label={`${isExpanded ? 'Recolher' : 'Expandir'} grupo ${item.label}`}
                    >
                      <IconComp size={18} />
                      {sidebarOpen && (
                        <>
                          <span>{item.label}</span>
                          {isExpanded
                            ? <ChevronDown size={14} className="chevron" />
                            : <ChevronRight size={14} className="chevron" />}
                        </>
                      )}
                    </button>

                    {isExpanded && sidebarOpen && (
                      <div className="sidebar-group-children" id={`sidebar-group-${item.key}`}>
                        {item.children.map(child => {
                          const module = MODULES[child.key];
                          const ChildIcon = module.icon;

                          return (
                            <button
                              type="button"
                              key={child.key}
                              className={`sidebar-item child ${activeModule === child.key ? 'active' : ''}`}
                              onClick={() => navigateTo(child.key)}
                              aria-current={activeModule === child.key ? 'page' : undefined}
                            >
                              <ChildIcon size={16} />
                              <span>{module.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const module = MODULES[item.key];
              const ItemIcon = module.icon;

              return (
                <button
                  type="button"
                  key={item.key}
                  className={`sidebar-item ${activeModule === item.key ? 'active' : ''}`}
                  onClick={() => navigateTo(item.key)}
                  aria-current={activeModule === item.key ? 'page' : undefined}
                >
                  <ItemIcon size={18} />
                  {sidebarOpen && <span>{module.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            {sidebarOpen && (
              <div className="sidebar-footer-text">
                <span>Versão 3.2.1</span>
                <span>Ambiente de Treinamento</span>
              </div>
            )}
          </div>
        </aside>

        <main
          id="conteudo-principal"
          className="main-content"
          ref={mainContentRef}
          tabIndex={-1}
          aria-labelledby="module-title"
        >
          <div className="sr-only" role="status" aria-live="polite">
            Módulo atual: {activeModuleLabel}
          </div>
          <nav className="breadcrumb-bar" aria-label="Caminho de navegação">
            <button type="button" className="breadcrumb-item" onClick={() => navigateTo('dashboard')}>
              Portal Único
            </button>
            <span className="breadcrumb-sep">/</span>
            {MODULES[activeModule]?.parent && (
              <>
                <span className="breadcrumb-item">
                  {MODULES[activeModule].parent === 'exportacao' ? 'Exportação' : 'Importação'}
                </span>
                <span className="breadcrumb-sep">/</span>
              </>
            )}
            <span className="breadcrumb-current" aria-current="page">{activeModuleLabel}</span>
          </nav>

          <div className="module-content">
            <h2 id="module-title" className="sr-only">{activeModuleLabel}</h2>
            <NextStepCoach
              activeModule={activeModule}
              activeModuleLabel={activeModuleLabel}
              activeOperation={activeOperation}
              navigateTo={navigateTo}
            />
            <OperationContextBar operation={activeOperation} />
            <ErrorBoundary key={activeModule}>
              <Suspense fallback={<ModuleFallback />}>
                <ActiveComponent {...sharedModuleProps} />
              </Suspense>
            </ErrorBoundary>
          </div>

          <footer className="main-footer">
            <div className="footer-inner">
              <div className="footer-left">
                <strong>SIMULADOR COMEX</strong> — Ambiente de Prática Profissional
              </div>
              <div className="footer-right">
                <span>Ambiente de prática para estudar fluxos, documentos e decisões antes dos sistemas oficiais.</span>
              </div>
            </div>
          </footer>
        </main>
      </div>

      <Suspense fallback={null}>
        <AIChat operationContext={aiOperationContext} activeOperation={activeOperation} onNavigate={navigateTo} />
      </Suspense>
      <CommandPalette onNavigate={navigateTo} />
      <ToastManager />
    </div>
  );
}
