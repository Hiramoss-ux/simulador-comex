/**
 * INSTRUÇÃO ADUANEIRA — currículo dos módulos do Portal Único Siscomex.
 *
 * PROCEDÊNCIA DO CONTEÚDO
 * Todo o material desta trilha foi extraído dos manuais oficiais publicados
 * pelo Siscomex. Cada trilha declara o manual e a versão de onde veio, e cada
 * regra referencia o item do manual. Nada aqui é inferência: quando o manual
 * delega a regra ao modelo configurado pelo órgão anuente ou remete a outra
 * norma, o texto diz isso em vez de fixar um comportamento.
 *
 * Manuais utilizados:
 * - Manual de Preenchimento da DU-E, versão do manual de 09/07/2026 (release Paraná)
 * - Manual TA/LPCO — Visão Importador, versão do manual de 23/07/2026 (release Paraná)
 * - Manual TA/LPCO — Visão Exportador, versão 20.1
 * - Manual do Importador, Operador Estrangeiro, Catálogo de Produtos e Classif,
 *   versão do manual de 02/07/2026 (release Negro/Purus)
 *
 * As versões mudam com frequência. Antes de usar em operação real, confira a
 * versão vigente em gov.br/siscomex > Informações > Manuais.
 */

export const AMBIENTE_TREINAMENTO = 'https://val.portalunico.siscomex.gov.br/portal/';

export const TRILHAS = [
  // ============================================================
  // DU-E
  // ============================================================
  {
    id: 'due',
    titulo: 'DU-E — Declaração Única de Exportação',
    subtitulo: 'Elaborar, retificar e cancelar',
    fonte: {
      manual: 'Manual de Preenchimento da Declaração Única de Exportação',
      versao: 'Versão do manual de 09/07/2026 — release Paraná',
      url: 'https://www.gov.br/siscomex/pt-br/informacoes/manuais/manuais',
      video: 'https://youtu.be/JT7gYsYBnYI',
    },
    resumo:
      'A DU-E é elaborada por tela ou por serviço, a partir dos dados da Nota Fiscal Eletrônica. ' +
      'O sistema verifica o tratamento administrativo do produto ou do tipo de exportação. ' +
      'Caminho: Módulo Exportação > Declaração Única de Exportação > Elaborar DU-E > Nova.',

    alertaPrincipal: {
      titulo: 'O despachante não é o declarante',
      texto:
        'O manual alerta expressamente: o declarante é quem apresenta a DU-E e promove a operação de ' +
        'exportação. O despachante aduaneiro atua como representante legal do declarante, não como declarante. ' +
        'O rascunho pode ser preenchido pelo perfil "Ajudante de Despachante", mas somente o despachante ou o ' +
        'próprio exportador podem registrar a DU-E.',
    },

    passos: [
      {
        numero: 1,
        titulo: 'Informações Gerais',
        campos: [
          { nome: 'Declarante', regra: 'CNPJ ou CPF de quem apresenta a DU-E e promove a exportação.', atencao: 'O despachante é representante legal, não declarante.' },
          { nome: 'Forma de Exportação', regra: 'Opções conforme arts. 11 a 13 da IN RFB 1.702/17.' },
          { nome: 'Situação Especial', regra: 'Nenhuma (padrão), DU-E a posteriori, Embarque antecipado ou Exportação sem saída da mercadoria do país.', atencao: 'Determina quais códigos de enquadramento são aceitos.' },
          { nome: 'Tipo de documento fiscal', regra: 'NF-e, Nota Fiscal Formulário ou sem nota fiscal.' },
          { nome: 'Moeda de negociação ou referência', regra: 'Quando não há venda de bens, informa-se a moeda de referência.' },
          { nome: 'RUC', regra: 'Referência Única de Carga. Se não informada, o sistema gera.', atencao: 'Formato detalhado no bloco de regras.' },
          { nome: 'Local de Despacho e Embarque', regra: 'Unidade da RFB e Recinto Aduaneiro, pelas tabelas oficiais. Há opções de despacho fora de recinto, embarque fora de recinto e despacho domiciliar.' },
          { nome: 'Via Especial de Transporte', regra: 'Meios próprios, dutos, linhas de transmissão, em mãos, por reboque ou transporte vicinal fronteiriço.' },
          { nome: 'Informações Complementares', regra: 'Opcional, livre, até 2.000 caracteres.' },
        ],
      },
      {
        numero: 2,
        titulo: 'Notas Fiscais',
        campos: [
          { nome: 'Chave de acesso da NF-e', regra: '44 caracteres. O sistema importa os dados da nota.' },
        ],
        validacoes: [
          'Todos os CFOP dos itens da NF-e devem começar por 7.',
          'A NF-e deve estar na situação "autorizada".',
          'Todas as NCM da nota devem existir na tabela de NCM.',
          'A unidade tributável de cada item deve ser a unidade de medida estatística da NCM (uTrib Comércio Exterior).',
          'O país do importador deve ser o mesmo em todas as notas adicionadas.',
        ],
        atencao: 'A nota não pode ser excluída depois do detalhamento dos itens — somente até este passo.',
      },
      {
        numero: 3,
        titulo: 'Detalhamento dos Itens',
        campos: [
          { nome: 'Tratamento Prioritário', regra: 'Escolhido entre as opções disponíveis.' },
          { nome: 'NCM e atributos', regra: 'NCM e descrição migram da nota. Havendo atributos vinculados à NCM, devem ser preenchidos.' },
          { nome: 'Descrição Complementar', regra: 'Até 2.000 caracteres.', atencao: 'Se não couber, anexar documento com o detalhamento (número de série, chassi).' },
          { nome: 'Peso Líquido Total (kg)', regra: 'Por item; o sistema soma os itens.' },
          { nome: 'Condição de Venda', regra: 'Incoterm negociado com o importador.' },
          { nome: 'VMCV', regra: 'Valor da Mercadoria na Condição de Venda, na moeda negociada.' },
          { nome: 'VMLE', regra: 'Valor da Mercadoria no Local de Embarque, na moeda negociada.' },
          { nome: 'País de Destino', regra: 'Destino final, pode diferir do país do importador.', atencao: 'Deve ser igual ao informado pelo transportador na manifestação de embarque.' },
          { nome: 'Comissão de Agente', regra: 'Percentual, se houver.' },
          { nome: 'Enquadramento', regra: 'Até 4 códigos por item, validados no registro.' },
          { nome: 'CCPTC / CCROM', regra: 'Facultativos quando o país de destino final não pertencer ao Mercosul.' },
          { nome: 'Lista de LPCO', regra: 'Vinculação dos LPCO do item.' },
        ],
        atencao:
          'Migram da nota: CNPJ/CPF e nome do exportador, NCM, texto da posição, descrição da mercadoria (120 caracteres), ' +
          'unidades e quantidades estatística e comercializada, nome e endereço do importador. ' +
          'Limite: 500 itens por tela, 999 por webservice.',
      },
      {
        numero: 4,
        titulo: 'Anexação, diagnóstico e registro',
        campos: [
          { nome: 'Anexação', regra: 'Documentos instrutivos obrigatórios do despacho, exceto as NF-e. O sistema gera o dossiê automaticamente.' },
          { nome: 'Diagnosticar', regra: 'O sistema alerta campos obrigatórios não preenchidos, incompatibilidades e impedimentos.' },
          { nome: 'Registrar', regra: 'Gera número da DU-E, número da RUC e chave de acesso.' },
        ],
        atencao:
          'Com o número da DU-E e a chave de acesso, qualquer usuário consulta os dados — inclusive uma instituição ' +
          'financeira que precise conferir a operação para fechamento de câmbio.',
      },
    ],

    regras: [
      {
        titulo: 'Formato da RUC',
        texto:
          'A RUC atende à recomendação da OMA para Unique Consignment Reference. Formato: ' +
          '<ano><país><exportador><década><referência>, no máximo 35 caracteres. ' +
          'O <ano> é 1 dígito (7 = 2017, 8 = 2018). O <país> é sempre "BR". O <exportador> é o CNPJ com 8 dígitos ou o CPF com 11. ' +
          'A <década> é 1 dígito (1 = 2017, 2 = 2020). A <referência> tem de 1 a 23 caracteres com CNPJ, ou no máximo 20 com CPF. ' +
          'Referência fora das regras ou já usada gera erro.',
      },
      {
        titulo: 'LPCO na DU-E: registra mesmo sem deferimento',
        texto:
          'A DU-E pode ser registrada com LPCO ainda não deferido, e até sem LPCO vinculado. O controle administrativo ' +
          'fica "Pendente". Se o modelo não impede o desembaraço ou embarque, a exportação prossegue normalmente. ' +
          'O cadeado na tela indica modelo que impede o embarque: aí a exportação só conclui com a autorização do anuente.',
      },
      {
        titulo: 'Campos que precisam bater com o LPCO',
        texto:
          'Alguns campos devem ser informados na DU-E exatamente iguais ao que consta no LPCO — são os de "origem DU-E". ' +
          'Divergência gera mensagem apontando o campo, por exemplo: "O LPCO informado é incompatível com a operação. ' +
          'Campos incompatíveis: País de destino". Também há recusa por falta de saldo no LPCO.',
      },
      {
        titulo: 'Cancelamento depende da situação do controle aduaneiro',
        texto:
          'Registrada: cancelamento livre, sem justificativa. Apresentada para despacho: não é possível cancelar, por estar em análise de risco. ' +
          'Selecionada para conferência, embarque antecipado pendente de autorização ou em análise fiscal: gera solicitação com justificativa obrigatória, ' +
          'analisada por Auditor-Fiscal. Desembaraçada ou embarque antecipado autorizado, desde que a carga não tenha sido entregue, consolidada ou vinculada ' +
          'a documento de transporte: cancelamento livre. Averbada: além da justificativa, exige número de processo administrativo protocolado antes.',
      },
      {
        titulo: 'Retificação',
        texto:
          'Enquanto o controle aduaneiro estiver "registrada", a DU-E é livremente retificada, sem justificativa e sem gerar solicitação. ' +
          'A justificativa só é obrigatória depois da apresentação para despacho. Carta de correção de NF-e não corrige DU-E.',
      },
      {
        titulo: 'Averbação',
        texto:
          'Averbar significa que toda a carga foi exportada. As notas fiscais dessa DU-E não podem ser usadas em outra exportação. ' +
          'Excluir nota de DU-E averbada ou cancelar a DU-E inviabiliza o uso daquelas notas em nova DU-E.',
      },
      {
        titulo: 'Verificação estatística da Secex',
        texto:
          'Quando VMLE por peso líquido ou por quantidade estatística fica fora dos parâmetros históricos, o sistema exige dados de contato ' +
          'e justificativa no item. Preenchidos, a DU-E é registrada sem anuência prévia da Secex; o DIEST pode contatar depois para confirmar os valores.',
      },
      {
        titulo: 'Imposto de Exportação',
        texto:
          'O módulo Tratamento Tributário identifica a incidência pela NCM e pelo país de destino. Havendo tributo a recolher, abre-se a aba "Tributação" ' +
          'para dados do DARF e anexação dos comprovantes. Para efeito de cálculo, considera-se ocorrido o fato gerador na data de registro da DU-E ' +
          '(Regulamento Aduaneiro, art. 213, parágrafo único — a DU-E substituiu o RE).',
      },
    ],

    enquadramentos: [
      { codigo: '81101', descricao: 'Drawback integrado suspensão — exige informar o Ato Concessório.' },
      { codigo: '81105', descricao: 'Drawback isenção — incluído na retificação específica de vinculação.' },
      { codigo: '81195 / 99195', descricao: 'Devolução de mercadoria importada amparada por drawback.' },
      { codigo: '81501, 81502, 81503', descricao: 'Exportação financiada — abre campo "Valor financiado", obrigatório.' },
      { codigo: '99108, 99123, 99124, 99132, 99133, 99135, 99185, 99197', descricao: 'Reexportação — abre "incluir documentos de importação" (DI, DSI, e-DBV, DUIMP).' },
      { codigo: '99103, 99106, 99111, 99114, 99122', descricao: 'Operações vinculadas a exportação ou importação anterior.' },
      { codigo: '90001, 90003, 90005, 90009, 90015, 90055, 90099, 90115', descricao: 'Exportação temporária — informar dias fora do país.' },
      { codigo: '80170 / 99170', descricao: 'Regularização de exportação temporária — exige situação especial "DU-E a posteriori".' },
      { codigo: '80102 → 80802', descricao: 'Consignação e sua regularização por venda, com "DU-E a posteriori".' },
      { codigo: '80107, 80140, 80150, 80307', descricao: 'Exportação ficta — situação especial "Exportação sem saída da mercadoria do país".' },
      { codigo: '99999951', descricao: 'DU-E sem nota simplificada: retorno de mercadoria ao exterior antes do registro da DI.' },
    ],

    erros: [
      'Achar que o despachante é o declarante da DU-E.',
      'Adicionar NF-e com CFOP que não começa por 7, ou nota não autorizada.',
      'Unidade tributável da nota diferente da unidade estatística da NCM.',
      'Misturar notas com países de importador diferentes na mesma DU-E.',
      'Tentar corrigir a DU-E por carta de correção da NF-e.',
      'Excluir nota depois do detalhamento dos itens — não é mais permitido.',
      'Registrar embarque antecipado e esquecer de retificar para incluir a NF-e: a DU-E não passa para averbada.',
    ],
  },

  // ============================================================
  // LPCO
  // ============================================================
  {
    id: 'lpco',
    titulo: 'LPCO — Licença, Permissão, Certificado ou Outro documento',
    subtitulo: 'Tratamento administrativo na importação',
    fonte: {
      manual: 'Manual de Preenchimento do Módulo TA/LPCO — Visão Importador',
      versao: 'Versão do manual de 23/07/2026 — release Paraná',
      url: 'https://www.gov.br/siscomex/pt-br/informacoes/manuais/manuais',
      video: 'https://youtu.be/bLwJ3-H2HRo',
    },
    resumo:
      'O LPCO é o instrumento eletrônico do controle administrativo do tipo autorização, quando a legislação exige ' +
      'anuência prévia de órgão da Administração Pública. Também serve para registrar e gerenciar outros documentos ' +
      'administrativos, incluindo exigências técnicas, sanitárias, ambientais e recolhimento de taxas.',

    alertaPrincipal: {
      titulo: 'Antes de pedir: descubra se há anuência',
      texto:
        'Há duas formas oficiais de verificar se a operação exige LPCO: o Simulador do Tratamento Administrativo de ' +
        'Importação e o módulo Classif. No Classif, ao selecionar a NCM aparece uma pasta "imp" com tratamento ' +
        'administrativo, tributos, acordos comerciais e os atributos necessários ao Catálogo de Produtos.',
    },

    numeracao: [
      { tipo: 'LPCO de importação registrado', formato: 'I + ano (2 dígitos) + 8 dígitos', exemplo: 'I2600000123' },
      { tipo: 'LPCO de exportação registrado', formato: 'E + ano (2 dígitos) + 8 dígitos', exemplo: 'E1700000124' },
      { tipo: 'Rascunho', formato: 'R + ano (2 dígitos) + 8 dígitos', exemplo: 'R2600000123' },
    ],

    abas: [
      { nome: 'Formulário LPCO', conteudo: 'Dados gerais do importador, itens do LPCO, informações adicionais e informações ao importador.' },
      { nome: 'Documentos Anexados', conteudo: 'Até 40 documentos, 15 MB cada. Todos os órgãos envolvidos na operação enxergam os anexos.' },
      { nome: 'Análise, Exigências e Solicitações', conteudo: 'Situação da análise, início e fim de vigência, exigências e respostas, solicitações de retificação, prorrogação e compatibilização.' },
      { nome: 'Vínculos', conteudo: 'Duimp vinculadas, datas de vinculação e desvinculação, registro e desembaraço, quantidades consumidas e saldos restantes.' },
      { nome: 'Histórico', conteudo: 'Registro, exigências, deferimento, cancelamento, versão vigente e situação das solicitações.' },
      { nome: 'Informações Gerais', conteudo: 'Metadados do modelo — é aqui que se descobre o comportamento do LPCO.' },
    ],

    metadadosModelo: [
      'Órgão anuente, número e nome do modelo',
      'Número do tratamento administrativo',
      'Preenchido por (importador ou anuente)',
      'Retificável: sempre, nunca ou até o desembaraço',
      'Válido para mais de uma Duimp',
      'Permite utilização pelo CNPJ raiz',
      'Requer catálogo de produtos',
      'Validade padrão',
      'Impede o desembaraço',
      'É prévio ao embarque',
      'É passível de inspeção',
      'Requer pagamento de taxa para análise',
      'Base legal do tratamento administrativo e base legal do documento',
    ],

    regras: [
      {
        titulo: 'Taxa de anuência muda a situação inicial',
        texto:
          'Se o modelo exige taxa, o pedido nasce em "Aguardando pagamento" e nada pode ser alterado nele, exceto o cancelamento ' +
          'pelo próprio solicitante. Quando a taxa é recebida pelo órgão ou processada pelo PCCE, passa a "Para análise". ' +
          'A taxa pode incidir no registro, na resposta de exigência, na retificação, na prorrogação e na compatibilização.',
      },
      {
        titulo: 'Exigência parada 90 dias é cancelada automaticamente',
        texto:
          'O módulo LPCO roda diariamente uma rotina que cancela todo LPCO que permanecer em "Em exigência" por mais de 90 dias. ' +
          'É o prazo que mais silenciosamente derruba operação.',
      },
      {
        titulo: 'Responder exigência trava o formulário',
        texto:
          'Ao confirmar o cumprimento da exigência, o sistema não permite mais retificações até nova manifestação do anuente, ' +
          'e a situação passa a "Resposta de exigência". Enquanto não confirmar, é possível salvar rascunho mantendo "Em exigência".',
      },
      {
        titulo: 'Cancelamento pelo importador tem situações fechadas',
        texto:
          'Só é possível cancelar LPCO em "Para análise", "Em análise", "Em exigência" ou "Resposta de exigência". ' +
          'LPCO deferido já vinculado a Duimp desembaraçada não pode ser cancelado. Duimp em curso com LPCO cancelado precisa ser retificada ' +
          'para excluir o LPCO e incluir outro.',
      },
      {
        titulo: 'Vinculação à Duimp: produto e versão têm de coincidir',
        texto:
          'O LPCO precisa estar deferido e compatível. O número e a versão do produto informados na Duimp devem ser os mesmos do LPCO — ' +
          'se divergirem, o sistema não permite a vinculação. O sistema também aponta divergência em campos comuns e falta de saldo, ' +
          'por exemplo: "O LPCO informado não possui saldo para o(s) campo(s): NCM 02102000 — Peso líquido (kg)".',
      },
      {
        titulo: 'Canal do anuente não é o canal da RFB',
        texto:
          'Nos LPCO passíveis de inspeção, o órgão anuente atribui canal verde, amarelo ou vermelho especificamente para o LPCO. ' +
          'O manual é explícito: essa parametrização não se relaciona com a parametrização da RFB na análise da Duimp.',
      },
      {
        titulo: 'Três tipos de solicitação',
        texto:
          'Prorrogação: só de LPCO deferido e antes do fim de vigência, analisada pelo mesmo anuente. ' +
          'Retificação: quando o modelo permitir, em alguns casos até após o desembaraço; se a Duimp for desembaraçada, retificações pendentes ' +
          'são canceladas automaticamente, salvo modelos retificáveis após o desembaraço. ' +
          'Compatibilização: tipo de retificação que inclui no LPCO uma versão retificada de produto, para vincular a Duimp já registrada.',
      },
      {
        titulo: 'LPCO retroativo',
        texto:
          'Serve para retificar Duimp em pré ou pós-desembaraço quando o importador não tem LPCO vigente na data de registro daquela Duimp. ' +
          'Aceita versões de catálogo desativadas. Na vinculação, o sistema compara a data de registro da Duimp com a data de referência do LPCO: ' +
          'sendo anterior ou igual, e estando o LPCO vigente hoje, a vinculação é aceita.',
      },
      {
        titulo: 'Vincular LPCO a outro LPCO',
        texto:
          'Algumas operações exigem mais de um LPCO do mesmo anuente — tipicamente um cadastro de empresa ou registro de produto, mais a ' +
          'autorização da operação. O LPCO a vincular precisa ser do modelo requerido, do mesmo CNPJ, ter o mesmo código e versão do produto ' +
          'quando aplicável, estar deferido e vigente.',
      },
      {
        titulo: 'Cotas e estorno',
        texto:
          'O Controlador de Cotas acompanha saldo global por ordem de registro e cota máxima por empresa, além da cota performance. ' +
          'Esgotada a cota, os valores de retificação a menor, cancelamento ou vencimento se acumulam e só são liberados no primeiro dia do mês seguinte, ' +
          'a partir das 00h01. Enquanto não vira o mês, o importador fica impedido de registrar novo LPCO naquela cota.',
      },
      {
        titulo: 'Certificado de Origem Digital (COD)',
        texto:
          'O COD comprova origem para preferências tarifárias, substituindo o certificado em papel. É gerado por upload de arquivo XML, que o sistema ' +
          'valida e converte em LPCO. Integrado à RFB, pode ser consultado no curso do despacho sem apresentação física.',
      },
    ],

    limites: [
      'Até 100 rascunhos por CPF/CNPJ.',
      'Até 40 documentos anexados por LPCO, de até 15 MB cada.',
      'Até 10 consultas preferenciais salvas.',
      'Mensagens ao anuente de até 4.000 caracteres, quando o modelo permitir.',
      'Digitalização recomendada a 300 dpi — documento ilegível é desconsiderado na análise.',
    ],

    erros: [
      'Deixar LPCO parado em exigência e perder o pedido para o cancelamento automático de 90 dias.',
      'Gerar nova versão do produto para atender exigência no curso do despacho — a Duimp já registrada não aceita. O correto é retificar.',
      'Registrar Duimp com versão de produto diferente da autorizada no LPCO.',
      'Esquecer que modelo com taxa fica travado em "Aguardando pagamento".',
      'Confundir o canal do anuente com o canal da RFB.',
      'Pedir prorrogação depois do fim de vigência.',
    ],
  },

  // ============================================================
  // Catálogo de Produtos
  // ============================================================
  {
    id: 'catalogo',
    titulo: 'Catálogo de Produtos',
    subtitulo: 'A base da DUIMP',
    fonte: {
      manual: 'Manual do Importador, Operador Estrangeiro, Catálogo de Produtos e Classif',
      versao: 'Versão do manual de 02/07/2026 — release Negro/Purus',
      url: 'https://www.gov.br/siscomex/pt-br/informacoes/manuais/manuais',
      video: 'https://youtu.be/6LT0TzUkVvo',
    },
    resumo:
      'O Catálogo mantém produtos e operadores estrangeiros por empresa, para reuso nas operações. O produto é vinculado ao ' +
      'CNPJ raiz (8 dígitos) e pode ser usado por qualquer filial (14 dígitos), mas não é compartilhável entre CNPJ raiz diferentes, ' +
      'ainda que do mesmo grupo.',

    alertaPrincipal: {
      titulo: 'Sem catálogo não há DUIMP',
      texto:
        'Para realizar uma operação de importação com Duimp, é obrigatório que um item da Duimp corresponda a um item de Catálogo ' +
        'da empresa. Informações preenchidas direto na Duimp, sem referência ao Catálogo, são registradas automaticamente no Catálogo do importador. ' +
        'O Catálogo não classifica: ele descreve. A classificação fiscal continua sendo responsabilidade do importador.',
    },

    situacoes: [
      { nome: 'Ativado', descricao: 'Disponível para uso em novas operações.' },
      { nome: 'Desativado', descricao: 'Sem nenhuma versão ativa para novas operações.' },
      { nome: 'Rascunho', descricao: 'Preenchimento em andamento. Excluído automaticamente em 90 dias — ative antes disso.' },
    ],

    campos: [
      { nome: 'CPF/CNPJ raiz responsável', regra: 'Só aparecem as empresas em que o usuário tem perfil Gestor.' },
      { nome: 'Código do Produto', regra: 'Sequencial gerado pelo sistema, iniciado em 0000000001 por CNPJ raiz.' },
      { nome: 'Versão', regra: 'Inicia em 1 quando o produto é salvo e ativado.' },
      { nome: 'Modalidade de operação', regra: 'Importação ou Exportação.' },
      { nome: 'NCM', regra: 'Pesquisável pela lupa ou digitada.' },
      { nome: 'Descrição NCM', regra: 'Preenchida automaticamente conforme a TEC.' },
      { nome: 'Unidade de medida estatística', regra: 'Preenchida automaticamente pela NCM.' },
      { nome: 'Código Interno', regra: 'Código próprio da empresa. Aceita letras, números e especiais; permite vários por produto.' },
      { nome: 'Fabricante/Produtor', regra: 'Um ou mais, conhecidos ou não, de países iguais ou diferentes.', atencao: 'O país de origem é obrigatório mesmo quando o fabricante não é conhecido.' },
      { nome: 'Denominação do Produto', regra: 'Até 100 caracteres. Ex.: "laranja", "trator de esteira".' },
      { nome: 'Complementação do Produto', regra: 'Até 3.700 caracteres, para o que não cabe nos atributos.', atencao: 'É onde se informa equipamento incompleto ou desmontado — a ausência presume equipamento completo e montado.' },
    ],

    atributos: {
      resumo:
        'Atributos parametrizam as características do produto. São criados por solicitação de órgão anuente ou da RFB, ' +
        'vinculados a uma ou mais NCM, podendo abranger capítulos ou posições inteiras. A lista por NCM é atualizada diariamente, em XML e JSON.',
      formatos: ['booleano', 'data', 'data/hora', 'lista estática', 'número inteiro', 'número real', 'texto'],
      tipos: [
        { nome: 'Condicionado', descricao: 'Só é pedido conforme o valor de outro atributo (condicionante). Ex.: máquina de lavar residencial pede consumo de água, potência e eficiência; industrial pede modelo e número de fases.' },
        { nome: 'Multivalorado', descricao: 'Aceita dois ou mais valores.' },
        { nome: 'Composto', descricao: 'Conceito estruturado em subatributos. Ex.: Composição do Tecido > Tipo do tecido + Percentual.' },
      ],
      quandoNaoSeAplica:
        'Em atributo do formato texto, use "Não se aplica" quando o produto não possui aquela característica, e "não disponível" quando ' +
        'a informação não é fornecida pelo exportador ou fabricante.',
    },

    versionamento: {
      titulo: 'Nova versão x versão retificada — o erro mais caro do módulo',
      texto:
        'A nova versão vale a partir da data do seu registro e serve para operações futuras. A versão retificada (ex.: 2.1) tem a mesma ' +
        'vigência da versão que a originou e vale para operações já registradas. ' +
        'O manual nomeia o erro comum: gerar nova versão de produto para atender exigência no curso do despacho. Essa nova versão não será aceita ' +
        'em Duimp já registrada — o correto é retificar o produto. Quando a versão retificada diverge da versão autorizada no LPCO, usa-se a ' +
        'solicitação de compatibilização do LPCO.',
    },

    identicoSemelhante: {
      identico:
        'Mesma NCM, todos os atributos com os mesmos valores, e "Denominação do Produto" e "Detalhamento complementar" exatamente iguais, ' +
        'ainda que vazios. O sistema NÃO permite cadastrar, nem por tela nem por API.',
      semelhante:
        'Mesma NCM, todos os atributos iguais, mas pelo menos um dos campos de texto diferente. O sistema emite aviso e permite o cadastro.',
    },

    acoes: [
      { nome: 'Gerar Nova Versão', efeito: 'Cria a versão seguinte. Exige alterar ao menos um valor de atributo, senão o sistema recusa.' },
      { nome: 'Copiar Produto', efeito: 'Cria produto novo a partir de qualquer versão, ativada ou não. Nasce na Versão 1.' },
      { nome: 'Retificar Produto', efeito: 'Gera versão retificada; a versão anterior é desativada.' },
      { nome: 'Alterar Produto', efeito: 'Muda código interno e fabricante/produtor. Não gera nova versão nem versão retificada.' },
      { nome: 'Desativar', efeito: 'Só aparece em produto já ativado.' },
      { nome: 'Incluir com Data Retroativa', efeito: 'Cria produto com os atributos vigentes na data de registro da Duimp. Fica ativo somente naquele dia.' },
    ],

    perfilGestor:
      'A inclusão e a edição exigem perfil Gestor no Catálogo, concedido pelo responsável legal no módulo Cadastro de Intervenientes. ' +
      'Há representação por dirigente funcionário, despachante, mandatário ou terceiro — e apenas a representação por terceiros ' +
      'NÃO permite indicar o representante como Gestor. Sem o perfil, o usuário apenas consulta e seleciona produtos.',

    erros: [
      'Deixar produto em rascunho e perdê-lo na exclusão automática de 90 dias.',
      'Gerar nova versão em vez de retificar durante o despacho.',
      'Tentar compartilhar catálogo entre CNPJ raiz diferentes do mesmo grupo.',
      'Esquecer de informar equipamento desmontado na complementação — presume-se completo e montado.',
      'Cadastrar produto idêntico a outro já existente.',
    ],
  },

  // ============================================================
  // Operador Estrangeiro
  // ============================================================
  {
    id: 'operador',
    titulo: 'Operador Estrangeiro',
    subtitulo: 'Fabricante e exportador',
    fonte: {
      manual: 'Manual do Importador, Operador Estrangeiro, Catálogo de Produtos e Classif',
      versao: 'Versão do manual de 02/07/2026 — release Negro/Purus',
      url: 'https://www.gov.br/siscomex/pt-br/informacoes/manuais/manuais',
      video: 'https://youtu.be/CGG_QO8LIQk',
    },
    resumo:
      'Cadastro do fabricante ou exportador do produto, vinculável a um ou mais itens do Catálogo. Pode ser registrado sem vínculo imediato ' +
      'com produto. Quando o operador não é conhecido, é obrigatório informar ao menos o país de origem da mercadoria.',

    alertaPrincipal: {
      titulo: 'O TIN é a chave',
      texto:
        'O Número de Identificação (TIN — Trader Identification Number) é descrito no manual como "a chave para diversos benefícios". ' +
        'O preenchimento é opcional, mas é de suma importância informá-lo corretamente. A forma usual é solicitar ao operador estrangeiro; ' +
        'não sendo fornecido, pode ser criado pelo usuário, desde que único para cada operador.',
    },

    campos: [
      { nome: 'CPF/CNPJ raiz responsável', regra: 'Só as empresas em que o usuário é Gestor no Catálogo.', obrigatorio: true },
      { nome: 'País', regra: 'País do operador estrangeiro.', obrigatorio: true },
      { nome: 'Número de identificação (TIN)', regra: 'Opcional na inclusão comum; a tela de inclusão com data retroativa o traz como obrigatório. Único por operador.', obrigatorio: false },
      { nome: 'Nome', regra: 'Nome da empresa.', obrigatorio: true },
      { nome: 'E-mail de contato', regra: 'Contato da empresa.', obrigatorio: false },
      { nome: 'Código interno', regra: 'Código do fabricante nos controles logísticos ou de fornecedores do importador.', obrigatorio: false },
      { nome: 'Código postal', regra: 'ZIP code, somente números, sem hífen.', obrigatorio: false },
      { nome: 'Logradouro', regra: 'Endereço do operador estrangeiro.', obrigatorio: true },
      { nome: 'Cidade', regra: 'Cidade do operador estrangeiro.', obrigatorio: true },
      { nome: 'Subdivisão (Estado, província)', regra: 'A lista depende da cidade selecionada.', obrigatorio: false },
      { nome: 'Identificação adicional', regra: 'Outros identificadores de agências emissoras diversas.', obrigatorio: false },
    ],

    regras: [
      {
        titulo: 'Não recebe código visível',
        texto:
          'Diferentemente do Catálogo de Produtos, o Operador Estrangeiro não ganha um código de sistema visível ao usuário. ' +
          'Ao salvar, entra automaticamente como "Ativado", na Versão 1.',
      },
      {
        titulo: 'Versão retificada só enxerga produto da mesma data',
        texto:
          'A diferença entre versionar e retificar está na data em que o operador pode ser vinculado a um produto. ' +
          'A versão retificada (ex.: 2.1) só é visível para as versões do produto ativas na mesma data. ' +
          'A nova versão vale da data de criação em diante.',
      },
      {
        titulo: 'Versão retroativa atende exigência da RFB',
        texto:
          'Serve para atender demanda de correção da RFB durante o despacho, após o registro da Duimp, quando a informação inexata ' +
          'envolve o fabricante ou o exportador. Inclui-se novo operador com data retroativa.',
      },
      {
        titulo: 'Desativar desvincula tudo',
        texto:
          'Ao desativar, o sistema exclui em todos os produtos os fabricantes que referenciam aquele operador. ' +
          'O alerta é explícito na tela antes de confirmar.',
      },
      {
        titulo: 'Brasil como fabricante',
        texto:
          'É possível escolher o Brasil como país fabricante — caso de reimportação. Sendo o fabricante conhecido, o sistema não aciona o ' +
          'módulo Operador Estrangeiro: pede apenas o CPF ou CNPJ do fabricante brasileiro.',
      },
    ],

    erros: [
      'Deixar o TIN em branco por ser opcional.',
      'Criar TIN duplicado para operadores diferentes.',
      'Desativar operador sem perceber que isso desvincula todos os produtos.',
      'Usar nova versão quando a RFB pediu correção retroativa no curso do despacho.',
    ],
  },
];

export function getTrilha(id) {
  return TRILHAS.find(trilha => trilha.id === id) || null;
}

export function listarFontes() {
  return TRILHAS.map(trilha => ({ id: trilha.id, titulo: trilha.titulo, ...trilha.fonte }));
}

/** Todos os erros catalogados, para o modo revisão. */
export function listarErrosComuns() {
  return TRILHAS.flatMap(trilha =>
    (trilha.erros || []).map(erro => ({ trilha: trilha.id, tituloTrilha: trilha.titulo, erro })),
  );
}

export default { TRILHAS, AMBIENTE_TREINAMENTO, getTrilha, listarFontes, listarErrosComuns };
