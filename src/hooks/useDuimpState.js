import { useCallback, useEffect, useState } from 'react';
import { useDebounce } from './useDebounce';
import { loadDuimpDraft, saveDuimpDraft } from '../services/duimpDraftService';
import { extrairSementeCenario, montarItemDaSemente } from '../services/scenarioSeedService';

function mapInvoiceItemsToDuimpItems(invoice) {
  if (!Array.isArray(invoice?.items)) return [];

  return invoice.items
    .filter(item => item?.desc || item?.descricao)
    .map((item, index) => {
      const quantidade = item.qty || item.quantidade || '';
      const total = item.total || item.valorVMLE || item.valorFOB || '';
      const valorVMLE = parseFloat(total) || 0;

      return {
        id: `invoice-${index + 1}`,
        ncm: item.ncm || '',
        descricao: item.desc || item.descricao || '',
        quantidade,
        unidade: item.unidade || 'UN',
        pesoLiq: item.pesoLiq || quantidade || '',
        pesoBruto: item.pesoBruto || item.pesoLiq || quantidade || '',
        valorVMLE: valorVMLE || '',
        valorFrete: item.valorFrete || '',
        valorSeguro: item.valorSeguro || '',
        descComplementar: `Item importado da fatura comercial ${invoice.number || ''}`.trim(),
      };
    });
}

function mergeDocumentsIntoDuimpForm(baseForm, activeOperation) {
  const documentos = activeOperation?.documentos || {};
  const invoice = documentos.invoice;
  const transportDoc = documentos.bl || documentos.awb;
  const invoiceItems = mapInvoiceItemsToDuimpItems(invoice);

  // A invoice manda; o cenário só preenche o que ela não trouxe.
  const semente = extrairSementeCenario(activeOperation);
  const itemDoCenario = montarItemDaSemente(semente);

  const viaDoDocumento = documentos.awb ? '04' : documentos.bl ? '01' : null;

  return {
    ...baseForm,
    incoterm: invoice?.incoterm || semente?.incoterm || baseForm.incoterm,
    moeda: invoice?.moeda || invoice?.currency || semente?.moeda || baseForm.moeda,
    viaTransporte: viaDoDocumento || semente?.viaTransporte || baseForm.viaTransporte,
    conhecimentoCarga: transportDoc?.number || baseForm.conhecimentoCarga,
    dataChegada: transportDoc?.date || baseForm.dataChegada,
    nomeTransportador: transportDoc?.armadorNome || transportDoc?.airlineNome || baseForm.nomeTransportador,
    itens: invoiceItems.length
      ? invoiceItems
      : baseForm.itens?.length
        ? baseForm.itens
        : itemDoCenario
          ? [itemDoCenario]
          : baseForm.itens,
  };
}

function getInitialDuimpForm(activeEmpresa, activeEmpresaExterior, activeOperation) {
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const defaultPais = empresaExterior?.pais || 'CN';

  const baseForm = {
    cnpjImportador: empresaBR?.cnpj || '',
    razaoSocial: empresaBR?.razaoSocial || '',
    urDespacho: '',
    viaTransporte: '01',
    incoterm: 'CIF',
    moeda: 'USD',
    paisOrigem: defaultPais,
    paisProcedencia: defaultPais,
    paisAquisicao: defaultPais,
    enquadramento: '90000',
    fornecedorNome: empresaExterior?.nome || '',
    fornecedorEndereco: empresaExterior?.endereco || '',
    fornecedorPais: defaultPais,
    nomeTransportador: '',
    paisTransportador: '',
    conhecimentoCarga: '',
    dataChegada: '',
    formaPagamento: 'REMESSA',
    bancoNegociador: '',
    itens: [],
  };

  return mergeDocumentsIntoDuimpForm(baseForm, activeOperation);
}

function mergeDuimpPrefill(formData, activeEmpresa, activeEmpresaExterior, activeOperation) {
  const empresaBR = activeEmpresa || activeOperation?.empresaBR;
  const empresaExterior = activeEmpresaExterior || activeOperation?.empresaExterior;
  const defaultPais = empresaExterior?.pais || 'CN';
  const documentsPrefill = mergeDocumentsIntoDuimpForm(formData, activeOperation);

  return {
    ...documentsPrefill,
    cnpjImportador: formData.cnpjImportador || empresaBR?.cnpj || '',
    razaoSocial: formData.razaoSocial || empresaBR?.razaoSocial || '',
    paisOrigem: formData.paisOrigem || defaultPais,
    paisProcedencia: formData.paisProcedencia || defaultPais,
    paisAquisicao: formData.paisAquisicao || defaultPais,
    fornecedorNome: formData.fornecedorNome || empresaExterior?.nome || '',
    fornecedorEndereco: formData.fornecedorEndereco || empresaExterior?.endereco || '',
    fornecedorPais: formData.fornecedorPais || defaultPais,
    itens: formData.itens?.length ? formData.itens : documentsPrefill.itens,
  };
}

export function useDuimpState({ activeEmpresa, activeEmpresaExterior, activeOperation, view }) {
  const operationId = activeOperation?.id;
  const [step, setStep] = useState(() => loadDuimpDraft(operationId).step);
  const [formData, setFormData] = useState(() => {
    const initialForm = getInitialDuimpForm(activeEmpresa, activeEmpresaExterior, activeOperation);
    return loadDuimpDraft(operationId, initialForm).formData;
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (view !== 'new') return;
    setFormData(prev => mergeDuimpPrefill(prev, activeEmpresa, activeEmpresaExterior, activeOperation));
  }, [activeEmpresa, activeEmpresaExterior, activeOperation, view]);

  useDebounce(() => {
    if (view === 'new' && formData && Object.keys(formData).length > 0) {
      saveDuimpDraft(operationId, formData, step);
    }
  }, 800, [formData, operationId, step, view]);

  const updateField = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  }, []);

  const resetFormToInitial = useCallback(() => {
    setFormData(getInitialDuimpForm(activeEmpresa, activeEmpresaExterior, activeOperation));
  }, [activeEmpresa, activeEmpresaExterior, activeOperation]);

  const saveCurrentDraft = useCallback(() => {
    return saveDuimpDraft(operationId, formData, step);
  }, [formData, operationId, step]);

  return {
    errors,
    formData,
    resetFormToInitial,
    saveCurrentDraft,
    setErrors,
    setFormData,
    setStep,
    step,
    updateField,
  };
}
