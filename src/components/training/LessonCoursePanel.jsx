import { CheckCircle2, Download } from 'lucide-react';

function Badge({ children, color = '#1351B4', background = '#E0EDFF' }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '3px 8px',
        borderRadius: 999,
        color,
        background,
        fontSize: 11,
        fontWeight: 800,
        width: 'fit-content',
      }}
    >
      {children}
    </span>
  );
}

export default function LessonCoursePanel({
  course,
  practiceValues,
  practiceStatus,
  onPracticeChange,
  onChecklistTaskToggle,
  onExportApostila,
  navigateTo,
}) {
  if (!course) return null;

  return (
    <div style={{ display: 'grid', gap: 14, padding: 14, borderRadius: 14, background: '#F8FAFC', border: '1px solid #D9E3F0' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 14, alignItems: 'start' }}>
        <div>
          <Badge color={practiceStatus?.done ? '#0C5621' : '#92400E'} background={practiceStatus?.done ? '#DCEFD8' : '#FEF3C7'}>
            {practiceStatus?.done ? 'Prática da aula concluída' : 'Aula completa em andamento'}
          </Badge>
          <h4 style={{ margin: '8px 0 6px', color: '#071D41', fontSize: 20 }}>{course.titulo}</h4>
          <p style={{ margin: 0, color: '#555', fontSize: 13, lineHeight: 1.6 }}>
            {course.subtitulo} Estude o conceito, consulte o material e aplique na prática operacional.
          </p>
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          <button type="button" className="gov-btn gov-btn-primary" onClick={onExportApostila}>
            <Download size={14} /> Baixar apostila da aula
          </button>
          <span style={{ color: '#555', fontSize: 12, lineHeight: 1.45 }}>
            Entregável: {course.entregavel}
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: 10 }}>
        {course.partes.map((parte, index) => (
          <div key={parte.id} style={{ display: 'grid', gridTemplateColumns: '26px 1fr', gap: 8, padding: 10, borderRadius: 10, background: '#fff', border: '1px solid #E5E7EB' }}>
            <span style={{ width: 22, height: 22, borderRadius: 99, background: '#E0EDFF', color: '#1351B4', display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 900 }}>
              {index + 1}
            </span>
            <span style={{ fontSize: 12, color: '#333', lineHeight: 1.45 }}>
              <strong style={{ display: 'block', color: '#071D41' }}>
                {parte.titulo} <small style={{ color: '#64748B' }}>({parte.duracao})</small>
              </strong>
              {parte.resumo}
            </span>
          </div>
        ))}
      </div>

      <article style={{ display: 'grid', gap: 12, padding: 14, borderRadius: 12, background: '#fff', border: '1px solid #D9E3F0' }}>
        <strong style={{ color: '#071D41', fontSize: 14 }}>Texto da aula</strong>
        {course.secoes.map(secao => (
          <section key={secao.titulo} style={{ display: 'grid', gap: 5 }}>
            <h5 style={{ margin: 0, color: '#1351B4', fontSize: 13 }}>{secao.titulo}</h5>
            {secao.paragrafos.map(paragrafo => (
              <p key={paragrafo.slice(0, 48)} style={{ margin: 0, color: '#333', fontSize: 13, lineHeight: 1.6 }}>
                {paragrafo}
              </p>
            ))}
          </section>
        ))}
      </article>

      <div style={{ display: 'grid', gap: 12 }}>
        <strong style={{ color: '#071D41', fontSize: 14 }}>Práticas da aula com feedback</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 12, alignItems: 'start' }}>
          {course.praticas.map(pratica => {
            if (pratica.tipo === 'texto') {
              return (
                <div key={pratica.id} style={{ padding: 12, borderRadius: 12, background: '#fff', border: '1px solid #D9E3F0', display: 'grid', gap: 8 }}>
                  <strong style={{ color: '#071D41', fontSize: 13 }}>{pratica.titulo}</strong>
                  <p style={{ margin: 0, color: '#555', fontSize: 12, lineHeight: 1.45 }}>{pratica.enunciado}</p>
                  <textarea
                    className="gov-input"
                    rows={7}
                    value={practiceValues[pratica.id] || ''}
                    onChange={event => onPracticeChange(pratica.id, event.target.value)}
                    placeholder="Escreva o plano profissional da importação antes de comprar ou embarcar."
                    style={{ resize: 'vertical', lineHeight: 1.5, fontWeight: 400 }}
                  />
                  <div style={{ padding: 10, borderRadius: 10, background: practiceStatus?.text?.approved ? '#ECFDF3' : '#FEF3C7', color: practiceStatus?.text?.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
                    <strong>Feedback:</strong> nota {practiceStatus?.text?.score || 0}/10. {practiceStatus?.text?.feedback}
                  </div>
                </div>
              );
            }

            if (pratica.tipo === 'multipla-escolha') {
              return (
                <div key={pratica.id} style={{ padding: 12, borderRadius: 12, background: '#fff', border: '1px solid #D9E3F0', display: 'grid', gap: 8 }}>
                  <strong style={{ color: '#071D41', fontSize: 13 }}>{pratica.titulo}</strong>
                  <p style={{ margin: 0, color: '#555', fontSize: 12, lineHeight: 1.45 }}>{pratica.enunciado}</p>
                  {pratica.opcoes.map(option => {
                    const selected = practiceValues[pratica.id] === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => onPracticeChange(pratica.id, option.id)}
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
                  <div style={{ padding: 10, borderRadius: 10, background: practiceStatus?.choice?.approved ? '#ECFDF3' : '#FEF3C7', color: practiceStatus?.choice?.approved ? '#0C5621' : '#78350F', fontSize: 12, lineHeight: 1.45 }}>
                    <strong>Feedback:</strong> {practiceStatus?.choice?.feedback}
                  </div>
                </div>
              );
            }

            return (
              <div key={pratica.id} style={{ padding: 12, borderRadius: 12, background: '#fff', border: '1px solid #D9E3F0', display: 'grid', gap: 8 }}>
                <strong style={{ color: '#071D41', fontSize: 13 }}>{pratica.titulo}</strong>
                <p style={{ margin: 0, color: '#555', fontSize: 12, lineHeight: 1.45 }}>{pratica.enunciado}</p>
                {pratica.tarefas.map(task => {
                  const checked = Boolean(practiceValues[pratica.id]?.[task.id]);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onChecklistTaskToggle(pratica.id, task.id)}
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
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="gov-btn gov-btn-outline" onClick={() => navigateTo?.('cenarios')}>
                    Abrir cenários
                  </button>
                  <button type="button" className="gov-btn gov-btn-outline" onClick={() => navigateTo?.('custos')}>
                    Simular custos
                  </button>
                  <button type="button" className="gov-btn gov-btn-outline" onClick={() => navigateTo?.('li')}>
                    Avaliar LI/LPCO
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
