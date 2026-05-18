import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Compass, RefreshCw, Sparkles } from 'lucide-react';
import { STORAGE_EVENTS, STORAGE_KEYS } from '../constants/storage';
import {
  buildChecklist,
  buildRecommendation,
  countApprovedLessons,
  readJsonStorage,
} from '../services/nextStepCoachService';

export default function NextStepCoach({ activeModule, activeModuleLabel, activeOperation, navigateTo }) {
  const [refreshTick, setRefreshTick] = useState(0);

  const refresh = useCallback(() => {
    setRefreshTick(tick => tick + 1);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleRefresh = () => refresh();
    window.addEventListener('storage', handleRefresh);
    window.addEventListener('focus', handleRefresh);
    window.addEventListener(STORAGE_EVENTS.TRAINING_PROGRESS, handleRefresh);
    window.addEventListener(STORAGE_EVENTS.EVALUATIONS, handleRefresh);

    return () => {
      window.removeEventListener('storage', handleRefresh);
      window.removeEventListener('focus', handleRefresh);
      window.removeEventListener(STORAGE_EVENTS.TRAINING_PROGRESS, handleRefresh);
      window.removeEventListener(STORAGE_EVENTS.EVALUATIONS, handleRefresh);
    };
  }, [refresh]);

  const trainingState = useMemo(() => {
    return readJsonStorage(STORAGE_KEYS.TREINAMENTO_GUIADO, {
      completed: {},
      profile: '',
      gateMode: 'livre',
      aulaZeroDone: false,
    });
  }, [refreshTick, activeModule]);

  const approvedLessons = useMemo(() => {
    const avaliacoes = readJsonStorage(STORAGE_KEYS.AVALIACOES, {});
    return countApprovedLessons(avaliacoes);
  }, [refreshTick, activeModule]);

  const recommendation = useMemo(() => {
    return buildRecommendation({ activeModule, activeOperation, trainingState, approvedLessons });
  }, [activeModule, activeOperation, approvedLessons, trainingState]);

  const checklist = useMemo(() => {
    return buildChecklist({ activeOperation, trainingState, approvedLessons });
  }, [activeOperation, approvedLessons, trainingState]);

  const handleNavigate = () => {
    navigateTo?.(recommendation.action);
  };

  return (
    <section className="next-step-coach" aria-label="Próximo passo recomendado">
      <div className="next-step-orb">
        <Sparkles size={22} />
      </div>

      <div className="next-step-copy">
        <span className="next-step-kicker">
          <Compass size={14} /> Próximo passo recomendado
        </span>
        <h2>{recommendation.title}</h2>
        <p>{recommendation.body}</p>
        <div className="next-step-context">
          <span>{recommendation.tag}</span>
          <span>{activeModuleLabel || 'Módulo atual'}</span>
          {recommendation.why && <span>{recommendation.why}</span>}
        </div>
      </div>

      <div className="next-step-actions">
        <button type="button" className="gov-btn gov-btn-primary" onClick={handleNavigate}>
          {recommendation.actionLabel} <ArrowRight size={14} />
        </button>
        <button type="button" className="next-step-refresh" onClick={refresh} title="Atualizar orientação">
          <RefreshCw size={14} />
        </button>
      </div>

      <div className="next-step-checklist" aria-label="Mapa de avanço">
        {checklist.map(item => (
          <span key={item.label} className={item.done ? 'done' : ''}>
            {item.done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
            {item.label}
          </span>
        ))}
      </div>
    </section>
  );
}
