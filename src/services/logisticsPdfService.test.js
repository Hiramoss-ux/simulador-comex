import { describe, expect, it } from 'vitest';
import { buildLogisticsPdfDefinition } from './logisticsPdfService';

describe('logisticsPdfService', () => {
  it('builds a CT-e PDF definition with a safe filename and key metadata', () => {
    const definition = buildLogisticsPdfDefinition({
      type: 'CTE',
      number: 'CTE-26-000001',
      date: '2026-05-18',
      chave: '35260512345678000190570010000000011000000010',
      emitente: 'Transportadora Nacional Ltda.',
      tomador: 'Importadora Brasil',
      municipioOrigem: 'Santos - SP',
      municipioDestino: 'Campinas - SP',
      valorPrestacao: 1400,
      valorCarga: 20000,
    });

    expect(definition.filename).toBe('conhecimento-de-transporte-eletronico-cte-26-000001.pdf');
    expect(definition.title).toBe('Conhecimento de Transporte Eletronico');
    expect(definition.sections.flatMap(section => section.rows).map(row => row.value)).toContain('35260512345678000190570010000000011000000010');
  });

  it('includes Packing List volumes as a table', () => {
    const definition = buildLogisticsPdfDefinition({
      type: 'PACKING_LIST',
      number: 'PL-26-1001',
      exporter: 'Exportadora Brasil',
      consignee: 'Cliente exterior',
      totalPackages: 2,
      totalGrossWeight: 120,
      volumes: [
        { desc: 'Caixas de componentes', quantity: 2, packageType: 'Caixa', grossWeight: 120, volumeM3: 1.25 },
      ],
    });

    expect(definition.filename).toBe('packing-list-pl-26-1001.pdf');
    expect(definition.tables).toHaveLength(1);
    expect(definition.tables[0].rows[0].desc).toBe('Caixas de componentes');
  });

  it('builds a technical certificate PDF definition', () => {
    const definition = buildLogisticsPdfDefinition({
      type: 'CERT_TECNICO',
      number: 'INMETRO-123456',
      tipo: 'INMETRO',
      orgao: 'INMETRO',
      entidade: 'Entidade certificadora',
      produto: 'Equipamento eletrico',
      ncm: '85011010',
      status: 'EMITIDO',
    });

    expect(definition.title).toBe('Certificado Tecnico');
    expect(definition.filename).toBe('certificado-tecnico-inmetro-123456.pdf');
    expect(definition.sections.flatMap(section => section.rows).map(row => row.value)).toContain('Equipamento eletrico');
  });
});
