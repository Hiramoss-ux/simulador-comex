import React, { useState, useMemo, useCallback } from 'react';
import {
  BookOpen, CheckCircle, XCircle, RotateCcw, ChevronRight,
  Trophy, Target, Zap, Clock, HelpCircle, Filter,
} from 'lucide-react';
import { QUIZZES } from '../data/quizzes';

// ── Metadados de disciplina ─────────────────────────────────────────────────
const DISCIPLINAS = [
  { id: 'regulamentacao', label: 'Regulamentação', cor: '#1351B4', bg: '#E0EDFF' },
  { id: 'aduaneiro',      label: 'Aduaneiro',      cor: '#0C5621', bg: '#DCEFD8' },
  { id: 'cambio',         label: 'Câmbio',         cor: '#7B2D8B', bg: '#F3E6F7' },
  { id: 'logistica',      label: 'Logística',      cor: '#B45309', bg: '#FEF3C7' },
  { id: 'importacao',     label: 'Importação',     cor: '#155E75', bg: '#E0F2FE' },
  { id: 'exportacao',     label: 'Exportação',     cor: '#065F46', bg: '#D1FAE5' },
  { id: 'direito',        label: 'Direito',        cor: '#7F1D1D', bg: '#FEE2E2' },
  { id: 'marketing',      label: 'Marketing',      cor: '#92400E', bg: '#FDE68A' },
];

const NIVEIS = [
  { id: 'basico',        label: 'Básico',        cor: '#0C5621', bg: '#DCEFD8' },
  { id: 'intermediario', label: 'Intermediário', cor: '#B45309', bg: '#FEF3C7' },
  { id: 'avancado',      label: 'Avançado',      cor: '#7F1D1D', bg: '#FEE2E2' },
];

function getDiscMeta(id) {
  return DISCIPLINAS.find(d => d.id === id) || { label: id, cor: '#555', bg: '#F0F0F0' };
}

function getNivelMeta(id) {
  return NIVEIS.find(n => n.id === id) || { label: id, cor: '#555', bg: '#F0F0F0' };
}

// ── Componente principal ────────────────────────────────────────────────────
export default function Quiz() {
  // ── Filtros / configuração ─────────────────────────────────────────────
  const [discFiltro,  setDiscFiltro]  = useState('');
  const [nivelFiltro, setNivelFiltro] = useState('');
  const [started,     setStarted]     = useState(false);

  // ── Estado do quiz em andamento ────────────────────────────────────────
  const [questaoIdx,   setQuestaoIdx]   = useState(0);
  const [respostas,    setRespostas]    = useState([]); // { questaoId, escolhida, correta }[]
  const [selecionada,  setSelecionada]  = useState(null); // índice da opção clicada
  const [mostrarExp,   setMostrarExp]   = useState(false);
  const [finalizado,   setFinalizado]   = useState(false);

  // ── Banco filtrado ─────────────────────────────────────────────────────
  const banco = useMemo(() => {
    return QUIZZES.filter(q => {
      if (discFiltro  && q.disciplina !== discFiltro)  return false;
      if (nivelFiltro && q.nivel      !== nivelFiltro) return false;
      return true;
    });
  }, [discFiltro, nivelFiltro]);

  const questaoAtual = started ? banco[questaoIdx] : null;
  const totalQuestoes = banco.length;
  const acertos = respostas.filter(r => r.correta).length;

  // ── Handlers ─────────────────────────────────────────────────────────
  const iniciar = useCallback(() => {
    if (banco.length === 0) return;
    setQuestaoIdx(0);
    setRespostas([]);
    setSelecionada(null);
    setMostrarExp(false);
    setFinalizado(false);
    setStarted(true);
  }, [banco.length]);

  const reiniciar = useCallback(() => {
    setStarted(false);
    setFinalizado(false);
    setRespostas([]);
    setSelecionada(null);
    setMostrarExp(false);
    setQuestaoIdx(0);
  }, []);

  const selecionarOpcao = useCallback((idx) => {
    if (selecionada !== null) return; // já respondeu
    setSelecionada(idx);
    setMostrarExp(true);
    setRespostas(prev => [
      ...prev,
      { questaoId: questaoAtual.id, escolhida: idx, correta: idx === questaoAtual.correta },
    ]);
  }, [selecionada, questaoAtual]);

  const proxima = useCallback(() => {
    const proximo = questaoIdx + 1;
    if (proximo >= totalQuestoes) {
      setFinalizado(true);
    } else {
      setQuestaoIdx(proximo);
      setSelecionada(null);
      setMostrarExp(false);
    }
  }, [questaoIdx, totalQuestoes]);

  // ── Tela de configuração (antes de iniciar) ────────────────────────────
  if (!started || finalizado) {
    const percentual = finalizado && totalQuestoes > 0
      ? Math.round((acertos / totalQuestoes) * 100)
      : null;

    const notaEmoji = percentual !== null
      ? percentual >= 80 ? '🏆' : percentual >= 60 ? '👍' : '📚'
      : null;

    return (
      <div className="fade-in">
        {/* Cabeçalho */}
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41', display: 'flex', alignItems: 'center', gap: 8 }}>
            <HelpCircle size={20} color="#1351B4" /> Quiz de Comércio Exterior
          </h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
            {QUIZZES.length} questões de múltipla escolha organizadas por disciplina e nível de dificuldade.
          </p>
        </div>

        {/* Resultado final (caso o quiz tenha acabado) */}
        {finalizado && (
          <div className="gov-card" style={{
            marginBottom: 20, padding: 28, textAlign: 'center',
            background: percentual >= 80 ? '#DCEFD8' : percentual >= 60 ? '#FEF3C7' : '#FEE2E2',
            borderLeft: `4px solid ${percentual >= 80 ? '#0C5621' : percentual >= 60 ? '#B45309' : '#7F1D1D'}`,
          }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>{notaEmoji}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#071D41' }}>{acertos}/{totalQuestoes}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: percentual >= 80 ? '#0C5621' : percentual >= 60 ? '#B45309' : '#C0392B', marginBottom: 4 }}>
              {percentual}%
            </div>
            <div style={{ fontSize: 14, color: '#444' }}>
              {percentual >= 80
                ? 'Excelente! Domínio avançado do conteúdo.'
                : percentual >= 60
                  ? 'Bom resultado! Revise os tópicos errados.'
                  : 'Continue estudando — consulte o Glossário para revisar.'}
            </div>

            {/* Detalhamento por disciplina */}
            {respostas.length > 0 && (
              <div style={{ marginTop: 20, textAlign: 'left' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#071D41', marginBottom: 10, textTransform: 'uppercase' }}>Desempenho por disciplina</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {DISCIPLINAS.map(disc => {
                    const questoesDisc = banco.filter(q => q.disciplina === disc.id);
                    if (questoesDisc.length === 0) return null;
                    const acertosDisc = respostas.filter(
                      r => questoesDisc.some(q => q.id === r.questaoId) && r.correta
                    ).length;
                    const pct = Math.round((acertosDisc / questoesDisc.length) * 100);
                    return (
                      <div key={disc.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', padding: '6px 10px', borderRadius: 6 }}>
                        <span style={{ fontSize: 12, color: disc.cor, background: disc.bg, padding: '2px 8px', borderRadius: 4, fontWeight: 600, minWidth: 110 }}>{disc.label}</span>
                        <div style={{ flex: 1, background: '#E8ECF0', borderRadius: 10, height: 8 }}>
                          <div style={{ width: `${pct}%`, background: pct >= 70 ? '#0C5621' : pct >= 50 ? '#B45309' : '#C0392B', height: 8, borderRadius: 10, transition: 'width 0.4s' }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#333', minWidth: 60, textAlign: 'right' }}>{acertosDisc}/{questoesDisc.length} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ marginTop: 20, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="gov-btn gov-btn-primary" onClick={iniciar} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <RotateCcw size={14} /> Refazer quiz
              </button>
              <button className="gov-btn gov-btn-secondary" onClick={reiniciar} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Filter size={14} /> Mudar filtros
              </button>
            </div>
          </div>
        )}

        {/* Filtros */}
        <div className="gov-card" style={{ padding: 20, marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#071D41', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Filter size={14} color="#1351B4" /> Filtrar questões
          </div>

          {/* Disciplinas */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#555', textTransform: 'uppercase', marginBottom: 8 }}>Disciplina</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                onClick={() => setDiscFiltro('')}
                style={{
                  padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  border: discFiltro === '' ? '2px solid #1351B4' : '1px solid #D4D9E0',
                  background: discFiltro === '' ? '#E0EDFF' : '#fff', color: discFiltro === '' ? '#1351B4' : '#555',
                }}
              >
                Todas ({QUIZZES.length})
              </button>
              {DISCIPLINAS.map(d => {
                const count = QUIZZES.filter(q => q.disciplina === d.id).length;
                if (count === 0) return null;
                const ativo = discFiltro === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setDiscFiltro(ativo ? '' : d.id)}
                    style={{
                      padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                      border: ativo ? `2px solid ${d.cor}` : '1px solid #D4D9E0',
                      background: ativo ? d.bg : '#fff', color: ativo ? d.cor : '#555',
                    }}
                  >
                    {d.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nível */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#555', textTransform: 'uppercase', marginBottom: 8 }}>Nível de dificuldade</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                onClick={() => setNivelFiltro('')}
                style={{
                  padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  border: nivelFiltro === '' ? '2px solid #1351B4' : '1px solid #D4D9E0',
                  background: nivelFiltro === '' ? '#E0EDFF' : '#fff', color: nivelFiltro === '' ? '#1351B4' : '#555',
                }}
              >
                Todos os níveis
              </button>
              {NIVEIS.map(n => {
                const count = QUIZZES.filter(q => q.nivel === n.id).length;
                const ativo = nivelFiltro === n.id;
                return (
                  <button
                    key={n.id}
                    onClick={() => setNivelFiltro(ativo ? '' : n.id)}
                    style={{
                      padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                      border: ativo ? `2px solid ${n.cor}` : '1px solid #D4D9E0',
                      background: ativo ? n.bg : '#fff', color: ativo ? n.cor : '#555',
                    }}
                  >
                    {n.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Stats e botão de início */}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
          {[
            { icon: <Target size={18} color="#1351B4" />, label: 'Questões selecionadas', valor: banco.length, bg: '#E0EDFF', cor: '#1351B4' },
            { icon: <Zap size={18} color="#B45309" />, label: 'Disciplinas cobertas', valor: [...new Set(banco.map(q => q.disciplina))].length, bg: '#FEF3C7', cor: '#B45309' },
            { icon: <Clock size={18} color="#0C5621" />, label: 'Tempo estimado', valor: `~${Math.max(1, Math.ceil(banco.length * 1.5))} min`, bg: '#DCEFD8', cor: '#0C5621' },
          ].map((s, i) => (
            <div key={i} className="gov-card" style={{ flex: 1, minWidth: 160, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, background: s.bg, border: 'none' }}>
              {s.icon}
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: s.cor }}>{s.valor}</div>
                <div style={{ fontSize: 11, color: '#555' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          {banco.length === 0 ? (
            <div style={{ color: '#888', fontSize: 14 }}>Nenhuma questão encontrada para a combinação de filtros selecionada.</div>
          ) : (
            <button
              className="gov-btn gov-btn-primary"
              onClick={iniciar}
              style={{ fontSize: 15, padding: '12px 32px', display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <BookOpen size={16} />
              {finalizado ? 'Refazer Quiz' : 'Iniciar Quiz'} ({banco.length} questões)
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── Tela do quiz em andamento ───────────────────────────────────────────
  const disc = getDiscMeta(questaoAtual.disciplina);
  const nivel = getNivelMeta(questaoAtual.nivel);
  const progresso = Math.round(((questaoIdx) / totalQuestoes) * 100);
  const respondeu = selecionada !== null;

  return (
    <div className="fade-in">
      {/* Cabeçalho do quiz */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: disc.cor, background: disc.bg, padding: '3px 10px', borderRadius: 4, fontWeight: 700 }}>{disc.label}</span>
          <span style={{ fontSize: 11, color: nivel.cor, background: nivel.bg, padding: '3px 10px', borderRadius: 4, fontWeight: 600 }}>{nivel.label}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 13, color: '#555', fontWeight: 600 }}>
            Questão <strong style={{ color: '#071D41' }}>{questaoIdx + 1}</strong> de <strong style={{ color: '#071D41' }}>{totalQuestoes}</strong>
          </span>
          <span style={{ fontSize: 13, color: '#0C5621', fontWeight: 700 }}>
            <CheckCircle size={14} style={{ marginRight: 3, verticalAlign: 'middle' }} />{acertos} acerto{acertos !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Barra de progresso */}
      <div style={{ background: '#E8ECF0', borderRadius: 10, height: 8, marginBottom: 20 }}>
        <div style={{
          width: `${progresso}%`, background: '#1351B4', height: 8, borderRadius: 10,
          transition: 'width 0.4s ease',
          minWidth: progresso > 0 ? 8 : 0,
        }} />
      </div>

      {/* Card da questão */}
      <div className="gov-card" style={{ padding: 24, marginBottom: 16 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#071D41', lineHeight: 1.6, marginBottom: 24 }}>
          {questaoIdx + 1}. {questaoAtual.pergunta}
        </div>

        {/* Opções */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {questaoAtual.opcoes.map((opcao, idx) => {
            const isCorreta = idx === questaoAtual.correta;
            const isEscolhida = idx === selecionada;

            let bg = '#FAFAFA';
            let border = '1.5px solid #D4D9E0';
            let color = '#333';
            let cursor = respondeu ? 'default' : 'pointer';

            if (respondeu) {
              if (isCorreta) {
                bg = '#DCEFD8'; border = '2px solid #0C5621'; color = '#0C5621';
              } else if (isEscolhida && !isCorreta) {
                bg = '#FEE2E2'; border = '2px solid #C0392B'; color = '#C0392B';
              }
            } else {
              cursor = 'pointer';
            }

            return (
              <button
                key={idx}
                onClick={() => selecionarOpcao(idx)}
                disabled={respondeu}
                style={{
                  textAlign: 'left', padding: '13px 16px', borderRadius: 8,
                  background: bg, border, color, cursor,
                  display: 'flex', alignItems: 'flex-start', gap: 12,
                  transition: 'all 0.15s ease',
                  fontFamily: 'inherit', fontSize: 14, lineHeight: 1.5,
                }}
                onMouseEnter={e => {
                  if (!respondeu) e.currentTarget.style.background = '#E0EDFF';
                }}
                onMouseLeave={e => {
                  if (!respondeu) e.currentTarget.style.background = '#FAFAFA';
                }}
              >
                <span style={{
                  minWidth: 28, height: 28, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 13, flexShrink: 0, marginTop: 0,
                  background: respondeu
                    ? (isCorreta ? '#0C5621' : (isEscolhida ? '#C0392B' : '#D4D9E0'))
                    : '#D4D9E0',
                  color: respondeu
                    ? ((isCorreta || isEscolhida) ? '#fff' : '#555')
                    : '#555',
                }}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span style={{ flex: 1 }}>{opcao}</span>
                {respondeu && isCorreta && <CheckCircle size={18} color="#0C5621" style={{ flexShrink: 0 }} />}
                {respondeu && isEscolhida && !isCorreta && <XCircle size={18} color="#C0392B" style={{ flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Explicação */}
      {mostrarExp && (
        <div className="gov-card fade-in" style={{
          padding: 20, marginBottom: 16,
          background: selecionada === questaoAtual.correta ? '#DCEFD8' : '#FEF3C7',
          borderLeft: `4px solid ${selecionada === questaoAtual.correta ? '#0C5621' : '#B45309'}`,
        }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#071D41', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            {selecionada === questaoAtual.correta
              ? <><CheckCircle size={15} color="#0C5621" /> Resposta correta!</>
              : <><XCircle size={15} color="#C0392B" /> Resposta incorreta</>}
          </div>
          <p style={{ fontSize: 13, color: '#333', lineHeight: 1.7, margin: 0 }}>
            💡 {questaoAtual.explicacao}
          </p>
        </div>
      )}

      {/* Botão próxima */}
      {respondeu && (
        <div style={{ textAlign: 'right' }}>
          <button
            className="gov-btn gov-btn-primary"
            onClick={proxima}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            {questaoIdx + 1 >= totalQuestoes ? (
              <><Trophy size={15} /> Ver resultado</>
            ) : (
              <>Próxima questão <ChevronRight size={15} /></>
            )}
          </button>
        </div>
      )}

      {/* Botão sair do quiz */}
      <div style={{ marginTop: 24, textAlign: 'center' }}>
        <button
          className="gov-btn gov-btn-secondary gov-btn-sm"
          onClick={reiniciar}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#666' }}
        >
          <RotateCcw size={13} /> Abandonar quiz
        </button>
      </div>
    </div>
  );
}
