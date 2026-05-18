export default function DuimpGuidedPracticeSection({
  resposta,
  respostaFeedback,
  decisao,
  decisaoFeedback,
  decisionOptions,
  onRespostaChange,
  onDecisaoChange,
}) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12, alignItems: 'start' }}>
      <div style={{ padding: 12, borderRadius: 12, background: '#F8FAFC', border: '1px solid #D9E3F0', display: 'grid', gap: 8 }}>
        <strong style={{ color: '#071D41', fontSize: 14 }}>Prática escrita: explique uma DUIMP defensável</strong>
        <p style={{ margin: 0, color: '#555', fontSize: 12, lineHeight: 1.45 }}>
          Escreva como você prepararia uma DUIMP antes do registro. Cite campos, documentos, tributos, canal e pós-despacho.
        </p>
        <textarea
          className="gov-input"
          rows={5}
          value={resposta}
          onChange={event => onRespostaChange(event.target.value)}
          placeholder="Ex.: valido importador, fornecedor, NCM, Invoice, Packing List, BL/AWB, LI/LPCO, valor aduaneiro CIF, tributos, canal, exigência, desembaraço e NF-e..."
          style={{ resize: 'vertical', lineHeight: 1.5 }}
        />
        <div style={{ padding: 10, borderRadius: 10, background: respostaFeedback.approved ? '#ECFDF3' : '#FEF3C7', color: respostaFeedback.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
          <strong>Feedback:</strong> nota {respostaFeedback.score}/10. {respostaFeedback.feedback}
        </div>
      </div>

      <div style={{ padding: 12, borderRadius: 12, background: '#F8FAFC', border: '1px solid #D9E3F0', display: 'grid', gap: 8 }}>
        <strong style={{ color: '#071D41', fontSize: 14 }}>Decisão rápida de registro</strong>
        {decisionOptions.map(option => {
          const selected = decisao === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onDecisaoChange(option.id)}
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
        <div style={{ padding: 10, borderRadius: 10, background: decisaoFeedback.approved ? '#ECFDF3' : '#FEF3C7', color: decisaoFeedback.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
          <strong>Feedback:</strong> {decisaoFeedback.feedback}
        </div>
      </div>
    </div>
  );
}
