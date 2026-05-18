export const SCENARIO_PLAYBOOKS = [
  {
    id: 'validacao-ncm-tratamento',
    titulo: 'Validar NCM e tratamento administrativo',
    categoria: 'classificacao-fiscal',
    modulo: 'ncm',
    objetivo: 'Evitar que a operação avance com classificação fiscal frágil, imposto errado ou licença ausente.',
    gatilhos: ['ncm', 'classificação', 'classificacao', 'hs code', 'tratamento administrativo', 'li/lpco'],
    passos: [
      'Comparar descrição comercial, material, função e aplicação da mercadoria.',
      'Validar NCM com base em notas legais, NESH e histórico de operações similares.',
      'Checar tratamento administrativo, anuentes, LI/LPCO e alertas de defesa comercial.',
      'Registrar justificativa técnica da classificação no dossiê da operação.',
    ],
    evidencias: ['memória de classificação fiscal', 'consulta de tratamento administrativo', 'descrição técnica validada'],
    criterioSucesso: 'NCM, descrição, tributos e exigências administrativas ficam coerentes antes da compra ou embarque.',
  },
  {
    id: 'resposta-exigencia-fiscal',
    titulo: 'Responder exigência fiscal',
    categoria: 'compliance-aduaneiro',
    modulo: 'exigenciasFiscais',
    objetivo: 'Responder com evidências objetivas, reduzir risco de indeferimento e preservar rastreabilidade.',
    gatilhos: ['exigência', 'exigencia', 'fiscal', 'indeferimento', 'canal vermelho', 'receita'],
    passos: [
      'Ler a exigência e separar fato, norma citada e documento solicitado.',
      'Conferir se invoice, packing list, conhecimento de embarque, NCM e valores contam a mesma história.',
      'Anexar prova documental e explicar a correção em linguagem técnica e direta.',
      'Registrar prazo, responsável, protocolo e resultado no histórico da operação.',
    ],
    evidencias: ['resposta à exigência', 'documentos comprobatórios', 'protocolo de baixa ou novo despacho'],
    criterioSucesso: 'A resposta é auditável, objetiva e resolve o ponto fiscal sem criar nova inconsistência.',
  },
  {
    id: 'divergencia-documental',
    titulo: 'Corrigir divergência documental',
    categoria: 'documentacao',
    modulo: 'dossies',
    objetivo: 'Fazer invoice, packing list, BL/AWB, NF-e, DU-E/DUIMP e certificados convergirem.',
    gatilhos: ['divergência', 'divergencia', 'documento', 'invoice', 'packing list', 'bl', 'awb', 'descrição', 'descricao'],
    passos: [
      'Montar quadro comparativo com número, data, descrição, quantidade, peso, valor, Incoterm e partes.',
      'Identificar qual documento é a fonte correta e quais precisam ser reemitidos ou retificados.',
      'Checar impacto em NF-e, DU-E, DUIMP, certificado de origem e câmbio.',
      'Salvar versão corrigida e registrar por que a alteração foi necessária.',
    ],
    evidencias: ['quadro de divergências', 'documentos reemitidos', 'registro de retificação'],
    criterioSucesso: 'Todos os documentos relevantes contam a mesma operação, sem conflito de quantidade, valor ou descrição.',
  },
  {
    id: 'atraso-logistico',
    titulo: 'Tratar atraso logístico',
    categoria: 'logistica',
    modulo: 'logistica',
    objetivo: 'Controlar impacto de prazo, custo e responsabilidade quando coleta, embarque ou entrega atrasam.',
    gatilhos: ['atraso', 'armazenagem', 'demurrage', 'detention', 'transit time', 'booking', 'coleta'],
    passos: [
      'Identificar onde o atraso ocorreu: coleta, terminal, embarque, transbordo, chegada ou liberação.',
      'Verificar Incoterm, responsável pelo frete, seguro, armazenagem e multas.',
      'Simular custo adicional e comunicar cliente/fornecedor com novo plano de prazo.',
      'Registrar evidências do transportador e atualizar a timeline operacional.',
    ],
    evidencias: ['tracking', 'comunicado do transportador', 'cálculo de custo extra', 'plano de contingência'],
    criterioSucesso: 'O aluno sabe quem responde pelo atraso, quanto custa e qual ação reduz dano operacional.',
  },
  {
    id: 'antidumping-defesa-comercial',
    titulo: 'Avaliar antidumping e defesa comercial',
    categoria: 'defesa-comercial',
    modulo: 'estudosCaso',
    objetivo: 'Evitar margem falsa quando a mercadoria pode estar sujeita a medida de defesa comercial.',
    gatilhos: ['antidumping', 'defesa comercial', 'direito antidumping', 'medida compensatória', 'medida compensatoria'],
    passos: [
      'Confirmar NCM, país de origem, fabricante/exportador e descrição da mercadoria.',
      'Pesquisar medida vigente, alíquota, escopo, exceções e prazo de aplicação.',
      'Recalcular custo total incluindo direito antidumping e despesas correlatas.',
      'Comparar fornecedores alternativos e registrar decisão de compliance.',
    ],
    evidencias: ['consulta de medida antidumping', 'memória de custo revisada', 'parecer de fornecedor/origem'],
    criterioSucesso: 'Preço, margem e risco são decididos com a medida de defesa comercial explicitamente considerada.',
  },
  {
    id: 'carta-credito-discrepancia',
    titulo: 'Prevenir discrepância em carta de crédito',
    categoria: 'pagamento-internacional',
    modulo: 'cartaCredito',
    objetivo: 'Reduzir risco de recusa bancária por divergência formal entre L/C e documentos.',
    gatilhos: ['carta de crédito', 'carta de credito', 'l/c', 'discrepância', 'discrepancia', 'standby'],
    passos: [
      'Comparar L/C com Proforma, contrato, invoice, packing list, BL/AWB, certificado e prazo de embarque.',
      'Marcar cláusulas impossíveis ou incompatíveis com logística, Incoterm e documentos disponíveis.',
      'Solicitar amendment antes do embarque quando houver risco formal.',
      'Preparar checklist de apresentação documental ao banco.',
    ],
    evidencias: ['checklist L/C', 'pedido de amendment', 'documentos apresentados ao banco'],
    criterioSucesso: 'A documentação apresentada cumpre a L/C ou o aluno justifica amendment antes do risco virar recusa.',
  },
  {
    id: 'disputa-contratual',
    titulo: 'Montar dossiê de disputa contratual',
    categoria: 'direito-negociacao',
    modulo: 'direito',
    objetivo: 'Preservar evidências e preparar negociação ou arbitragem sem perder posição técnica.',
    gatilhos: ['contrato', 'arbitragem', 'disputa', 'multa', 'cláusula', 'clausula', 'qualidade', 'aceite'],
    passos: [
      'Identificar obrigações de cada parte, Incoterm, prazo, foro/arbitragem e mecanismo de notificação.',
      'Organizar evidências: contrato, e-mails, laudos, fotos, documentos logísticos, aceite e histórico de pagamentos.',
      'Separar fatos comprovados de alegações comerciais.',
      'Preparar proposta de solução preservando direitos e registrando concessões.',
    ],
    evidencias: ['matriz jurídica', 'dossiê probatório', 'linha do tempo da disputa', 'proposta de acordo'],
    criterioSucesso: 'A resposta combina negociação pragmática com preservação de prova para eventual arbitragem.',
  },
];

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function scenarioSearchText(scenario) {
  return normalizeText([
    scenario?.titulo,
    scenario?.descricao,
    scenario?.mercadoria?.descricao,
    scenario?.condicoesComerciais?.formaPagamento,
    ...(scenario?.eventos || []),
    ...(scenario?.problemas_possiveis || []),
    ...(scenario?.etapas || []).map(etapa => etapa.acao),
  ].filter(Boolean).join(' '));
}

export function getScenarioPlaybooks(scenario) {
  const searchText = scenarioSearchText(scenario);
  if (!searchText) return [];

  return SCENARIO_PLAYBOOKS
    .map((playbook) => {
      const score = playbook.gatilhos.reduce((acc, trigger) => {
        return acc + (searchText.includes(normalizeText(trigger)) ? 1 : 0);
      }, 0);

      return { ...playbook, score };
    })
    .filter(playbook => playbook.score > 0)
    .sort((a, b) => b.score - a.score || a.titulo.localeCompare(b.titulo, 'pt-BR'))
    .map(({ score, ...playbook }) => playbook);
}
