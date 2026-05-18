export default function DuimpWizardHeader({ onGenerateRandom, onCancel }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Elaborar Nova DUIMP</h2>
        <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
          Declaração Única de Importação — Novo Processo de Importação
        </p>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="gov-btn gov-btn-outline"
          onClick={onGenerateRandom}
          style={{ borderColor: '#1351B4', color: '#1351B4' }}
        >
          🎲 Gerar Aleatório
        </button>
        <button className="gov-btn gov-btn-secondary" onClick={onCancel}>
          ← Cancelar
        </button>
      </div>
    </div>
  );
}
