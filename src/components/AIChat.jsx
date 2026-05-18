import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, User, ChevronDown, Loader2, WifiOff, Wifi } from 'lucide-react';
import DOMPurify from 'dompurify';
import { PERSONAS, WELCOME_MESSAGES } from '../data/aiPrompts';
import { chatWithAI, checkOllamaStatus } from '../services/aiService';
import { buildFiscalRequirementDraft } from '../utils/fiscalAnalysis';

function detectSuggestedActions(text) {
  const normalized = (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const asksForInvoice = /(nf-e|nfe|nota fiscal|\bnf\b|danfe)/.test(normalized);
  const asksToCreate = /(elabor|emit|ger|cri|preench|fazer|mont|abrir|acessar)/.test(normalized);
  const asksFiscalRequirement = /(exigencia fiscal|exigencia|intimacao|conferencia aduaneira|canal amarelo|canal vermelho|canal cinza|auditoria fiscal)/.test(normalized);

  if (asksForInvoice && asksToCreate) {
    return [{
      id: 'open-nfe',
      label: 'Abrir modulo NF-e',
      module: 'notaFiscal',
      description: 'Preencher a nota fiscal com os dados da operacao ativa.',
    }];
  }

  if (asksFiscalRequirement) {
    return [
      {
        id: 'open-duimp',
        label: 'Abrir DUIMP',
        module: 'duimp',
        description: 'Conferir canal, itens, valores e dados da declaracao.',
      },
      {
        id: 'open-li',
        label: 'Abrir LI',
        module: 'li',
        description: 'Verificar licenciamento, anuente e exigencias pendentes.',
      },
      {
        id: 'open-regimes',
        label: 'Abrir Regimes',
        module: 'regimesCompliance',
        description: 'Revisar riscos de regimes especiais, OEA e RADAR.',
      },
    ];
  }

  return [];
}

function isFiscalRequirementRequest(text) {
  const normalized = (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  return /(exigencia|intimacao|conferencia|auditoria|canal|fiscal)/.test(normalized)
    && /(gerar|formular|criar|analise|analisar|conferir|revisar)/.test(normalized);
}

export default function AIChat({ operationContext, activeOperation, onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activePersona, setActivePersona] = useState('mentor');
  const [showPersonaSelector, setShowPersonaSelector] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [ollamaStatus, setOllamaStatus] = useState({ online: false, models: [] });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Check Ollama status on mount and periodically
  useEffect(() => {
    checkOllamaStatus().then(setOllamaStatus);
    const interval = setInterval(() => {
      checkOllamaStatus().then(setOllamaStatus);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  // Reset conversation when persona changes
  const changePersona = (key) => {
    setActivePersona(key);
    setMessages([{
      role: 'assistant',
      content: WELCOME_MESSAGES[key],
      persona: key,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }]);
    setShowPersonaSelector(false);
  };

  // Initialize with welcome message — intentionally run once on mount only
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (messages.length === 0) {
      changePersona(activePersona);
    }
  }, []);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg = {
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Build message history for the API (only role + content)
    const apiMessages = [...messages, userMsg]
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const result = await chatWithAI(activePersona, apiMessages, operationContext || '');
      const shouldDraftFiscalRequirement = activePersona === 'fiscal' && isFiscalRequirementRequest(text);
      const localFiscalDraft = shouldDraftFiscalRequirement
        ? buildFiscalRequirementDraft(activeOperation)
        : null;
      const responseMessage = localFiscalDraft
        ? `${localFiscalDraft.message}\n\n---\n\n${result.success ? result.message : 'Observação: a exigência acima foi gerada pelo analisador fiscal do simulador.'}`
        : result.message;
      const suggestedActions = detectSuggestedActions(`${text}\n${responseMessage || ''}`);
      
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: responseMessage,
        persona: activePersona,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        success: result.success,
        actions: suggestedActions,
      }]);
    } catch (err) {
      const suggestedActions = detectSuggestedActions(text);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ Erro inesperado: ' + err.message,
        persona: activePersona,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        success: false,
        actions: suggestedActions,
      }]);
    }

    setIsLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const persona = PERSONAS[activePersona];
  const personaKeys = Object.keys(PERSONAS).filter(k => k !== 'cenarios');

  // Simple markdown-like rendering (bold, code, lists)
  const renderContent = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
      // Bold
      let processed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Inline code
      processed = processed.replace(/`(.*?)`/g, '<code style="background:#E8EDF2;padding:1px 4px;border-radius:3px;font-size:12px">$1</code>');
      
      const sanitizeHtml = (html) => ({ __html: DOMPurify.sanitize(html) });

      // Bullet
      if (processed.startsWith('- ') || processed.startsWith('• ')) {
        return <div key={i} style={{ paddingLeft: 12, position: 'relative', marginBottom: 2 }}><span style={{ position: 'absolute', left: 0 }}>•</span> <span dangerouslySetInnerHTML={sanitizeHtml(processed.slice(2))} /></div>;
      }
      // Numbered
      const numMatch = processed.match(/^(\d+)\.\s/);
      if (numMatch) {
        return <div key={i} style={{ paddingLeft: 16, position: 'relative', marginBottom: 2 }}><span style={{ position: 'absolute', left: 0, fontWeight: 600 }}>{numMatch[1]}.</span> <span dangerouslySetInnerHTML={sanitizeHtml(processed.slice(numMatch[0].length))} /></div>;
      }
      // Empty line
      if (!processed.trim()) return <div key={i} style={{ height: 6 }} />;
      // Normal
      return <div key={i} style={{ marginBottom: 2 }} dangerouslySetInnerHTML={sanitizeHtml(processed)} />;
    });
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, #1351B4, #071D41)',
            color: 'white', border: 'none', cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(19,81,180,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(19,81,180,0.5)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(19,81,180,0.4)'; }}
          title="Assistente IA"
        >
          <Bot size={28} />
          <span style={{
            position: 'absolute', top: -2, right: -2,
            width: 16, height: 16, borderRadius: '50%',
            background: ollamaStatus.online ? '#168821' : '#E52207',
            border: '2px solid white',
          }} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          width: 420, height: 560,
          background: 'white', borderRadius: 16,
          boxShadow: '0 8px 48px rgba(0,0,0,0.2)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideUp 0.3s ease',
        }}>
          {/* Header */}
          <div style={{
            background: `linear-gradient(135deg, ${persona.cor}, #071D41)`,
            padding: '12px 16px',
            color: 'white',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ fontSize: 28 }}>{persona.avatar}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{persona.nome}</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>{persona.cargo}</div>
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => setShowPersonaSelector(!showPersonaSelector)}
                style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', fontSize: 11 }}>
                Trocar <ChevronDown size={12} />
              </button>
              <button onClick={() => setIsOpen(false)}
                style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', borderRadius: 6, padding: '4px 8px', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Persona Selector Dropdown */}
          {showPersonaSelector && (
            <div style={{
              background: 'white', borderBottom: '1px solid #eee',
              padding: 8,
            }}>
              {personaKeys.map(key => {
                const p = PERSONAS[key];
                const isActive = key === activePersona;
                return (
                  <button key={key} onClick={() => changePersona(key)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      width: '100%', padding: '8px 12px', border: 'none',
                      background: isActive ? '#E0EDFF' : 'transparent',
                      borderRadius: 8, cursor: 'pointer', textAlign: 'left',
                      fontSize: 13,
                    }}>
                    <span style={{ fontSize: 20 }}>{p.avatar}</span>
                    <div>
                      <div style={{ fontWeight: 600, color: '#071D41' }}>{p.nome}</div>
                      <div style={{ fontSize: 11, color: '#888' }}>{p.descricao}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Status Bar */}
          <div style={{
            padding: '4px 16px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 6,
            background: ollamaStatus.online ? '#E6F4EA' : '#E0EDFF',
            color: ollamaStatus.online ? '#168821' : '#1351B4',
          }}>
            {ollamaStatus.online ? <Wifi size={12} /> : <WifiOff size={12} />}
            {ollamaStatus.online ? 'IA local conectada' : 'Modo simulador ativo'}
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '12px 16px',
            display: 'flex', flexDirection: 'column', gap: 12,
            background: '#F8FAFB',
          }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display: 'flex', flexDirection: 'column',
                alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  maxWidth: '85%', padding: '10px 14px',
                  borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  background: msg.role === 'user' ? '#1351B4' : 'white',
                  color: msg.role === 'user' ? 'white' : '#333',
                  fontSize: 13, lineHeight: 1.5,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                }}>
                  {msg.role === 'assistant' && (
                    <div style={{ fontSize: 11, fontWeight: 600, color: persona.cor, marginBottom: 4 }}>
                      {persona.avatar} {persona.nome}
                    </div>
                  )}
                  <div>{renderContent(msg.content)}</div>
                  {msg.role === 'assistant' && Array.isArray(msg.actions) && msg.actions.length > 0 && (
                    <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>
                      {msg.actions.map(action => (
                        <button
                          key={action.id}
                          type="button"
                          onClick={() => onNavigate?.(action.module)}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: 2,
                            padding: '8px 10px',
                            borderRadius: 10,
                            border: `1px solid ${persona.cor}`,
                            background: '#F8FAFB',
                            color: persona.cor,
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <strong style={{ fontSize: 12 }}>{action.label}</strong>
                          <span style={{ fontSize: 11, color: '#555' }}>{action.description}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ fontSize: 10, color: '#AAA', marginTop: 2, padding: '0 4px' }}>
                  {msg.timestamp}
                </div>
              </div>
            ))}
            {isLoading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', background: 'white', borderRadius: 14, width: 'fit-content', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} color={persona.cor} />
                <span style={{ fontSize: 13, color: '#888' }}>Digitando...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          <div style={{
            padding: '6px 12px', display: 'flex', gap: 6,
            overflowX: 'auto', borderTop: '1px solid #eee', background: 'white',
          }}>
            {activePersona === 'despachante' && (
              <>
                <QuickBtn text="Revisar minha DU-E" onClick={() => { setInput('Revise os dados da minha declaração atual e aponte erros ou melhorias.'); }} />
                <QuickBtn text="Elaborar NF-e" onClick={() => { setInput('Elabore uma NF-e para a minha operacao atual e me leve ao modulo correto.'); }} />
                <QuickBtn text="Qual NCM usar?" onClick={() => { setInput('Me ajude a classificar uma mercadoria na NCM correta.'); }} />
              </>
            )}
            {activePersona === 'fiscal' && (
              <>
                <QuickBtn text="Conferir declaração" onClick={() => { setInput('Analise minha declaração como conferência aduaneira.'); }} />
                <QuickBtn text="Gerar exigência" onClick={() => { setInput('Formule uma exigência fiscal baseada na minha operação.'); }} />
              </>
            )}
            {activePersona === 'mentor' && (
              <>
                <QuickBtn text="Gerar exercício" onClick={() => { setInput('Crie um exercício prático de comércio exterior para eu treinar.'); }} />
                <QuickBtn text="Elaborar NF-e" onClick={() => { setInput('Elabore uma NF-e para a minha operacao atual e me leve ao modulo correto.'); }} />
                <QuickBtn text="Explicar conceito" onClick={() => { setInput('Explique como funciona o regime de Drawback.'); }} />
                <QuickBtn text="Quiz COMEX" onClick={() => { setInput('Faça 3 perguntas de múltipla escolha sobre comércio exterior.'); }} />
              </>
            )}
            {activePersona === 'fornecedor' && (
              <>
                <QuickBtn text="Pedir cotação" onClick={() => { setInput('I need a quotation for 5000 units of electronic components.'); }} />
                <QuickBtn text="Negociar preço" onClick={() => { setInput('The price is too high. Can we negotiate a better deal?'); }} />
              </>
            )}
          </div>

          {/* Input */}
          <div style={{
            padding: '10px 12px', borderTop: '1px solid #eee',
            display: 'flex', gap: 8, background: 'white',
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua mensagem..."
              rows={1}
              style={{
                flex: 1, resize: 'none', border: '1px solid #D4D9E0',
                borderRadius: 10, padding: '8px 12px', fontSize: 13,
                fontFamily: 'Inter, sans-serif', outline: 'none',
                maxHeight: 80, overflowY: 'auto',
              }}
              onFocus={e => e.target.style.borderColor = '#1351B4'}
              onBlur={e => e.target.style.borderColor = '#D4D9E0'}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: input.trim() && !isLoading ? '#1351B4' : '#D4D9E0',
                border: 'none', color: 'white', cursor: input.trim() && !isLoading ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background 0.2s',
              }}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}

function QuickBtn({ text, onClick }) {
  return (
    <button onClick={onClick} style={{
      whiteSpace: 'nowrap', padding: '4px 10px',
      fontSize: 11, border: '1px solid #D4D9E0', borderRadius: 16,
      background: 'white', cursor: 'pointer', color: '#555',
      transition: 'all 0.2s',
    }}
    onMouseEnter={e => { e.currentTarget.style.background = '#E0EDFF'; e.currentTarget.style.borderColor = '#1351B4'; e.currentTarget.style.color = '#1351B4'; }}
    onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#D4D9E0'; e.currentTarget.style.color = '#555'; }}>
      {text}
    </button>
  );
}
