import React, { useMemo } from 'react';
import { Check, AlertTriangle, MinusCircle, ArrowRight, Ship, ShieldAlert } from 'lucide-react';
import { SITUACAO, avaliarCadeiaDespacho } from '../../services/despachoChainService';

const ICONE = {
  [SITUACAO.OK]: { Icon: Check, cor: '#168821', fundo: '#E8F5E9' },
  [SITUACAO.PENDENTE]: { Icon: AlertTriangle, cor: '#B45309', fundo: '#FFFBEB' },
  [SITUACAO.NAO_APLICAVEL]: { Icon: MinusCircle, cor: '#888', fundo: '#F5F5F5' },
};

/**
 * Mostra, dentro da DUIMP, o que a carga e o tratamento administrativo já
 * liberaram. Responde a pergunta de entrevista: o que falta para registrar,
 * desembaraçar e entregar — e em que ordem.
 */
export default function DuimpCadeiaDespachoPanel({ activeOperation, navigateTo, duimpRegistrada = null, desembaracada = false }) {
  const cadeia = useMemo(() => {
    const documentos = activeOperation?.documentos || {};
    const ces = Array.isArray(documentos.ceMercante) ? documentos.ceMercante : [];
    const lpcos = Array.isArray(documentos.lpco) ? documentos.lpco : [];

    return avaliarCadeiaDespacho({
      ce: ces[ces.length - 1] || null,
      lpcos,
      duimp: duimpRegistrada || documentos.duimp || null,
      desembaracada,
    });
  }, [activeOperation, desembaracada, duimpRegistrada]);

  return (
    <div className="gov-card" style={{ padding: 16, marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: '#071D41' }}>
          Cadeia do despacho — {cadeia.concluidas} de {cadeia.total} etapas
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {navigateTo && (
            <>
              <button className="gov-btn gov-btn-outline gov-btn-sm" onClick={() => navigateTo('siscarga')}>
                <Ship size={12} /> Carga
              </button>
              <button className="gov-btn gov-btn-outline gov-btn-sm" onClick={() => navigateTo('lpco')}>
                <ShieldAlert size={12} /> LPCO
              </button>
            </>
          )}
        </div>
      </div>

      {cadeia.proximaPendencia && (
        <div className="gov-alert gov-alert-warning" style={{ marginBottom: 12, alignItems: 'flex-start' }}>
          <ArrowRight size={16} />
          <div>
            <strong>Próximo passo: {cadeia.proximaPendencia.label}.</strong>
            <div style={{ fontSize: 12, marginTop: 3, lineHeight: 1.6 }}>{cadeia.proximaPendencia.detalhe}</div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {cadeia.etapas.map(item => {
          const { Icon, cor, fundo } = ICONE[item.situacao];

          return (
            <div key={item.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '7px 10px', background: fundo, borderRadius: 6 }}>
              <Icon size={15} style={{ color: cor, flexShrink: 0, marginTop: 1 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: item.situacao === SITUACAO.NAO_APLICAVEL ? '#888' : '#333' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: 11, color: '#666', lineHeight: 1.5, marginTop: 1 }}>{item.detalhe}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 12, padding: 10, background: '#F0F6FF', borderRadius: 8, fontSize: 11, color: '#555', lineHeight: 1.6 }}>
        Os três travam coisas diferentes: <strong>presença de carga</strong> trava a parametrização,
        <strong> anuência</strong> trava o desembaraço e <strong>AFRMM</strong> trava só a entrega.
        Saber separar isso é o que se cobra de um despachante.
      </div>
    </div>
  );
}
