export const DUIMP_TRAINING_FLOW = [
  {
    id: 'base',
    label: 'Base da operação',
    detalhe: 'Importador, fornecedor, produto, NCM, Incoterm, moeda e condição de pagamento.',
  },
  {
    id: 'documentos',
    label: 'Documentos de suporte',
    detalhe: 'Proforma/PO/Invoice, Packing List, BL/AWB/CRT, seguro e LI/LPCO quando aplicável.',
  },
  {
    id: 'declaracao',
    label: 'Dados da DUIMP',
    detalhe: 'URF, via de transporte, países, fornecedor, itens, VMLE, frete, seguro e valor aduaneiro.',
  },
  {
    id: 'tributos',
    label: 'Tributos e conferência',
    detalhe: 'II, IPI, PIS/COFINS, ICMS, Taxa Siscomex, canal, exigência e desembaraço.',
  },
  {
    id: 'pos',
    label: 'Pós-despacho',
    detalhe: 'NF-e de entrada, retirada da carga, financeiro e arquivo do dossiê.',
  },
];

const DUIMP_ANSWER_EXPECTATIONS = [
  {
    id: 'importador',
    label: 'importador',
    aliases: ['importador', 'cnpj', 'empresa brasileira'],
  },
  {
    id: 'fornecedor',
    label: 'fornecedor/exportador',
    aliases: ['fornecedor', 'exportador', 'fabricante'],
  },
  {
    id: 'ncm',
    label: 'NCM e descrição',
    aliases: ['ncm', 'classificacao fiscal', 'classificação fiscal', 'descricao', 'descrição'],
  },
  {
    id: 'documentos',
    label: 'Invoice/PO/Packing/BL ou AWB',
    aliases: ['invoice', 'purchase order', 'po', 'packing', 'bl', 'awb', 'conhecimento'],
  },
  {
    id: 'li',
    label: 'LI/LPCO e anuentes',
    aliases: ['li', 'lpco', 'licenciamento', 'anuente', 'tratamento administrativo'],
  },
  {
    id: 'valorAduaneiro',
    label: 'valor aduaneiro/CIF',
    aliases: ['valor aduaneiro', 'cif', 'vmle', 'frete', 'seguro'],
  },
  {
    id: 'tributos',
    label: 'tributos',
    aliases: ['tributos', 'ii', 'ipi', 'pis', 'cofins', 'icms', 'taxa siscomex'],
  },
  {
    id: 'canal',
    label: 'canal e exigência',
    aliases: ['canal', 'parametrizacao', 'parametrização', 'exigencia', 'exigência', 'conferencia', 'conferência'],
  },
  {
    id: 'desembaraco',
    label: 'desembaraço e NF-e',
    aliases: ['desembaraco', 'desembaraço', 'nfe', 'nf-e', 'nota fiscal', 'retirada'],
  },
];

export const DUIMP_IMPORT_MISSION = {
  id: 'primeira-importacao-duimp-zero',
  titulo: 'Missão completa - Primeira importação com DUIMP',
  objetivo: 'Conduzir uma importação didática do zero até a nacionalização, conectando documentos, custo, LI/LPCO, DUIMP, canal e pós-despacho.',
  contexto: 'Você é o analista responsável por importar uma máquina CNC para uso industrial. A missão é montar uma operação defensável antes do registro e saber o que fazer após a parametrização.',
  aulaRapida: [
    {
      titulo: '1. A importação começa antes do embarque',
      texto: 'O erro mais caro é tratar a DUIMP como formulário. Antes de registrar, confirme importador, fornecedor, produto, NCM, Incoterm, moeda, pagamento e se existe LI/LPCO ou anuência. Se essa base nasce fraca, a fiscalização encontra a fragilidade depois.',
    },
    {
      titulo: '2. Documentos precisam contar a mesma história',
      texto: 'Proforma, PO, Invoice, Packing List, BL/AWB e dados da carga precisam bater em partes, descrição, quantidades, pesos, volumes, valores e Incoterm. Divergência pequena vira exigência, vistoria, armazenagem e retrabalho.',
    },
    {
      titulo: '3. Custo e canal são gestão de risco',
      texto: 'Simule VMLE, frete, seguro, tributos, Siscomex e ICMS antes do registro. Depois da DUIMP, o canal define a rotina: verde libera, amarelo exige documento, vermelho exige vistoria física e cinza acende risco especial.',
    },
    {
      titulo: '4. Nacionalizar é fechar o ciclo',
      texto: 'A operação não termina no registro. Ela termina com desembaraço, NF-e de entrada, retirada, custo final apurado, documentos arquivados e lições registradas para a próxima importação.',
    },
  ],
  errosCriticos: [
    'Registrar DUIMP sem memória mínima de NCM e descrição técnica.',
    'Ignorar LI/LPCO antes do embarque.',
    'Aceitar divergência entre Invoice, Packing List e BL/AWB sem explicação.',
    'Não simular custo landed antes de assumir compromisso comercial.',
    'Tratar retificação como plano normal em vez de exceção justificada.',
  ],
  exemplosPraticos: [
    {
      etapa: 'Base comercial',
      exemplo: 'Importador: Metalúrgica Atlântico Ltda.; fornecedor: Shenzhen Precision Tools Co.; produto: máquina CNC; Incoterm: CIF Santos; moeda: USD; pagamento: 30% antecipado e 70% contra BL.',
    },
    {
      etapa: 'NCM e descrição',
      exemplo: 'Descrição defensável: centro de usinagem vertical CNC, comando numérico computadorizado, 3 eixos, para usinagem de metais. NCM simulada: 8457.10.00, a confirmar por RGI, catálogo e ficha técnica.',
    },
    {
      etapa: 'Tratamento administrativo',
      exemplo: 'Antes do embarque, verificar se NCM/produto exige LI/LPCO, anuência, ex-tarifário, destaque de NCM, antidumping, licença prévia ou certificação técnica.',
    },
    {
      etapa: 'Documentos',
      exemplo: 'Invoice, Packing List e BL devem repetir partes, descrição, quantidade, peso, volumes, valor, Incoterm e porto. Se Packing List declara 2 caixas e BL 3 volumes, sanar antes do registro.',
    },
    {
      etapa: 'Custo landed',
      exemplo: 'Base de simulação: VMLE USD 48.000, frete USD 3.200, seguro USD 180. Calcular CIF, II, IPI, PIS, COFINS, ICMS, Taxa Siscomex, armazenagem e despesas locais.',
    },
    {
      etapa: 'DUIMP',
      exemplo: 'Preencher importador, fornecedor, carga, documentos vinculados, item, NCM, descrição complementar, valores, tributos e tratamento administrativo. Registrar só depois de coerência documental.',
    },
    {
      etapa: 'Canal e pós-despacho',
      exemplo: 'Canal verde: pagar e retirar. Amarelo: responder exigência documental. Vermelho: agendar vistoria física. Cinza: acionar gestão de risco e documentação robusta.',
    },
    {
      etapa: 'Nacionalização',
      exemplo: 'Após desembaraço: emitir NF-e de entrada, retirar carga, fechar custo real, arquivar dossiê e registrar lições para reduzir risco na próxima importação.',
    },
  ],
  passos: [
    {
      id: 'definirOperacao',
      label: 'Definir importador, fornecedor, produto, Incoterm, moeda e condição de pagamento',
      detalhe: 'Sem base comercial clara, a DUIMP vira preenchimento cego.',
      required: true,
    },
    {
      id: 'classificarNcm',
      label: 'Classificar NCM com descrição técnica, função, material e aplicação',
      detalhe: 'A NCM dirige tributos, tratamento administrativo, anuência e risco fiscal.',
      required: true,
    },
    {
      id: 'checarTratamento',
      label: 'Verificar tratamento administrativo, LI/LPCO, anuentes e restrições',
      detalhe: 'Antes de embarcar, confirme se a mercadoria exige licença, LPCO ou anuência.',
      required: true,
    },
    {
      id: 'montarDocumentos',
      label: 'Montar Proforma, PO, Invoice, Packing List e BL/AWB consistentes',
      detalhe: 'Documentos precisam conversar: volumes, pesos, valores, Incoterm, partes e descrição.',
      required: true,
    },
    {
      id: 'simularCusto',
      label: 'Simular custo landed com VMLE, frete, seguro, tributos, Siscomex e ICMS',
      detalhe: 'Sem custo estimado, o importador não sabe margem, caixa e risco de surpresa.',
      required: true,
    },
    {
      id: 'preencherDuimp',
      label: 'Preencher DUIMP com dados comerciais, carga, item, tributos e documentos vinculados',
      detalhe: 'O registro deve refletir a operação real e a base documental.',
      required: true,
    },
    {
      id: 'decidirRegistro',
      label: 'Decidir se registra, segura a operação ou corrige antes do registro',
      detalhe: 'Profissional bom evita registrar DUIMP frágil só para ganhar tempo.',
      required: true,
    },
    {
      id: 'tratarCanal',
      label: 'Executar resposta conforme canal: verde, amarelo, vermelho ou cinza',
      detalhe: 'Canal define retirada, exigência documental, vistoria ou procedimento especial.',
      required: true,
    },
    {
      id: 'nacionalizar',
      label: 'Concluir desembaraço, NF-e de entrada, retirada, custo final e arquivo do dossiê',
      detalhe: 'A importação termina quando a mercadoria está nacionalizada, contabilizada e documentada.',
      required: true,
    },
  ],
  decisoes: [
    {
      id: 'registrar-sem-conferencia',
      texto: 'Registrar imediatamente para ganhar tempo, mesmo sem revisar NCM, LI/LPCO e divergências de documentos.',
      correct: false,
      feedback: 'Risco alto. Pressa antes do registro pode virar exigência, retificação, multa e armazenagem.',
    },
    {
      id: 'segurar-e-sanar',
      texto: 'Segurar o registro, sanear NCM/documentos/tratamento administrativo/custo e só registrar com base defensável.',
      correct: true,
      feedback: 'Correto. A melhor DUIMP é a que nasce coerente com documento, classificação, custo e tratamento administrativo.',
    },
    {
      id: 'corrigir-depois',
      texto: 'Registrar agora e resolver qualquer divergência por retificação depois do canal.',
      correct: false,
      feedback: 'Retificação não deve ser estratégia padrão. Primeiro apure e corrija o que for conhecido antes do registro.',
    },
  ],
  respostaEsperada: [
    {
      id: 'ncm',
      label: 'explicar NCM/classificação',
      aliases: ['ncm', 'classificacao', 'classificação', 'descricao tecnica', 'descrição técnica'],
    },
    {
      id: 'tratamento',
      label: 'citar LI/LPCO/tratamento administrativo',
      aliases: ['li', 'lpco', 'anuente', 'tratamento administrativo', 'licenca', 'licença'],
    },
    {
      id: 'documentos',
      label: 'amarrar documentos comerciais e logísticos',
      aliases: ['proforma', 'po', 'invoice', 'packing', 'bl', 'awb', 'documentos'],
    },
    {
      id: 'custo',
      label: 'simular custo e tributos',
      aliases: ['custo', 'vmle', 'frete', 'seguro', 'tributos', 'ii', 'ipi', 'pis', 'cofins', 'icms', 'siscomex'],
    },
    {
      id: 'duimp',
      label: 'preencher/registrar DUIMP defensável',
      aliases: ['duimp', 'registro', 'registrar', 'declaracao', 'declaração'],
    },
    {
      id: 'canal',
      label: 'tratar canal e exigência/vistoria',
      aliases: ['canal', 'exigencia', 'exigência', 'vistoria', 'vermelho', 'amarelo', 'desembaraco', 'desembaraço'],
    },
    {
      id: 'nacionalizacao',
      label: 'concluir nacionalização e dossiê',
      aliases: ['nacionalizacao', 'nacionalização', 'nf-e', 'nota fiscal', 'retirada', 'dossie', 'dossiê', 'arquivo'],
    },
  ],
};

export const DUIMP_DECISION_OPTIONS = [
  {
    id: 'registrar-agora',
    texto: 'Registrar a DUIMP mesmo faltando Packing List e confirmação de NCM, para ganhar tempo.',
    correct: false,
    feedback: 'Não faça isso. Registrar com NCM ou documentos frágeis aumenta risco de exigência, retificação e custo de armazenagem.',
  },
  {
    id: 'validar-base',
    texto: 'Validar NCM, documentos, LI/LPCO, valor aduaneiro e coerência entre Invoice/Packing/transporte antes do registro.',
    correct: true,
    feedback: 'Correto. O treino profissional é preparar uma DUIMP defensável antes de clicar em registrar.',
  },
  {
    id: 'esperar-canal',
    texto: 'Esperar o canal sair para só depois conferir documentos e tributos.',
    correct: false,
    feedback: 'Inverteu a lógica. A conferência vem antes do canal; o canal apenas revela o nível de fiscalização.',
  },
];

export const DUIMP_ERROR_CASES = [
  {
    id: 'ncm-descricao-li',
    titulo: 'Caso 1 - NCM, descrição e LI/LPCO',
    contexto: 'A empresa quer registrar a DUIMP de embalagens plásticas para contato com alimento. O fornecedor enviou uma invoice simples e a descrição foi copiada sem análise.',
    dados: [
      { label: 'Descrição na DUIMP', value: 'Peças plásticas diversas para uso industrial.' },
      { label: 'NCM declarada', value: '3926.90.90 - Outras obras de plástico.' },
      { label: 'Invoice do fornecedor', value: 'Food grade HDPE containers, 10.000 unidades, uso em embalagem de alimentos.' },
      { label: 'Tratamento administrativo', value: 'Não consultado antes do registro.' },
    ],
    expectedIssues: ['descricaoGenerica', 'ncmSemJustificativa', 'tratamentoPendente'],
    opcoes: [
      {
        id: 'descricaoGenerica',
        label: 'Descrição genérica não sustenta a classificação fiscal.',
        correct: true,
        feedback: 'Correto. A descrição precisa permitir identificar material, função, aplicação e características essenciais.',
      },
      {
        id: 'ncmSemJustificativa',
        label: 'NCM foi usada sem memória de classificação.',
        correct: true,
        feedback: 'Correto. A DUIMP precisa ter NCM defensável, não apenas um código genérico copiado.',
      },
      {
        id: 'tratamentoPendente',
        label: 'Tratamento administrativo/LI/LPCO não foi consultado.',
        correct: true,
        feedback: 'Correto. Produto para contato com alimento pode exigir análise de anuência, conforme enquadramento real.',
      },
      {
        id: 'canalObrigatorio',
        label: 'O canal vermelho é obrigatório sempre que há embalagem plástica.',
        correct: false,
        feedback: 'Não. Canal é parametrização de risco; o erro aqui é registrar sem base técnica e administrativa.',
      },
    ],
  },
  {
    id: 'invoice-packing-bl',
    titulo: 'Caso 2 - Divergência Invoice x Packing x BL',
    contexto: 'A carga chegou e o analista vai registrar a DUIMP, mas os documentos não contam a mesma história.',
    dados: [
      { label: 'Invoice', value: '100 unidades, USD 12.000, peso líquido 1.000 kg.' },
      { label: 'Packing List', value: '10 volumes, peso bruto 1.200 kg.' },
      { label: 'BL', value: '8 volumes, peso bruto 900 kg.' },
      { label: 'DUIMP em elaboração', value: '90 unidades, USD 10.800, 8 volumes.' },
    ],
    expectedIssues: ['quantidadeDivergente', 'pesoVolumeDivergente', 'valorDivergente', 'corrigirOrigem'],
    opcoes: [
      {
        id: 'quantidadeDivergente',
        label: 'Quantidade diverge entre Invoice e DUIMP.',
        correct: true,
        feedback: 'Correto. Quantidade declarada precisa estar amparada por documento comercial válido.',
      },
      {
        id: 'pesoVolumeDivergente',
        label: 'Peso/volumes divergem entre Packing List e BL.',
        correct: true,
        feedback: 'Correto. Peso e volumes impactam transporte, conferência física e rastreabilidade.',
      },
      {
        id: 'valorDivergente',
        label: 'Valor declarado na DUIMP não bate com a Invoice.',
        correct: true,
        feedback: 'Correto. Valor divergente compromete valor aduaneiro e tributos.',
      },
      {
        id: 'corrigirOrigem',
        label: 'A correção deve começar no documento de origem, antes do registro.',
        correct: true,
        feedback: 'Correto. Corrija Invoice/Packing/BL ou documente a versão válida antes de declarar.',
      },
      {
        id: 'ignorarPacking',
        label: 'Packing List pode ser ignorado se o BL existir.',
        correct: false,
        feedback: 'Não. BL prova transporte; Packing List detalha volumes, pesos e embalagem.',
      },
    ],
  },
  {
    id: 'valor-aduaneiro',
    titulo: 'Caso 3 - Valor aduaneiro e tributos subcalculados',
    contexto: 'A compra foi negociada FOB. O analista lançou apenas o valor da mercadoria na base de cálculo.',
    dados: [
      { label: 'Incoterm', value: 'FOB Hamburgo.' },
      { label: 'VMLE', value: 'USD 40.000.' },
      { label: 'Frete internacional', value: 'USD 3.800, informado pelo agente de carga.' },
      { label: 'Seguro', value: 'Não informado; importador ainda não decidiu cobertura.' },
      { label: 'DUIMP em elaboração', value: 'Valor CIF declarado: USD 40.000; tributos calculados apenas sobre VMLE.' },
    ],
    expectedIssues: ['freteForaBase', 'seguroNaoAvaliado', 'tributosSubcalculados', 'memoriaCalculo'],
    opcoes: [
      {
        id: 'freteForaBase',
        label: 'Frete internacional ficou fora do valor aduaneiro.',
        correct: true,
        feedback: 'Correto. Em FOB, frete internacional deve compor o valor aduaneiro.',
      },
      {
        id: 'seguroNaoAvaliado',
        label: 'Seguro não foi avaliado/documentado.',
        correct: true,
        feedback: 'Correto. Seguro precisa ser informado quando houver; se não houver, documente a premissa.',
      },
      {
        id: 'tributosSubcalculados',
        label: 'Tributos foram subcalculados porque a base CIF está incompleta.',
        correct: true,
        feedback: 'Correto. Base menor reduz II/IPI/PIS/COFINS/ICMS artificialmente e aumenta risco fiscal.',
      },
      {
        id: 'memoriaCalculo',
        label: 'Falta memória de cálculo do valor aduaneiro.',
        correct: true,
        feedback: 'Correto. O aluno precisa defender VMLE, frete, seguro, acréscimos e deduções.',
      },
      {
        id: 'icmsNaoExiste',
        label: 'ICMS nunca entra na análise de importação.',
        correct: false,
        feedback: 'Não. ICMS é parte importante do custo e da nacionalização, ainda que seu cálculo dependa da UF e regra aplicável.',
      },
    ],
  },
];

export const DUIMP_FISCAL_REQUIREMENT_CASE = {
  id: 'canal-amarelo-resposta-fiscal',
  titulo: 'Caso guiado - Canal amarelo e resposta à exigência fiscal',
  canal: 'AMARELO',
  prazo: '5 dias úteis',
  contexto: 'A DUIMP foi parametrizada em canal amarelo. A fiscalização não pediu vistoria física, mas apontou inconsistências entre descrição/NCM, valor aduaneiro e documentos de transporte.',
  intimacao: 'Apresentar esclarecimentos e documentos comprobatórios sobre a classificação fiscal, descrição comercial, composição do valor aduaneiro e divergência de volumes entre Packing List e BL antes da continuidade do despacho.',
  dados: [
    { label: 'DUIMP', value: '26BR000987654-1' },
    { label: 'Canal', value: 'Amarelo - conferência documental' },
    { label: 'NCM declarada', value: '3926.90.90 - Outras obras de plástico' },
    { label: 'Mercadoria', value: 'Food grade HDPE containers para embalagem de alimentos' },
    { label: 'Divergência', value: 'Packing List informa 10 volumes / BL informa 8 volumes' },
    { label: 'Valor aduaneiro', value: 'CIF declarado sem memória de frete, seguro e acréscimos' },
  ],
  documentos: [
    {
      id: 'invoiceCorrigida',
      label: 'Invoice comercial corrigida e coerente com a DUIMP',
      required: true,
      feedback: 'Documento essencial: sustenta quantidade, valor, fornecedor e condição comercial.',
    },
    {
      id: 'packingCorrigido',
      label: 'Packing List corrigido ou carta explicativa sobre volumes',
      required: true,
      feedback: 'Documento essencial: resolve a divergência de volumes/peso com o BL.',
    },
    {
      id: 'blConfirmado',
      label: 'BL/AWB confirmado pelo agente de carga',
      required: true,
      feedback: 'Documento essencial: comprova transporte internacional, volumes e consignatário.',
    },
    {
      id: 'memoriaClassificacao',
      label: 'Memória de classificação fiscal com descrição técnica',
      required: true,
      feedback: 'Documento essencial: defende NCM, material, função, uso e características do produto.',
    },
    {
      id: 'memoriaValorAduaneiro',
      label: 'Memória do valor aduaneiro com VMLE, frete e seguro',
      required: true,
      feedback: 'Documento essencial: mostra base CIF e evita subcálculo de tributos.',
    },
    {
      id: 'catalogoTecnico',
      label: 'Catálogo/ficha técnica do produto',
      required: true,
      feedback: 'Documento essencial: ajuda a demonstrar composição, aplicação e especificação.',
    },
    {
      id: 'contratoCambio',
      label: 'Contrato de câmbio fechado após o embarque',
      required: false,
      feedback: 'Pode existir no dossiê, mas não resolve a exigência principal de NCM, documentos e valor aduaneiro.',
    },
    {
      id: 'certificadoOrigem',
      label: 'Certificado de origem preferencial sem acordo aplicável',
      required: false,
      feedback: 'Falso positivo: sem preferência aplicável, não responde a exigência apresentada.',
    },
  ],
  respostaEsperada: [
    {
      id: 'referencia',
      label: 'identificar DUIMP/canal/exigência',
      aliases: ['duimp', 'canal amarelo', 'exigencia', 'exigência', 'intimacao', 'intimação'],
    },
    {
      id: 'documentos',
      label: 'listar documentos anexados',
      aliases: ['invoice', 'packing', 'bl', 'awb', 'documentos', 'anexo', 'anexamos'],
    },
    {
      id: 'ncmDescricao',
      label: 'defender NCM e descrição técnica',
      aliases: ['ncm', 'classificacao', 'classificação', 'descricao', 'descrição', 'ficha tecnica', 'ficha técnica', 'catalogo', 'catálogo'],
    },
    {
      id: 'valorAduaneiro',
      label: 'explicar valor aduaneiro/CIF',
      aliases: ['valor aduaneiro', 'cif', 'vmle', 'frete', 'seguro', 'tributos'],
    },
    {
      id: 'divergencia',
      label: 'tratar divergência de volumes/peso',
      aliases: ['divergencia', 'divergência', 'volumes', 'peso', 'packing list', 'conhecimento de carga'],
    },
    {
      id: 'pedido',
      label: 'pedir baixa/continuidade do despacho',
      aliases: ['baixa', 'prosseguimento', 'continuidade', 'desembaraco', 'desembaraço', 'deferimento'],
    },
  ],
};

export const DUIMP_PHYSICAL_INSPECTION_CASE = {
  id: 'canal-vermelho-vistoria-fisica',
  titulo: 'Caso guiado - Canal vermelho e vistoria física',
  canal: 'VERMELHO',
  prazo: 'Agendamento conforme recinto e disponibilidade fiscal',
  contexto: 'A DUIMP foi parametrizada em canal vermelho. A fiscalização fará conferência documental e física da carga antes do desembaraço.',
  intimacao: 'Disponibilizar mercadoria, documentos originais/digitalizados e representante habilitado para conferência física, verificação de volumes, lacres, descrição, NCM, quantidade, peso e estado aparente da carga.',
  dados: [
    { label: 'DUIMP', value: '26BR000654321-0' },
    { label: 'Canal', value: 'Vermelho - conferência documental e física' },
    { label: 'Mercadoria', value: 'Máquina CNC com acessórios, 2 caixas de madeira' },
    { label: 'Divergência potencial', value: 'Peso bruto declarado 3.800 kg; terminal pesou 4.050 kg' },
    { label: 'Ponto crítico', value: 'Acessórios vieram em caixa separada, mas a descrição complementar está genérica' },
    { label: 'Risco operacional', value: 'Avaria aparente em uma embalagem e divergência de lacre no relatório do recinto' },
  ],
  acoes: [
    {
      id: 'agendarVistoria',
      label: 'Agendar vistoria com recinto, fiscal e representante habilitado',
      required: true,
      feedback: 'Correto. Canal vermelho exige coordenação com recinto e disponibilidade da fiscalização.',
    },
    {
      id: 'reunirDocumentos',
      label: 'Levar Invoice, Packing List, BL/AWB, DUIMP, LI/LPCO e comprovantes de valor',
      required: true,
      feedback: 'Correto. A conferência física precisa estar amarrada à base documental.',
    },
    {
      id: 'separarMercadoria',
      label: 'Orientar o recinto a posicionar volumes para abertura e identificação segura',
      required: true,
      feedback: 'Correto. A carga precisa estar acessível sem gerar risco, dano ou retrabalho.',
    },
    {
      id: 'conferirLacresVolumes',
      label: 'Conferir lacres, volumes, peso, marcação e integridade das embalagens',
      required: true,
      feedback: 'Correto. Divergência física precisa ser documentada no ato.',
    },
    {
      id: 'representantePresente',
      label: 'Garantir despachante/representante presente para acompanhar e registrar ocorrências',
      required: true,
      feedback: 'Correto. Acompanhamento reduz risco de relato incompleto e perda de contraditório.',
    },
    {
      id: 'memorialTecnico',
      label: 'Preparar memória técnica sobre NCM, função, acessórios e descrição complementar',
      required: true,
      feedback: 'Correto. O fiscal precisa conseguir vincular o bem físico à classificação e descrição declaradas.',
    },
    {
      id: 'romperLacreAntes',
      label: 'Romper lacre e abrir volumes antes da chegada do fiscal para ganhar tempo',
      required: false,
      risky: true,
      feedback: 'Erro grave. Romper lacre/abrir volume sem autorização pode aumentar risco e comprometer a conferência.',
    },
    {
      id: 'prometerRetificacaoSemBase',
      label: 'Prometer retificação imediata sem entender se houve erro documental ou físico',
      required: false,
      risky: true,
      feedback: 'Cuidado. Primeiro apure a causa da divergência; depois retifique com base documental.',
    },
  ],
  respostaEsperada: [
    {
      id: 'canal',
      label: 'identificar canal vermelho e conferência física',
      aliases: ['canal vermelho', 'conferencia fisica', 'conferência física', 'vistoria', 'fiscalizacao', 'fiscalização'],
    },
    {
      id: 'documentos',
      label: 'citar documentos de suporte',
      aliases: ['invoice', 'packing', 'bl', 'awb', 'duimp', 'li', 'lpco', 'documentos'],
    },
    {
      id: 'recinto',
      label: 'coordenar recinto/agendamento',
      aliases: ['recinto', 'terminal', 'agendamento', 'agenda', 'posicionar', 'disponibilizar'],
    },
    {
      id: 'volumes',
      label: 'conferir volumes, lacres, peso e integridade',
      aliases: ['volume', 'volumes', 'lacre', 'lacres', 'peso', 'embalagem', 'integridade', 'avaria'],
    },
    {
      id: 'representante',
      label: 'garantir representante/despachante presente',
      aliases: ['representante', 'despachante', 'acompanhamento', 'presente', 'acompanhar'],
    },
    {
      id: 'registro',
      label: 'registrar divergências e providências',
      aliases: ['registrar', 'ocorrencia', 'ocorrência', 'relatorio', 'relatório', 'foto', 'evidencia', 'evidência'],
    },
    {
      id: 'retificacao',
      label: 'decidir retificação apenas com base apurada',
      aliases: ['retificacao', 'retificação', 'corrigir', 'retificar', 'justificativa', 'base documental'],
    },
  ],
};

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function hasValue(value) {
  if (Array.isArray(value)) return value.length > 0;
  if (!value) return false;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return true;
}

function hasAnyDocument(operation, keys) {
  return keys.some(key => hasValue(operation?.documentos?.[key]));
}

function hasItemsInDocuments(operation) {
  const documentos = operation?.documentos || {};
  const itemSources = [
    documentos.invoice?.items,
    documentos.purchaseOrder?.items,
    documentos.proforma?.items,
    documentos.duimp?.itens,
  ];
  return itemSources.some(items => Array.isArray(items) && items.length > 0);
}

function toIsoDate(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

function addBusinessDaysIso(startValue, days) {
  const date = startValue instanceof Date ? new Date(startValue) : new Date(startValue);
  if (Number.isNaN(date.getTime())) return toIsoDate();
  let remaining = days;
  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) remaining -= 1;
  }
  return toIsoDate(date);
}

export function evaluateDuimpTrainingAnswer(text = '') {
  const original = String(text ?? '');
  const normalized = normalizeText(original);
  const found = DUIMP_ANSWER_EXPECTATIONS.filter(expectation => (
    expectation.aliases.some(alias => normalized.includes(normalizeText(alias)))
  ));
  const missing = DUIMP_ANSWER_EXPECTATIONS.filter(expectation => !found.includes(expectation));
  const hasMinimumLength = original.trim().length >= 160;
  const score = Math.min(10, Math.round((((found.length / DUIMP_ANSWER_EXPECTATIONS.length) * 8) + (hasMinimumLength ? 2 : 0)) * 10) / 10);
  const approved = score >= 7 && found.length >= 7 && hasMinimumLength;

  return {
    score,
    approved,
    foundKeywords: found.map(item => item.id),
    missingLabels: missing.map(item => item.label),
    feedback: approved
      ? 'Boa resposta: você conectou dados cadastrais, documentos, valor aduaneiro, tributos, canal e pós-despacho.'
      : `Ainda falta visão de DUIMP defensável. Inclua: ${missing.slice(0, 5).map(item => item.label).join(', ')}.`,
  };
}

export function evaluateDuimpTrainingDecision(optionId = '') {
  const selected = DUIMP_DECISION_OPTIONS.find(option => option.id === optionId) || null;

  return {
    selected,
    approved: Boolean(selected?.correct),
    feedback: selected?.feedback || 'Escolha uma decisão para receber feedback.',
  };
}

export function evaluateDuimpErrorCase(caseId, selectedIssueIds = []) {
  const trainingCase = DUIMP_ERROR_CASES.find(item => item.id === caseId) || null;
  if (!trainingCase) {
    return {
      score: 0,
      approved: false,
      correctCount: 0,
      expectedCount: 0,
      falsePositives: [],
      missing: [],
      feedback: 'Caso de treino não encontrado.',
    };
  }

  const selected = new Set(Array.isArray(selectedIssueIds) ? selectedIssueIds : []);
  const expected = new Set(trainingCase.expectedIssues);
  const correct = trainingCase.expectedIssues.filter(issueId => selected.has(issueId));
  const missing = trainingCase.expectedIssues.filter(issueId => !selected.has(issueId));
  const falsePositives = [...selected].filter(issueId => !expected.has(issueId));
  const rawScore = (correct.length / trainingCase.expectedIssues.length) * 10 - falsePositives.length * 1.5;
  const score = Math.max(0, Math.round(rawScore * 10) / 10);
  const approved = score >= 8.5 && missing.length === 0 && falsePositives.length === 0;

  return {
    score,
    approved,
    correctCount: correct.length,
    expectedCount: trainingCase.expectedIssues.length,
    falsePositives,
    missing,
    feedback: approved
      ? 'Gabarito completo: você identificou os campos críticos antes de registrar a DUIMP.'
      : `Revise o caso: faltam ${missing.length} ponto(s) crítico(s) e há ${falsePositives.length} marcação(ões) indevida(s).`,
  };
}

export function createDuimpErrorCaseAttempt({
  caseId,
  selectedIssueIds = [],
  createdAt = new Date().toISOString(),
} = {}) {
  const result = evaluateDuimpErrorCase(caseId, selectedIssueIds);

  return {
    id: `${caseId || 'caso'}-${createdAt}`,
    caseId,
    selectedIssueIds: Array.isArray(selectedIssueIds) ? selectedIssueIds : [],
    score: result.score,
    approved: result.approved,
    correctCount: result.correctCount,
    expectedCount: result.expectedCount,
    falsePositiveCount: result.falsePositives.length,
    missingCount: result.missing.length,
    createdAt,
  };
}

export function summarizeDuimpCaseAttempts(attempts = []) {
  const safeAttempts = Array.isArray(attempts) ? attempts : [];
  const byCase = Object.fromEntries(DUIMP_ERROR_CASES.map(item => {
    const caseAttempts = safeAttempts.filter(attempt => attempt.caseId === item.id);
    const bestScore = caseAttempts.reduce((best, attempt) => Math.max(best, Number(attempt.score) || 0), 0);
    const approved = caseAttempts.some(attempt => attempt.approved);
    const lastAttempt = caseAttempts[0] || null;

    return [item.id, {
      caseId: item.id,
      attempts: caseAttempts.length,
      bestScore,
      approved,
      lastAttempt,
    }];
  }));

  const approvedCount = Object.values(byCase).filter(item => item.approved).length;

  return {
    totalAttempts: safeAttempts.length,
    approvedCount,
    totalCases: DUIMP_ERROR_CASES.length,
    byCase,
  };
}

export function evaluateDuimpFiscalRequirement({
  selectedDocumentIds = [],
  responseText = '',
} = {}) {
  const selected = new Set(Array.isArray(selectedDocumentIds) ? selectedDocumentIds : []);
  const requiredDocuments = DUIMP_FISCAL_REQUIREMENT_CASE.documentos
    .filter(documento => documento.required)
    .map(documento => documento.id);
  const allowedDocuments = new Set(DUIMP_FISCAL_REQUIREMENT_CASE.documentos.map(documento => documento.id));
  const missingDocuments = requiredDocuments.filter(documentId => !selected.has(documentId));
  const unnecessaryDocuments = [...selected].filter(documentId => {
    const documento = DUIMP_FISCAL_REQUIREMENT_CASE.documentos.find(item => item.id === documentId);
    return allowedDocuments.has(documentId) && documento && !documento.required;
  });
  const unknownDocuments = [...selected].filter(documentId => !allowedDocuments.has(documentId));
  const normalizedResponse = normalizeText(responseText);
  const foundExpectations = DUIMP_FISCAL_REQUIREMENT_CASE.respostaEsperada.filter(expectation => (
    expectation.aliases.some(alias => normalizedResponse.includes(normalizeText(alias)))
  ));
  const missingExpectations = DUIMP_FISCAL_REQUIREMENT_CASE.respostaEsperada.filter(expectation => !foundExpectations.includes(expectation));
  const hasMinimumLength = String(responseText ?? '').trim().length >= 220;
  const documentScore = ((requiredDocuments.length - missingDocuments.length) / requiredDocuments.length) * 4.5;
  const textScore = (foundExpectations.length / DUIMP_FISCAL_REQUIREMENT_CASE.respostaEsperada.length) * 4.5;
  const lengthScore = hasMinimumLength ? 1 : 0;
  const penalty = unnecessaryDocuments.length * 0.8 + unknownDocuments.length;
  const score = Math.max(0, Math.min(10, Math.round((documentScore + textScore + lengthScore - penalty) * 10) / 10));
  const approved = score >= 8
    && missingDocuments.length === 0
    && foundExpectations.length >= 5
    && hasMinimumLength
    && unknownDocuments.length === 0;

  return {
    score,
    approved,
    missingDocuments,
    unnecessaryDocuments,
    unknownDocuments,
    foundExpectations: foundExpectations.map(item => item.id),
    missingExpectations: missingExpectations.map(item => item.label),
    feedback: approved
      ? 'Resposta profissional: documentos essenciais anexados, narrativa defensável e pedido de baixa/continuidade bem estruturado.'
      : `A resposta ainda nao fecha a exigencia. Revise documentos faltantes (${missingDocuments.length}), pontos textuais faltantes (${missingExpectations.length}) e anexos que nao respondem ao fiscal (${unnecessaryDocuments.length}).`,
  };
}

export function createDuimpFiscalRequirementAttempt({
  selectedDocumentIds = [],
  responseText = '',
  createdAt = new Date().toISOString(),
} = {}) {
  const result = evaluateDuimpFiscalRequirement({ selectedDocumentIds, responseText });

  return {
    id: `${DUIMP_FISCAL_REQUIREMENT_CASE.id}-${createdAt}`,
    caseId: DUIMP_FISCAL_REQUIREMENT_CASE.id,
    selectedDocumentIds: Array.isArray(selectedDocumentIds) ? selectedDocumentIds : [],
    responseLength: String(responseText ?? '').trim().length,
    score: result.score,
    approved: result.approved,
    missingDocumentCount: result.missingDocuments.length,
    missingExpectationCount: result.missingExpectations.length,
    unnecessaryDocumentCount: result.unnecessaryDocuments.length,
    createdAt,
  };
}

export function buildDuimpFiscalRequirementDocument({
  operation = null,
  selectedDocumentIds = [],
  responseText = '',
  createdAt = new Date().toISOString(),
} = {}) {
  const createdDate = new Date(createdAt);
  const safeDate = Number.isNaN(createdDate.getTime()) ? new Date() : createdDate;
  const today = toIsoDate(safeDate);
  const result = evaluateDuimpFiscalRequirement({ selectedDocumentIds, responseText });
  const selected = new Set(Array.isArray(selectedDocumentIds) ? selectedDocumentIds : []);
  const selectedDocuments = DUIMP_FISCAL_REQUIREMENT_CASE.documentos
    .filter(documento => selected.has(documento.id));
  const documentoReferencia = operation?.documentos?.duimp?.numero
    || DUIMP_FISCAL_REQUIREMENT_CASE.dados.find(item => item.label === 'DUIMP')?.value
    || operation?.id
    || 'DUIMP de prática';
  const status = result.approved
    ? 'BAIXADA'
    : String(responseText ?? '').trim()
      ? 'RESPONDIDA'
      : 'ABERTA';
  const sequence = String(Math.abs(safeDate.getTime()) % 1000000).padStart(6, '0');

  return {
    id: `duimp-exigencia-${safeDate.getTime()}`,
    numero: `EXF-DUIMP-${safeDate.getFullYear()}-${sequence}`,
    status,
    dataAbertura: today,
    prazoResposta: addBusinessDaysIso(safeDate, 5),
    documentoReferencia,
    autoridade: 'Auditoria-Fiscal do exercício - Canal Amarelo',
    canal: DUIMP_FISCAL_REQUIREMENT_CASE.canal,
    fundamento: 'Conferência aduaneira documental para prática de importação e resposta a exigência fiscal.',
    itens: [
      {
        id: `duimp-exigencia-${safeDate.getTime()}-ncm`,
        severidade: 'ALTA',
        titulo: 'Classificacao fiscal e descricao tecnica',
        detalhe: 'NCM e descricao precisam ser defendidas por memoria de classificacao, catalogo/ficha tecnica e coerencia comercial.',
        exigencia: 'Apresentar memoria de classificacao fiscal, descricao tecnica completa e documentos do produto.',
        modulo: 'duimp',
      },
      {
        id: `duimp-exigencia-${safeDate.getTime()}-docs`,
        severidade: 'ALTA',
        titulo: 'Divergencia documental',
        detalhe: 'Packing List e BL/AWB apresentam divergencia de volumes/peso que pode comprometer a conferencia documental.',
        exigencia: 'Apresentar Packing List corrigido, BL/AWB confirmado ou carta explicativa do agente de carga.',
        modulo: 'logistica',
      },
      {
        id: `duimp-exigencia-${safeDate.getTime()}-valor`,
        severidade: 'MEDIA',
        titulo: 'Valor aduaneiro',
        detalhe: 'A base CIF precisa demonstrar VMLE, frete, seguro, acrescimos e premissas usadas no calculo.',
        exigencia: 'Apresentar memoria do valor aduaneiro e documentos de suporte para frete, seguro e tributos.',
        modulo: 'duimp',
      },
    ],
    minuta: DUIMP_FISCAL_REQUIREMENT_CASE.intimacao,
    respostaDeclarante: responseText,
    documentosApresentados: selectedDocuments.map(documento => documento.label).join('; '),
    decisaoFiscal: result.approved
      ? 'Resposta suficiente no treino: exigencia baixada e despacho pode prosseguir.'
      : 'Resposta ainda pendente no treino: revisar documentos e texto antes de pedir baixa.',
    dataResposta: String(responseText ?? '').trim() ? today : '',
    dataBaixa: result.approved ? today : '',
    operationId: operation?.id || null,
    scoreTreino: result.score,
    aprovadoNoTreino: result.approved,
    source: 'duimp-training',
    createdAt: safeDate.toISOString(),
    updatedAt: safeDate.toISOString(),
  };
}

export function summarizeDuimpFiscalRequirementAttempts(attempts = []) {
  const safeAttempts = Array.isArray(attempts) ? attempts : [];
  const bestScore = safeAttempts.reduce((best, attempt) => Math.max(best, Number(attempt.score) || 0), 0);

  return {
    totalAttempts: safeAttempts.length,
    bestScore,
    approved: safeAttempts.some(attempt => attempt.approved),
    lastAttempt: safeAttempts[0] || null,
  };
}

export function evaluateDuimpPhysicalInspection({
  selectedActionIds = [],
  responseText = '',
} = {}) {
  const selected = new Set(Array.isArray(selectedActionIds) ? selectedActionIds : []);
  const requiredActions = DUIMP_PHYSICAL_INSPECTION_CASE.acoes
    .filter(action => action.required)
    .map(action => action.id);
  const riskyActions = DUIMP_PHYSICAL_INSPECTION_CASE.acoes
    .filter(action => action.risky)
    .map(action => action.id);
  const allowedActions = new Set(DUIMP_PHYSICAL_INSPECTION_CASE.acoes.map(action => action.id));
  const missingActions = requiredActions.filter(actionId => !selected.has(actionId));
  const selectedRiskyActions = riskyActions.filter(actionId => selected.has(actionId));
  const unknownActions = [...selected].filter(actionId => !allowedActions.has(actionId));
  const normalizedResponse = normalizeText(responseText);
  const foundExpectations = DUIMP_PHYSICAL_INSPECTION_CASE.respostaEsperada.filter(expectation => (
    expectation.aliases.some(alias => normalizedResponse.includes(normalizeText(alias)))
  ));
  const missingExpectations = DUIMP_PHYSICAL_INSPECTION_CASE.respostaEsperada.filter(expectation => !foundExpectations.includes(expectation));
  const hasMinimumLength = String(responseText ?? '').trim().length >= 240;
  const actionScore = ((requiredActions.length - missingActions.length) / requiredActions.length) * 4.5;
  const textScore = (foundExpectations.length / DUIMP_PHYSICAL_INSPECTION_CASE.respostaEsperada.length) * 4.5;
  const lengthScore = hasMinimumLength ? 1 : 0;
  const penalty = selectedRiskyActions.length * 1.5 + unknownActions.length;
  const score = Math.max(0, Math.min(10, Math.round((actionScore + textScore + lengthScore - penalty) * 10) / 10));
  const approved = score >= 8
    && missingActions.length === 0
    && selectedRiskyActions.length === 0
    && foundExpectations.length >= 6
    && hasMinimumLength;

  return {
    score,
    approved,
    missingActions,
    selectedRiskyActions,
    unknownActions,
    foundExpectations: foundExpectations.map(item => item.id),
    missingExpectations: missingExpectations.map(item => item.label),
    feedback: approved
      ? 'Plano profissional: você preparou vistoria física, documentos, recinto, representante e resposta técnica sem assumir atalhos arriscados.'
      : `Plano incompleto para canal vermelho. Revise ações faltantes (${missingActions.length}), ações arriscadas (${selectedRiskyActions.length}) e pontos textuais faltantes (${missingExpectations.length}).`,
  };
}

export function createDuimpPhysicalInspectionAttempt({
  selectedActionIds = [],
  responseText = '',
  createdAt = new Date().toISOString(),
} = {}) {
  const result = evaluateDuimpPhysicalInspection({ selectedActionIds, responseText });

  return {
    id: `${DUIMP_PHYSICAL_INSPECTION_CASE.id}-${createdAt}`,
    caseId: DUIMP_PHYSICAL_INSPECTION_CASE.id,
    selectedActionIds: Array.isArray(selectedActionIds) ? selectedActionIds : [],
    responseLength: String(responseText ?? '').trim().length,
    score: result.score,
    approved: result.approved,
    missingActionCount: result.missingActions.length,
    riskyActionCount: result.selectedRiskyActions.length,
    missingExpectationCount: result.missingExpectations.length,
    createdAt,
  };
}

export function buildDuimpPhysicalInspectionReport({
  operation = null,
  selectedActionIds = [],
  responseText = '',
  createdAt = new Date().toISOString(),
} = {}) {
  const createdDate = new Date(createdAt);
  const safeDate = Number.isNaN(createdDate.getTime()) ? new Date() : createdDate;
  const today = toIsoDate(safeDate);
  const result = evaluateDuimpPhysicalInspection({ selectedActionIds, responseText });
  const selected = new Set(Array.isArray(selectedActionIds) ? selectedActionIds : []);
  const selectedActions = DUIMP_PHYSICAL_INSPECTION_CASE.acoes.filter(action => selected.has(action.id));
  const missingActions = DUIMP_PHYSICAL_INSPECTION_CASE.acoes.filter(action => (
    action.required && !selected.has(action.id)
  ));
  const riskyActions = DUIMP_PHYSICAL_INSPECTION_CASE.acoes.filter(action => (
    action.risky && selected.has(action.id)
  ));
  const documentoReferencia = operation?.documentos?.duimp?.numero
    || DUIMP_PHYSICAL_INSPECTION_CASE.dados.find(item => item.label === 'DUIMP')?.value
    || operation?.id
    || 'DUIMP de prática';
  const sequence = String(Math.abs(safeDate.getTime()) % 1000000).padStart(6, '0');

  return {
    id: `duimp-vistoria-${safeDate.getTime()}`,
    numero: `VST-DUIMP-${safeDate.getFullYear()}-${sequence}`,
    tipo: 'RELATORIO_VISTORIA_FISICA',
    status: result.approved ? 'CONCLUIDO' : 'EM_REVISAO',
    dataVistoria: today,
    documentoReferencia,
    autoridade: 'Auditoria-Fiscal do exercício - Canal Vermelho',
    canal: DUIMP_PHYSICAL_INSPECTION_CASE.canal,
    fundamento: 'Conferência aduaneira documental e física para prática de importação, vistoria de carga e resposta operacional.',
    dadosCaso: DUIMP_PHYSICAL_INSPECTION_CASE.dados,
    intimacao: DUIMP_PHYSICAL_INSPECTION_CASE.intimacao,
    acoesExecutadas: selectedActions.map(action => action.label),
    acoesObrigatoriasFaltantes: missingActions.map(action => action.label),
    acoesRiscoSelecionadas: riskyActions.map(action => action.label),
    planoOperacional: responseText,
    conclusaoTreino: result.approved
      ? 'Plano suficiente no treino: vistoria preparada com base documental, representante, conferencia fisica e registro de ocorrencias.'
      : 'Plano ainda pendente no treino: revisar acoes, riscos e texto antes de executar a vistoria.',
    scoreTreino: result.score,
    aprovadoNoTreino: result.approved,
    operationId: operation?.id || null,
    source: 'duimp-training',
    createdAt: safeDate.toISOString(),
    updatedAt: safeDate.toISOString(),
  };
}

export function summarizeDuimpPhysicalInspectionAttempts(attempts = []) {
  const safeAttempts = Array.isArray(attempts) ? attempts : [];
  const bestScore = safeAttempts.reduce((best, attempt) => Math.max(best, Number(attempt.score) || 0), 0);

  return {
    totalAttempts: safeAttempts.length,
    bestScore,
    approved: safeAttempts.some(attempt => attempt.approved),
    lastAttempt: safeAttempts[0] || null,
  };
}

export function evaluateDuimpImportMission({
  completedStepIds = [],
  decisionId = '',
  responseText = '',
} = {}) {
  const completed = new Set(Array.isArray(completedStepIds) ? completedStepIds : []);
  const requiredSteps = DUIMP_IMPORT_MISSION.passos
    .filter(step => step.required)
    .map(step => step.id);
  const allowedSteps = new Set(DUIMP_IMPORT_MISSION.passos.map(step => step.id));
  const missingSteps = requiredSteps.filter(stepId => !completed.has(stepId));
  const unknownSteps = [...completed].filter(stepId => !allowedSteps.has(stepId));
  const selectedDecision = DUIMP_IMPORT_MISSION.decisoes.find(decision => decision.id === decisionId) || null;
  const normalizedResponse = normalizeText(responseText);
  const foundExpectations = DUIMP_IMPORT_MISSION.respostaEsperada.filter(expectation => (
    expectation.aliases.some(alias => normalizedResponse.includes(normalizeText(alias)))
  ));
  const missingExpectations = DUIMP_IMPORT_MISSION.respostaEsperada.filter(expectation => !foundExpectations.includes(expectation));
  const hasMinimumLength = String(responseText ?? '').trim().length >= 260;
  const stepScore = ((requiredSteps.length - missingSteps.length) / requiredSteps.length) * 5;
  const decisionScore = selectedDecision?.correct ? 1.5 : 0;
  const textScore = (foundExpectations.length / DUIMP_IMPORT_MISSION.respostaEsperada.length) * 2.5;
  const lengthScore = hasMinimumLength ? 1 : 0;
  const penalty = unknownSteps.length;
  const score = Math.max(0, Math.min(10, Math.round((stepScore + decisionScore + textScore + lengthScore - penalty) * 10) / 10));
  const approved = score >= 8
    && missingSteps.length === 0
    && selectedDecision?.correct
    && foundExpectations.length >= 6;

  return {
    score,
    approved,
    completedSteps: [...completed].filter(stepId => allowedSteps.has(stepId)),
    missingSteps,
    unknownSteps,
    selectedDecisionId: selectedDecision?.id || null,
    selectedDecisionText: selectedDecision?.texto || '',
    decisionCorrect: Boolean(selectedDecision?.correct),
    decisionFeedback: selectedDecision?.feedback || 'Escolha uma decisão profissional para fechar a missão.',
    foundExpectations: foundExpectations.map(item => item.id),
    missingExpectations: missingExpectations.map(item => item.label),
    feedback: approved
      ? 'Missão completa aprovada: você conectou base comercial, NCM, tratamento administrativo, documentos, custo, DUIMP, canal e nacionalização.'
      : `Missão ainda incompleta. Revise passos faltantes (${missingSteps.length}), decisão profissional (${selectedDecision?.correct ? 'ok' : 'pendente'}) e pontos textuais faltantes (${missingExpectations.length}).`,
  };
}

export function createDuimpImportMissionAttempt({
  completedStepIds = [],
  decisionId = '',
  responseText = '',
  createdAt = new Date().toISOString(),
} = {}) {
  const result = evaluateDuimpImportMission({ completedStepIds, decisionId, responseText });

  return {
    id: `${DUIMP_IMPORT_MISSION.id}-${createdAt}`,
    missionId: DUIMP_IMPORT_MISSION.id,
    completedStepIds: result.completedSteps,
    decisionId: result.selectedDecisionId,
    responseLength: String(responseText ?? '').trim().length,
    score: result.score,
    approved: result.approved,
    missingStepCount: result.missingSteps.length,
    missingExpectationCount: result.missingExpectations.length,
    createdAt,
  };
}

export function buildDuimpImportMissionReport({
  operation = null,
  completedStepIds = [],
  decisionId = '',
  responseText = '',
  createdAt = new Date().toISOString(),
} = {}) {
  const createdDate = new Date(createdAt);
  const safeDate = Number.isNaN(createdDate.getTime()) ? new Date() : createdDate;
  const today = toIsoDate(safeDate);
  const result = evaluateDuimpImportMission({ completedStepIds, decisionId, responseText });
  const completed = new Set(result.completedSteps);
  const sequence = String(Math.abs(safeDate.getTime()) % 1000000).padStart(6, '0');

  return {
    id: `duimp-missao-importacao-${safeDate.getTime()}`,
    numero: `MIS-IMP-DUIMP-${safeDate.getFullYear()}-${sequence}`,
    tipo: 'MISSAO_IMPORTACAO_DUIMP',
    titulo: DUIMP_IMPORT_MISSION.titulo,
    status: result.approved ? 'APROVADA' : 'EM_REVISAO',
    dataConclusao: today,
    operationId: operation?.id || null,
    documentoReferencia: operation?.documentos?.duimp?.numero || operation?.id || 'Operacao de importacao em treinamento',
    passosConcluidos: DUIMP_IMPORT_MISSION.passos
      .filter(step => completed.has(step.id))
      .map(step => step.label),
    passosFaltantes: DUIMP_IMPORT_MISSION.passos
      .filter(step => result.missingSteps.includes(step.id))
      .map(step => step.label),
    decisao: result.selectedDecisionText,
    decisaoCorreta: result.decisionCorrect,
    planoOperacional: responseText,
    scoreTreino: result.score,
    aprovadoNoTreino: result.approved,
    conclusaoTreino: result.feedback,
    source: 'duimp-training',
    createdAt: safeDate.toISOString(),
    updatedAt: safeDate.toISOString(),
  };
}

export function summarizeDuimpImportMissionAttempts(attempts = []) {
  const safeAttempts = Array.isArray(attempts) ? attempts : [];
  const bestScore = safeAttempts.reduce((best, attempt) => Math.max(best, Number(attempt.score) || 0), 0);

  return {
    totalAttempts: safeAttempts.length,
    bestScore,
    approved: safeAttempts.some(attempt => attempt.approved),
    lastAttempt: safeAttempts[0] || null,
  };
}

export function getDuimpTrainingReadiness(operation) {
  const checklist = [
    {
      id: 'tipo',
      label: 'Operação ativa é de importação',
      done: operation?.tipo === 'IMPORTACAO',
      action: 'Use ou crie uma operação de importação.',
    },
    {
      id: 'empresas',
      label: 'Importador e fornecedor definidos',
      done: hasValue(operation?.empresaBR) && hasValue(operation?.empresaExterior),
      action: 'Complete empresas antes de treinar DUIMP realista.',
    },
    {
      id: 'documentoComercial',
      label: 'Documento comercial existe',
      done: hasAnyDocument(operation, ['invoice', 'purchaseOrder', 'proforma']),
      action: 'Prepare Proforma, PO ou Invoice para alimentar a declaração.',
    },
    {
      id: 'itens',
      label: 'Itens com descrição/quantidade/valor existem',
      done: hasItemsInDocuments(operation),
      action: 'Inclua itens com descrição, NCM, quantidade e valor.',
    },
    {
      id: 'transporte',
      label: 'Transporte internacional indicado',
      done: hasAnyDocument(operation, ['bl', 'awb']) || hasValue(operation?.documentos?.duimp?.conhecimentoCarga),
      action: 'Informe BL/AWB/CRT ou dados de transporte.',
    },
    {
      id: 'licenciamento',
      label: 'LI/LPCO avaliado quando aplicável',
      done: hasAnyDocument(operation, ['li', 'lpco']) || hasValue(operation?.documentos?.duimp),
      action: 'Cheque tratamento administrativo antes do registro.',
    },
    {
      id: 'duimp',
      label: 'DUIMP registrada ou em elaboração',
      done: hasAnyDocument(operation, ['duimp']),
      action: 'Elabore a DUIMP no módulo para fechar o treino.',
    },
  ];

  const doneCount = checklist.filter(item => item.done).length;
  const score = Math.round((doneCount / checklist.length) * 100);
  const next = checklist.find(item => !item.done);

  return {
    score,
    doneCount,
    total: checklist.length,
    status: score >= 85 ? 'pronta' : score >= 55 ? 'treinavel' : 'inicial',
    checklist,
    nextAction: next?.action || 'Operação pronta para treino de exigência, canal e pós-despacho.',
  };
}
