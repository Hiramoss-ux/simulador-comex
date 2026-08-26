import React from 'react';
import { AlertTriangle, Info, Sparkles } from 'lucide-react';
import { resumirRiscos } from '../services/scenarioRiskService';

/**
 * Torna visível a ligação entre o cenário e o que aconteceu no módulo.
 *
 * Sem isto, a exigência que o cenário abriu e o bloqueio que ele aplicou
 * pareceriam comportamento aleatório do simulador. Aqui o usuário lê o risco,
 * o efeito e o caminho de saída.
 */
export default function PainelRiscosCenario({ activeOperation, compacto = false }) {
  const { aduaneiros, naoAduaneiros, total } = resumirRiscos(activeOperation);

  if (total === 0) return null;

  return (
    <div className="gov-card" style={{ padding: 16, marginBottom: 16, borderLeft: '3px solid #6F42C1' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <Sparkles size={15} style={{ color: '#6F42C1' }} />
        <strong style={{ fontSize: 13, color: '#071D41' }}>
          Riscos deste cenário ({total})
        </strong>
      </div>

      <p style={{ fontSize: 11.5, color: '#666', lineHeight: 1.6, margin: '0 0 12px' }}>
        O caso que você iniciou traz estes riscos. Eles não ficam no enunciado: viram exigência,
        bloqueio e peso no sorteio do canal.
      </p>

      {aduaneiros.length > 0 && (
        <div style={{ marginBottom: naoAduaneiros.length > 0 ? 14 : 0 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#B45309', marginBottom: 6 }}>
            Travam o despacho
          </div>
          {aduaneiros.map(risco => (
            <div key={risco.id} style={{ padding: '8px 10px', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 6, marginBottom: 6 }}>
              <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                <AlertTriangle size={13} style={{ color: '#B45309', flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#071D41' }}>{risco.label}</div>
                  {!compacto && (
                    <div style={{ fontSize: 11, color: '#666', lineHeight: 1.55, marginTop: 2 }}>{risco.explicacao}</div>
                  )}
                  <div style={{ fontSize: 11, color: '#166534', lineHeight: 1.55, marginTop: 3 }}>
                    <strong>Saída:</strong> {risco.comoResolver}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {naoAduaneiros.length > 0 && (
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#1351B4', marginBottom: 6 }}>
            Sérios, mas não travam a aduana
          </div>
          {naoAduaneiros.map(risco => (
            <div key={risco.id} style={{ padding: '8px 10px', background: '#F0F6FF', border: '1px solid #D6E4FF', borderRadius: 6, marginBottom: 6 }}>
              <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                <Info size={13} style={{ color: '#1351B4', flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#071D41' }}>{risco.label}</div>
                  <div style={{ fontSize: 11, color: '#666', lineHeight: 1.55, marginTop: 2 }}>{risco.explicacao}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
