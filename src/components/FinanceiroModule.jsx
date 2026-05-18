import React, { useMemo, useState } from 'react';
import { DollarSign, ArrowUpRight, ArrowDownRight, FileText, CreditCard, AlertCircle } from 'lucide-react';
import { moedas } from '../data/mockData';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toBRL(value, moeda = 'BRL') {
  const numericValue = toNumber(value);
  if (!numericValue) return 0;
  if (!moeda || moeda === 'BRL') return numericValue;

  const rate = moedas.find(item => item.code === moeda)?.taxaCambio || 1;
  return numericValue * rate;
}

function buildOperationTransactions(activeOperation) {
  if (!activeOperation) return [];

  const documentos = activeOperation.documentos || {};
  const financeiro = activeOperation.financeiro || {};
  const transacoes = [];
  const fechamentosCambio = Array.isArray(documentos.fechamentoCambio) ? documentos.fechamentoCambio : [];
  const isLiquidado = (id, numero) => fechamentosCambio.some(fechamento =>
    fechamento.origemId === id || fechamento.origemNumero === numero
  );

  if (documentos.due) {
    transacoes.push({
      id: `op-due-${documentos.due.numero}`,
      data: documentos.due.data,
      tipo: 'CREDITO',
      desc: `Receita estimada DU-E ${documentos.due.numero}`,
      valor: toBRL(documentos.due.valorFOB, documentos.due.moeda),
      banco: 'Operacao ativa',
    });
  }

  if (documentos.duimp) {
    transacoes.push({
      id: `op-duimp-${documentos.duimp.numero}`,
      data: documentos.duimp.data,
      tipo: 'DEBITO',
      desc: `Valor CIF DUIMP ${documentos.duimp.numero}`,
      valor: -toBRL(documentos.duimp.valorCIF, documentos.duimp.moeda),
      banco: 'Operacao ativa',
    });
  }

  if (toNumber(financeiro.tributos) > 0) {
    transacoes.push({
      id: `op-tributos-${activeOperation.id}`,
      data: documentos.duimp?.data || activeOperation.updatedAt,
      tipo: 'DEBITO',
      desc: `Tributos estimados ${documentos.duimp?.numero || activeOperation.id}`,
      valor: -toNumber(financeiro.tributos),
      banco: 'DARF/GNRE de prática',
    });
  }

  if (documentos.contratoCambio && !isLiquidado(`contrato-${documentos.contratoCambio.numero}`, documentos.contratoCambio.numero)) {
    const signal = activeOperation.tipo === 'IMPORTACAO' ? -1 : 1;
    transacoes.push({
      id: `op-cambio-${documentos.contratoCambio.numero}`,
      data: documentos.contratoCambio.data,
      tipo: signal > 0 ? 'CREDITO' : 'DEBITO',
      desc: `Contrato de cambio ${documentos.contratoCambio.numero}`,
      valor: signal * toNumber(documentos.contratoCambio.valorBRL),
      banco: documentos.contratoCambio.banco || 'Banco negociador',
    });
  }

  if (Array.isArray(documentos.financiamentoCambio)) {
    documentos.financiamentoCambio.forEach(financiamento => {
      if (isLiquidado(financiamento.id, financiamento.numero)) return;

      const isExportCredit = financiamento.natureza === 'CREDITO_EXPORTACAO'
        || ['ACC', 'ACE'].includes(financiamento.tipo);
      const valorBase = toNumber(financiamento.valorLiquido || financiamento.valorBRL);

      transacoes.push({
        id: `op-fin-cambio-${financiamento.id || financiamento.numero}`,
        data: financiamento.data,
        tipo: isExportCredit ? 'CREDITO' : 'DEBITO',
        desc: `${financiamento.tipo} ${financiamento.numero} - ${financiamento.documentoVinculado || activeOperation.id}`,
        valor: isExportCredit ? valorBase : -valorBase,
        banco: financiamento.banco || 'Banco financiador',
      });
    });
  }

  if (Array.isArray(documentos.hedgeCambio)) {
    documentos.hedgeCambio.forEach(hedge => {
      if (isLiquidado(hedge.id, hedge.numero)) return;

      const ajuste = toNumber(hedge.ajusteDerivativo || hedge.ajusteNDF);
      if (!ajuste) return;

      transacoes.push({
        id: `op-hedge-${hedge.id || hedge.numero}`,
        data: hedge.data,
        tipo: ajuste >= 0 ? 'CREDITO' : 'DEBITO',
        desc: `Ajuste ${hedge.tipo} ${hedge.numero} - ${hedge.documentoVinculado || activeOperation.id}`,
        valor: ajuste,
        banco: hedge.banco || 'Banco de hedge',
      });
    });
  }

  fechamentosCambio.forEach(fechamento => {
    const impactoCaixa = toNumber(fechamento.impactoCaixaBRL);
    if (!impactoCaixa) return;

    transacoes.push({
      id: `op-fechamento-${fechamento.id || fechamento.numero}`,
      data: fechamento.dataLiquidacao,
      tipo: impactoCaixa >= 0 ? 'CREDITO' : 'DEBITO',
      desc: `Liquidacao cambio ${fechamento.numero} - ${fechamento.tipoOrigem} ${fechamento.origemNumero}`,
      valor: impactoCaixa,
      banco: fechamento.banco || 'Banco liquidante',
    });
  });

  return transacoes;
}

export default function FinanceiroModule({ activeEmpresa, activeOperation }) {
  const [tab, setTab] = useState('extrato');

  const transacoesExemplo = [
    { id: 1, data: '2025-02-20', tipo: 'CREDITO', desc: 'Recebimento Exportacao - DUE 25BR...456-7', valor: 289000.00, banco: 'Banco do Brasil' },
    { id: 2, data: '2025-02-18', tipo: 'DEBITO', desc: 'Pagamento de Tributos DAE - DUIMP 25/0002456', valor: -45230.50, banco: 'Itau Unibanco' },
    { id: 3, data: '2025-02-15', tipo: 'DEBITO', desc: 'AFRMM - Frete Maritimo', valor: -4200.00, banco: 'Banco do Brasil' },
    { id: 4, data: '2025-02-10', tipo: 'CREDITO', desc: 'Antecipacao ACC - Contrato 2025/000098', valor: 500000.00, banco: 'Banco Safra' },
    { id: 5, data: '2025-02-05', tipo: 'DEBITO', desc: 'Pagamento Fornecedor Estrangeiro - INV-2024100', valor: -180000.00, banco: 'Bradesco' },
  ];

  const operationTransactions = useMemo(() => buildOperationTransactions(activeOperation), [activeOperation]);
  const transacoes = operationTransactions.length ? [...operationTransactions, ...transacoesExemplo] : transacoesExemplo;
  const financeiro = activeOperation?.financeiro || {};
  const documentos = activeOperation?.documentos || {};

  const baseBalance = activeEmpresa
    ? (activeEmpresa.cnpj || '').replace(/\D/g, '').split('').reduce((acc, d, i) => acc + parseInt(d || '0', 10) * (i + 1), 0) * 7777 + 500000
    : 0;
  const saldoTotal = transacoes.reduce((acc, t) => acc + t.valor, 0) + baseBalance;

  const valorFOBBRL = toBRL(documentos.due?.valorFOB || financeiro.valorFOB, documentos.due?.moeda || 'USD');
  const valorCIFBRL = toBRL(documentos.duimp?.valorCIF || financeiro.valorCIF, documentos.duimp?.moeda || 'USD');
  const tributosPendentes = toNumber(financeiro.tributos);
  const financiamentoCambioBRL = Array.isArray(documentos.financiamentoCambio)
    ? documentos.financiamentoCambio.reduce((sum, item) => sum + toNumber(item.valorBRL), 0)
    : 0;
  const hedgeImpactBRL = Array.isArray(documentos.hedgeCambio)
    ? documentos.hedgeCambio.reduce((sum, item) => sum + toNumber(item.ajusteDerivativo || item.ajusteNDF), 0)
    : 0;
  const fechamentoCambioBRL = Array.isArray(documentos.fechamentoCambio)
    ? documentos.fechamentoCambio.reduce((sum, item) => sum + toNumber(item.impactoCaixaBRL), 0)
    : 0;
  const cambioBRL = toNumber(documentos.contratoCambio?.valorBRL) + financiamentoCambioBRL;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#071D41' }}>Financeiro / Tributario</h2>
          <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>Controle de pagamentos, cambio e tributos vinculados a operacao ativa</p>
          {activeOperation && (
            <div style={{ fontSize: 12, color: '#555', marginTop: 6 }}>
              Operacao ativa: <strong>{activeOperation.id}</strong> ({activeOperation.tipo})
            </div>
          )}
        </div>
      </div>

      <div className="gov-tabs" style={{ marginBottom: 16 }}>
        <button className={`gov-tab ${tab === 'extrato' ? 'active' : ''}`} onClick={() => setTab('extrato')}>
          <DollarSign size={16} /> Extrato de Operacoes
        </button>
        <button className={`gov-tab ${tab === 'tributos' ? 'active' : ''}`} onClick={() => setTab('tributos')}>
          <FileText size={16} /> Tributos a Recolher
        </button>
        <button className={`gov-tab ${tab === 'contas' ? 'active' : ''}`} onClick={() => setTab('contas')}>
          <CreditCard size={16} /> Contas Bancarias
        </button>
      </div>

      {tab === 'extrato' && (
        <>
          <div className="gov-card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 24, padding: 20 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: '#555', marginBottom: 4 }}>Empresa Ativa</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#071D41' }}>
                  {activeEmpresa ? activeEmpresa.razaoSocial : 'Empresa Padrao (sem selecao)'}
                </div>
              </div>
              <div style={{ width: 1, background: '#eee' }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: '#555', marginBottom: 4 }}>Saldo Disponivel Estimado</div>
                {activeEmpresa ? (
                  <div style={{ fontSize: 24, fontWeight: 800, color: saldoTotal >= 0 ? '#168821' : '#E52207' }}>
                    {brlFormatter.format(saldoTotal)}
                  </div>
                ) : (
                  <div style={{ fontSize: 14, color: '#888' }}>Selecione uma empresa para ver o saldo</div>
                )}
              </div>
            </div>
          </div>

          {activeOperation && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 }}>
              <div className="gov-card" style={{ padding: 16 }}>
                <div style={{ fontSize: 12, color: '#555' }}>Receita FOB</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#168821' }}>{brlFormatter.format(valorFOBBRL)}</div>
              </div>
              <div className="gov-card" style={{ padding: 16 }}>
                <div style={{ fontSize: 12, color: '#555' }}>Custo CIF</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#E52207' }}>{brlFormatter.format(valorCIFBRL)}</div>
              </div>
              <div className="gov-card" style={{ padding: 16 }}>
                <div style={{ fontSize: 12, color: '#555' }}>Tributos</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: tributosPendentes > 0 ? '#E52207' : '#168821' }}>{brlFormatter.format(tributosPendentes)}</div>
              </div>
              <div className="gov-card" style={{ padding: 16 }}>
                <div style={{ fontSize: 12, color: '#555' }}>Cambio contratado</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#1351B4' }}>{brlFormatter.format(cambioBRL)}</div>
              </div>
              <div className="gov-card" style={{ padding: 16 }}>
                <div style={{ fontSize: 12, color: '#555' }}>Impacto hedge</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: hedgeImpactBRL >= 0 ? '#168821' : '#E52207' }}>{brlFormatter.format(hedgeImpactBRL)}</div>
              </div>
              <div className="gov-card" style={{ padding: 16 }}>
                <div style={{ fontSize: 12, color: '#555' }}>Cambio liquidado</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: fechamentoCambioBRL >= 0 ? '#168821' : '#E52207' }}>{brlFormatter.format(fechamentoCambioBRL)}</div>
              </div>
            </div>
          )}

          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Movimentacoes Recentes</h3>
            </div>
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Operacao</th>
                  <th>Banco</th>
                  <th style={{ textAlign: 'right' }}>Valor (R$)</th>
                </tr>
              </thead>
              <tbody>
                {transacoes.map(t => (
                  <tr key={t.id}>
                    <td>{new Date(t.data || Date.now()).toLocaleDateString('pt-BR')}</td>
                    <td style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {t.tipo === 'CREDITO' ? <ArrowDownRight size={16} color="#168821" /> : <ArrowUpRight size={16} color="#E52207" />}
                      <span style={{ fontWeight: 600 }}>{t.desc}</span>
                    </td>
                    <td style={{ fontSize: 12 }}>{t.banco}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: t.tipo === 'CREDITO' ? '#168821' : '#E52207' }}>
                      {t.tipo === 'CREDITO' ? '+' : ''}{t.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'tributos' && (
        tributosPendentes > 0 ? (
          <div className="gov-card">
            <div className="gov-card-header">
              <h3>Guias de prática vinculadas à operação</h3>
            </div>
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Documento</th>
                  <th>Origem</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Valor</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>DARF/GNRE-SIM</td>
                  <td>{documentos.duimp?.numero || activeOperation?.id}</td>
                  <td><span className="gov-badge gov-badge-warning">Pendente</span></td>
                  <td style={{ textAlign: 'right', fontWeight: 800, color: '#E52207' }}>{brlFormatter.format(tributosPendentes)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="gov-card" style={{ padding: 40, textAlign: 'center', color: '#888' }}>
            <AlertCircle size={40} style={{ opacity: 0.3, marginBottom: 8 }} /><br />
            Nenhum tributo pendente de recolhimento no momento.
            <p style={{ marginTop: 8, fontSize: 12 }}>As guias vinculadas a DUIMPs registradas aparecerão aqui para prática de quitação.</p>
          </div>
        )
      )}

      {tab === 'contas' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {['Banco do Brasil S.A. - C/C Exportacao', 'Itau Unibanco S.A. - C/C Movimento', 'Banco Safra N.A. - Conta Cambio'].map((c, i) => (
            <div key={i} className="gov-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#F0F3F7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CreditCard size={20} color="#1351B4" />
                </div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{c}</div>
              </div>
              <div style={{ fontSize: 12, color: '#555', marginBottom: 4 }}>Agencia: 000{i + 1} | Conta: 12345-{i}</div>
              <div style={{ fontSize: 12, display: 'flex', justifyContent: 'space-between', marginTop: 12, borderTop: '1px solid #eee', paddingTop: 8 }}>
                <span className="gov-badge gov-badge-success">Ativa</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
