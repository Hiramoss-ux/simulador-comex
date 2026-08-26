/**
 * Catálogo de riscos operacionais e o que cada um provoca no despacho.
 *
 * POR QUE ISTO EXISTE
 * O Gerador de Cenários descreve o risco em texto livre ("Descrição genérica
 * pode dificultar a conferência da NCM"). Enquanto isso ficava só no enunciado,
 * o cenário era leitura: o LPCO nascia limpo, a carga sem bloqueio e o canal
 * sorteado ignorava o caso. Aqui o texto vira consequência mecânica.
 *
 * COMO CLASSIFICA
 * Por padrão textual sobre o que o cenário escreveu. É reconhecimento por
 * palavra-chave, não interpretação: um cenário que descreva um risco com
 * vocabulário fora dos padrões abaixo simplesmente não é classificado — e
 * nesse caso o simulador não inventa consequência.
 *
 * SOBRE OS PESOS DE CANAL
 * Os deltas deslocam a probabilidade do sorteio já existente na DUIMP, que
 * pondera país de origem e valor. O cenário aumenta a chance, não decide o
 * canal — como na parametrização real, em que o perfil de risco influencia
 * sem ser determinístico.
 */

/** Deltas aplicados sobre os pesos base do sorteio de canal. */
function canal({ amarelo = 0, vermelho = 0, cinza = 0 } = {}) {
  return { amarelo, vermelho, cinza };
}

export const RISCOS_OPERACIONAIS = Object.freeze([
  {
    id: 'divergencia-documental',
    label: 'Divergência entre invoice, packing list e conhecimento',
    explicacao:
      'Dados que não batem entre os documentos comerciais e o de transporte são a causa mais comum de conferência documental.',
    padroes: [
      /diverg[êe]ncia entre (a )?(invoice|fatura|descri)/i,
      /diverg[êe]ncia.*packing list/i,
      /diverg[êe]ncia entre lote/i,
      /descri[çc][ãa]o comercial divergente/i,
      /documentos sem diverg[êe]ncias/i,
      /descri[çc][ãa]o id[êe]ntica entre/i,
    ],
    efeitos: {
      canal: canal({ amarelo: 0.14, vermelho: 0.04 }),
      exigenciaPorOrgao: { mapa: 'mapa-peso-divergente' },
      bloqueioCarga: null,
      divergenciaConferencia: false,
    },
    comoResolver: 'Conciliar invoice, packing list e conhecimento antes do registro. Retificar na origem o que estiver errado.',
  },
  {
    id: 'divergencia-peso',
    label: 'Peso ou quantidade divergente da carga física',
    explicacao:
      'Quando a conferência no recinto acusa peso ou volume diferente do manifestado, o CE precisa ser retificado antes do registro da declaração.',
    padroes: [
      /peso e quantidade divergentes/i,
      /diverg[êe]ncia de peso/i,
      /quantidade divergentes/i,
      /quantidade em metros precisa bater/i,
      /confirma[çc][ãa]o de peso bruto/i,
    ],
    efeitos: {
      canal: canal({ amarelo: 0.10, vermelho: 0.08 }),
      exigenciaPorOrgao: { mapa: 'mapa-peso-divergente' },
      bloqueioCarga: null,
      divergenciaConferencia: true,
    },
    comoResolver: 'Retificar o CE Mercante com o peso aferido e conciliar com o packing list antes de registrar a declaração.',
  },
  {
    id: 'descricao-generica',
    label: 'Descrição genérica ou incompleta da mercadoria',
    explicacao:
      'Descrição que não permite identificar material, composição e uso fragiliza a NCM e puxa conferência física.',
    padroes: [
      /descri[çc][ãa]o (comercial )?gen[ée]rica/i,
      /descri[çc][ãa]o incompleta/i,
      /descri[çc][ãa]o comercial abreviada/i,
      /sem detalhar/i,
      /n[ãa]o detalhados/i,
      /sem gramatura/i,
      /composi[çc][ãa]o e o uso n[ãa]o estiverem claros/i,
      /descri[çc][ãa]o bil[íi]ngue/i,
    ],
    efeitos: {
      canal: canal({ amarelo: 0.08, vermelho: 0.14 }),
      exigenciaPorOrgao: null,
      bloqueioCarga: null,
      divergenciaConferencia: false,
    },
    comoResolver: 'Completar a descrição no Catálogo de Produtos com material, composição, aplicação e demais atributos da NCM.',
  },
  {
    id: 'classificacao-fiscal',
    label: 'Classificação fiscal sem base técnica',
    explicacao:
      'NCM errada muda tributo e arrasta tratamento administrativo errado — o erro raramente fica só no imposto.',
    padroes: [
      /classifica[çc][ãa]o fiscal incorreta/i,
      /NCM sem base t[ée]cnica/i,
      /erro de NCM/i,
      /d[úu]vida de classifica[çc][ãa]o/i,
      /conferir a NCM|conferir a classifica/i,
      /HS Code europeu/i,
      /dificultar a confer[êe]ncia da NCM/i,
      /fragilizar a NCM/i,
    ],
    efeitos: {
      canal: canal({ amarelo: 0.10, vermelho: 0.10 }),
      exigenciaPorOrgao: null,
      bloqueioCarga: null,
      divergenciaConferencia: false,
    },
    comoResolver: 'Fundamentar a classificação pelas RGI e registrar o racional. Em dúvida real, Solução de Consulta à RFB.',
  },
  {
    id: 'antidumping',
    label: 'Direito antidumping conforme origem e fabricante',
    explicacao:
      'Medida de defesa comercial incide por origem e fabricante. Ignorá-la destrói a margem e atrai procedimento especial.',
    padroes: [/anti-?dumping/i, /defesa comercial/i],
    efeitos: {
      canal: canal({ amarelo: 0.06, vermelho: 0.10, cinza: 0.12 }),
      exigenciaPorOrgao: null,
      bloqueioCarga: null,
      divergenciaConferencia: false,
    },
    comoResolver: 'Confirmar origem e fabricante contra a resolução vigente antes de fechar o preço. Guardar prova de origem.',
  },
  {
    id: 'anuencia-pendente',
    label: 'Anuência, licença ou registro pendente',
    explicacao:
      'Sem a anuência concluída o desembaraço não sai, e a carga fica bloqueada pelo órgão no controle de carga.',
    padroes: [
      /necessidade de LI\/LPCO/i,
      /aus[êe]ncia de licen[çc]a ou registro sanit[áa]rio/i,
      /pode travar o despacho/i,
      /anu[êe]ncia da ANVISA/i,
      /checagem de anu[êe]ncia/i,
      /necessidade de documentos t[ée]cnicos/i,
    ],
    efeitos: {
      canal: canal({ amarelo: 0.08 }),
      exigenciaPorOrgao: { anvisa: 'anvisa-categoria', mapa: 'mapa-apostilamento', inmetro: 'inmetro-registro' },
      bloqueioCarga: 'ANUENTE',
      divergenciaConferencia: false,
    },
    comoResolver: 'Consultar o tratamento administrativo da NCM no Portal Único e abrir o LPCO do modelo correto antes do embarque.',
  },
  {
    id: 'fitossanitario',
    label: 'Exigência fitossanitária e tratamento de embalagem',
    explicacao:
      'Certificado da origem e tratamento de embalagem de madeira precisam existir antes do embarque — não há correção posterior.',
    padroes: [
      /fitossanit[áa]ri/i,
      /embalagem de madeira/i,
      /tratamento da embalagem/i,
      /certificado sanit[áa]rio/i,
    ],
    efeitos: {
      canal: canal({ amarelo: 0.08, vermelho: 0.06 }),
      exigenciaPorOrgao: { mapa: 'mapa-nome-cientifico' },
      bloqueioCarga: 'ANUENTE',
      divergenciaConferencia: false,
    },
    comoResolver: 'Exigir o certificado da autoridade de origem antes do embarque e conferir espécie, lote e datas.',
  },
  {
    id: 'laudo-tecnico',
    label: 'Laudo ou ficha técnica ausente',
    explicacao:
      'Laudo de lote, FISPQ e ficha técnica sustentam a anuência sanitária e a classificação. Sem eles, exigência na certa.',
    padroes: [
      /FISPQ/i,
      /laudo t[ée]cnico/i,
      /documentos t[ée]cnicos incompletos/i,
      /sem aguardar laudo/i,
      /confer[êe]ncia de lote\/validade/i,
      /etiqueta sem lote e validade/i,
    ],
    efeitos: {
      canal: canal({ amarelo: 0.10, vermelho: 0.05 }),
      exigenciaPorOrgao: { anvisa: 'anvisa-lote-laudo' },
      bloqueioCarga: null,
      divergenciaConferencia: false,
    },
    comoResolver: 'Reunir laudo do lote embarcado e ficha técnica antes do registro. Laudo de outro lote não serve.',
  },
  {
    id: 'certificado-origem',
    label: 'Certificado de origem com critério incorreto',
    explicacao:
      'Critério de origem errado derruba a preferência tarifária e pode ser recusado no destino.',
    padroes: [
      /certificado de origem/i,
      /crit[ée]rio incorreto/i,
      /origem n[ãa]o preferencial/i,
      /prefer[êe]ncia tarif[áa]ria/i,
    ],
    efeitos: {
      canal: canal({ amarelo: 0.08 }),
      exigenciaPorOrgao: null,
      bloqueioCarga: null,
      divergenciaConferencia: false,
    },
    comoResolver: 'Conferir o critério de origem contra o acordo aplicável antes de emitir. Origem não é o mesmo que procedência.',
  },
  {
    id: 'armazenagem-demurrage',
    label: 'Armazenagem e demurrage por atraso documental',
    explicacao:
      'Atraso documental vira custo de recinto. Armazenagem em aberto bloqueia a entrega mesmo com a carga desembaraçada.',
    padroes: [
      /demurrage/i,
      /cobran[çc]a indevida de armazenagem/i,
      /atraso documental gera armazenagem/i,
      /risco de demurrage/i,
    ],
    efeitos: {
      canal: canal(),
      exigenciaPorOrgao: null,
      bloqueioCarga: 'DEPOSITARIO',
      divergenciaConferencia: false,
    },
    comoResolver: 'Antecipar a base documental e acompanhar o free time. Quitar armazenagem antes de solicitar a entrega.',
  },
  {
    id: 'discrepancia-bancaria',
    label: 'Discrepância bancária em carta de crédito',
    explicacao:
      'Discrepância em L/C trava o PAGAMENTO, não o despacho. É o risco que mais se confunde com risco aduaneiro.',
    padroes: [
      /discrep[âa]ncia banc[áa]ria/i,
      /cl[áa]usulas incompat[íi]veis com documentos log[íi]sticos/i,
      /carta standby/i,
      /recusa banc[áa]ria/i,
      /documentos sem discrep[âa]ncia/i,
      /trava a libera[çc][ãa]o dos documentos/i,
    ],
    efeitos: {
      canal: canal(),
      exigenciaPorOrgao: null,
      bloqueioCarga: null,
      divergenciaConferencia: false,
      semEfeitoAduaneiro: true,
    },
    comoResolver: 'Conferir os documentos contra o texto da L/C antes de apresentar ao banco. Não confunda com exigência da aduana.',
  },
  {
    id: 'cadeia-fria',
    label: 'Cadeia fria e carga perecível',
    explicacao:
      'Quebra de cadeia fria compromete a carga e o seguro. Não é trava aduaneira, é perda material.',
    padroes: [
      /cadeia fria/i,
      /reefer/i,
      /set point/i,
      /temperatura documentada|temperatura recomendada/i,
      /carga perec[íi]vel/i,
    ],
    efeitos: {
      canal: canal(),
      exigenciaPorOrgao: null,
      bloqueioCarga: null,
      divergenciaConferencia: false,
      semEfeitoAduaneiro: true,
    },
    comoResolver: 'Registrar set point e monitoramento desde o embarque. Seguro precisa cobrir a natureza perecível.',
  },
]);

export function getRisco(id) {
  return RISCOS_OPERACIONAIS.find(risco => risco.id === id) || null;
}

export default { RISCOS_OPERACIONAIS, getRisco };
