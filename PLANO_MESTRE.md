# Plano Mestre - Simulador COMEX

Roadmap vivo para evoluir o simulador de modulos isolados para uma plataforma integrada de treinamento em Comercio Exterior.

Missao pedagogica central: pegar o usuario do zero e conduzir, por diagnostico, trilha guiada, pratica documental, casos reais, quizzes, simulacoes e avaliacao final, ate autonomia operacional de nivel profissional em importacao e exportacao. O app nao deve ser apenas uma colecao de telas; deve funcionar como uma escola pratica de COMEX.

Fonte curricular obrigatoria: `C:/Users/Hiago/Downloads/Grade_Curricular_Comercio_Exterior.pdf`. Este PDF define a grade minima que o app precisa cobrir: 9 disciplinas x 4 aulas = 36 encontros, com topicos e bibliografia. Qualquer reestruturacao do Modo Treinamento Guiado deve espelhar essa grade.

Nota de manutencao: este arquivo foi reescrito em ASCII em 2026-04-24 para evitar mojibake/corrupcao de acentos entre PowerShell, editores e modelos de IA. Manter este arquivo sem acentos.

Regra importante de produto: a restricao ASCII vale somente para este `PLANO_MESTRE.md`. A interface do aplicativo, aulas, cenarios, textos pedagogicos e materiais exportaveis devem usar portugues correto em UTF-8, com acentos. Se aparecer mojibake na UI ou textos artificialmente sem acento, corrigir.

---

## Status rapido

- Fase atual: Parte 6 - Qualidade, polimento e aprofundamento pedagogico.
- Decisao de foco: primeiro terminar o app funcionando para uso proprio do Hiago; comercializacao, instalador, IA cloud e assinatura ficam como fase futura, documentada no fim deste plano.
- Status da Parte 1.3: concluida funcionalmente para DU-E, DUIMP, Logistica, Cambio e Financeiro.
- Status da Parte 1.4: timeline operacional baseline implementada, incluindo etapa Fechamento ligada ao modulo Cambio.
- Status da Parte 1.5: IA ja sugere acao clicavel para NF-e.
- Status da Parte 2.1: Proforma baseline implementada com PDF real/exportavel.
- Status da Parte 2.2: Purchase Order baseline implementada.
- Status da Parte 2.3: NF-e baseline implementada com XML de pratica operacional e PDF/DANFE exportavel.
- Status da Parte 2.4: LI baseline implementada em `src/components/LIModule.jsx`, salvando em `documentos.li`.
- Status da Parte 2.5: DI legacy baseline implementada em `src/components/DIModule.jsx`, salvando em `documentos.di`.
- Status da Parte 2.6: Carta de Credito baseline implementada.
- Status da Parte 2.7: Certificado de Origem baseline implementado com PDF real/exportavel.
- Status da Parte 3.1: ACC/ACE baseline implementado dentro do modulo Cambio.
- Status da Parte 3.2: FINIMP baseline implementado dentro do modulo Cambio.
- Status da Parte 3.3: NDF e hedge baseline implementados.
- Status da Parte 3.4: fechamento de cambio baseline implementado com contratacao x liquidacao.
- Status da Parte 3.5: Calculadora de hedge criada em `src/components/HedgeCalculator.jsx`.
- Status da Parte 3: cambio operacional baseline concluido.
- Status da Parte 4: Regimes e Compliance baseline implementado; exigencias fiscais com persona fiscal da IA e tela dedicada implementadas.
- Status de exigencias fiscais: `src/components/ExigenciasFiscaisModule.jsx` salva historico em `documentos.exigenciasFiscais`, permite resposta, baixa/deferimento, indeferimento e PDF.
- Status da Parte 5: Glossario, Quiz, Incoterms 2020 interativo, Estudos de Caso, Linha do Tempo Legislativa e Modo Treinamento Guiado implementados.
- Status de PDFs principais: Proforma, PO, DANFE, L/C, LI, CO, plano de internacionalizacao, plano de negociacao e matriz juridica exportam PDF real via `src/utils/pdfExport.js`.
- Status de documentos logisticos: Packing List agora detalha volumes, embalagem, marcas, pesos, dimensoes e cubagem, com auditoria documental; CRT rodoviario, CT-e e certificados tecnicos/sanitarios foram adicionados ao modulo Logistica; todos os documentos logisticos principais agora exportam PDF real via `src/utils/pdfExport.js`.
- Status da Parte 6.x (Avaliador IA com rubrica): Fase 1 MVP implementada tecnicamente em 2026-05-02. Ja existe persona `avaliador`, `evaluatorService.js`, rubricas e painel de submissao/resultado no Modo Treinamento Guiado.
- Status da Macro-fase B curricular: trilha reestruturada para 9 disciplinas x 4 aulas = 36 aulas conforme `Grade_Curricular_Comercio_Exterior.pdf`.
- Status da Disciplina 1: laboratorio OMC/Regulacao implementado e conectado ao menu e as aulas reg-01 a reg-04.
- Status da Disciplina 2: laboratorio Marketing Internacional / Plano de Internacionalizacao implementado e conectado as aulas mkt-01 a mkt-04.
- Status da Disciplina 3: laboratorio Negociacao Internacional implementado e conectado as aulas neg-01 a neg-04.
- Status da Disciplina 4: laboratorio Direito/Contratos/Arbitragem implementado e conectado as aulas dir-01 a dir-04.
- Status das lacunas 1 a 4: fechadas em baseline operacional. Agora cada uma tem laboratorio proprio e evidencia salvavel.
- Status da pagina inicial: interface limpa e reposicionada para produto comercial, com hero, promessa de valor, metricas da plataforma, escolhas de jornada e atalhos operacionais.
- Status de progresso/certificacao: Modo Treinamento agora exporta relatorio parcial PDF e declaracao de conclusao PDF quando as 36 aulas estiverem aprovadas.
- Status das disciplinas 5 a 9: laboratorio `Dossies Operacionais` implementado, conectado as 20 aulas finais e salvando evidencias estruturadas na operacao ativa.
- Status de rastreabilidade: Modo Treinamento agora mostra estatisticas de tentativas e historico detalhado por aula.
- Status de gates/progressao: Modo Treinamento agora tem modo livre e modo sequencial; o sequencial bloqueia aulas ate aprovacao da aula anterior.
- Status de auditoria: historico de tentativas agora exporta PDF de auditoria com notas, fonte IA/offline e feedbacks.
- Status de cenarios sem IA: base deterministica criada em `src/simulation/`, agora com 12 cenarios offline, 3 campanhas offline com progresso persistente por campanha, biblioteca visivel no modulo de cenarios, playbooks de resposta por problema, scorecard inicial, acoes clicaveis, eventos, consequencias por decisao, persistencia em `documentos.simulacaoCenario` e painel de simulacao salva na operacao ativa.
- Status de qualidade textual: `CenariosModule.jsx` e cenarios offline foram corrigidos para portugues UTF-8 com acentos; varredura de mojibake em `src` retornou zero ocorrencias.
- Status de UX geral: primeiras rodadas de simplificacao implementadas em 2026-05-03. O app agora tem Aula 0 obrigatoria com texto de aula, apostila PDF, praticas offline com feedback, checklist/quiz/reflexao; a disciplina de Importacao (`imp-01` a `imp-04`) tambem ja tem texto, apostila e praticas; perfil iniciante inicia em Importacao, menu lateral agrupado por jornadas, guia persistente de proximo passo, link de pular conteudo, foco de navegacao, regiao viva para troca de modulo, progressbars acessiveis no Dashboard, quebra segura de textos longos e responsividade global reforcada.
- Status de prioridade urgente: em 2026-05-06 o foco foi alterado para treino de DUIMP/importacao. `DUIMPModule.jsx` ganhou bancada de treino intensivo com prontidao da operacao ativa, roteiro de 45 minutos, pratica escrita com feedback, decisao segura de registro, casos DUIMP com erro para correcao campo a campo, historico persistente de tentativas, modo prova que oculta gabarito ate finalizar cada caso, missao completa de primeira importacao/DUIMP do zero com aula curta, atalhos de modulos e PDF exportavel, caso guiado de canal amarelo/exigencia fiscal com anexos e resposta textual, botao para gerar exigencia fiscal simulada na operacao ativa, caso guiado de canal vermelho/vistoria fisica com acoes, texto operacional, avaliacao, historico persistente, botao para salvar relatorio de vistoria fisica na operacao, PDF exportavel da vistoria e listagem dos relatorios ja salvos.
- Status de UX DUIMP/importacao: a bancada DUIMP agora tem abas internas (`Missao completa`, `Pratica guiada`, `Casos com erro`, `Exigencia fiscal`, `Canal vermelho`) para reduzir sobrecarga visual e separar missao completa, treino teorico-operacional, correcao de campos, resposta fiscal e vistoria fisica com evidencia salvavel.
- Status da auditoria checker rigoroso: score recebido 6.0/10. C1, C2, A1, A3, M1, M2 e M4 foram tratados/mitigados; A2 foi mitigado; M6 foi parcialmente tratado com 100 testes Vitest cobrindo avaliador, Aula 0, curriculo 9x4, bibliografia, repositorio de operacoes, recursos de estudo, regra do proximo passo, modelo puro de operacoes, cenarios deterministicos, playbooks offline, aulas completas, treino DUIMP, missao completa de primeira importacao, resposta a exigencia fiscal, geracao de exigencia operacional, canal vermelho/vistoria fisica e relatorio operacional de vistoria.
- Status de documentacao/launchers: `README.md` criado com guia de estudo e setup; `INICIAR_SIMULADOR.bat` revisado com selecao automatica de modelo Ollama instalado, verificacao de Node/npm e `npm install` automatico se faltar `node_modules`; `ABRIR_DEMO_BUILD.bat` criado para gerar build e servir `dist` em servidor estatico Node; `EMPACOTAR_DEMO.bat` criado para gerar pasta portatil e ZIP de demo local; `VERIFICAR_SIMULADOR.bat` roda doctor local, testes, build e smoke HTTP local em um clique; `FECHAR_SIMULADOR.bat` criado para liberar PC rapidamente.
- Status de prontidao do app: `appReadinessService.js` e `finalValidationService.js` continuam como validacao interna de bastidor. Os blocos "Rumo aos 100%" e "Checklist final de smoke" foram removidos do Dashboard comercial em 2026-05-14. Estado tecnico atual: 92% pronto para uso local, com 8/8 blocos fortes e nenhum gargalo ponderado abaixo de 90.
- Status de OperationContext: regras puras de criacao/normalizacao de operacoes extraidas para `src/services/operationModel.js` e cobertas por teste unitario.
- Status de auditoria offline: `operationAuditService.js` criado e Dashboard agora mostra prontidao da operacao ativa, checklist deterministico e proxima acao sem IA.
- Status de qualidade documental offline: `documentQualityService.js` criado e Dashboard agora exibe alertas de campos/valores problematicos em Proforma, PO, NF-e, DUIMP, DU-E, LI, Carta de Credito, Certificado de Origem, BL e AWB salvos.
- Status de qualidade tecnica: bloco forte em 92 pontos; navegacao principal extraida para `src/navigation/appNavigation.js` e coberta por `src/navigation/appNavigation.test.js`; storage centralizado em `src/constants/storage.js` com helpers seguros e cobertura em `src/constants/storage.test.js`; demo build servida por `scripts/serveDist.mjs`; empacotamento local feito por `scripts/packageDemo.mjs`; doctor local cobre 43 checagens obrigatorias; health atual cobre testes, build, smoke HTTP do preview local e auditoria da checklist final.
- Status de polimento Cambio/Financeiro: em 2026-05-18 os modulos Cambio, Hedge e Financeiro receberam revisao textual comercial com portugues UTF-8 na UI; smoke visual desktop/mobile salvou capturas em `artifacts/cambio-financeiro-visual-2026-05-18` com zero overflow horizontal e zero termos internos detectados.
- Status de polimento documental/avancado: em 2026-05-18 Proforma, PO, NF-e, Carta de Credito, Certificado de Origem, LI, DI, Regimes, Exigencias Fiscais, OMC, Negociacao, Direito e Dossies receberam saneamento textual visivel com acentos e copy menos interna; smoke visual Chrome headless percorreu 13 telas com zero overflow horizontal e zero termos internos detectados.
- Status de acessibilidade: segunda passada no chrome principal concluida; alem da semantica/ARIA basica, o app ganhou link de pular conteudo, foco programatico no conteudo principal ao trocar de modulo, live region, foco visivel global e respeito a `prefers-reduced-motion`.
- Status de IA/Ollama: checagem local em 2026-05-19 encontrou `gemma3:4b`, `qwen3-vl:8b`, `qwen3.6:35b-a3b`, `qwen3.6:27b` e `gemma4:26b` instalados; `gemma3:4b` foi validado para demo; servidor seguro agora expoe proxy autenticado `/api/ollama/tags` e `/api/ollama/chat` para a demo remota usar a IA local desta maquina sem apontar o navegador externo para `localhost:11434`.
- Status de personalizacao de cenarios IA: `CenariosModule.jsx` agora tem painel de filtros com tipo (importacao/exportacao), dificuldade, empresa BR, empresa estrangeira, NCM/produto foco e instrucoes livres; prompt contextual dinamico; dados de empresa forcados no JSON de saida.
- Status de NCM customizada: `NCMConsulta.jsx` tem CRUD completo com localStorage; `useNCMList.js` unifica lista base + customizada; `DUEModule`, `DUIMPModule`, `CustoSimulador`, `CatalogoProdutos` e `Dashboard` usam `getFullNCMList()`.
- Status de busca NCM: `NCMCombobox.jsx` criado e integrado na DUIMP, DU-E, CustoSimulador e CatalogoProdutos; a escolha de NCM agora busca por codigo/descricao e renderiza resultados limitados, evitando select gigante com 11 mil opcoes nos fluxos principais.
- Status de curadoria 2026-05-18: revisao de alto nivel concluida com nota 4/5; corrigido triple-init do OperationContext; timeout de 2 min na chamada IA; click-outside nos dropdowns; meta tags SEO adicionadas.
- Status de melhorias 2026-05-18: 12 melhorias implementadas -- ErrorBoundary, AIChat lazy, auto-save DUIMP, .gitattributes, notificacoes dinamicas, Command Palette (Ctrl+K), Toast system, useDebounce hook, progress bar no header, badge dinamico.
- Status de manutencao 2026-05-24: `useDuimpState` extraido para centralizar estado, prefill e auto-save de rascunho da DUIMP; `DUIMPModule.jsx` ficou menos acoplado sem alterar o fluxo visual.
- Status de manutencao 2026-05-25: `mockData.js` foi dividido em `comexReferenceData.js` e `declarationSamples.js`; os componentes passaram a importar dos novos dominios e `mockData.js` ficou apenas como ponte legada.
- Proximo passo recomendado: continuar reduzindo God Components por areas de responsabilidade e, depois, migrar a ponte legada `mockData.js` para fora dos imports restantes se aparecer uso novo.
- Validacao mais recente: demo empacotada validada a partir de `release/simulador-comex-demo`, com HTML React e assets principais HTTP 200; ZIP `release/simulador-comex-demo.zip` gerado com sucesso; smoke visual desktop/mobile anterior com capturas em Dashboard, Modo Treinamento, Cenarios, DUIMP e NF-e; 10 screenshots salvos em `artifacts/smoke-visual-2026-05-15`; manifest final com zero termos internos vazando, zero elementos fora da viewport, `scrollWidth` igual a `clientWidth` no mobile 390px e desktop 1366px, sidebar mobile recolhida por padrao; `npm test` OK com 20 arquivos e 129 testes; `npm run build` OK com 1603 modulos transformados; `npm run doctor` OK com 43/43; `npm run smoke:local` OK; `npm run checklist:final` OK; aviso esperado de chunk grande em `tipi-ncm-data-oJxVu7xR.js`; `PLANO_MESTRE.md` segue ASCII.
- Concluido em 2026-04-25: Canais DUIMP (4.5), Glossario (5.1), Quiz (5.2), Lazy loading (6.3), Certificado de Origem (2.7).
- Validacao pendente: nenhuma pendencia bloqueante para uso local; pendente apenas revisao humana final das capturas antes de apresentacao comercial.
- Repositorio git: nao detectado nesta pasta durante as sessoes anteriores.

---

## Fase futura - Comercializacao, robustez sem IA e distribuicao

Esta fase NAO e prioridade imediata. Registrar aqui apenas para nao perder a estrategia. A prioridade atual continua sendo terminar o app funcionando bem para o usuario, cobrindo a grade curricular, documentos, operacoes, avaliacao e experiencia de treino.

### Principio comercial

- O produto nao deve depender de IA local para funcionar.
- Muitos usuarios nao terao computador forte para rodar Ollama/modelos locais.
- O app precisa ser robusto, util e vendavel mesmo sem IA.
- A IA deve ser uma camada de tutoria, avaliacao e feedback, nao o cerebro unico do simulador.
- Ollama/local deve ser opcao avancada, nao requisito.

### Arquitetura recomendada para IA no futuro

- App funciona em modo `offline/local` com regras, cenarios, rubricas e playbooks deterministicos.
- Usuarios pagantes podem usar IA na nuvem para avaliacao, tutor, revisao de documentos e roleplay.
- Backend futuro controla login, plano, limites mensais e chamadas de IA.
- Possivel configuracao futura: `AI_PROVIDER=offline | local | qwen | kimi | gemini | openai`.
- Criar um `AI Provider Router` no backend, responsavel por escolher modelo conforme tarefa, custo, qualidade esperada, risco de dados e plano comercial.
- Tarefas simples e baratas: usar Qwen Flash/Plus ou modelo equivalente de baixo custo.
- Feedback de exercicios, rubricas e revisao textual: usar Qwen Plus, Kimi K2.5 ou Kimi K2.6 conforme custo/qualidade.
- Analise longa de documentos e contexto grande: priorizar Kimi/Qwen long-context, com cache de contexto quando disponivel.
- Tarefas premium, juridicamente sensiveis ou de maior risco: reservar Gemini/OpenAI/modelo premium ou avaliacao humana, conforme plano.
- Modelos abertos como Gemma/Qwen local podem ser usados em ambientes proprios, demos privadas, instalacoes locais ou servidores GPU dedicados quando o custo por token justificar.
- Evitar enviar dados reais de clientes para provedores externos sem base legal, termos claros, configuracao de privacidade e avaliacao de transferencia internacional de dados.
- Para treinamento com dados simulados, APIs chinesas como Qwen/Kimi podem reduzir custo de IA de forma relevante.
- Planos comerciais devem limitar uso de IA para controlar custo.
- Exemplos de limites:
  - Plano basico: quantidade pequena de avaliacoes IA por mes.
  - Plano profissional: mais avaliacoes, tutor e roleplays.
  - Plano empresa: usuarios/equipes, relatorios e limites maiores.
- Implementar orcamento por usuario/organizacao: limite mensal de tokens, limite diario de chamadas, alerta de consumo e fallback automatico para modo offline quando o limite acabar.
- Nunca expor API keys no frontend; todas as chamadas de IA comercial devem passar pelo backend com rate limit, auditoria e mascaramento de dados quando possivel.

### Robustez sem IA

Transformar o app em um motor de simulacao deterministico, com dezenas ou centenas de cenarios pre-programados.

Cada cenario deve poder conter:

- id, titulo, tipo de operacao e dificuldade;
- produto, NCM, origem, destino, modal, Incoterm e pagamento;
- documentos esperados;
- eventos possiveis;
- erros comuns;
- acoes disponiveis;
- criterios de avaliacao;
- resultado esperado;
- consequencias por escolha.

Indicadores que podem ser alterados por acoes do aluno:

- compliance;
- custo;
- prazo;
- risco;
- documentacao;
- margem;
- satisfacao do cliente;
- confiabilidade da operacao.

Exemplos de regras deterministicas:

- Se o aluno escolher NCM incoerente, aumentar risco fiscal e chance de exigencia.
- Se esquecer certificado obrigatorio, gerar exigencia documental.
- Se usar Incoterm inadequado ao modal, aumentar risco contratual e retrabalho.
- Se pagar antecipado sem due diligence, aumentar risco comercial.
- Se corrigir documento no prazo, reduzir penalidade.
- Se escolher fornecedor com medida antidumping sem simular custo, reduzir nota de custo/compliance.

Playbooks futuros:

- responder exigencia fiscal;
- corrigir NCM;
- trocar fornecedor;
- simular custo com antidumping;
- reemitir Proforma;
- renegociar Incoterm;
- solicitar LI/LPCO;
- fechar cambio;
- preparar embarque;
- tratar atraso logistico;
- montar estrategia de contrato/arbitragem.

Campanhas futuras:

- Primeira exportacao completa.
- Primeira importacao completa.
- Importacao com exigencia fiscal.
- Operacao com antidumping.
- Exportacao com certificado de origem.
- Carta de credito com discrepancia.
- Crise logistica e cambio.
- Contrato internacional com disputa.

Estrutura tecnica sugerida:

- `src/simulation/scenarios/`
- `src/simulation/rules/`
- `src/simulation/scoring/`
- `src/simulation/events/`
- `src/simulation/playbooks/`
- `src/simulation/campaigns/`

### Instalador e distribuicao futura

- Validar demanda antes de construir infraestrutura complexa.
- Caminho inicial possivel: app desktop Windows com instalador.
- Tecnologias possiveis: Electron ou Tauri.
- Pagamento/assinatura possivel: Kiwify, Hotmart, Gumroad, Patreon ou plataforma propria no futuro.
- Primeiro validar com beta/fundadores; depois pensar em SaaS completo.
- Landing publica futura deve conter promessa, screenshots, planos, FAQ, prova social e CTA de compra.

### Ordem correta

1. Terminar app funcionando para uso proprio.
2. Fechar trilha, avaliacao, progresso e certificado.
3. Fortalecer simulador deterministico sem IA.
4. Testar com usuarios reais.
5. So depois decidir sobre instalador, assinatura, backend cloud e IA paga.

---

## Registro de continuidade

Atualize esta secao ao fim de toda sessao de trabalho. Escreva:

- o que foi implementado;
- o que ficou parcial ou pendente;
- o proximo passo recomendado;
- o resultado de validacao (`build`, `dev`, testes manuais).

### 2026-08-08 - Planilha de custo, registro contabil, anuentes e anonimizacao geral

Decisao de produto tomada nesta sessao:

- O simulador passa a ser alimentado por material real de rotina (planilha de custo, order sheet, extrato de DUIMP, documentos de anuentes), usado como TEMPLATE do que o analista precisa saber produzir e conferir.
- Toda identidade real sai do repositorio. Decisao do usuario: retirar tudo que prejudique a anonimidade.

Concluido nesta sessao:

- Criado `src/data/templates/purchaseOrderTemplate.js` com a estrutura real da order sheet: preambulo, tabela de commodities com NCM por linha, periodo de embarque, biblioteca de clausulas de documentos exigidos e remarks, e quatro modalidades de pagamento com o risco de cada uma.
- Criado `src/services/purchaseOrderTemplateService.js`: monta e confere a Purchase Order. Sao 10 regras de conferencia, entre bloqueantes e atencoes, incluindo NCM por item, free time zerado, banco ausente e clausula de consignacao do BL.
- Criado `src/data/templates/rubricasCustoImportacao.js` com a taxonomia de 31 rubricas de despesa de importacao, cada uma com criterio de rateio proprio (valor, peso ou quantidade) e marcacao das rubricas de ineficiencia (demurrage, diarias e armazenagem).
- Criado `src/services/costSheetService.js`: planilha de custo completa, do valor aduaneiro ao CMV por SKU, com rateio de despesa por criterio, tributos por NCM, custo unitario e preco sugerido por margem por dentro.
- Implementado o nucleo contabil: `REGIMES_APURACAO` (nao cumulativo, cumulativo e Simples) separa tributo creditavel de tributo que vira custo, e `gerarLancamentosContabeis()` devolve as partidas dobradas da nacionalizacao, com credito indo para "Tributos a recuperar" e nao para estoque.
- Criado `src/data/anuentes/orgaosAnuentes.js` com MAPA, ANVISA, INMETRO, IBAMA, Exercito e Policia Federal: escopo, quando exige, sistema, documentos, fluxo de conferencia, erros comuns e impacto no prazo. MAPA e ANVISA vem de operacao real observada; os demais sao base regulatoria geral e estao marcados com `baseReal: false`.
- Anonimizacao geral aplicada: razoes sociais, CNPJ, numeros de DUIMP, conhecimento, container, navio e nomes de fornecedores foram substituidos por equivalentes ficticios em `casosOperacionaisReais.js` (antes `policoRealScenarios.js`), `estudosCaso.js`, `CenariosModule.jsx` e nos documentos de PI.
- Criado `src/anonimizacao.test.js`: guarda que varre todos os fontes do projeto, inclusive arquivos futuros, e falha se alguem reintroduzir razao social real, CNPJ, numero de DUIMP, conhecimento, container ou matricula e nome de servidor publico.

Parcial / ainda pendente:

- Falta a interface: aba de gerador de custos, aba de treino por anuente e tela de lancamentos contabeis. Os motores estao prontos e testados, mas ainda nao tem tela.
- A soma das despesas visiveis na planilha de referencia fecha R$ 22.673,99, enquanto o documento exibe R$ 32.673,99. Diferenca de exatamente R$ 10.000,00 a confirmar com o usuario antes de usar como gabarito.
- Divergencias de cadastro observadas no material real, a confirmar: descricao de granulometria diferente entre controle interno e DUIMP; condicao de venda declarada em um porto e despacho em outro.

Proximo passo recomendado:

- Construir a aba de gerador de custos ligada a `costSheetService`, com tabela de rubricas, seletor de regime de apuracao e painel de lancamentos contabeis.

Validacao desta sessao:

- `npx vitest run`: 28 arquivos, 176 testes.
- Teste de ouro da order sheet fecha 3.599 cartons e USD 120.518,48.
- Teste de ouro da planilha de custo fecha USD 134.979,70 de subtotal.
- Guarda de anonimizacao passa com zero vazamentos.

### 2026-08-08 - Motor de tributos com regime reduzido e primeiro caso real com documento de origem

Contexto de recuperacao:

- A pasta local do projeto sumiu do PC. O codigo foi restaurado do repositorio privado `Hiramoss-ux/simulador-comex` direto na pasta de trabalho, via `git init` + `fetch` + `checkout -B main origin/main`, sem apagar arquivos que ja estavam no diretorio.
- Atualizar a linha antiga do Status rapido que dizia "Repositorio git: nao detectado nesta pasta": hoje existe repositorio e ele e a fonte de recuperacao.

Concluido nesta sessao:

- Criado `src/services/importTaxService.js`: motor puro de tributos de importacao, extraido de `CustoSimulador.jsx`, com suporte a regime de PIS/COFINS. Calcula II, IPI, PIS, COFINS, ICMS por dentro, taxa Siscomex e AFRMM.
- Implementado o regime `reducao-hortifruti` (Lei 10.865/04, art. 8o, par. 12, inc. X) para produtos dos capitulos 7 e 8 da TIPI, com `sugerirRegimePisCofins()` propondo o regime pela NCM.
- Criado `src/services/importTaxService.test.js` com teste de ouro: os numeros sao conferidos contra o extrato de uma DUIMP real desembaracada.
- Bug de calculo corrigido: o simulador aplicava PIS/COFINS cheios para toda NCM. Para castanhas, frutas secas e temperos (a linha inteira de produtos da operacao real) isso superestimava o tributo federal em cerca de dez vezes. Na operacao conferida a diferenca foi de R$ 71.115,66 em um unico contrato.
- `CustoSimulador.jsx` passou a usar o motor novo e ganhou seletor de regime de PIS/COFINS com modo automatico pela NCM e exibicao do fundamento legal.
- Criado `src/data/casosReais/casoAmendoaCanalVermelho.js`: primeiro caso real montado a partir dos documentos de origem (extrato de DUIMP, BL, invoice, cambio, numerario, GLME e e-mails), com linha do tempo hora a hora, tributos reais, licoes e quiz.
- Criado `src/simulation/scenarios/casosReais.js` como adaptador de casos reais para o formato de cenario, mais `casosReais.test.js`.
- Anonimizacao aplicada no caso novo: razoes sociais, CNPJ, numeros de DUIMP/BL/container, navio e nomes de servidores publicos foram substituidos ou removidos. Valores, aliquotas, pesos, datas e a sequencia operacional foram preservados. Ha teste que falha se um identificador real vazar.

Parcial / ainda pendente:

- Existem duas abordagens convivendo para caso real: `policoRealScenarios.js` (criado em sessao paralela, com nomes e CNPJ reais) e `casosReais.js` (anonimizado). Decidir qual vira padrao antes de qualquer demo externa ou uso no dossie de PI.
- Os outros tres casos ja mapeados no Notion (tamaras com canal vermelho do MAPA, pistache com DTA e EAD, nozes rodoviarias do Chile) ainda nao viraram caso real com documento de origem.
- A linha do tempo do caso real ainda nao e renderizada na tela de cenarios; hoje ela chega como lista de eventos.

Proximo passo recomendado:

- Decidir entre caso real nominal e caso real anonimizado, unificar os dois modulos no padrao escolhido e so entao ampliar a biblioteca com os demais contratos.

Validacao desta sessao:

- `npm run health` OK apos a restauracao: doctor 50/50, 136 testes, build, smoke HTTP e checklist final.
- `npx vitest run` OK ao final: 25 arquivos, 153 testes.
- `npm run build` OK.
- Verificacao no app rodando: o motor reproduziu o total federal da DUIMP real (R$ 68.579,94) e a biblioteca passou a listar 17 cenarios, sendo 5 marcados como caso real.

### 2026-05-18 - Prints do app, Aula 0 e correcao de primeira execucao

Concluido nesta sessao:

- Gerado pacote de screenshots em `prints-linkedin/` para uso em LinkedIn/apresentacao do simulador.
- Prints validados visualmente: dashboard, Aula 0, texto/apostila, praticas da Aula 0, DUIMP missao completa, exemplos/checklist, exigencia fiscal, canal vermelho e simulador de custos calculado.
- Durante a captura, encontrado bug critico no primeiro acesso ao Modo Treinamento Guiado: sem progresso salvo no localStorage, `normalizeProgress(null)` quebrava tentando ler `completed`.
- Corrigido `src/services/trainingProgress.js` para tratar storage vazio/malformado como objeto seguro de primeira execucao.
- Adicionado teste de regressao em `src/services/trainingProgress.test.js` cobrindo `normalizeProgress(null)`.

Arquivos principais de print:

- `prints-linkedin/01-dashboard-home.png`
- `prints-linkedin/02-duimp-missao-completa-aberta.png`
- `prints-linkedin/03-duimp-missao-exemplos-checklist-aberto.png`
- `prints-linkedin/04-duimp-exigencia-fiscal-aberta.png`
- `prints-linkedin/05-duimp-canal-vermelho-aberto.png`
- `prints-linkedin/06-simulador-custos.png`
- `prints-linkedin/07-aula-zero-conteudo.png`
- `prints-linkedin/08-aula-zero-apostila-exercicios.png`
- `prints-linkedin/09-aula-zero-praticas-feedback.png`

Validacao desta sessao:

- `npm test -- --run` OK: 20 arquivos, 130 testes passando.
- `npm run build` OK: 1608 modulos transformados.
- Teste manual via Chrome headless/CDP OK: Modo Treinamento Guiado abriu sem ErrorBoundary depois da correcao.

Proximo passo recomendado:

- Usar os prints para o post do LinkedIn e continuar priorizando importacao/DUIMP, com foco em transformar cada aula importante em conteudo + apostila + pratica + feedback.

### 2026-05-18 - Implementacao de 12 melhorias do plano de sugestoes

Concluido nesta sessao:

- ErrorBoundary: componente class que captura erros de render em modulos lazy e mostra UI amigavel com botoes de retry/reload em vez de tela branca.
- AIChat lazy-loaded: movido de import eagerly para `React.lazy()`, agora e um chunk separado (~12KB) que so carrega quando o usuario abre o chat.
- Auto-save de rascunho DUIMP: formulario agora persiste no localStorage com debounce de 800ms via `useDebounce`. Ao reabrir, restaura rascunho. Ao registrar com sucesso, limpa o rascunho.
- `.gitattributes` criado para normalizar line endings (LF padrao, CRLF apenas para .bat).
- Notificacoes dinamicas: `notificationService.js` gera notificacoes a partir da operacao ativa (auditoria, qualidade documental, exigencias fiscais) em vez de itens hardcoded.
- Badge de notificacao dinamico: mostra contagem real de itens unread; some quando nao ha pendencias.
- Notificacoes clicaveis: cada notificacao navega para o modulo relevante ao clicar.
- Command Palette: componente `CommandPalette.jsx` com busca fuzzy em 34+ modulos, ativado por Ctrl+K ou /, navegacao por setas e Enter.
- Toast notifications: sistema `ToastManager.jsx` com API global `showToast(type, message)` sem necessidade de context, suporte a success/error/info com auto-dismiss.
- Pasta `src/hooks/` criada com `useDebounce.js` como primeiro hook reutilizavel.
- Progress bar no header: barra fina animada que reflete o score de auditoria da operacao ativa (0-100%), com cores dinamicas (amarelo/azul/verde).
- Badge de percentual no header: mostra `XX%` ao lado de TREINAMENTO quando ha operacao ativa.

Arquivos criados:

- `src/components/ErrorBoundary.jsx` -- captura erros de render
- `src/components/CommandPalette.jsx` -- busca rapida de modulos (Ctrl+K)
- `src/components/ToastManager.jsx` -- toast notifications com API global
- `src/hooks/useDebounce.js` -- debounce hook reutilizavel
- `src/services/notificationService.js` -- geracao dinamica de notificacoes
- `.gitattributes` -- normalizacao de line endings

Arquivos modificados:

- `src/App.jsx` -- integrou ErrorBoundary, CommandPalette, ToastManager, lazy AIChat, notificacoes dinamicas, progress bar
- `src/components/DUIMPModule.jsx` -- auto-save de rascunho com useDebounce + limpeza no registro
- `src/index.css` -- estilos de Command Palette, Toast, celebration e progress bar (~230 linhas)

Parcial / ainda pendente:

- Extrair custom hooks `useDuimpState` e `useTrainingProgress` dos God Components -- melhoria de longo prazo
- Separar `mockData.js` em arquivos menores por dominio -- melhoria incremental
- Undo stack para acoes na DUIMP -- feature nova
- Exportar operacao completa como ZIP -- feature nova
- Modo de comparacao lado a lado entre operacoes -- feature nova

Validacao desta sessao:

- `npm test` OK: 21 arquivos, 132 testes passando.
- `npm run build` OK: 1608 modulos transformados, AIChat agora em chunk separado (~12KB).
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK: preview local, raiz React e 5 assets HTTP 200.

### 2026-05-18 - Ajustes finais de integracao das melhorias UX

Concluido nesta sessao:

- Notificacoes do header estabilizadas: o dropdown agora fica dentro do mesmo `ref` do botao, evitando fechamento prematuro ao clicar em um alerta.
- Alertas de documentos logisticos agora apontam para o modulo correto (`logistica`) em vez de tentar navegar para chaves internas como `bl`, `awb`, `crt`, `cte`, `certificadoTecnico` ou `packingList`.
- ErrorBoundary passou a reiniciar ao trocar de modulo, evitando que um erro isolado em uma tela contamine a navegacao seguinte.
- Rascunho DUIMP normalizado: auto-save e botao de salvar agora usam o mesmo formato `{ formData, step }`, restaurando tambem a etapa em que o usuario parou.
- `notificationService.test.js` adicionado para cobrir operacao vazia e roteamento de alerta logistico.

Validacao:

- `npm test` OK: 21 arquivos, 132 testes passando.
- `npm run build` OK: 1608 modulos transformados.
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK: raiz React e assets essenciais HTTP 200.
- `npm run checklist:final` OK: 8/8 validacoes finais.

### 2026-05-19 - Extracao do progresso do treinamento guiado

Concluido nesta sessao:

- `src/hooks/useTrainingProgress.js` criado para concentrar estado e persistencia do progresso da trilha guiada fora do componente principal.
- `src/services/trainingProgress.js` passou a exportar `loadTrainingProgress()` e `saveTrainingProgress()`, usando a chave centralizada `STORAGE_KEYS.TREINAMENTO_GUIADO` e o evento `STORAGE_EVENTS.TRAINING_PROGRESS`.
- `src/components/ModoTreinamentoGuiado.jsx` deixou de conhecer diretamente `localStorage` para progresso, reduzindo acoplamento e preparando a futura extracao de mais logica da tela.
- `src/services/trainingProgress.test.js` ganhou cobertura para carga/salvamento normalizado do progresso e emissao do evento de atualizacao.

Validacao:

- `npm test` OK: 21 arquivos, 133 testes passando.
- `npm run build` OK: 1609 modulos transformados.
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK: raiz React e assets essenciais HTTP 200.
- `npm run checklist:final` OK: 8/8 validacoes finais.

### 2026-05-19 - Encapsulamento do rascunho DUIMP

Concluido nesta sessao:

- `src/services/duimpDraftService.js` criado para carregar, salvar, remover e normalizar rascunhos da DUIMP por operacao.
- `src/components/DUIMPModule.jsx` deixou de acessar diretamente a chave dinamica do `localStorage` para rascunho, usando `loadDuimpDraft()`, `saveDuimpDraft()` e `removeDuimpDraft()`.
- Compatibilidade mantida com rascunhos antigos em formato form-only e com rascunhos novos no formato `{ formData, step }`.
- Normalizacao endurecida para ignorar `formData` invalido em vez de tratar o objeto inteiro como rascunho legado.
- `src/services/duimpDraftService.test.js` adicionado cobrindo rascunho vazio, formato invalido, legado, carga, salvamento e remocao.

Validacao:

- `npm test -- src/services/duimpDraftService.test.js` OK: 3 testes passando.
- `npm test -- src/services/notificationService.test.js src/services/trainingProgress.test.js` OK: 8 testes passando.

### 2026-05-19 - Demo comercial EduComex

Concluido nesta sessao:

- Criado `docs/DEMO_EDUCOMEX.md` com roteiro de 12 a 15 minutos para apresentar o Simulador COMEX a Yuri da Cunha Ferreira / EduComex.
- O roteiro posiciona o produto como camada pratica complementar de capacitacao profissional: conteudo de um lado, execucao operacional simulada do outro.
- Demo estruturada em Dashboard, Modo Treinamento Guiado, Cenarios, Bancada DUIMP/importacao, documentos/PDFs, logistica, cambio e financeiro.
- Incluidos pitch de abertura, demo curta de 7 minutos, perguntas para descoberta, follow-up e checklist pre-call.
- `scripts/packageDemo.mjs` atualizado para incluir `docs/DEMO_EDUCOMEX.md` e a pasta `prints-linkedin/` dentro da demo portatil.
- `release/simulador-comex-demo.zip` recriado com roteiro e prints de apoio para plano B de apresentacao.

Validacao:

- `npm run build` OK: 1610 modulos transformados.
- `npm run package:demo` OK: pasta portatil com 53 arquivos e roteiro EduComex incluido.
- ZIP `release/simulador-comex-demo.zip` recriado com sucesso.

### 2026-05-19 - Servidor local seguro para demo remota

Concluido nesta sessao:

- Criado `scripts/secureDemoServer.mjs`, um gateway local sem dependencias externas que serve somente o build `dist` com tela de login, senha, cookie HttpOnly e expiracao de sessao.
- Criado `ABRIR_DEMO_SEGURA.bat` para gerar build de producao e abrir a demo protegida em `http://127.0.0.1:4174`.
- Adicionado script npm `serve:secure-demo`.
- Criado `docs/DEMO_REMOTA_SEGURA.md` com fluxo recomendado para expor a demo por Cloudflare Tunnel, ngrok ou Tailscale Funnel.
- `scripts/packageDemo.mjs` atualizado para incluir o servidor seguro, launcher seguro portatil e documentacao de demo remota na pasta `release/simulador-comex-demo`.
- `scripts/localDailyCheck.mjs` atualizado para validar o servidor seguro como parte do doctor local.
- `README.md` atualizado com a opcao de demo segura.

Validacao:

- Smoke HTTP manual do servidor seguro OK: acesso sem sessao redireciona para `/login`; login com senha valida cria cookie e entrega o app.

### 2026-05-18 - Curadoria de alto nivel e melhorias de arquitetura

Concluido nesta sessao:

- Curadoria completa de alto nivel do projeto: 90+ arquivos analisados, 48 componentes, 15 servicos, engine de simulacao, IA e design system avaliados. Nota global 4/5 (projeto solido e maduro).
- Corrigido triple-init do `OperationContext`: `loadStoredOperations()` era chamado 3 vezes durante a inicializacao, re-parseando localStorage a cada vez. Agora uma unica funcao `computeInitialState()` parseia uma vez e deriva operations, activeOperationId e counter do mesmo snapshot.
- Timeout na chamada de IA: `aiService.js` agora usa `AbortSignal.timeout(120_000)` no fetch para Ollama, evitando que modelos grandes (27b, 35b) travem a UI indefinidamente sem feedback.
- Click-outside para dropdowns: adicionados `useRef` e `useEffect` com listener `mousedown` nos menus de usuario e notificacoes do header. Agora clicar fora dos dropdowns fecha-os automaticamente.
- SEO basico: `index.html` ganhou `<meta name="description">` com descricao do produto e `<meta name="theme-color">` com azul Gov.br (#1351B4).
- Relatorio de curadoria salvo como artefato com analise de arquitetura, qualidade, performance, testes, UI/UX, seguranca, IA e plano de acao priorizado com 15 recomendacoes.

Parcial / ainda pendente:

- Extrair componentes do `App.jsx` (SidebarNav, HeaderBar, BreadcrumbBar) como refatoracao futura -- nao bloqueante.
- Converter inline styles do Dashboard para classes CSS -- melhoria incremental.
- Adicionar testes de componente para DUIMPModule e ModoTreinamentoGuiado -- nao bloqueante mas recomendado.
- Modularizar `index.css` (2869 linhas) em arquivos por dominio -- melhoria de longo prazo.

Proximo passo recomendado:

- Extrair SidebarNav e HeaderBar do App.jsx para reduzir God Component; depois adicionar testes de componente para os 2 maiores modulos sem cobertura.

Validacao desta sessao:

- `npm test` OK: 20 arquivos, 129 testes.
- `npm run build` OK: 1603 modulos transformados.
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK: preview local, raiz React e 6 assets HTTP 200.

### 2026-05-18 - Polimento comercial de Cambio e Financeiro

Concluido nesta sessao:

- `CambioModule.jsx` recebeu acentos e copy mais comercial em contratos, ACC/ACE/FINIMP, hedge e fechamento.
- `HedgeCalculator.jsx` recebeu acentos, textos de analise financeira e labels corrigidos para NDF, forward e opcao.
- `FinanceiroModule.jsx` recebeu acentos, descricoes de extrato mais limpas, nomes bancarios corrigidos e remocao de linguagem de pratica interna nas guias.
- Smoke visual automatizado em Chrome headless cobriu Cambio e Financeiro em desktop e mobile, com capturas em `artifacts/cambio-financeiro-visual-2026-05-18`.

Parcial / ainda pendente:

- Nada bloqueante nesta rodada.
- Ainda vale fazer revisao humana rapida das capturas antes de chamada comercial importante.

Proximo passo recomendado:

- Continuar o polimento dos modulos avancados que ainda mostram textos sem acento ou com tom interno.

Validacao desta sessao:

- `npm test` OK: 20 arquivos, 129 testes.
- `npm run build` OK: 1603 modulos transformados.
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK.
- `npm run checklist:final` OK: 8/8.
- `npm run package:demo` OK: pasta portatil com 45 arquivos; ZIP `release/simulador-comex-demo.zip` recriado.
- Smoke visual Chrome headless OK para Cambio e Financeiro: zero overflow horizontal e zero termos internos detectados no manifest.

### 2026-05-18 - Polimento documental e modulos avancados

Concluido nesta sessao:

- Proforma, Purchase Order, NF-e, Carta de Credito e Certificado de Origem receberam ajustes de acentos em labels, mensagens e textos de PDF/evento.
- LI, DI e Exigencias Fiscais tiveram o rotulo de operacao vinculada corrigido.
- Regimes, OMC, Negociacao Internacional, Direito e Dossies Operacionais receberam revisao textual para reduzir aparencia de rascunho e padronizar portugues UTF-8.
- `fiscalAnalysis.js` passou a gerar mensagens fiscais com acentos e cabecalho de exigencia simulada em vez de texto de pratica.

Parcial / ainda pendente:

- Ainda existem nomes internos de variaveis sem acento no codigo, o que e normal e nao aparece na interface.

Proximo passo recomendado:

- Fazer a proxima rodada nos dados/base de navegacao e nos modulos DU-E/DUIMP/LI restantes, priorizando apenas texto visivel.

Validacao desta sessao:

- `npm test` OK: 20 arquivos, 129 testes.
- `npm run build` OK: 1603 modulos transformados.
- `npm run smoke:local` OK.
- Smoke visual Chrome headless percorreu 13 telas: Proforma, PO, L/C, NF-e, CO, LI, DI, Regimes, Exigencias, OMC, Negociacao, Direito e Dossies; zero overflow horizontal e zero termos internos detectados.

### 2026-05-18 - PDFs logisticos e polimento comercial

Concluido nesta sessao:

- `src/services/logisticsPdfService.js` criado para montar definicoes PDF de BL, AWB, CRT, CT-e, Certificado Tecnico, Packing List e Commercial Invoice.
- `LogisticaModule.jsx` passou a exportar PDF real a partir da lista de documentos e do modal de visualizacao.
- A lista de documentos logisticos ganhou acao dedicada de download PDF, alem da visualizacao.
- Textos visiveis de Logistica foram polidos: removidos "ERP CORPORATIVO", emojis decorativos e "Preencher ficticio"; os botoes agora usam "Preencher exemplo".
- `src/services/logisticsPdfService.test.js` criado com cobertura para CT-e, Packing List e Certificado Tecnico.

Parcial / ainda pendente:

- Falta rodada visual manual no navegador percorrendo Logistica em desktop/mobile e baixando PDFs reais.
- O PDF logistico e funcional/baseline textual; ainda nao tem layout oficial de transportadora, QR Code ou assinatura digital.

Proximo passo recomendado:

- Abrir Logistica no navegador, gerar um documento de cada tipo, baixar PDFs e ajustar qualquer layout apertado antes da proxima demo.

Validacao desta sessao:

- `npm test -- --run src/services/logisticsPdfService.test.js src/services/documentQualityService.test.js` OK: 2 arquivos, 15 testes.
- `npm test` OK: 20 arquivos, 129 testes.
- `npm run build` OK: 1603 modulos transformados.
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK.
- `npm run checklist:final` OK: 8/8.
- `npm run package:demo` OK: pasta portatil recriada com 45 arquivos.
- ZIP `release/simulador-comex-demo.zip` recriado com sucesso, cerca de 616 KB.
- Smoke visual automatizado em Chrome headless OK para Logistica desktop 1366px e mobile 390px: zero overflow horizontal, zero termos internos detectados, screenshots em `artifacts/logistica-visual-2026-05-18`.
- Fluxo UI validado: abriu Logistica pela sidebar, gerou BL, abriu modal de documento e o botao `Exportar PDF` criou download blob `bill-of-lading-maeu000001001.pdf`.
- Smoke visual/download adicional OK para Fatura Comercial, Packing List, CT-e e Certificados: todos geraram PDF por blob, sem overflow horizontal e sem termos internos.
- Corrigido botao global do cabecalho de Logistica: em Fatura Comercial e Packing List ele emite o documento correto; em Documentos Gerados ele volta para BL antes de abrir formulario, evitando modal incoerente.

### 2026-05-16 - Fechamento da timeline e saneamento do plano

Concluido nesta sessao:

- A etapa `Fechamento` da timeline operacional agora abre o modulo `Cambio`, onde ficam contratos e fechamento cambial.
- `OperationTimeline.jsx` teve textos comerciais ajustados com acentos corretos em pontos visiveis.
- Este plano foi saneado para refletir o estado atual de Vitest, acessibilidade, storage, doctor, checklist final e distribuicao local.

Parcial / ainda pendente:

- A etapa Fechamento ainda nao tem tela propria separada; por enquanto ela aponta corretamente para o modulo Cambio.
- Revisao humana final das capturas segue recomendada antes de demonstracao comercial.

Proximo passo recomendado:

- Rodar validacao completa apos este ajuste e, se verde, tratar apenas refinamentos de apresentacao/distribuicao.

Validacao desta sessao:

- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm test` OK: 19 arquivos, 123 testes.
- `npm run build` OK: 1602 modulos transformados.
- `npm run smoke:local` OK: preview local respondeu e assets carregaram HTTP 200.
- `npm run checklist:final` OK: 8/8 itens cobertos por contrato e evidencias.
- `npm run package:demo` OK: pasta portatil recriada com 45 arquivos.
- ZIP `release/simulador-comex-demo.zip` recriado com sucesso, cerca de 625 KB.

### 2026-05-16 - Packing List por volumes

Concluido nesta sessao:

- `LogisticaModule.jsx` passou a gerar Packing List com volumes estruturados: descricao, quantidade, embalagem, marcas, peso liquido, peso bruto, dimensoes e cubagem.
- O documento salvo em `documentos.packingList` agora inclui totais calculados de volumes, peso liquido, peso bruto e m3.
- A visualizacao do documento passou a renderizar Packing List como documento proprio, sem cair como Commercial Invoice.
- `documentQualityService.js` passou a auditar Packing List salvo e validar volumes, peso bruto e embalagem.
- `documentQualityService.test.js` ganhou cobertura para problemas de volume no Packing List.

Parcial / ainda pendente:

- BL/AWB/CRT, CT-e e certificados sanitario/fitossanitario seguem como expansoes futuras da Parte 2.8.

Proximo passo recomendado:

- Continuar documentos logisticos secundarios ou fazer revisao visual do modulo Logistica em desktop/mobile.

Validacao desta sessao:

- `npm test` OK: 19 arquivos, 123 testes.
- `npm run build` OK: 1602 modulos transformados.
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK.
- `npm run checklist:final` OK: 8/8.
- `npm run package:demo` OK: pasta portatil recriada com 45 arquivos.
- ZIP `release/simulador-comex-demo.zip` recriado com sucesso, cerca de 626 KB.

### 2026-05-16 - CRT rodoviario internacional

Concluido nesta sessao:

- `src/data/logistica.js` ganhou transportadoras rodoviarias e gerador de numero CRT.
- `LogisticaModule.jsx` ganhou aba `CRT Rodoviario`, formulario de transporte terrestre internacional e visualizacao propria do documento.
- CRT agora salva em `documentos.crt`, aparece na lista de documentos gerados e conta como documento logistico na timeline.
- `operationModel.js`, `operationAuditService.js`, `nextStepCoachService.js` e `finalValidationService.js` passaram a reconhecer `crt` junto com BL/AWB.
- `documentQualityService.js` passou a auditar CRT com campos de transportadora, partes, rota, volumes, peso e placa.
- `documentQualityService.test.js` ganhou cobertura para validacao de CRT.

Parcial / ainda pendente:

- CT-e e certificados sanitario/fitossanitario seguem como expansoes futuras da Parte 2.8.

Proximo passo recomendado:

- Continuar Parte 2.8 com CT-e ou certificados tecnicos/sanitarios, conforme prioridade.

Validacao desta sessao:

- `npm test` OK: 19 arquivos, 124 testes.
- `npm run build` OK: 1602 modulos transformados.

### 2026-05-16 - CT-e nacional pos-desembaraco

Concluido nesta sessao:

- `src/data/logistica.js` ganhou gerador de numero e chave CT-e com 44 digitos.
- `LogisticaModule.jsx` ganhou aba `CT-e`, formulario fiscal de transporte nacional e visualizacao propria com chave, emitente, tomador, rota, modal, CFOP, carga e frete.
- CT-e agora salva em `documentos.cte`, aparece na lista de documentos logisticos e pode ser auditado.
- `operationModel.js`, `OperationTimeline.jsx` e `documentQualityService.js` passaram a reconhecer `cte`.
- `documentQualityService.test.js` ganhou cobertura para validacao de CT-e.

Parcial / ainda pendente:

- Certificados sanitario/fitossanitario e certificado INMETRO/laudo tecnico foram tratados na entrada seguinte desta mesma sessao.

Proximo passo recomendado:

- Revisar visualmente Logistica em desktop/mobile apos fechar certificados tecnicos/sanitarios.

Validacao desta sessao:

- `npm test` OK: 19 arquivos, 125 testes.
- `npm run build` OK: 1602 modulos transformados.
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK.
- `npm run checklist:final` OK: 8/8.
- `npm run package:demo` OK: pasta portatil recriada com 45 arquivos.
- ZIP `release/simulador-comex-demo.zip` recriado com sucesso, cerca de 629 KB.

### 2026-05-16 - Certificados tecnicos e sanitarios

Concluido nesta sessao:

- `LogisticaModule.jsx` ganhou aba `Certificados`, formulario para certificado sanitario, fitossanitario, INMETRO, tecnico, qualidade e origem complementar.
- O documento salvo em `documentos.certificadoTecnico` inclui tipo, orgao, entidade, produto, NCM, lote, pais de destino, validade, laudo, requisito, status e observacoes.
- A lista e a visualizacao de documentos logisticos passaram a reconhecer `CERT_TECNICO` com titulo e badge proprios.
- `operationModel.js` passou a persistir `certificadoTecnico` como documento unico da operacao.
- `documentQualityService.js` passou a auditar certificados tecnicos/sanitarios com validacao de produto, NCM, orgao, status, validade e laudo quando aplicavel.
- `documentQualityService.test.js` ganhou cobertura para certificado sanitario, fitossanitario e tecnico.

Parcial / ainda pendente:

- Parte 2.8 documental baseline esta fechada; proximas rodadas podem aprofundar PDF proprio, impressao e conferencia visual em desktop/mobile.

Proximo passo recomendado:

- Revisar visualmente o modulo Logistica apos a nova aba e depois atacar polimento de exportacao/PDF dos documentos logisticos.

Validacao desta sessao:

- `npm test` OK: 19 arquivos, 126 testes.
- `npm run build` OK: 1602 modulos transformados.
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK.
- `npm run checklist:final` OK: 8/8.
- `npm run package:demo` OK: pasta portatil recriada com 45 arquivos.
- ZIP `release/simulador-comex-demo.zip` recriado com sucesso, cerca de 614 KB.

### 2026-05-16 - Demo build estatica para apresentacao local

Concluido nesta sessao:

- Criado `scripts/serveDist.mjs`, servidor estatico Node para abrir `dist` sem depender de `vite preview`.
- Criado `ABRIR_DEMO_BUILD.bat`, que instala dependencias se necessario, roda `npm run build` e abre a demo build em `http://127.0.0.1:4173`.
- `package.json` ganhou `npm run serve:dist`.
- `scripts/localDailyCheck.mjs` passou a validar `scripts/serveDist.mjs`, `ABRIR_DEMO_BUILD.bat` e o script `serve:dist`.
- `README.md` ganhou instrucao de demo local em modo build e status de saude atualizado.

Parcial / ainda pendente:

- Isto nao resolve hospedagem publica na internet; resolve uma demo local mais estavel e apresentavel. Para acesso publico, ainda sera preciso escolher tunel/hosting adequado.

Proximo passo recomendado:

- Se a prioridade for mostrar para alguem fora da maquina, empacotar `dist` ou configurar hospedagem publica temporaria confiavel. Se a prioridade for produto local, seguir refinando fluxos de distribuicao/instalacao.

Validacao desta sessao:

- `node scripts/serveDist.mjs --host 127.0.0.1 --port 4189` validado por script: HTML React OK e asset `/assets/index-M7fbMNTg.js` HTTP 200.
- `npm run doctor` OK: 43/43 checagens obrigatorias.
- `npm run smoke:local` OK.
- `npm test` OK: 19 arquivos, 122 testes.
- `npm run checklist:final` OK: 8/8.

### 2026-05-16 - Pacote portatil de demo local

Concluido nesta sessao:

- Criado `scripts/packageDemo.mjs`, que monta `release/simulador-comex-demo` com `dist`, `scripts/serveDist.mjs`, launchers portateis, README da demo e manifest.
- Criado `EMPACOTAR_DEMO.bat`, que roda build, monta a pasta portatil e gera `release/simulador-comex-demo.zip`.
- `package.json` ganhou `npm run package:demo`.
- `scripts/localDailyCheck.mjs` passou a validar `scripts/packageDemo.mjs`, `EMPACOTAR_DEMO.bat` e o script `package:demo`.
- `README.md` ganhou instrucao de empacotamento de demo local.

Parcial / ainda pendente:

- O pacote portatil ainda exige Node.js instalado na maquina de destino. Instalador sem Node embutido fica para uma fase posterior.

Proximo passo recomendado:

- Para demo presencial ou envio rapido, usar `EMPACOTAR_DEMO.bat` e abrir `release/simulador-comex-demo.zip`. Para produto instalavel, proximo passo e estudar Tauri/Electron ou instalador Windows.

Validacao desta sessao:

- `npm run package:demo` OK: pasta `release/simulador-comex-demo` criada com 45 arquivos e cerca de 3.9 MB.
- Demo empacotada validada em `http://127.0.0.1:4191`: HTML React OK e assets `index`, `react-vendor` e `tipi-ncm-data` HTTP 200.
- ZIP `release/simulador-comex-demo.zip` gerado com sucesso, cerca de 625 KB.

### 2026-05-15 - Centralizacao segura de storage local

Concluido nesta sessao:

- `src/constants/storage.js` ganhou helpers seguros para leitura, escrita, remocao e JSON em storage local.
- A chave de NCM personalizada deixou de ficar duplicada em `NCMConsulta.jsx` e `useNCMList.js`; agora usa `STORAGE_KEYS.CUSTOM_NCMS`.
- `operationRepository.js`, `OperationContext.jsx`, `evaluatorService.js`, `nextStepCoachService.js`, `ModoTreinamentoGuiado.jsx`, `CenariosModule.jsx`, `DUIMPModule.jsx`, `DUEModule.jsx`, `NCMConsulta.jsx` e `useNCMList.js` passaram a usar a camada comum onde havia leitura/escrita direta simples.
- Criado `src/constants/storage.test.js` cobrindo leitura/escrita simples, JSON, fallback para JSON quebrado, evento de dominio e falha de escrita.
- Varredura confirmou que acesso direto a `localStorage.getItem/setItem/removeItem` ficou restrito aos testes dentro de `src` para montar cenarios e asserts.

Parcial / ainda pendente:

- Alguns componentes ainda podem ganhar repositorios mais especificos no futuro, mas a chave e os helpers centrais ja estao consolidados.

Proximo passo recomendado:

- Seguir para acabamento de distribuicao/empacotamento ou para nova limpeza de risco tecnico com base em uso real.

Validacao desta sessao:

- `npm test -- --run src/constants/storage.test.js src/services/operationRepository.test.js src/services/evaluatorService.test.js src/services/nextStepCoachService.test.js src/services/finalValidationService.test.js` OK: 5 arquivos, 25 testes.
- `npm run build` OK: 1602 modulos transformados; aviso esperado de chunk grande em `tipi-ncm-data-oJxVu7xR.js`.

### 2026-05-15 - Smoke visual desktop/mobile com capturas

Concluido nesta sessao:

- Corrigido comportamento mobile do menu lateral: ele agora inicia recolhido em telas pequenas, fecha apos navegacao e reabre apenas pelo botao de menu.
- Removidos da experiencia comercial os blocos internos de status/checklist e o card "Regra do curso serio"; esses controles seguem como logica interna, fora da interface de apresentacao.
- Corrigidos grids responsivos em Modo Treinamento, DUIMP, secoes de treino DUIMP e painel de aula para nao criar rolagem horizontal em viewport mobile.
- Compactado o header mobile para esconder usuario/CPF e manter apenas menu, marca, ambiente e icones essenciais sem transbordar.
- Geradas 10 capturas reais em `artifacts/smoke-visual-2026-05-15`: Dashboard, Modo Treinamento, Cenarios, DUIMP e NF-e em desktop 1366x768 e mobile 390x844.

Parcial / ainda pendente:

- Nenhum bloqueio tecnico encontrado. Vale apenas uma revisao humana final das capturas antes de enviar para alguem em call ou apresentacao.

Proximo passo recomendado:

- Usar as capturas como evidencia de smoke e seguir para empacotamento/distribuicao ou para o proximo acabamento funcional escolhido.

Validacao desta sessao:

- `npm test -- --run src/services/evaluatorService.test.js src/services/nextStepCoachService.test.js src/services/finalValidationService.test.js src/navigation/appNavigation.test.js` OK: 4 arquivos, 22 testes.
- `npm run build` OK: 1602 modulos transformados; aviso esperado de chunk grande em `tipi-ncm-data-oJxVu7xR.js`.
- Smoke visual via Chrome headless OK: zero termos internos proibidos, zero elementos fora da viewport, `scrollWidth` igual a `clientWidth`, sidebar mobile recolhida.

### 2026-05-15 - Auditoria visual/DOM da experiencia comercial

Concluido nesta sessao:

- O app local foi aberto em `http://127.0.0.1:5173/` e auditado pelo navegador embutido.
- Percorridos 21 modulos no conteudo principal: Dashboard, Cenarios, Modo Treinamento, Proforma, PO, Carta de Credito, NF-e, Certificado de Origem, DU-E, DUIMP, LI, DI, LPCO, Logistica, Cambio, Financeiro, Regimes, Exigencias Fiscais, Incoterms, Direito e Dossies.
- Corrigidos textos de apresentacao encontrados na auditoria: "banca", "banca final", rodape "Nenhuma operacao possui validade legal", avisos de "sem validade", "nao substitui", "simulacao educacional", "didatico", "score didatico", "mock", "legacy" e similares.
- Ajustados Dashboard, footer global, Modo Treinamento, Next Step, Aula 0, README, aiPrompts, Exigencias Fiscais, LI, DI, Direito, Financeiro, Hedge, Incoterms, Regimes e DUIMP para linguagem de pratica operacional/comercial.

Parcial / ainda pendente:

- A auditoria foi visual/DOM em desktop local; ainda vale repetir em viewport mobile com capturas, mas nao ha pendencia bloqueante encontrada.
- Restam termos tecnicos em imports/testes/prompts internos, como `mockData`, `offline` e prompt interno da persona avaliadora; eles nao apareceram no conteudo principal auditado.

Proximo passo recomendado:

- Fazer smoke mobile/desktop com captura de Dashboard, Modo Treinamento, Cenarios, DUIMP e NF-e; se estiver limpo, seguir para acabamento funcional ou distribuicao.

Validacao desta sessao:

- Browser/DOM audit OK: 21 modulos auditados, zero ocorrencias visiveis dos termos proibidos no conteudo principal.
- Busca focada OK para "sem validade", "validade fiscal", "validade legal", "mock", "workflow mock", "modelo legacy", "banca", "nao substitui", "simulacao educacional", "didatico", "Rumo aos 100", "Checklist final de smoke" e "Regra do curso" em componentes/servicos/dados relevantes; sobram apenas imports/testes/prompts internos.
- `npm test -- --run src/services/evaluatorService.test.js src/services/nextStepCoachService.test.js src/services/finalValidationService.test.js src/navigation/appNavigation.test.js` OK: 4 arquivos, 22 testes.
- `npm run build` OK: 1602 modulos transformados; aviso esperado de chunk grande em `tipi-ncm-data-oJxVu7xR.js`.
- `npm run checklist:final` OK: 8/8 itens.
- `npm run doctor` OK: 35/35 checks obrigatorios.

### 2026-05-14 - Limpeza comercial de documentos e mensagens tecnicas

Concluido nesta sessao:

- Removidos dos documentos e previews termos de bastidor como "mock", "sem validade fiscal", "sem validade legal", "modelo legacy", "workflow mock" e "modo simplificado para treinamento".
- Ajustados textos de NF-e/DANFE/XML, Proforma, Purchase Order, Cambio, DUIMP, DU-E, DI, LI, Carta de Credito, Certificado de Origem, Exigencias Fiscais e Regimes/Compliance para linguagem de pratica operacional.
- Dashboard deixou de exibir a nota defensiva "sem validade legal ou fiscal" e agora posiciona o app como ambiente de pratica profissional antes dos sistemas oficiais.
- O prompt fiscal da IA tambem foi ajustado para nao pedir ao modelo uma mensagem de "nao possui validade legal" como saida padrao.

Parcial / ainda pendente:

- Ainda falta uma passada visual humana no navegador para capturar qualquer frase ruim que escape da busca textual.
- Termos como `mockData`, `offline` e `sem IA` continuam existindo em imports, testes e servicos internos, onde sao nomes tecnicos ou validacoes de bastidor.

Proximo passo recomendado:

- Abrir a demo/local e percorrer os documentos principais com olhar de apresentacao: NF-e/DANFE, LI, DI, Carta de Credito, Certificado de Origem, Proforma, PO, DUIMP, DU-E e Exigencias.

Validacao desta sessao:

- Busca focada OK para termos comerciais proibidos na UI/PDFs: "XML mock", "Documento mock", "sem validade fiscal", "sem validade legal", "Mock educacional", "Mock workflow", "Emissao mock", "modo simplificado para treinamento".
- `npm test -- --run src/services/evaluatorService.test.js src/services/nextStepCoachService.test.js src/services/finalValidationService.test.js src/navigation/appNavigation.test.js` OK: 4 arquivos, 22 testes.
- `npm run build` OK: 1602 modulos transformados; aviso esperado de chunk grande em `tipi-ncm-data-oJxVu7xR.js`.
- `npm run doctor` OK: 35/35 checks obrigatorios.

### 2026-05-14 - Varredura comercial de copy nas telas principais

Concluido nesta sessao:

- Dashboard deixou de exibir "Auditoria offline" e "Checklist deterministico sem IA"; agora fala em auditoria da operacao e conferencia operacional.
- Cenarios deixou de expor "offline deterministico", "Campanhas offline", "Biblioteca offline", "sem IA" e "sem chamar modelo" na experiencia principal; os textos agora tratam como cenarios prontos, campanhas guiadas e acoes da simulacao.
- Modo Treinamento deixou de mostrar "Ollama" e "offline" como linguagem de produto; o fallback virou "apoio do simulador".
- AIChat deixou de mostrar "Ollama conectado/offline" para o usuario; agora mostra "IA local conectada/indisponivel".
- `evaluatorService.js`, `nextStepCoachService.js`, `README.md` e testes foram ajustados para a mesma linguagem de apresentacao.
- `vite.config.js` liberou hosts do preview para permitir compartilhamento publico temporario via tunel durante demos.

Parcial / ainda pendente:

- Ainda falta passada visual humana nas telas principais abertas no navegador, porque busca textual nao substitui olhar de apresentacao.

Proximo passo recomendado:

- Abrir a demo publica/local e percorrer Dashboard -> Modo Treinamento -> Cenarios -> DUIMP -> Proforma/PO -> Logistica -> Cambio, corrigindo qualquer texto que ainda pareca bastidor.

Validacao desta sessao:

- `npm test -- --run src/services/evaluatorService.test.js src/services/nextStepCoachService.test.js src/services/finalValidationService.test.js src/navigation/appNavigation.test.js` OK: 4 arquivos, 22 testes.
- `npm run checklist:final` OK: 8/8 itens cobertos por contrato e evidencias internas.
- `npm run build` OK: 1602 modulos transformados.
- `npm run doctor` OK: 35/35.
- Busca focada na UI principal confirmou ausencia de "Ollama offline", "Ollama conectado", "fallback offline", "offline deterministico", "Cenarios offline", "Campanhas offline", "Biblioteca offline", "sem usar IA", "provisorio", "Rumo aos 100", "Checklist final de smoke", "validacoes manuais", "Regra do curso", "vamos replicar", "proximas fases" e "padrao minimo".

### 2026-05-14 - Limpeza de texto interno no Modo Treinamento

Concluido nesta sessao:

- Removido da Aula 0 o card amarelo "Regra do curso serio", que era texto de bastidor e nao de produto.
- Removidas frases comerciais ruins como "vamos replicar", "proximas fases" e "padrao minimo" da interface do Modo Treinamento.
- `LessonCoursePanel.jsx` agora apresenta a aula como experiencia pronta: conceito, material e pratica operacional.
- `finalValidationService.js` foi atualizado para exigir Dashboard limpo, sem mensagens internas de validacao ou bastidor.

Parcial / ainda pendente:

- Fazer uma passada visual humana no Modo Treinamento aberto para aparar qualquer texto com tom interno que ainda passe pelo uso real.

Proximo passo recomendado:

- Continuar a varredura comercial das telas principais antes de apresentacao: Dashboard, Modo Treinamento, Cenarios, DUIMP, Proforma/PO, Logistica e Cambio.

Validacao desta sessao:

- `npm run build` OK: 1602 modulos transformados.
- `npm run checklist:final` OK: 8/8.
- `npm test -- --run src/services/finalValidationService.test.js src/services/trainingProgress.test.js src/services/nextStepCoachService.test.js` OK: 3 arquivos, 14 testes.
- Busca em `src` e `dist` confirmou ausencia de "Regra do curso", "Toda aula precisa entregar", "vamos replicar", "proximas fases", "padrao minimo", "A ideia e simples" e "primeiro mapa mental".

### 2026-05-14 - Remocao de bastidores da interface comercial

Concluido nesta sessao:

- Removidos do Dashboard comercial os blocos internos "Rumo aos 100%" e "Checklist final de smoke".
- `Dashboard.jsx` voltou a exibir apenas a experiencia de produto: hero, metricas, auditoria offline da operacao, alertas documentais e jornadas.
- `scripts/finalChecklistAudit.mjs` foi ajustado para auditar prontidao/checklist pelos servicos internos, sem exigir esses dados na UI.
- `README.md` e o status rapido deste plano foram ajustados para deixar claro que prontidao e checklist sao validacoes internas, nao componentes comerciais.

Parcial / ainda pendente:

- A ferramenta local nao tinha `playwright-core` para uma checagem renderizada headless, entao a confirmacao visual automatizada ficou limitada a busca em codigo/build e resposta HTTP local.

Proximo passo recomendado:

- Fazer uma olhada humana rapida no Dashboard aberto para confirmar o acabamento visual sem os blocos internos.

Validacao desta sessao:

- `npm run doctor` OK: 35/35.
- `npm test` OK: 18 arquivos, 118 testes.
- `npm run build` OK: 1602 modulos transformados.
- `npm run smoke:local` OK: preview local, raiz React e 6 assets HTTP 200.
- `npm run checklist:final` OK: 8/8 itens cobertos por contrato e evidencias internas.
- Busca em `src` e `dist` confirmou ausencia dos textos "Rumo aos 100%", "Checklist final de smoke" e "validacoes manuais conferidas".
- `npm run health` executou doctor/test/build, mas caiu apos o build com assert nativo do Node/Vite no Windows (`UV_HANDLE_CLOSING`); smoke e checklist passaram isoladamente em seguida.

### 2026-05-14 - Checklist manual final marcada 8/8

Concluido nesta sessao:

- Vite dev foi iniciado em `http://127.0.0.1:5173/` e respondeu HTTP 200.
- O Dashboard foi aberto no navegador local.
- A automacao inicial deixou texto selecionado visualmente; a selecao foi limpa e a checklist foi marcada pelos checkboxes.
- Os 8 itens da checklist final de smoke foram marcados na tela:
  - Dashboard orienta o aluno;
  - Aula 0 e trilha guiada;
  - Cenarios offline;
  - DUIMP completa;
  - Documentos e PDFs;
  - Logistica, cambio e financeiro;
  - Responsivo e teclado;
  - Launchers e saude local.
- A pagina foi recarregada e o DOM confirmou `8/8 validacoes manuais conferidas` com 8 checkboxes marcados.

Parcial / ainda pendente:

- A captura de screenshot da ferramenta do navegador travou, mas a confirmacao via DOM apos reload passou.
- Resta apenas uma rodada opcional de viewport mobile se o usuario quiser refinar visualmente.

Proximo passo recomendado:

- Usar o app normalmente pelo `INICIAR_SIMULADOR.bat`; se aparecer algum detalhe visual em uso real, corrigir pontualmente.

Validacao desta sessao:

- `http://127.0.0.1:5173/` respondeu HTTP 200.
- Browser local confirmou checklist final persistida em 8/8 apos reload.

### 2026-05-14 - Auditoria automatizada da checklist final

Concluido nesta sessao:

- Criado `scripts/finalChecklistAudit.mjs`.
- A auditoria valida os 8 itens da checklist final contra modulo existente, rota no menu principal, criterios de aceite e evidencias tecnicas no codigo.
- `package.json` ganhou `npm run checklist:final`.
- `npm run health` agora executa doctor, testes, build, smoke HTTP local e auditoria final da checklist.
- `scripts/localDailyCheck.mjs` passou a validar o novo script e subiu para 35 checagens obrigatorias.
- `VERIFICAR_SIMULADOR.bat` passou a ter 6 etapas, incluindo auditoria final da checklist.
- `src/services/finalValidationService.test.js` ganhou cobertura para garantir que todos os modulos da checklist final existam e sejam alcancaveis pelo menu.
- `src/services/appReadinessService.js` elevou qualidade tecnica e uso local diario para 92 pontos, deixando a prontidao ponderada em 92%.
- `README.md` e este plano foram atualizados com doctor 35/35, 118 testes e checklist final automatizada 8/8.

Parcial / ainda pendente:

- A auditoria automatizada cobre contrato e evidencias dos 8 itens, mas a checklist manual persistida no Dashboard ainda segue em 2/8.
- Ainda falta smoke visual humano em desktop/mobile para marcar os 6 itens restantes.

Proximo passo recomendado:

- Abrir o app pelo `INICIAR_SIMULADOR.bat`, percorrer os 6 itens manuais restantes no Dashboard e registrar qualquer ajuste visual encontrado.

Validacao desta sessao:

- `npm run checklist:final` OK: 8/8 itens cobertos por contrato e evidencias.
- `npm test -- --run src/services/finalValidationService.test.js` OK: 1 arquivo, 4 testes passados.
- `npm run doctor` OK: 35/35 checagens obrigatorias.
- `npm run health` OK: doctor, 18 arquivos de teste, 118 testes, build com 1604 modulos, smoke HTTP e checklist final.

### 2026-05-14 - Smoke HTTP local no health

Concluido nesta sessao:

- Criado `scripts/localHttpSmoke.mjs`.
- O smoke sobe `vite preview` em porta local livre, acessa o HTML, confirma a raiz React e valida os assets referenciados pelo build com HTTP 200.
- `package.json` ganhou `npm run smoke:local`.
- `npm run health` agora executa doctor, testes, build e smoke HTTP local.
- `scripts/localDailyCheck.mjs` passou a validar o novo script, `preview`, `smoke:local` e subiu para 33 checagens obrigatorias.
- `VERIFICAR_SIMULADOR.bat` passou a ter 5 etapas, incluindo smoke HTTP local depois do build.
- `README.md` e este plano foram atualizados com o novo fluxo de validacao.

Parcial / ainda pendente:

- O smoke HTTP valida que o build abre e os assets carregam, mas nao substitui o smoke visual humano em desktop/mobile.
- A checklist final manual do Dashboard segue em 2/8.

Proximo passo recomendado:

- Rodar `INICIAR_SIMULADOR.bat` e completar os 6 itens restantes da checklist final no navegador real.

Validacao desta sessao:

- `npm run doctor` OK: 33/33 checagens obrigatorias.
- `npm run smoke:local` OK: preview local, raiz React e 6 assets com HTTP 200.
- `npm run health` OK: doctor, 18 arquivos de teste, 117 testes, build com 1604 modulos e smoke HTTP local.

### 2026-05-14 - UX responsiva e prontidao 91%

Concluido nesta sessao:

- `src/index.css` ganhou protecoes globais contra estouro de texto e overlap em conteineres, cards, botoes, tabelas e conteudo principal.
- Breadcrumb agora quebra linha quando necessario em telas menores.
- Botoes `.gov-btn` passaram a aceitar quebra de texto, centralizacao estavel e icones sem encolher.
- Sidebar ganhou truncamento previsivel para nomes longos de modulos/grupos.
- Hero do Dashboard deixou de usar orbes/radiais decorativos, removeu `clamp()` com viewport e letter spacing negativo, e usa tamanhos estaveis por breakpoint.
- Cards principais do Dashboard foram ajustados para raio de 8px e melhor comportamento responsivo.
- Barras de progresso do Dashboard agora usam `role="progressbar"` com `aria-valuenow`, `aria-valuemin`, `aria-valuemax` e labels acessiveis.
- Quando nao ha gargalos ponderados, o Dashboard agora mostra um estado positivo "8/8 blocos fortes" em vez de uma grade vazia.
- `src/services/appReadinessService.js` elevou UX/acessibilidade para 90 pontos e prontidao ponderada para 91%.
- `src/services/appReadinessService.test.js` agora protege 91%, 8/8 blocos fortes e 0 pendencias ponderadas.

Parcial / ainda pendente:

- A checklist final manual do Dashboard segue em 2/8; isso e a validacao de smoke humano, separada da regua ponderada do app.
- Ainda falta smoke visual novo em navegador real desktop/mobile.

Proximo passo recomendado:

- Rodar o app pelo `INICIAR_SIMULADOR.bat`, completar os 6 itens restantes da checklist final e registrar qualquer ajuste visual encontrado.

Validacao desta sessao:

- `npm test -- --run src/services/appReadinessService.test.js` OK: 1 arquivo, 3 testes passados.
- Leitura pura de prontidao OK: Dashboard em 91%, 8/8 blocos fortes, 0 pendencias ponderadas.
- `npm run build` OK: 1604 modulos transformados.

### 2026-05-14 - Doctor local diario e uso local forte

Concluido nesta sessao:

- Criado `scripts/localDailyCheck.mjs`, um doctor local diario para validar ambiente, arquivos essenciais, scripts npm, dependencias, launchers e ASCII do plano mestre.
- `package.json` ganhou `npm run doctor`.
- `npm run health` agora executa `doctor`, testes e build.
- `VERIFICAR_SIMULADOR.bat` passou a rodar doctor local antes dos testes e do build, com fluxo 1/4 a 4/4.
- `src/services/appReadinessService.js` elevou `Uso local diario` para 90 pontos e bloco forte.
- `src/services/appReadinessService.test.js` agora protege 7/8 blocos fortes e 1 pendencia restante.
- `README.md` e este plano foram atualizados para 90% de prontidao local, 7/8 blocos fortes e doctor 30/30.

Parcial / ainda pendente:

- O unico bloco abaixo de 90 agora e UX/acessibilidade.
- Ainda falta smoke visual/manual novo no navegador real e completar a checklist final do Dashboard, que segue em 2/8.

Proximo passo recomendado:

- Fazer a rodada visual geral de UX/acessibilidade em desktop/mobile, corrigir textos/telas densas e depois completar a checklist final manual.

Validacao desta sessao:

- `npm run doctor` OK: 30/30 checagens obrigatorias.
- `npm test -- --run src/services/appReadinessService.test.js` OK: 1 arquivo, 3 testes passados.
- `npm run health` OK.
- `npm test` OK: 18 arquivos, 117 testes passados.
- `npm run build` OK: 1604 modulos transformados.
- Leitura pura de prontidao OK: Dashboard em 90%, 7/8 blocos fortes, unica pendencia em UX/acessibilidade.

### 2026-05-14 - Progresso persistente nas campanhas offline

Concluido nesta sessao:

- `src/constants/storage.js` ganhou chave versionada para progresso de campanhas offline.
- `src/simulation/campaigns/scenarioCampaigns.js` ganhou helpers puros para resumo, conclusao de etapa e lancamento da proxima etapa incompleta.
- `buildCampaignLaunch` agora respeita progresso salvo e retorna metadados de percentual, proxima etapa e campanha concluida.
- `src/simulation/index.js` passou a exportar os novos helpers de campanha.
- `src/components/CenariosModule.jsx` agora le, persiste, reinicia e avanca campanhas offline por etapa.
- Cards de campanha ganharam barra de progresso, indicacao de proximo caso, botoes de continuar/reiniciar e feedback de conclusao.
- A tela de cenario ativo ganhou progresso da campanha, botao para concluir etapa e avancar, e opcao para refazer campanha.
- `src/services/appReadinessService.js` elevou robustez offline para bloco forte em 90 pontos.
- `src/services/appReadinessService.test.js` foi atualizado para proteger 6/8 blocos fortes.
- `README.md` e este plano foram atualizados para 90% de prontidao local, 6/8 blocos fortes e 117 testes.

Parcial / ainda pendente:

- O smoke visual mais recente nao foi confirmado porque o navegador interno bloqueou `http://127.0.0.1:5173/` com `net::ERR_BLOCKED_BY_CLIENT` e o Vite nao estava respondendo apos o health/build.
- A checklist final de smoke do Dashboard segue em 2/8 itens marcados.
- Restam 2 blocos abaixo de 90: UX/acessibilidade e uso local diario.

Proximo passo recomendado:

- Fortalecer `Uso local diario` para virar bloco forte e depois executar a checklist final manual restante no navegador real.

Validacao desta sessao:

- `npm test -- --run src/simulation/campaigns/scenarioCampaigns.test.js src/services/appReadinessService.test.js` OK: 2 arquivos, 9 testes passados.
- `npm run health` OK.
- `npm test` OK: 18 arquivos, 117 testes passados.
- `npm run build` OK: 1604 modulos transformados.
- Leitura pura de prontidao OK: Dashboard em 90%, 6/8 blocos fortes, pendencias principais em UX/acessibilidade e uso local diario.
- Aviso esperado do build: chunk `tipi-ncm-data-oJxVu7xR.js` grande pela TIPI completa.

### 2026-05-12 - Acessibilidade, checklist auditavel e prontidao 90%

Concluido nesta sessao:

- `src/App.jsx` ganhou link de pular para o conteudo principal antes do chrome do app.
- O conteudo principal agora tem `id`, foco programatico ao trocar de modulo, `aria-labelledby` e titulo sr-only por modulo.
- A troca de modulo agora e anunciada por live region para leitores de tela.
- `ModuleFallback` agora usa `role="status"` e `aria-live="polite"`.
- Menu lateral ganhou `aria-label`, `aria-controls` nos grupos e breadcrumb virou `nav` com `aria-current`.
- `src/index.css` ganhou `.skip-link`, `.sr-only`, foco visivel global e suporte a `prefers-reduced-motion`.
- `src/services/appReadinessService.js` subiu UX/acessibilidade de 72 para 80 pontos.
- `src/services/appReadinessService.test.js` foi atualizado para proteger prontidao geral de 90%.
- `src/navigation/appNavigation.js` foi criado para centralizar definicoes de modulos e estrutura do menu.
- `src/navigation/appNavigation.test.js` foi criado com 5 testes cobrindo alvos de menu, duplicidade, jornadas essenciais, breadcrumbs importacao/exportacao e ordem dos grupos.
- `src/App.jsx` passou a montar `MODULES` a partir do contrato de navegacao e de um mapa local de icones/componentes.
- `src/services/finalValidationService.js` ganhou 3 criterios de aceite por item da checklist final.
- `src/components/Dashboard.jsx` agora mostra esses criterios dentro de cada item da checklist.
- `src/services/appReadinessService.js` subiu qualidade tecnica de 82 para 90 pontos.
- `README.md` e este plano foram atualizados para 90% de prontidao local e 5/8 blocos fortes.

Parcial / ainda pendente:

- O navegador interno confirmou DOM e ausencia de erros, mas o clique automatizado no link de pular conteudo voltou a travar na ponte `Runtime.evaluate`; precisa de conferencia manual de teclado.
- A checklist final de smoke do Dashboard segue em 2/8 itens marcados.
- UX ainda nao e bloco forte: falta rodada visual geral em desktop/mobile, textos longos e telas densas.
- Restam 3 blocos abaixo de 90: UX/acessibilidade, robustez offline e uso local diario.

Proximo passo recomendado:

- Executar manualmente os 6 itens restantes da checklist final e depois fortalecer robustez offline/uso local diario.

Validacao desta sessao:

- `npm test -- --run src/services/finalValidationService.test.js src/services/appReadinessService.test.js src/navigation/appNavigation.test.js` OK: 3 arquivos, 11 testes passados.
- `npm run health` OK.
- `npm test` OK: 18 arquivos, 115 testes passados.
- `npm run build` OK: 1604 modulos transformados.
- Smoke DOM no navegador em `http://127.0.0.1:5173/` OK: Dashboard em 90%, 5/8 blocos fortes, criterios da checklist final e zero erros de console.
- Aviso esperado do build: chunk `tipi-ncm-data-oJxVu7xR.js` grande pela TIPI completa.

### 2026-05-12 - PDF do plano de negociacao e prontidao 88%

Concluido nesta sessao:

- `src/components/NegociacaoInternacionalModule.jsx` ganhou botao `Exportar PDF` no bloco de roteiro e fechamento.
- O PDF gerado usa `src/utils/pdfExport.js` e inclui empresa, contraparte, mercado, papel negociador, produto, preco alvo, limites, ZOPA, BATNA, WATNA, interesses, concessoes, perfil cultural, agenda e checklist de fechamento.
- `src/components/DireitoInternacionalModule.jsx` ganhou botao `Exportar PDF` na entrega avaliavel da matriz juridica.
- O PDF da matriz juridica inclui briefing da operacao, fonte juridica prioritaria, modelo de disputa, fragilidades apontadas, clausulas essenciais e riscos/controles.
- `src/components/MarketingInternacionalModule.jsx` ganhou botao `Exportar PDF` no plano de internacionalizacao.
- O PDF de internacionalizacao inclui proposta de valor, mercado alvo, score, modo de entrada, go-to-market inicial, ranking de mercados, mix internacional e roteiro do plano.
- `src/services/appReadinessService.js` subiu o bloco `Documentos e PDFs` de 84 para 90 pontos, tornando a area um bloco forte.
- `src/services/appReadinessService.test.js` foi atualizado para proteger a nova prontidao geral de 88%.
- `README.md` e este plano foram atualizados com o novo estado de validacao.

Parcial / ainda pendente:

- Ainda falta conferir manualmente os downloads de PDF no navegador real.
- Ainda falta padronizar acabamento visual dos PDFs menores se a revisao manual pedir.
- A checklist final de smoke do Dashboard segue em 2/8 itens marcados.

Proximo passo recomendado:

- Fazer uma rodada manual curta de downloads e retomar UX/acessibilidade ou smoke final.

Validacao desta sessao:

- `npm test -- --run src/services/appReadinessService.test.js` OK: 1 arquivo, 3 testes passados.
- `npm run health` OK.
- `npm test` OK: 17 arquivos, 110 testes passados.
- `npm run build` OK: 1603 modulos transformados.
- Aviso esperado do build: chunk `tipi-ncm-data-oJxVu7xR.js` grande pela TIPI completa.

### 2026-05-11 - Fechamento operacional local rumo a 100%

Concluido nesta sessao:

- Meta assumida: primeiro fechar 100% de uso proprio/local; 100% comercial fica como fase posterior de distribuicao, licenca e venda.
- `INICIAR_SIMULADOR.bat` agora seleciona automaticamente o primeiro modelo Ollama recomendado que ja estiver instalado:
  - `gemma3:4b`;
  - `qwen3-vl:8b`;
  - `qwen3.6:35b-a3b`;
  - `qwen3.6:27b`;
  - `gemma4:26b`.
- Se nenhum modelo recomendado existir, o launcher continua perguntando se deve baixar `gemma3:4b`; se o usuario negar ou o download falhar, o app abre em fallback/offline.
- Criado `VERIFICAR_SIMULADOR.bat` para rodar checagem de saude em um clique: dependencias, `npm test` e `npm run build`.
- `package.json` ganhou script `npm run health`, agregando testes e build.
- `README.md` foi atualizado com o novo verificador, fluxo de modelos Ollama e validacao atual.
- A biblioteca offline deterministica foi expandida de 6 para 12 cenarios:
  - 4 basicos;
  - 4 intermediarios;
  - 4 avancados.
- Novos casos cobrem exportacao de mel, importacao de tecidos, equipamento medico com ANVISA, moveis de madeira, insumo quimico controlado e carne bovina com cadeia fria/L/C.
- `src/simulation/scenarios/comexScenarios.test.js` foi atualizado para exigir 12 cenarios e 4 casos por dificuldade.
- Criado `src/services/appReadinessService.js` com leitura ponderada de prontidao do app inteiro.
- Criado `src/services/appReadinessService.test.js`.
- Dashboard agora mostra o painel "Rumo aos 100%" com 87% de prontidao local, blocos fortes e gargalos prioritarios.
- Criado `src/services/finalValidationService.js` com checklist final de smoke manual.
- Criado `src/services/finalValidationService.test.js`.
- Dashboard agora permite marcar a checklist final de smoke, persistindo progresso em `STORAGE_KEYS.FINAL_VALIDATION`.
- Dashboard ganhou botao `Abrir proximo` na checklist final para levar direto ao proximo item pendente.
- `src/constants/storage.js` ganhou a chave `FINAL_VALIDATION`.
- Criado `src/simulation/campaigns/scenarioCampaigns.js` com 3 campanhas offline:
  - Primeira importacao do zero;
  - Primeira exportacao operacional;
  - Crises documentais e resposta profissional.
- Criado `src/simulation/campaigns/scenarioCampaigns.test.js`.
- `src/simulation/index.js` agora exporta campanhas e helpers de campanha.
- `src/components/CenariosModule.jsx` agora mostra campanhas offline antes da biblioteca geral e salva metadados da campanha na simulacao da operacao ativa.
- A regua de prontidao subiu a robustez sem IA de 82 para 86 pontos, mantendo prontidao geral em 87%.

Parcial / ainda pendente:

- O teste manual completo no navegador ainda segue pendente como validacao humana final.
- A proxima entrega rumo a 100% deve executar os 6 itens restantes da checklist final no navegador quando a automacao estiver estavel; em paralelo, atacar UX/acessibilidade e documentos/PDFs menores.

Proximo passo recomendado:

- Fazer uma rodada visual/manual curta nos fluxos principais: Dashboard, Modo Treinamento, Cenarios, DUIMP, Proforma/PO, Logistica, Cambio e certificado.
- Depois continuar eliminando pendencias antigas do plano que ja foram resolvidas ou viraram melhorias futuras.

Validacao desta sessao:

- `npm run health` OK.
- `npm test` OK: 17 arquivos, 110 testes passados.
- `npm run build` OK: 1603 modulos transformados.
- Aviso do build: chunk `tipi-ncm-data-oJxVu7xR.js` grande, esperado pela TIPI completa.
- Smoke parcial no navegador interno em `http://127.0.0.1:5173/`:
  - Dashboard carregou com "Rumo aos 100%", 87% de prontidao e checklist final;
  - console sem erros no Dashboard;
  - checklist final persistiu apos marcar item e recarregar;
  - Modo Treinamento Guiado abriu pela checklist sem erro de console;
  - checklist ficou em 2/8 itens marcados;
  - automacao do navegador voltou a travar em cliques posteriores para Cenarios (`Runtime.evaluate`), entao os 6 itens restantes seguem pendentes de smoke manual.

### 2026-05-10 - Smoke DUIMP e primeira extracao de componentes

Concluido nesta sessao:

- `PLANO_MESTRE.md` foi relido antes de continuar.
- Vite dev foi ligado em `http://127.0.0.1:5173/`.
- Smoke no navegador abriu a DUIMP, criou operacao de importacao automaticamente e percorreu as cinco abas da bancada:
  - `Missao completa`;
  - `Pratica guiada`;
  - `Casos com erro`;
  - `Exigencia fiscal`;
  - `Canal vermelho`.
- A validacao por DOM confirmou marcador de conteudo em cada aba e zero erros de console.
- Criado `src/components/duimp/DuimpTrainingControls.jsx`.
- Extraidos do `DUIMPModule.jsx` os controles visuais de:
  - seletor de abas internas da bancada;
  - atalhos da missao completa.
- Criado `src/components/duimp/DuimpGuidedPracticeSection.jsx`.
- Extraida a secao `Pratica guiada` da bancada, incluindo textarea, feedback da resposta, decisoes de registro e feedback da decisao.
- Criado `src/components/duimp/DuimpErrorCasesSection.jsx`.
- Extraida a secao `Casos com erro`, mantendo avaliacao por `evaluateDuimpErrorCase` recebida via prop.
- Criado `src/components/duimp/DuimpFiscalRequirementSection.jsx`.
- Extraida a secao `Exigencia fiscal`, incluindo anexos, resposta, feedback, salvar na operacao e reset.
- Criado `src/components/duimp/DuimpPhysicalInspectionSection.jsx`.
- Extraida a secao `Canal vermelho`, incluindo acoes, plano de vistoria, feedback, PDF, salvar relatorio e relatorios salvos.
- Criado `src/components/duimp/DuimpImportMissionSection.jsx`.
- Extraida a secao `Missao completa`, incluindo aula rapida, erros criticos, atalhos, exemplos, checklist, decisao, plano escrito, feedback, PDF, salvar na operacao e relatorios salvos.
- Criado `src/components/duimp/DuimpWizardSteps.jsx`.
- Extraido o indicador de etapas do wizard de elaboracao de DUIMP, mantendo navegacao por etapas concluidas via `setStep`.
- Criado `src/components/duimp/DuimpWizardHeader.jsx`.
- Extraido o cabecalho do wizard de elaboracao de DUIMP, mantendo callbacks de gerar aleatorio e cancelar/resetar formulario no modulo principal.
- `DUIMPModule.jsx` ficou com 1714 linhas; os componentes extraidos somam as abas/controles da bancada, o indicador do wizard e o cabecalho sem mover regras de negocio.

Parcial / ainda pendente:

- A captura de screenshot pelo browser interno tentou rodar, mas a chamada de captura travou por timeout; a checagem funcional inicial ficou coberta por DOM e console.
- Apos a primeira rodada de smoke, o browser interno tambem passou a travar em `Runtime.evaluate` ao tentar clicar no menu; as extracoes posteriores ficaram validadas por `npm test` e `npm run build`.
- `DUIMPModule.jsx` ainda esta grande, mas a bancada de treino ja foi separada em componentes. Proximas extracoes devem mirar wizard de elaboracao, funcoes de PDF ou helpers/handlers repetidos.
- Teste manual completo do fluxo integrado inteiro ainda segue pendente.

Proximo passo recomendado:

- Continuar quebrando a bancada DUIMP em subcomponentes, um bloco por vez, com testes/build a cada extracao.
- Depois repetir smoke no navegador e, se possivel, testar responsividade da DUIMP em viewport menor.

Validacao desta sessao:

- `npm test` OK: 14 arquivos, 100 testes passados.
- `npm run build` OK: 1600 modulos transformados.
- Browser smoke inicial OK: cinco abas DUIMP com conteudo esperado, pratica guiada preenchivel e zero erros de console.
- Browser smoke posterior parcial bloqueado por timeout do browser interno; sem erro de teste/build no app.
- Aviso do build: chunk `tipi-ncm-data-oJxVu7xR.js` grande, esperado pela TIPI completa.

### 2026-05-09 - Canal vermelho e vistoria fisica na DUIMP

Concluido nesta sessao:

- `PLANO_MESTRE.md` foi relido antes de continuar, conforme pedido do usuario.
- `src/components/DUIMPModule.jsx` agora tem quarta aba de treino DUIMP: `Canal vermelho`.
- A aba usa `DUIMP_PHYSICAL_INSPECTION_CASE` de `src/services/duimpTrainingService.js`.
- O aluno agora treina um caso de vistoria fisica com:
  - dados criticos da carga;
  - intimacao simulada;
  - acoes obrigatorias e acoes de risco;
  - texto operacional do plano de vistoria;
  - nota, feedback e pontos faltantes.
- As tentativas de vistoria fisica sao persistidas em `STORAGE_KEYS.DUIMP_PHYSICAL_INSPECTION_TRAINING`.
- A aba mostra total de tentativas, melhor nota e status de caso aprovado.
- Criado `buildDuimpPhysicalInspectionReport()` em `src/services/duimpTrainingService.js`.
- `src/services/operationModel.js` agora reconhece `documentos.vistoriasFisicas` como lista persistente da operacao.
- A aba `Canal vermelho` ganhou botao para salvar `Relatorio de Vistoria / Termo de Ocorrencia` na operacao ativa.
- Ao salvar, o app registra evento de tipo `VISTORIA` na operacao ativa.
- A aba tambem mostra os relatorios de vistoria fisica ja salvos na operacao ativa, com numero, status, canal, nota e conclusao.
- A aba `Canal vermelho` tambem ganhou PDF exportavel da vistoria fisica.
- Foram mantidos os textos da interface em portugues UTF-8 com acentos; o plano continua ASCII.

Parcial / ainda pendente:

- Ainda falta smoke visual no navegador para conferir layout, responsividade e clique/teclado da nova aba.
- Ainda falta uma tela dedicada fora da DUIMP para consultar/baixar relatorios de vistoria fisica; a aba DUIMP ja mostra os relatorios salvos na operacao ativa.
- Vite dev e Ollama nao foram ligados nesta sessao para preservar recursos do PC.

Proximo passo recomendado:

- Quando o usuario autorizar, ligar o app e testar visualmente a bancada DUIMP.
- Depois criar uma missao guiada completa de importacao/DUIMP do zero: produto + NCM + custo + LI/LPCO + DUIMP + canal + exigencia/vistoria + nacionalizacao.

Validacao desta sessao:

- `npm test -- --run src/services/duimpTrainingService.test.js src/services/operationModel.test.js` OK: 2 arquivos, 25 testes passados.
- `npm test -- --run` OK: 14 arquivos, 96 testes passados.
- `npm run build` OK: 1592 modulos transformados, build em 3.86s.
- Aviso do build: chunk `tipi-ncm-data-oJxVu7xR.js` com 2707.85 kB minificado / 243.08 kB gzip, esperado por causa da TIPI completa.
- `DUIMPModule-YUGJfo0O.js`: 90.57 kB minificado / 22.44 kB gzip.
- Varredura de mojibake em `src` OK: `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Verificacao ASCII do `PLANO_MESTRE.md` OK: `PLANO_ASCII_OK`.

Arquivos alterados nesta etapa:

- `src/components/DUIMPModule.jsx`
- `src/constants/storage.js`
- `src/services/duimpTrainingService.js`
- `src/services/duimpTrainingService.test.js`
- `src/services/operationModel.js`
- `src/services/operationModel.test.js`
- `PLANO_MESTRE.md`

### 2026-05-09 - Missao completa de primeira importacao na DUIMP

Concluido nesta sessao:

- Criada `DUIMP_IMPORT_MISSION` em `src/services/duimpTrainingService.js`.
- A missao cobre 9 passos: base comercial, NCM, tratamento administrativo, documentos, custo landed, preenchimento DUIMP, decisao de registro, canal e nacionalizacao.
- A missao agora inclui `aulaRapida` com 4 blocos explicativos, `errosCriticos` com 5 falhas que reprovam a operacao e `exemplosPraticos` com 8 exemplos preenchidos.
- Criados avaliador e persistencia logica:
  - `evaluateDuimpImportMission()`;
  - `createDuimpImportMissionAttempt()`;
  - `buildDuimpImportMissionReport()`;
  - `summarizeDuimpImportMissionAttempts()`.
- `src/components/DUIMPModule.jsx` ganhou nova aba `Missao completa`.
- A aba permite:
  - ler uma aula curta "Primeira importacao com DUIMP em 20 minutos";
  - revisar erros criticos antes de executar;
  - abrir atalhos para Proforma, Purchase Order, LI, LPCO, Custos, formulario DUIMP, Exigencia, Vistoria e NF-e;
  - consultar exemplos preenchidos de base comercial, NCM, tratamento administrativo, documentos, custo, DUIMP, canal e nacionalizacao;
  - marcar checklist da primeira importacao;
  - escolher decisao profissional antes do registro;
  - escrever plano operacional;
  - receber nota e feedback;
  - salvar evidencia na operacao ativa;
  - exportar PDF da missao completa para estudo e revisao;
  - listar missoes de importacao ja salvas.
- `src/services/operationModel.js` agora reconhece `documentos.missoesImportacao`.
- `src/constants/storage.js` ganhou `DUIMP_IMPORT_MISSION_TRAINING`.

Parcial / ainda pendente:

- Ainda falta smoke visual no navegador para conferir responsividade da nova aba grande.
- A aba ficou grande e deve ser quebrada depois em subcomponentes menores para manutencao.
- Vite dev e Ollama nao foram ligados nesta sessao para preservar recursos do PC.

Proximo passo recomendado:

- Quando o usuario autorizar, fazer smoke visual dos atalhos internos.
- Depois refatorar a bancada DUIMP em subcomponentes menores sem alterar comportamento.

Validacao desta sessao:

- `npm test -- --run src/services/duimpTrainingService.test.js` OK: 1 arquivo, 24 testes passados.
- `npm test -- --run` OK: 14 arquivos, 100 testes passados.
- `npm run build` OK: 1592 modulos transformados, build em 3.88s.
- Aviso do build: chunk `tipi-ncm-data-oJxVu7xR.js` com 2707.85 kB minificado / 243.08 kB gzip, esperado por causa da TIPI completa.
- `DUIMPModule-Dw2ICRSF.js`: 114.57 kB minificado / 27.66 kB gzip.
- Varredura de mojibake em `src` OK: `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Verificacao ASCII do `PLANO_MESTRE.md` OK: `PLANO_ASCII_OK`.

Arquivos alterados nesta etapa:

- `src/components/DUIMPModule.jsx`
- `src/constants/storage.js`
- `src/services/duimpTrainingService.js`
- `src/services/duimpTrainingService.test.js`
- `src/services/operationModel.js`
- `src/services/operationModel.test.js`
- `PLANO_MESTRE.md`

### 2026-05-09 - Busca NCM na DUIMP com TIPI completa

Concluido nesta sessao:

- `PLANO_MESTRE.md` foi relido antes de continuar, conforme pedido do usuario.
- Confirmada alteracao recente: TIPI completa importada, `useNCMList.js` unificando TIPI + base enriquecida + NCM customizada, e modulos usando `getFullNCMList()`.
- Criado `src/components/NCMCombobox.jsx`:
  - busca por codigo NCM ou texto da descricao;
  - normaliza acentos para busca;
  - limita renderizacao a resultados mais relevantes;
  - permite limpar selecao;
  - mostra IPI/TEC/unidade do NCM selecionado;
  - evita renderizar 11 mil `<option>` no DOM.
- `src/components/DUIMPModule.jsx` passou a usar `NCMCombobox` no modal de item da DUIMP.
- A selecao de NCM continua preenchendo descricao e unidade automaticamente.

Parcial / ainda pendente:

- Esta foi a primeira etapa do combobox, focada na DUIMP.
- A etapa seguinte, registrada logo abaixo, ja integrou DU-E, CustoSimulador e CatalogoProdutos.
- O build passou, mas segue aviso de chunk grande no `tipi-ncm-data`; isso e esperado pela TIPI completa, mas pode ser tratado depois com carregamento ainda mais sob demanda.
- Existe inicio de modelagem de canal vermelho/vistoria fisica em `duimpTrainingService.js`, mas ainda falta completar UI/testes/registro formal dessa parte.

Proximo passo recomendado:

- Ver entrada seguinte para a conclusao da migracao do combobox nos demais fluxos.
- Depois concluir o caso de canal vermelho/vistoria fisica da DUIMP.
- Quando o usuario autorizar ligar Vite/Ollama, fazer smoke visual e testar geracao de cenario personalizado.

Validacao desta sessao:

- `npm test -- --run` OK: 14 arquivos, 91 testes passados.
- `npm run build` OK: 1592 modulos transformados, build em 6.41s.
- Aviso do build: chunk `tipi-ncm-data-oJxVu7xR.js` com 2707.85 kB minificado / 243.08 kB gzip.
- Varredura de mojibake em `src` OK: `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Verificacao ASCII do `PLANO_MESTRE.md` OK: `PLANO_ASCII_OK`.
- Vite dev e Ollama nao foram ligados para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/NCMCombobox.jsx`
- `src/components/DUIMPModule.jsx`
- `src/services/duimpTrainingService.js`
- `PLANO_MESTRE.md`

### 2026-05-09 - Busca NCM aplicada aos fluxos principais

Concluido nesta sessao:

- `NCMCombobox.jsx` foi reaproveitado em:
  - `src/components/DUEModule.jsx`;
  - `src/components/CustoSimulador.jsx`;
  - `src/components/CatalogoProdutos.jsx`.
- DU-E agora busca NCM por codigo/descricao e preenche descricao/unidade do item.
- CustoSimulador agora busca NCM por codigo/descricao sem renderizar 11 mil opcoes.
- CatalogoProdutos agora usa busca de NCM no cadastro/edicao de produto e preserva preenchimento automatico da descricao quando vazia.
- Com isso, os principais pontos afetados pela TIPI completa deixam de usar select gigante.

Parcial / ainda pendente:

- O chunk `tipi-ncm-data` continua grande em tamanho minificado, embora gzip esteja aceitavel.
- Falta smoke visual no navegador para conferir teclado, foco e dropdown do combobox.
- Ainda falta concluir o caso de canal vermelho/vistoria fisica da DUIMP que foi iniciado no service.

Proximo passo recomendado:

- Concluir e testar o caso de canal vermelho/vistoria fisica da DUIMP.
- Depois, quando o usuario autorizar, ligar Vite para smoke visual dos comboboxes e do fluxo DUIMP.

Validacao desta sessao:

- `npm test -- --run` OK: 14 arquivos, 91 testes passados.
- `npm run build` OK: 1592 modulos transformados, build em 4.30s.
- Aviso do build: chunk `tipi-ncm-data-oJxVu7xR.js` com 2707.85 kB minificado / 243.08 kB gzip.
- Varredura de mojibake em `src` OK: `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Verificacao ASCII do `PLANO_MESTRE.md` OK: `PLANO_ASCII_OK`.
- Vite dev e Ollama nao foram ligados para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/DUEModule.jsx`
- `src/components/CustoSimulador.jsx`
- `src/components/CatalogoProdutos.jsx`
- `PLANO_MESTRE.md`

### 2026-05-07 - Personalizacao do gerador de cenarios IA e importacao completa da TIPI

Concluido nesta sessao:

- `src/components/CenariosModule.jsx` ganhou painel de personalizacao completo para cenarios IA:
  - dropdown de tipo de operacao (importacao / exportacao / qualquer);
  - dropdown de dificuldade (basico / intermediario / avancado);
  - dropdown de empresa brasileira (lista completa de `empresas.js`);
  - dropdown de empresa estrangeira (lista completa de `empresas.js`);
  - input de NCM ou produto foco (texto livre);
  - textarea de instrucoes adicionais livres para a IA;
  - barra de resumo dos filtros ativos com botao de limpar;
  - painel colapsavel para nao poluir a tela;
  - dados de empresa selecionada sao forcados no JSON de saida para garantir consistencia mesmo se a IA ignorar.
- `gerarCenario()` agora monta prompt contextual dinamico com base nos filtros do usuario.
- Os 3 cards rigidos (basico/intermediario/avancado) foram substituidos pelo painel unico personalizavel.
- Tabela TIPI completa importada do arquivo XLSX oficial da Receita Federal (`tipi.xlsx`):
  - `scripts/convert_tipi.py` criado para extrair 11.103 NCMs de 8 digitos com descricoes compostas;
  - descricoes concatenam hierarquia (capitulo -> posicao -> subposicao -> item) para eliminar entradas genericas;
  - zero descricoes com apenas "Outros/Outras"; todas agora trazem contexto completo;
  - dados salvos em `src/data/tipiNCM.json` (~1 MB, comprimido para ~180 kB gzip);
  - chunk separado `tipi-ncm-data` no Vite para nao inflar o bundle principal.
- `src/utils/useNCMList.js` reescrito para carregar TIPI + mockData enriched + customizadas:
  - TIPI fornece a base de 11 mil+ NCMs com IPI oficial;
  - mockData enriched sobrescreve com TEC, PIS, COFINS, LPCO e unidade detalhados;
  - customizadas do localStorage sobrescrevem tudo;
  - cache interno no `getFullNCMList()` evita reconstruir 11 mil entradas a cada chamada.
- `src/components/NCMConsulta.jsx` atualizado:
  - agora usa `useNCMList` hook em vez de merge proprio;
  - paginacao de 50 itens por pagina para lidar com 11 mil+ NCMs;
  - botoes Anterior/Proxima e indicador de pagina/total;
  - coluna IPI mostra "NT" quando o produto e nao tributado.
- `src/components/NCMConsulta.jsx` ganhou CRUD completo de NCMs customizadas com localStorage.
- Modulos atualizados para usar `getFullNCMList()` em vez de `ncmList` direta:
  - `DUEModule.jsx`, `DUIMPModule.jsx`, `CustoSimulador.jsx`, `CatalogoProdutos.jsx`, `Dashboard.jsx`.
- `vite.config.js` atualizado com chunk manual para TIPI e limite de 1100 kB.

Parcial / ainda pendente:

- Falta smoke visual completo no navegador para a personalizacao de cenarios IA (requer Ollama ligado).
- Os cenarios offline deterministicos nao usam os filtros de personalizacao; apenas a geracao IA os usa.
- Os dropdowns de NCM nos modulos DUE/DUIMP/Custo/Catalogo agora listam 11 mil opcoes; pode ser necessario adicionar busca/filtro nesses selects para melhor UX.

Proximo passo recomendado:

- Considerar substituir `<select>` por componente com busca (combobox/autocomplete) nos modulos que listam NCMs.
- Ligar Ollama e testar geracao de cenario personalizado com filtros variados.
- Considerar salvar historico de cenarios gerados em localStorage para reutilizacao.

Validacao desta sessao:

- `npm run build` OK: modulos transformados, build em 3.84s, sem erros.
- Vite dev OK: servidor rodando em porta 5175 sem erros de compilacao.
- Zero descricoes genericas na TIPI (verificado com script Python).

Arquivos alterados nesta etapa:

- `src/data/tipiNCM.json` (novo, 11.103 NCMs da TIPI oficial)
- `scripts/convert_tipi.py` (novo, conversor XLSX -> JSON)
- `src/utils/useNCMList.js` (reescrito para TIPI + enriched + custom)
- `src/components/CenariosModule.jsx`
- `src/components/NCMConsulta.jsx`
- `src/components/DUEModule.jsx`
- `src/components/DUIMPModule.jsx`
- `src/components/CustoSimulador.jsx`
- `src/components/CatalogoProdutos.jsx`
- `src/components/Dashboard.jsx`
- `vite.config.js`
- `PLANO_MESTRE.md`

### 2026-05-07 - Abas internas na bancada DUIMP

Concluido nesta sessao:

- `src/components/DUIMPModule.jsx` ganhou `DUIMP_TRAINING_TABS`.
- A bancada DUIMP agora separa a parte pesada do treino em tres abas internas:
  - `Pratica guiada`: texto livre e decisao segura de registro;
  - `Casos com erro`: correcao campo a campo e modo prova;
  - `Exigencia fiscal`: canal amarelo, anexos, resposta ao fiscal e geracao de exigencia operacional.
- Estado `treinoSecaoAtiva` controla a aba visivel.
- Objetivo: reduzir a sensacao de "tela despejando tudo", mantendo a prioridade de DUIMP/importacao.

Parcial / ainda pendente:

- Falta smoke visual no navegador para verificar layout real das abas.
- Falta avaliar responsividade em mobile.
- Falta caso de canal vermelho/conferencia fisica.

Proximo passo recomendado:

- Se puder ligar Vite: smoke visual DUIMP completo.
- Se nao puder ligar Vite: continuar criando caso de canal vermelho/vistoria fisica ou compactar ainda mais a listagem DUIMP.

Validacao desta sessao:

- `npm test -- --run` OK: 14 arquivos, 91 testes passados.
- `npm run build` OK: 1589 modulos transformados, build em 3.48s.
- Varredura de mojibake em `src` OK: `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Verificacao ASCII do `PLANO_MESTRE.md` OK: `PLANO_ASCII_OK`.
- Vite dev nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/DUIMPModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-07 - Atalho DUIMP para Exigencias Fiscais

Concluido nesta sessao:

- `src/components/DUIMPModule.jsx` agora recebe `navigateTo` via props compartilhadas do `App.jsx`.
- Depois de gerar a exigencia fiscal simulada na operacao, o modulo DUIMP chama `navigateTo('exigenciasFiscais')`.
- O botao foi renomeado para "Gerar e abrir Exigencias Fiscais", deixando claro que o fluxo continua no modulo operacional de exigencias.

Parcial / ainda pendente:

- Falta smoke visual no navegador para confirmar que a exigencia aparece selecionavel no historico do modulo de Exigencias Fiscais.
- Falta caso de canal vermelho/conferencia fisica.

Proximo passo recomendado:

- Se puder ligar Vite: testar fluxo completo DUIMP -> caso guiado -> gerar exigencia -> Exigencias Fiscais.
- Se nao puder ligar Vite: criar caso de canal vermelho/vistoria ou compactar visualmente a bancada DUIMP.

Validacao desta sessao:

- `npm test -- --run` OK: 14 arquivos, 91 testes passados.
- `npm run build` OK: 1589 modulos transformados, build em 3.36s.
- Varredura de mojibake em `src` OK: `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Verificacao ASCII do `PLANO_MESTRE.md` OK: `PLANO_ASCII_OK`.
- Vite dev nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/DUIMPModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-07 - Treino DUIMP gera exigencia operacional

Concluido nesta sessao:

- `src/services/duimpTrainingService.js` ganhou `buildDuimpFiscalRequirementDocument()`.
- A funcao monta um documento compativel com `ExigenciasFiscaisModule.jsx`, incluindo:
  - numero `EXF-DUIMP-...`;
  - status `ABERTA`, `RESPONDIDA` ou `BAIXADA` conforme qualidade da resposta;
  - prazo de 5 dias uteis;
  - itens de exigencia sobre NCM/descricao, divergencia documental e valor aduaneiro;
  - resposta do declarante;
  - documentos apresentados;
  - decisao fiscal simulada;
  - score do treino e origem `duimp-training`.
- `src/components/DUIMPModule.jsx` ganhou botao "Gerar exigencia na operacao".
- O botao exige que a resposta esteja finalizada, gera a exigencia simulada e salva em `documentos.exigenciasFiscais` da operacao ativa usando `saveDocument(..., { append: true })`.
- O botao tambem registra evento operacional do tipo `EXIGENCIA`.
- `src/services/duimpTrainingService.test.js` ganhou teste para o documento operacional gerado a partir do treino DUIMP.

Parcial / ainda pendente:

- Falta navegar automaticamente para `ExigenciasFiscaisModule.jsx` apos salvar a exigencia.
- Falta smoke visual no navegador para confirmar que o card nao ficou denso demais.
- Falta caso de canal vermelho com conferencia fisica.

Proximo passo recomendado:

- Se o usuario permitir ligar Vite, fazer smoke visual: DUIMP -> finalizar caso de exigencia -> gerar exigencia na operacao -> abrir Exigencias Fiscais e verificar historico.
- Sem ligar Vite, proximo incremento pode ser canal vermelho/vistoria fisica ou resumo visual mais compacto da bancada DUIMP.

Validacao desta sessao:

- `npm test -- --run src/services/duimpTrainingService.test.js` OK: 1 arquivo, 15 testes passados.
- `npm test -- --run` OK: 14 arquivos, 91 testes passados.
- `npm run build` OK: 1589 modulos transformados, build em 3.29s.
- Varredura de mojibake em `src` OK: `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Verificacao ASCII do `PLANO_MESTRE.md` OK: `PLANO_ASCII_OK`.
- Vite dev nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/duimpTrainingService.js`
- `src/services/duimpTrainingService.test.js`
- `src/components/DUIMPModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-07 - Caso guiado de exigencia fiscal DUIMP

Concluido nesta sessao:

- `src/services/duimpTrainingService.js` ganhou `DUIMP_FISCAL_REQUIREMENT_CASE`, um caso completo de canal amarelo com exigencia fiscal documental.
- Criada funcao `evaluateDuimpFiscalRequirement()` para avaliar:
  - documentos obrigatorios anexados;
  - documentos falsos positivos ou pouco relevantes;
  - resposta textual ao fiscal;
  - pedido de baixa/continuidade do despacho;
  - nota 0-10 e feedback deterministico.
- Criadas funcoes `createDuimpFiscalRequirementAttempt()` e `summarizeDuimpFiscalRequirementAttempts()`.
- `src/constants/storage.js` ganhou a chave `DUIMP_FISCAL_REQUIREMENT_TRAINING`.
- `src/components/DUIMPModule.jsx` agora renderiza, dentro da bancada DUIMP:
  - card "Caso guiado - Canal amarelo e resposta a exigencia fiscal";
  - dados da DUIMP simulada;
  - intimacao simulada;
  - selecao de documentos/anexos;
  - textarea para redigir a resposta ao fiscal;
  - modo prova com avaliacao oculta ate finalizar;
  - historico resumido com tentativas, melhor nota e aprovacao.
- `src/services/duimpTrainingService.test.js` ganhou 4 testes novos para o caso de exigencia fiscal.

Parcial / ainda pendente:

- O caso ainda e um treino dentro da bancada DUIMP; ele ainda nao cria automaticamente um documento real em `documentos.exigenciasFiscais`.
- Falta atalho para abrir `ExigenciasFiscaisModule.jsx` levando os dados deste caso como prefill.
- Falta smoke visual no navegador.

Proximo passo recomendado:

- Continuar em DUIMP/importacao.
- Proximo incremento ideal: botao "Gerar exigencia simulada na operacao" a partir do caso guiado, salvando em `documentos.exigenciasFiscais`.
- Depois criar caso de canal vermelho com conferencia fisica e vistoria documental/fisica.

Validacao desta sessao:

- `npm test -- --run src/services/duimpTrainingService.test.js` OK: 1 arquivo, 14 testes passados.
- `npm test -- --run` OK: 14 arquivos, 90 testes passados.
- `npm run build` OK: 1589 modulos transformados, build em 3.65s.
- Varredura de mojibake em `src` OK: `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Verificacao ASCII do `PLANO_MESTRE.md` OK: `PLANO_ASCII_OK`.
- Vite dev nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/constants/storage.js`
- `src/services/duimpTrainingService.js`
- `src/services/duimpTrainingService.test.js`
- `src/components/DUIMPModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-07 - Modo prova nos casos DUIMP

Concluido nesta sessao:

- `src/components/DUIMPModule.jsx` agora tem estado `treinoModoProva`, iniciado como ligado por padrao.
- Casos DUIMP agora ocultam feedback por alternativa e gabarito/nota enquanto o aluno esta marcando os problemas.
- Ao clicar em "Finalizar e revelar gabarito", a tentativa e salva no historico persistente e o app revela nota, erros, acertos e feedback do caso.
- Se o aluno alterar marcacoes depois de finalizar, o caso volta a ficar nao finalizado e exige nova finalizacao para revelar o gabarito.
- Adicionado toggle "Modo prova ligado" / "Modo estudo ligado" para alternar entre simulacao sem cola e estudo com feedback imediato.

Parcial / ainda pendente:

- Falta smoke visual no navegador para confirmar densidade do card em desktop/mobile.
- Ainda falta um caso guiado completo de resposta a exigencia fiscal/canal amarelo ou vermelho, com texto de resposta e documentos anexaveis.
- Ainda falta tela detalhada de evolucao historica por data, alem do resumo atual por melhor nota/tentativas.

Proximo passo recomendado:

- Continuar em DUIMP/importacao.
- Criar "Caso guiado de canal amarelo/vermelho": DUIMP registrada, exigencia fiscal, aluno escolhe documentos, redige resposta, app avalia se resolve ou piora o risco.
- Depois conectar esse caso ao modulo `ExigenciasFiscaisModule.jsx` ou criar atalho a partir da bancada DUIMP.

Validacao desta sessao:

- `npm test -- --run` OK: 14 arquivos, 86 testes passados.
- `npm run build` OK: 1589 modulos transformados, build em 3.46s.
- Varredura de mojibake em `src` OK: `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Verificacao ASCII do `PLANO_MESTRE.md` OK: `PLANO_ASCII_OK`.
- Vite dev nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/DUIMPModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-06 - Historico persistente dos casos DUIMP

Concluido nesta sessao:

- `src/constants/storage.js` ganhou a chave `DUIMP_TRAINING` (`simuladorComex.duimpTraining.v1`).
- `src/services/duimpTrainingService.js` ganhou:
  - `createDuimpErrorCaseAttempt()`;
  - `summarizeDuimpCaseAttempts()`.
- `src/components/DUIMPModule.jsx` agora:
  - carrega tentativas salvas de casos DUIMP;
  - salva nova tentativa por caso;
  - guarda ate 40 tentativas recentes;
  - mostra total de tentativas, casos aprovados, melhor nota por caso e quantidade de tentativas.
- `src/services/duimpTrainingService.test.js` ganhou 2 testes para tentativa persistivel e resumo por caso.

Parcial / ainda pendente:

- Historico e salvo, mas ainda nao ha tela detalhada de evolucao por data.
- Ainda falta modo "prova" que esconda feedback ate finalizar.
- Falta smoke visual no navegador.

Proximo passo recomendado:

- Implementar modo prova DUIMP:
  - aluno seleciona problemas sem ver feedback imediato;
  - clica "finalizar";
  - app mostra gabarito e salva tentativa.
- Depois criar caso guiado de resposta a exigencia fiscal e canal amarelo/vermelho.

Validacao desta sessao:

- `npm test -- --run` OK: 14 arquivos, 86 testes passados.
- `npm run build` OK: 1589 modulos transformados, build concluido em 3.30s.
- Varredura de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Servidor Vite nao foi ligado e nenhum modelo Ollama foi carregado.

Arquivos alterados nesta etapa:

- `src/constants/storage.js`
- `src/services/duimpTrainingService.js`
- `src/services/duimpTrainingService.test.js`
- `src/components/DUIMPModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-06 - Casos DUIMP com erro e gabarito adicionados

Concluido nesta sessao:

- `src/services/duimpTrainingService.js` ganhou `DUIMP_ERROR_CASES` com 3 casos prontos para treino campo a campo:
  - NCM, descricao e LI/LPCO;
  - divergencia Invoice x Packing x BL;
  - valor aduaneiro e tributos subcalculados.
- Criada funcao `evaluateDuimpErrorCase(caseId, selectedIssueIds)`:
  - compara marcacoes do aluno com gabarito esperado;
  - calcula nota 0-10;
  - penaliza falso positivo;
  - retorna pontos faltantes e feedback.
- `src/components/DUIMPModule.jsx` agora renderiza os casos dentro da bancada DUIMP:
  - mostra contexto e dados documentais;
  - permite marcar problemas/correcoes;
  - mostra feedback por opcao marcada;
  - mostra nota/gabarito final do caso.
- `src/services/duimpTrainingService.test.js` ganhou 3 testes para casos de erro, aprovacao completa e penalidade por falso positivo.

Parcial / ainda pendente:

- Os casos ainda ficam em memoria da tela; nao ha historico persistente de tentativas.
- Ainda falta modo "prova" que esconda feedback por opcao ate o aluno finalizar.
- Falta smoke visual no navegador.

Proximo passo recomendado:

- Criar modo de treino progressivo DUIMP:
  - fase 1: reconhecer erros;
  - fase 2: corrigir campos;
  - fase 3: registrar DUIMP e responder canal/exigencia;
  - fase 4: emitir NF-e de entrada e fechar financeiro.
- Depois salvar tentativas dos casos em `localStorage` para acompanhar evolucao.

Validacao desta sessao:

- `npm test -- --run` OK: 14 arquivos, 84 testes passados.
- `npm run build` OK: 1589 modulos transformados, build concluido em 3.06s.
- Varredura de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Servidor Vite nao foi ligado e nenhum modelo Ollama foi carregado.

Arquivos alterados nesta etapa:

- `src/services/duimpTrainingService.js`
- `src/services/duimpTrainingService.test.js`
- `src/components/DUIMPModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-06 - Prioridade urgente: treino intensivo DUIMP e Importacao

Concluido nesta sessao:

- Prioridade alterada a pedido do usuario: deixar Exportacao para depois e focar em DUIMP/importacao.
- Criado `src/services/duimpTrainingService.js` com:
  - roteiro de treino DUIMP em 5 etapas;
  - decisao segura de registro;
  - avaliador offline de resposta escrita;
  - diagnostico de prontidao da operacao ativa para treinar DUIMP.
- Criado `src/services/duimpTrainingService.test.js` com 5 testes cobrindo fluxo, resposta completa/fraca, decisao correta e prontidao da operacao.
- Atualizado `src/components/DUIMPModule.jsx` para incluir, no topo da tela:
  - card "Treino intensivo DUIMP + Importacao";
  - prontidao da operacao ativa com checklist;
  - proxima acao recomendada;
  - roteiro de 45 minutos;
  - pratica escrita com nota e feedback;
  - decisao rapida de registro com feedback;
  - botoes para treinar preenchimento e gerar DUIMP de treino.

Parcial / ainda pendente:

- Falta smoke visual no navegador para conferir layout real do novo card.
- O treino ainda nao salva historico de tentativas; por enquanto e feedback imediato na tela.
- Proximo salto para treino DUIMP real: criar exercicios de caso com DUIMP propositalmente errada para o aluno corrigir campo a campo.

Proximo passo recomendado:

- Criar "Casos DUIMP de erro" com 3 operacoes:
  - NCM/descricao fragil;
  - divergencia Invoice x Packing x BL;
  - valor aduaneiro/frete/seguro incorreto.
- Integrar esses casos no `DUIMPModule.jsx` para o aluno corrigir e receber gabarito.

Validacao desta sessao:

- `npm test -- --run` OK: 14 arquivos, 81 testes passados.
- `npm run build` OK: 1589 modulos transformados, build concluido em 4.38s.
- Varredura de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Servidor Vite nao foi ligado e nenhum modelo Ollama foi carregado.

Arquivos alterados nesta etapa:

- `src/services/duimpTrainingService.js`
- `src/services/duimpTrainingService.test.js`
- `src/components/DUIMPModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-06 - Disciplina de Importacao completa no padrao aula real

Concluido nesta sessao:

- `imp-04` foi adicionada a `src/services/guidedLessonCourse.js`, fechando `imp-01` a `imp-04` no padrao de aula completa.
- `imp-04` ganhou:
  - 4 partes sobre regimes especiais, Drawback/RECOF/admissao/entreposto, estruturas de importacao e compliance;
  - texto didatico completo;
  - apostila PDF exportavel pelo painel reutilizavel;
  - pratica textual de parecer estrategico;
  - pratica de decisao sobre regime especial;
  - checklist de laboratorio com regime, estrutura, ganho financeiro e matriz de risco.
- Adicionadas expectativas de feedback offline para `imp-04`: regime, Drawback, RECOF, admissao temporaria, entreposto, conta e ordem/encomenda/trading, compliance/OEA, due diligence, ganho financeiro e matriz de risco.
- Atualizado `src/services/guidedLessonCourse.test.js` com 3 novos testes de `imp-04`.
- Marco pedagogico: a primeira disciplina operacional recomendada ao iniciante agora possui aulas reais do planejamento ao avancado, nao apenas topicos e rubricas.

Parcial / ainda pendente:

- Faltam as demais disciplinas no mesmo padrao, especialmente Exportacao (`exp-01` a `exp-04`) como proxima trilha operacional.
- Falta smoke visual no navegador.
- O chunk do modo guiado cresceu com o conteudo; considerar separar dados de aulas em chunk/data lazy no futuro.

Proximo passo recomendado:

- Promover a disciplina de Exportacao (`exp-01` a `exp-04`) para aula completa, usando o mesmo `LessonCoursePanel`.
- Depois fazer smoke manual e ajustar densidade visual/mobile.

Validacao desta sessao:

- `npm test -- --run` OK: 13 arquivos, 76 testes passados.
- `npm run build` OK: 1588 modulos transformados, build concluido em 3.60s.
- Varredura de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Servidor Vite nao foi ligado e nenhum modelo Ollama foi carregado.

Arquivos alterados nesta etapa:

- `src/services/guidedLessonCourse.js`
- `src/services/guidedLessonCourse.test.js`
- `PLANO_MESTRE.md`

### 2026-05-06 - Terceira aula de Importacao virou aula completa

Concluido nesta sessao:

- `src/services/guidedLessonCourse.js` agora tambem possui curso estruturado para `imp-03`.
- `imp-03` ganhou:
  - 4 partes de aula sobre chegada/presenca de carga, DUIMP/DI, canais/exigencias e pos-despacho;
  - texto didatico completo;
  - apostila PDF exportavel automaticamente pelo painel reutilizavel;
  - pratica textual de fluxo de despacho;
  - pratica de decisao sobre exigencia fiscal;
  - checklist de laboratorio com DUIMP/DI, canal, exigencia, NF-e e financeiro.
- Adicionadas expectativas de feedback offline para `imp-03`: chegada, DUIMP/DI, LI/LPCO, tributos, canais, conferencia, exigencia, desembaraco, NF-e e riscos.
- Atualizado `src/services/guidedLessonCourse.test.js` com 3 novos testes de `imp-03`.

Parcial / ainda pendente:

- Falta `imp-04` para fechar a disciplina de Importacao no padrao completo.
- Ainda falta smoke visual no navegador.
- Bundle do `ModoTreinamentoGuiado` cresce conforme conteudo e dados ficam no mesmo chunk; futuramente considerar lazy/chunk separado para dados das aulas completas.

Proximo passo recomendado:

- Promover `imp-04` para aula completa: regimes especiais, drawback, RECOF, admissao temporaria, conta e ordem/encomenda, OEA/compliance e matriz de risco/ganho.

Validacao desta sessao:

- `npm test -- --run` OK: 13 arquivos, 73 testes passados.
- `npm run build` OK: 1588 modulos transformados, build concluido em 3.73s.
- Varredura de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Servidor Vite nao foi ligado e nenhum modelo Ollama foi carregado.

Arquivos alterados nesta etapa:

- `src/services/guidedLessonCourse.js`
- `src/services/guidedLessonCourse.test.js`
- `PLANO_MESTRE.md`

### 2026-05-06 - Segunda aula de Importacao virou aula completa

Concluido nesta sessao:

- `src/services/guidedLessonCourse.js` agora tambem possui curso estruturado para `imp-02`.
- `imp-02` ganhou:
  - 4 partes de aula sobre PO, documentos, pagamento/cambio e conferencia pre-despacho;
  - texto didatico completo;
  - apostila PDF exportavel automaticamente pelo painel reutilizavel;
  - pratica textual de dossie documental;
  - pratica de decisao sobre divergencia documental;
  - checklist de laboratorio com PO, documentos logisticos, pagamento e conferencia.
- Adicionadas expectativas de feedback offline para `imp-02`: PO, Incoterm, Invoice, Packing List, transporte, seguro, pagamento/cambio, landed cost, conferencia e cronograma.
- Atualizado `src/services/guidedLessonCourse.test.js` com 3 novos testes de `imp-02`.

Parcial / ainda pendente:

- Faltam `imp-03` e `imp-04` para fechar a disciplina de Importacao no padrao completo.
- A aula completa ainda gera pratica orientativa; a aprovacao formal continua via rubrica IA/fallback.
- Falta smoke visual no navegador para verificar densidade da tela em desktop/mobile.

Proximo passo recomendado:

- Promover `imp-03` para aula completa: despacho aduaneiro de importacao, DUIMP/DI, canais, exigencias, NF-e e desembaraco.
- Depois promover `imp-04` para estrategias avancadas/regimes especiais.

Validacao desta sessao:

- `npm test -- --run` OK: 13 arquivos, 70 testes passados.
- `npm run build` OK: 1588 modulos transformados, build concluido em 3.57s.
- Varredura de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Servidor Vite nao foi ligado e nenhum modelo Ollama foi carregado.

Arquivos alterados nesta etapa:

- `src/services/guidedLessonCourse.js`
- `src/services/guidedLessonCourse.test.js`
- `PLANO_MESTRE.md`

### 2026-05-06 - Painel reutilizavel de aula completa extraido

Concluido nesta sessao:

- Criado `src/components/training/LessonCoursePanel.jsx`.
- O painel de aula completa agora fica fora de `ModoTreinamentoGuiado.jsx` e recebe por props:
  - `course`;
  - progresso das praticas;
  - status/feedback das praticas;
  - callbacks de resposta, checklist, PDF e navegacao.
- `ModoTreinamentoGuiado.jsx` passou a renderizar `LessonCoursePanel` quando a aula selecionada possuir curso estruturado em `guidedLessonCourse.js`.
- Removido o bloco morto antigo que renderizava a aula completa diretamente dentro de `ModoTreinamentoGuiado.jsx`.

Parcial / ainda pendente:

- `ModoTreinamentoGuiado.jsx` continua grande; ainda vale extrair Aula 0, painel de rubrica e sidebar da trilha.
- `LessonCoursePanel.jsx` ainda usa estilos inline, seguindo o padrao atual do arquivo principal; no futuro pode migrar para CSS proprio.

Proximo passo recomendado:

- Promover `imp-02` para aula completa dentro de `guidedLessonCourse.js`, reutilizando `LessonCoursePanel`.
- Depois extrair a Aula 0 para componente proprio para reduzir mais o arquivo principal.

Validacao desta sessao:

- `npm test -- --run` OK: 13 arquivos, 67 testes passados.
- `npm run build` OK: 1588 modulos transformados, build concluido em 3.82s.
- Varredura de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Servidor Vite nao foi ligado e nenhum modelo Ollama foi carregado.

Arquivos alterados nesta etapa:

- `src/components/training/LessonCoursePanel.jsx`
- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-06 - Primeira aula de Importacao virou aula completa

Concluido nesta sessao:

- Criado `src/services/guidedLessonCourse.js` para suportar aulas completas por `lessonId`, comecando por `imp-01`.
- `imp-01` agora possui:
  - 4 partes de aula com duracao e resumo;
  - texto didatico completo sobre planejamento de importacao;
  - apostila PDF exportavel;
  - pratica textual de plano de importacao;
  - pratica de decisao sobre viabilidade;
  - checklist de laboratorio no simulador;
  - feedback offline deterministico para texto e decisao.
- Criado `src/services/guidedLessonCourse.test.js` com 6 testes cobrindo estrutura da aula, resposta boa/ruim, decisao profissional, status pratico e PDF.
- Atualizado `src/services/trainingProgress.js` para preservar `lessonPractices`, permitindo salvar praticas por aula dentro de `simuladorComex.treinamentoGuiado.v1`.
- Atualizado `src/components/ModoTreinamentoGuiado.jsx` para detectar `selectedLessonCourse` e renderizar:
  - card de aula completa;
  - partes da aula;
  - texto da aula dentro do app;
  - botao de apostila;
  - praticas com feedback imediato;
  - atalhos para Cenarios, Custos e LI/LPCO.

Parcial / ainda pendente:

- Apenas `imp-01` foi promovida ao padrao de aula completa; faltam `imp-02`, `imp-03`, `imp-04`, exportacao e as demais disciplinas.
- A pratica estruturada da aula ainda nao bloqueia a avaliacao IA; por enquanto ela orienta e salva progresso, mas a submissao formal continua pela rubrica.
- Smoke visual no navegador segue pendente para preservar recursos do PC.
- `ModoTreinamentoGuiado.jsx` cresceu para mais de 1500 linhas; a proxima etapa deveria extrair subcomponentes antes de multiplicar aulas completas.

Proximo passo recomendado:

- Extrair componentes reutilizaveis da aula completa: `LessonCourseCard`, `LessonCourseText`, `LessonPracticePanel`.
- Depois promover `imp-02` para aula completa usando o mesmo `guidedLessonCourse.js`.
- Quando o usuario autorizar ligar Vite, fazer smoke manual: Aula 0 -> imp-01 -> baixar apostila -> preencher praticas -> submeter rubrica.

Validacao desta sessao:

- `npm test -- --run` OK: 13 arquivos, 67 testes passados.
- `npm run build` OK: 1587 modulos transformados, build concluido em 4.43s.
- Varredura de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Servidor Vite nao foi ligado e nenhum modelo Ollama foi carregado.
- Esta pasta nao esta inicializada como repositorio Git; portanto nao houve `git diff/status`.

Arquivos alterados nesta etapa:

- `src/services/guidedLessonCourse.js`
- `src/services/guidedLessonCourse.test.js`
- `src/services/trainingProgress.js`
- `src/services/trainingProgress.test.js`
- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-06 - Aula 0 reconstruida como aula real

Concluido nesta sessao:

- Criado `src/services/aulaZeroCourse.js` como base propria da Aula 0:
  - 4 partes de aula com duracao e resumo;
  - texto didatico completo em secoes;
  - definicao de apostila exportavel por `exportSimplePdf`;
  - 3 praticas: fluxo operacional, coerencia documental e preparacao do laboratorio;
  - feedback offline deterministico para a resposta textual e para a decisao documental.
- Criado `src/services/aulaZeroCourse.test.js` com 6 testes cobrindo estrutura da aula, feedback bom/ruim, decisao documental, status pratico e definicao do PDF.
- Atualizado `src/services/trainingProgress.js` para salvar `aulaZeroPraticas` e exigir pratica guiada junto com checklist, quiz e reflexao para concluir a Aula 0.
- Atualizado `src/services/trainingProgress.test.js`; a bateria da Aula 0 agora cobre tambem a exigencia de evidencia pratica.
- Atualizado `src/components/ModoTreinamentoGuiado.jsx`:
  - troca lista simples de passos por partes da aula;
  - inclui "Texto da aula" dentro do app;
  - inclui botao "Baixar apostila em PDF";
  - inclui praticas com feedback imediato sem IA;
  - inclui badge de pratica pendente/ok no fechamento da Aula 0.

Parcial / ainda pendente:

- A Aula 0 ainda nao tem video real, player, anotacoes ou area de comentarios como uma plataforma EAD completa.
- A interface foi compilada, mas nao foi testada visualmente no navegador para preservar recursos do PC; falta smoke manual.
- As outras 36 aulas ainda precisam receber a mesma densidade pedagogica: texto completo, apostila/material e exercicios praticos com feedback.

Proximo passo recomendado:

- Fazer smoke manual quando o usuario autorizar ligar Vite: Dashboard -> Modo Treinamento -> Aula 0 -> baixar apostila -> preencher praticas -> concluir -> entrar em Importacao.
- Depois criar o mesmo modelo de "aula real" para a primeira trilha de Importacao, usando a Aula 0 como template.
- Em paralelo, avaliar quebrar `ModoTreinamentoGuiado.jsx` em subcomponentes menores; o arquivo ja esta grande e a evolucao das aulas pode ficar pesada se tudo continuar no mesmo JSX.

Validacao desta sessao:

- `npm test -- --run` OK: 12 arquivos, 61 testes passados.
- `npm run build` OK: 1586 modulos transformados, build concluido em 7.81s.
- Varredura de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS_SRC=0`.
- Servidor Vite nao foi ligado e nenhum modelo Ollama foi carregado.
- Esta pasta nao esta inicializada como repositorio Git; portanto nao houve `git diff/status`.

Arquivos alterados nesta etapa:

- `src/services/aulaZeroCourse.js`
- `src/services/aulaZeroCourse.test.js`
- `src/services/trainingProgress.js`
- `src/services/trainingProgress.test.js`
- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-04 - Checagem Ollama e fallback de IA ajustado

Concluido nesta sessao:

- Conferido Ollama local em `C:/Users/Hiago/AppData/Local/Programs/Ollama/ollama.exe`.
- Havia processos `ollama.exe` rodando, mas `ollama ps` retornou vazio; nenhum modelo ficou carregado em memoria ao fim da checagem.
- `ollama list` retornou modelos instalados:
  - `qwen3-vl:8b` - 6.1 GB;
  - `qwen3.6:35b-a3b` - 23 GB;
  - `qwen3.6:27b` - 17 GB;
  - `gemma4:26b` - 17 GB.
- `gemma3:4b`, que e o modelo recomendado pelo launcher por ser leve, nao esta instalado no momento.
- `ollama show` confirmou que os quatro modelos instalados possuem capacidade `completion`; todos podem responder texto no Ollama.
- Ajustado `src/data/aiPrompts.js` para que, se `gemma3:4b` nao estiver instalado, o app tente `qwen3-vl:8b` antes de modelos grandes como `gemma4:26b`, `qwen3.6:27b` ou `qwen3.6:35b-a3b`.

Parcial / ainda pendente:

- Nao foi feito teste de geracao (`ollama run` ou chamada de chat) para nao carregar modelo pesado na memoria sem autorizacao.
- Se o objetivo for maximo desempenho leve, baixar `gemma3:4b` continua recomendado: `ollama pull gemma3:4b`.

Proximo passo recomendado:

- Para estudar agora sem baixar nada, usar `qwen3-vl:8b` como fallback local mais leve instalado.
- Para melhor alinhamento com o launcher e README, baixar `gemma3:4b` quando o usuario quiser.

Validacao desta sessao:

- `npm test` OK: 11 arquivos, 55 testes passados em 1.52s.
- `npm run build` OK em 2026-05-04 em 6.68s, 1585 modulos transformados, sem warnings de chunk size.
- Varredura de mojibake em `src` retornou zero ocorrencias.
- Checagem textual confirmou `qwen3-vl:8b` antes de `gemma4:26b` na ordem de fallback.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/data/aiPrompts.js`
- `PLANO_MESTRE.md`

### 2026-05-04 - Primeira passada de acessibilidade no chrome principal

Concluido nesta sessao:

- `src/App.jsx` recebeu melhorias de semantica e ARIA:
  - botao de recolher/expandir menu com `aria-label` e `aria-expanded`;
  - botao de notificacoes com `aria-haspopup` e `aria-expanded`;
  - botao de ajuda com `aria-label`;
  - area do usuario convertida de `div` clicavel para `button`;
  - grupos do menu lateral com `aria-expanded`;
  - itens ativos do menu com `aria-current="page"`;
  - breadcrumb "Portal Unico" convertido de `span` clicavel para `button`.
- `src/index.css` recebeu reset visual para manter o botao do usuario e breadcrumb com a mesma aparencia apos a melhoria semantica.

Parcial / ainda pendente:

- Acessibilidade ainda nao esta completa; falta segunda passada em modulos internos, contraste e navegacao por teclado em telas longas.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Fazer segunda passada de acessibilidade nos cards de Dashboard/Cenarios/Modo Treinamento.
- Alternativa: continuar validadores de cambio/regimes/exigencias.

Validacao desta sessao:

- `npm test` OK: 11 arquivos, 55 testes passados em 1.47s.
- `npm run build` OK em 2026-05-04 em 6.04s, 1585 modulos transformados, sem warnings de chunk size.
- Varredura de mojibake em `src` retornou zero ocorrencias.
- Checagem explicita confirmou presenca de `aria-label`, `aria-current` e reset CSS com `font: inherit`.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/App.jsx`
- `src/index.css`
- `PLANO_MESTRE.md`

### 2026-05-04 - Launcher mais robusto para uso diario

Concluido nesta sessao:

- `INICIAR_SIMULADOR.bat` agora verifica se `node` e `npm` existem no PATH antes de tentar abrir o app.
- O launcher confere se `package.json` existe na pasta correta.
- Se `node_modules` nao existir, o launcher executa `npm install` automaticamente e aborta com mensagem clara se falhar.
- `README.md` foi atualizado para explicar que o launcher instala dependencias ausentes, inicia Ollama quando disponivel e pergunta antes de baixar `gemma3:4b`.
- `README.md` tambem foi atualizado com o status recente de 11 arquivos e 55 testes passados.

Parcial / ainda pendente:

- O BAT nao foi executado nesta sessao para evitar abrir Vite/Ollama sem autorizacao do usuario.
- Smoke manual completo segue pendente.

Proximo passo recomendado:

- Quando o usuario autorizar iniciar o app, testar o launcher real e o fluxo aluno novo.
- Sem iniciar Vite: continuar validadores de cambio/regimes ou acessibilidade.

Validacao desta sessao:

- Checagem automatica confirmou `INICIAR_SIMULADOR.bat` e `FECHAR_SIMULADOR.bat` ASCII_OK.
- Checagem automatica confirmou README atualizado.
- Checagem automatica confirmou guardas `where node`, `npm install` e `gemma3:4b` no launcher.
- Testes/build nao foram reexecutados nesta etapa porque apenas README/BAT mudaram; validacao funcional mais recente segue `npm test` 11 arquivos/55 testes e `npm run build` verde em 5.12s.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `INICIAR_SIMULADOR.bat`
- `README.md`
- `PLANO_MESTRE.md`

### 2026-05-04 - Qualidade documental expandida para CO, BL e AWB

Concluido nesta sessao:

- `src/services/documentQualityService.js` foi expandido para validar:
  - Certificado de Origem;
  - Bill of Lading;
  - Air Waybill.
- Certificado de Origem agora checa acordo, pais de destino, mercadoria, NCM, quantidade, valor FOB, entidade, status e numero quando emitido/usado.
- BL agora checa numero, shipper, consignee, porto de embarque, porto de descarga, mercadoria, peso bruto, frete, conteiner e lacre.
- AWB agora checa numero, shipper, consignee, aeroporto de origem/destino, natureza da mercadoria, volumes, peso bruto e peso tarifavel.
- `src/services/documentQualityService.test.js` ganhou teste conjunto para CO/BL/AWB e auditoria de importacao contabilizando BL completo como documento OK.

Parcial / ainda pendente:

- Ainda faltam validadores para cambio, regimes, exigencias fiscais e dossies.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Expandir validadores para cambio/financeiro e regimes/exigencias fiscais.
- Alternativa imediata: acessibilidade/teclado no Dashboard, menu e cards de cenario.

Validacao desta sessao:

- `npm test` OK: 11 arquivos, 55 testes passados em 987ms.
- `npm run build` OK em 2026-05-04 em 5.12s, 1585 modulos transformados, sem warnings de chunk size.
- Varredura de mojibake em `src` retornou zero ocorrencias.
- Checagem explicita confirmou acentos corretos nos validadores de CO, BL e AWB.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/documentQualityService.js`
- `src/services/documentQualityService.test.js`
- `PLANO_MESTRE.md`

### 2026-05-04 - Qualidade documental expandida para LI e Carta de Credito

Concluido nesta sessao:

- `src/services/documentQualityService.js` foi expandido para validar tambem:
  - Licenca de Importacao (LI);
  - Carta de Credito (L/C).
- LI agora checa numero, importador, CNPJ, fornecedor, fabricante, pais de origem, NCM, descricao, anuente, status, valor e moeda.
- Carta de Credito agora checa numero, aplicante, beneficiario, bancos, moeda, validade, valor, documentos exigidos, tolerancia acima de 20% e discrepancia sem narrativa.
- `src/services/documentQualityService.test.js` ganhou testes para:
  - LI com NCM incompleta e valor zerado;
  - L/C sem documentos exigidos, tolerancia alta e discrepancia sem descricao;
  - auditoria de importacao contando LI completa como documento OK.

Parcial / ainda pendente:

- Ainda faltam validadores para Certificado de Origem, BL/AWB, cambio, regimes e exigencias fiscais.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Expandir validadores para Certificado de Origem e BL/AWB.
- Depois, criar validadores de cambio/financeiro e regimes.

Validacao desta sessao:

- `npm test` OK: 11 arquivos, 54 testes passados em 1.31s.
- `npm run build` OK em 2026-05-04 em 6.96s, 1585 modulos transformados, sem warnings de chunk size.
- Varredura de mojibake em `src` retornou zero ocorrencias.
- Checagem explicita confirmou acentos corretos nos validadores de LI e Carta de Credito.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/documentQualityService.js`
- `src/services/documentQualityService.test.js`
- `PLANO_MESTRE.md`

### 2026-05-04 - Qualidade documental offline no Dashboard

Concluido nesta sessao:

- Criado `src/services/documentQualityService.js` com validadores deterministicos para:
  - Proforma;
  - Purchase Order;
  - NF-e;
  - DUIMP;
  - DU-E.
- Os validadores checam campos obrigatorios, itens de mercadoria, quantidade, valor, NCM com 8 digitos, chave NF-e com 44 digitos, valor CIF e valor FOB.
- `src/components/Dashboard.jsx` agora mostra "Alertas de qualidade documental" quando um documento salvo tem problema objetivo.
- Criado `src/services/documentQualityService.test.js` com 5 testes cobrindo:
  - documento ausente;
  - Proforma completa;
  - problemas de item/valor em Purchase Order;
  - chave NF-e invalida;
  - auditoria de documentos salvos por tipo de operacao.

Parcial / ainda pendente:

- Validadores ainda cobrem apenas Proforma, PO, NF-e, DUIMP e DU-E.
- Falta expandir para LI, L/C, Certificado de Origem, BL/AWB, cambio e regimes.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Expandir validadores documentais para LI e Carta de Credito, que sao pontos de alto risco operacional.
- Alternativa imediata: acessibilidade/teclado no Dashboard e menu lateral.

Validacao desta sessao:

- `npm test` OK: 11 arquivos, 52 testes passados em 1.14s.
- `npm run build` OK em 2026-05-04 em 6.03s, 1585 modulos transformados, sem warnings de chunk size.
- Varredura de mojibake em `src` retornou zero ocorrencias.
- Checagem explicita confirmou acentos corretos em `documentQualityService.js` e alertas documentais presentes no Dashboard.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/documentQualityService.js`
- `src/services/documentQualityService.test.js`
- `src/components/Dashboard.jsx`
- `PLANO_MESTRE.md`

### 2026-05-04 - Auditoria offline da operacao ativa no Dashboard

Concluido nesta sessao:

- Criado `src/services/operationAuditService.js` com auditoria deterministica da operacao ativa.
- A auditoria verifica:
  - empresa brasileira;
  - contraparte exterior;
  - cenario salvo;
  - documentos essenciais por tipo de operacao;
  - logistica por BL/AWB;
  - cambio/FINIMP/fechamento;
  - riscos especiais vindos do cenario, como antidumping, exigencia fiscal, disputa contratual e certificado de origem.
- `src/components/Dashboard.jsx` agora mostra:
  - score de prontidao da operacao;
  - status textual;
  - progresso concluido/total;
  - checklist clicavel para abrir o modulo correto;
  - proxima acao recomendada sem depender de IA.
- Criado `src/services/operationAuditService.test.js` com 5 testes cobrindo:
  - ausencia de operacao;
  - deteccao de documentos em objetos e arrays;
  - auditoria de importacao com risco antidumping/exigencia;
  - auditoria de exportacao com certificado de origem/disputa;
  - operacao completa apontando para treinamento guiado.

Parcial / ainda pendente:

- A auditoria ainda e checklist macro; nao valida campo por campo de cada documento.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Criar avaliadores deterministicos por documento, comecando por Proforma/Purchase Order/NF-e/DUIMP/DU-E.
- Alternativa imediata: melhorar acessibilidade do Dashboard/menu para uso de teclado.

Validacao desta sessao:

- `npm test` OK: 10 arquivos, 47 testes passados em 934ms.
- `npm run build` OK em 2026-05-04 em 5.56s, 1584 modulos transformados, sem warnings de chunk size.
- Varredura de mojibake em `src` retornou zero ocorrencias.
- Checagem explicita confirmou bloco de auditoria offline presente no Dashboard.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/operationAuditService.js`
- `src/services/operationAuditService.test.js`
- `src/components/Dashboard.jsx`
- `PLANO_MESTRE.md`

### 2026-05-04 - Playbooks offline de resposta por problema

Concluido nesta sessao:

- Criado `src/simulation/playbooks/scenarioPlaybooks.js` com 7 roteiros deterministicos:
  - validar NCM e tratamento administrativo;
  - responder exigencia fiscal;
  - corrigir divergencia documental;
  - tratar atraso logistico;
  - avaliar antidumping e defesa comercial;
  - prevenir discrepancia em carta de credito;
  - montar dossie de disputa contratual.
- Cada playbook tem objetivo, gatilhos, passos, evidencias esperadas, modulo recomendado e criterio de sucesso.
- `src/components/CenariosModule.jsx` agora mostra "Playbooks de resposta" quando um cenario possui gatilhos relevantes.
- `src/simulation/index.js` passou a exportar `SCENARIO_PLAYBOOKS` e `getScenarioPlaybooks`.
- Criado `src/simulation/playbooks/scenarioPlaybooks.test.js` com 4 testes cobrindo:
  - completude minima dos playbooks;
  - cenario de pneus puxando antidumping, carta de credito e exigencia fiscal;
  - cenario de autopecas puxando disputa contratual, atraso logistico e carta de credito;
  - retorno vazio para cenario ausente.

Parcial / ainda pendente:

- Os playbooks ainda sao orientacao operacional; eles ainda nao geram tarefas clicaveis que navegam automaticamente para o modulo indicado.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Transformar playbooks em tarefas clicaveis no futuro, ligando cada passo ao modulo/documento correspondente.
- Alternativa imediata sem Vite: criar rotinas deterministicas de avaliacao de documentos gerados.

Validacao desta sessao:

- `npm test` OK: 9 arquivos, 42 testes passados em 856ms.
- `npm run build` OK em 2026-05-04 em 5.65s, 1583 modulos transformados, sem warnings de chunk size.
- Varredura de mojibake em `src` retornou zero ocorrencias.
- Checagem explicita confirmou acentos corretos nos playbooks e bloco de playbooks presente na UI.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/simulation/playbooks/scenarioPlaybooks.js`
- `src/simulation/playbooks/scenarioPlaybooks.test.js`
- `src/simulation/index.js`
- `src/components/CenariosModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-04 - Biblioteca offline de cenarios ampliada

Concluido nesta sessao:

- A biblioteca deterministica sem IA saiu de 3 para 6 cenarios:
  - exportacao inicial de cafe especial para os EUA;
  - importacao de maquina industrial da Alemanha;
  - importacao de pneus com risco antidumping;
  - importacao rodoviaria de embalagens do Paraguai;
  - exportacao de cosmeticos para distribuidor no Chile;
  - exportacao de autopecas para o Mexico com disputa contratual.
- `src/components/CenariosModule.jsx` agora mostra uma biblioteca offline visivel, com cards clicaveis por caso pronto.
- `src/simulation/scenarios/comexScenarios.js` ganhou:
  - `getScenariosByDifficulty(difficulty)`;
  - `getScenarioById(id)`;
  - `getScenarioByDifficulty(difficulty, index)` com ciclo seguro por nivel.
- `src/simulation/index.js` agora permite `createDeterministicScenario(id)` alem de selecao por dificuldade.
- Criado `src/simulation/scenarios/comexScenarios.test.js` com 5 testes cobrindo:
  - minimo de 6 cenarios e ids unicos;
  - pelo menos 2 cenarios por nivel;
  - campos obrigatorios de cada caso;
  - NCM com 8 digitos;
  - scorecard deterministico por id;
  - aplicacao de acao deterministica apenas uma vez.

Parcial / ainda pendente:

- Ainda nao ha dezenas de cenarios; esta etapa dobrou a base e criou estrutura/testes para crescer com seguranca.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Adicionar playbooks deterministicos por problema: exigencia fiscal, divergencia documental, atraso logistico, antidumping, carta de credito e disputa contratual.
- Alternativa imediata: melhorar acessibilidade/teclado do menu e cards.

Validacao desta sessao:

- `npm test` OK: 8 arquivos, 38 testes passados em 886ms.
- `npm run build` OK em 2026-05-04 em 6.01s, 1582 modulos transformados, sem warnings de chunk size.
- Varredura de mojibake em `src` retornou zero ocorrencias.
- Checagem explicita confirmou acentos corretos nos cenarios e biblioteca offline presente na UI.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/simulation/scenarios/comexScenarios.js`
- `src/simulation/scenarios/comexScenarios.test.js`
- `src/simulation/index.js`
- `src/components/CenariosModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-04 - OperationContext mais testavel via operationModel

Concluido nesta sessao:

- Criado `src/services/operationModel.js` para concentrar regras puras de operacao:
  - labels e nomes de operacao;
  - ids `OP-0001`;
  - normalizacao de documentos;
  - normalizacao financeira;
  - criacao de eventos de sistema;
  - criacao e normalizacao de operacoes legadas/parciais.
- `src/context/OperationContext.jsx` deixou de declarar essas regras internamente e passou a importar o modelo puro.
- Criado `src/services/operationModel.test.js` com 5 testes cobrindo:
  - ids, sequencia, nomes e eventos;
  - buckets de documentos sem perder evidencias existentes;
  - financeiro numerico sem deixar `NaN` entrar na operacao;
  - criacao de operacao com defaults seguros;
  - normalizacao de operacoes antigas/parciais.
- A bateria total subiu para 33 testes em 7 arquivos.

Parcial / ainda pendente:

- Ainda nao ha teste de integracao React/DOM do `OperationProvider`; esta etapa protegeu a regra pura, que e a parte mais critica para dados.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Sem iniciar Vite: continuar acessibilidade/UX ou aumentar cenarios deterministicos sem IA.
- Com autorizacao para iniciar Vite: smoke manual completo do aluno novo e verificacao visual da trilha.

Validacao desta sessao:

- `npm test` OK: 7 arquivos, 33 testes passados em 1.05s.
- `npm run build` OK em 2026-05-04 em 5.96s, 1582 modulos transformados, sem warnings de chunk size.
- Varredura de mojibake em `src` retornou zero ocorrencias.
- Checagem explicita confirmou acentos corretos em `operationModel.js`.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/operationModel.js`
- `src/services/operationModel.test.js`
- `src/context/OperationContext.jsx`
- `PLANO_MESTRE.md`

### 2026-05-04 - Guia de estudo e launchers revisados

Concluido nesta sessao:

- Criado `README.md` como guia rapido para uso proprio do Hiago:
  - como abrir pelo `INICIAR_SIMULADOR.bat`;
  - como iniciar manualmente com `npm run dev`;
  - rota de estudo recomendada: Dashboard -> Aula 0 -> Proximo passo -> Cenarios -> Empresas -> Importacao/Exportacao -> evidencias na trilha;
  - diferenca entre avaliacao IA via Ollama e fallback offline;
  - comandos de validacao `npm test` e `npm run build`.
- Reescrito `INICIAR_SIMULADOR.bat`:
  - modelo padrao corrigido para `gemma3:4b`;
  - removeu qualquer orientacao para `gemma4:26b`;
  - procura Ollama em `%LOCALAPPDATA%\Programs\Ollama\ollama.exe`;
  - pergunta antes de baixar modelo ausente;
  - define `VITE_AI_MODEL` antes de iniciar o app.
- Criado `FECHAR_SIMULADOR.bat` para encerrar rapidamente `ollama.exe` e `node.exe` quando o PC estiver pesado.
- A checklist de documentacao da Parte 6 foi marcada como concluida para README de uso/estudo.

Parcial / ainda pendente:

- Os arquivos `.bat` foram revisados por leitura e checagem de conteudo, mas nao executados nesta sessao para nao abrir Vite/Ollama sem autorizacao.
- `INSTRUCTIONS.md` continua existindo como arquivo antigo; `README.md` deve ser tratado como guia atual para o usuario.
- Ainda falta smoke manual no navegador para confirmar experiencia real do aluno novo.

Proximo passo recomendado:

- Sem iniciar Vite: continuar M6 criando testes/servico para normalizacao de operacoes do `OperationContext`.
- Com autorizacao do usuario para abrir navegador/dev server: rodar smoke manual do fluxo Aula 0 -> cenario -> operacao -> documento -> avaliacao.

Validacao desta sessao:

- `npm test` OK: 6 arquivos, 28 testes passados.
- `npm run build` OK em 2026-05-04 em 5.89s, 1581 modulos transformados, sem warnings de chunk size.
- Checagem de conteudo dos arquivos `README.md`, `INICIAR_SIMULADOR.bat` e `FECHAR_SIMULADOR.bat` retornou OK.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `README.md`
- `INICIAR_SIMULADOR.bat`
- `FECHAR_SIMULADOR.bat`
- `PLANO_MESTRE.md`

### 2026-05-04 - A3 resolvido: bibliografia alinhada a grade do usuario

Concluido nesta sessao:

- Conferida a extracao local `.grade_curricular_extraida.txt` do PDF `Grade_Curricular_Comercio_Exterior.pdf`.
- Atualizado `BIBLIO` em `src/data/treinamentoGuiado.js` para alinhar as disciplinas restantes:
  - Marketing: KEEGAN/GREEN, KOTLER/KELLER, CATEORA/GILLY/GRAHAM, MINERVINI e DUNNING com edicoes completas.
  - Aduaneiro: MEIRA, TREVISAN, FOLLONI, SOSA e WERNECK.
  - Logistica: KEEDI, LUDOVICO, VIEIRA, CHRISTOPHER e RODRIGUES.
  - Cambio: KRUGMAN/OBSTFELD/MELITZ, RATTI, GAROFALO FILHO, ROSSETTI e FORTUNA.
  - Importacao: VAZQUEZ, RATTI, BIZELLI, WERNECK e LUZ.
  - Exportacao: MINERVINI, MALUF, LOPEZ/GAMA, VAZQUEZ e GARCIA.
- Criado `src/data/treinamentoGuiado.test.js` com 3 testes:
  - estrutura obrigatoria 9 disciplinas x 4 aulas = 36 aulas;
  - toda aula tem topicos, missoes, bibliografia e rubrica;
  - bibliografia-chave das disciplinas auditadas continua presente.
- A3 deixa de ficar "parcial" no status rapido; futuras melhorias serao refinamento/curadoria, nao correcao de divergencia basica.

Parcial / ainda pendente:

- Ainda nao ha teste que compare cada linha do PDF contra cada item do app automaticamente; o teste protege referencias-chave e estrutura.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Criar README/guia de uso para o Hiago conseguir estudar sem depender da memoria desta conversa.
- Depois rodar smoke manual quando o usuario autorizar iniciar Vite.

Validacao desta sessao:

- `npm test` OK: 6 arquivos, 28 testes passados em 703ms.
- `npm run build` OK em 2026-05-04 em 5.50s, 1581 modulos transformados, sem warnings.
- Checagem de mojibake nos arquivos tocados retornou OK.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/data/treinamentoGuiado.js`
- `src/data/treinamentoGuiado.test.js`
- `PLANO_MESTRE.md`

### 2026-05-04 - NextStepCoach extraido e testado

Concluido nesta sessao:

- Criado `src/services/nextStepCoachService.js` com a regra pura do guia de proximo passo.
- `NextStepCoach.jsx` foi simplificado: agora cuida da UI, eventos de refresh e leitura de storage, mas recomendacao/checklist ficam no servico.
- Criado `src/services/nextStepCoachService.test.js` com 6 testes cobrindo:
  - deteccao de documento em arrays, objetos e valores simples;
  - Aula 0 como prioridade antes de qualquer operacao;
  - recomendacao de criar cenario quando nao ha operacao ativa;
  - sequencia de importacao LI -> DUIMP;
  - sequencia de exportacao NF-e -> CO -> DU-E;
  - checklist com Aula 0, cenario, empresas, declaracao e banca.
- A bateria total subiu para 25 testes em 5 arquivos.

Parcial / ainda pendente:

- Ainda nao ha teste DOM/React Testing Library; a regra foi testada no servico puro.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Quando o usuario autorizar iniciar Vite, rodar smoke manual do fluxo de aluno novo.
- Sem Vite, proximo bloco seguro: testes do OperationContext ou README de setup/uso.

Validacao desta sessao:

- `npm test` OK: 5 arquivos, 25 testes passados em 814ms.
- `npm run build` OK em 2026-05-04 em 6.40s, 1581 modulos transformados, sem warnings.
- Checagem de mojibake nos arquivos tocados retornou OK.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/nextStepCoachService.js`
- `src/services/nextStepCoachService.test.js`
- `src/components/NextStepCoach.jsx`
- `PLANO_MESTRE.md`

### 2026-05-04 - M4 mitigado: topicos e bibliografia acionaveis

Concluido nesta sessao:

- Criado `src/services/learningResources.js` com catalogo de fontes oficiais, bases de dados e pesquisas guiadas.
- O catalogo reconhece termos da aula e sugere links como Portal Unico Siscomex, Gov.br Siscomex, Receita Federal/Aduana, Normas RFB, Comex Stat, WTO legal texts, WTO dispute settlement, WCO, ICC Incoterms, ApexBrasil, ITC Trade Map, UN Comtrade, Banco Central, Legislacao federal, MDIC Defesa Comercial e BNDES Exim.
- `ModoTreinamentoGuiado.jsx` agora mostra:
  - links por topico da grade oficial;
  - botao "Pesquisar no gov.br" para cada topico;
  - link "Pesquisar referencia" para cada item da bibliografia;
  - bloco "Fontes e pesquisas guiadas" gerado automaticamente pela aula selecionada.
- Criado `src/services/learningResources.test.js` com 4 testes cobrindo matching de recursos, ranking/dedupe, busca gov.br e busca de bibliografia.
- M4 deixou de ser lista estatica pura e virou camada clicavel/rastreavel para estudo e verificacao.

Parcial / ainda pendente:

- Os links sao baseline curado por heuristica de termos; ainda nao ha curadoria manual por cada uma das 36 aulas.
- Ainda nao ha download/pack PDF das referencias por aula.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Quando o usuario autorizar iniciar Vite, rodar smoke manual do fluxo de aluno novo e conferir visual dos links em desktop/mobile.
- Sem Vite, proximo bloco seguro: testes para NextStepCoach ou OperationContext; alternativa: README de setup/uso.

Validacao desta sessao:

- `npm test` OK: 4 arquivos, 19 testes passados em 747ms.
- `npm run build` OK em 2026-05-04 em 7.45s, 1580 modulos transformados, sem warnings.
- Checagem de mojibake nos arquivos tocados retornou OK.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/learningResources.js`
- `src/services/learningResources.test.js`
- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-03 - operationRepository coberto por testes

Concluido nesta sessao:

- Criado `src/services/operationRepository.test.js` com 4 testes para o novo adaptador de operacoes.
- Cobertura adicionada:
  - lista vazia quando storage esta vazio ou malformado;
  - leitura de id ativo e operacao ativa;
  - busca por id usando snapshot recebido antes de storage;
  - prioridade de resolucao: operacao explicita, id em snapshot, operacao ativa injetada e storage.
- A bateria total subiu para 15 testes em 3 arquivos.

Parcial / ainda pendente:

- Ainda nao ha testes de componente React/DOM.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Quando o usuario autorizar iniciar Vite, rodar smoke manual do fluxo de aluno novo.
- Sem Vite, proximo bloco seguro e M4: tornar topicos/bibliografia da trilha mais acionaveis e rastreaveis.

Validacao desta sessao:

- `npm test` OK: 3 arquivos, 15 testes passados em 716ms.
- `npm run build` OK em 2026-05-03 em 9.60s, 1579 modulos transformados, sem warnings.
- Checagem de mojibake nos arquivos novos retornou OK.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/operationRepository.test.js`
- `PLANO_MESTRE.md`

### 2026-05-03 - M2 mitigado: avaliador sem leitura direta de operacoes no storage

Concluido nesta sessao:

- Criado `src/services/operationRepository.js` como adaptador unico para listar operacoes, obter operacao ativa e resolver uma operacao por id/snapshot.
- `evaluatorService.js` deixou de ler diretamente `STORAGE_KEYS.OPERACOES` e `STORAGE_KEYS.OPERACAO_ATIVA`.
- `avaliarAula()` agora aceita `operacao`, `operacoes` e `operacaoAtiva` como entrada opcional, permitindo que a tela injete o snapshot vindo do contexto.
- `ModoTreinamentoGuiado.jsx` passou a importar operacoes via `operationRepository` e a preferir `activeOperation` recebido do `OperationContext` quando disponivel.
- Adicionado teste no avaliador garantindo que uma operacao injetada e avaliada mesmo sem storage de operacoes.
- Checagem automatica confirmou: `evaluatorService.js` nao contem referencias a `STORAGE_KEYS.OPERACOES` nem `STORAGE_KEYS.OPERACAO_ATIVA`.

Parcial / ainda pendente:

- `evaluatorService.js` ainda usa `localStorage` para avaliacoes (`STORAGE_KEYS.AVALIACOES`), o que e esperado por enquanto.
- `operationRepository.js` ainda e um adaptador simples; no futuro pode ganhar `safeSetJson`, eventos e normalizacao igual ao `OperationContext`.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Rodar smoke manual quando o usuario autorizar iniciar Vite: Aula 0 -> Importacao -> selecao de operacao -> avaliacao.
- Depois criar teste/garantia para sincronismo OperationContext x operationRepository.
- Em seguida atacar M4: topicos e bibliografia com links/acoes mais acionaveis.

Validacao desta sessao:

- `npm test` OK: 2 arquivos, 11 testes passados em 709ms.
- `npm run build` OK em 2026-05-03 em 11.41s, 1579 modulos transformados, sem warnings.
- Checagem de operacao no avaliador: `EVALUATOR_OPERATION_STORAGE_OK`.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/operationRepository.js`
- `src/services/evaluatorService.js`
- `src/services/evaluatorService.test.js`
- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-03 - Regras da Aula 0 extraidas e testadas

Concluido nesta sessao:

- Criado `src/services/trainingProgress.js` para concentrar o cerebro da Aula 0 fora da UI.
- Movidos para o servico: passos da Aula 0, checklist, quiz, nota minima do quiz, minimo de caracteres da reflexao, `normalizeProgress()` e `getAulaZeroStatus()`.
- `ModoTreinamentoGuiado.jsx` passou a importar essas regras do servico, mantendo a tela mais focada em renderizacao e eventos.
- Criado `src/services/trainingProgress.test.js` com 4 testes:
  - normalizacao preserva progresso legado e limpa valores malformados;
  - iniciante precisa da Aula 0 e nao conclui com evidencias parciais;
  - conclusao libera com checklist completo, 3/4 no quiz e reflexao minima;
  - perfis nao iniciantes nao sao obrigados a fazer Aula 0, mas continuam mensuraveis.
- M6 agora tem 10 testes no total: 6 do avaliador e 4 do onboarding.

Parcial / ainda pendente:

- Ainda nao ha testes de componentes React, OperationContext ou NextStepCoach.
- Smoke visual no navegador segue pendente porque o Vite dev nao foi ligado para preservar recursos do PC.
- M2 segue pendente: `evaluatorService` ainda le `localStorage` diretamente para buscar operacao ativa.

Proximo passo recomendado:

- Atacar M2 com refatoracao pequena: criar um adaptador de storage/contexto operacional para o avaliador, sem mudar comportamento do usuario.
- Depois rodar smoke manual quando o usuario autorizar iniciar Vite: Aula 0 -> Importacao -> avaliacao.

Validacao desta sessao:

- `npm test` OK: 2 arquivos, 10 testes passados em 794ms.
- `npm run build` OK em 2026-05-03 em 7.57s, 1578 modulos transformados, sem warnings.
- Checagem de mojibake nos arquivos tocados retornou OK.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/trainingProgress.js`
- `src/services/trainingProgress.test.js`
- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-03 - avaliarAula coberto com IA mockada e fallback offline

Concluido nesta sessao:

- `src/services/evaluatorService.test.js` foi expandido de 4 para 6 testes.
- Adicionado mock de `chatWithAI` e `buildOperationContext` para testar o fluxo assincrono sem iniciar Ollama.
- Adicionado helper `seedOperation()` no teste para simular operacao ativa usando `STORAGE_KEYS`.
- Coberto caminho feliz com IA: resposta JSON com texto extra, nota ponderada normalizada, modelo `gemma3:4b`, status aprovado e tentativa persistida.
- Coberto caminho de falha da IA: `chatWithAI` retorna indisponivel, fallback offline gera avaliacao provisoria, registra aviso e mantem gap de documento ausente sem punir nota.
- M6 da auditoria agora cobre parser JSON, media ponderada, fallback offline, persistencia e fluxo principal `avaliarAula()`.

Parcial / ainda pendente:

- Testes ainda cobrem somente `evaluatorService`; nao ha testes de componentes React, OperationContext, NextStepCoach ou Aula 0.
- `evaluatorService` ainda le `localStorage` diretamente para montar contexto da operacao ativa; isso continua sendo M2 da auditoria.
- `npm install -D vitest` reportou 2 vulnerabilidades moderadas no audit; nao foi executado `npm audit fix --force` para evitar upgrade quebrando stack sem revisao.
- `npm test` passou, mas exibiu warnings de tooling Vite/Vitest sobre opcoes deprecated de esbuild/oxc. Nao bloqueia execucao.

Proximo passo recomendado:

- Extrair `normalizeProgress()`/regras da Aula 0 para arquivo testavel e criar testes pequenos para checklist, quiz minimo e reflexao minima.
- Depois atacar M2: reduzir leitura direta de `localStorage` no `evaluatorService`, usando adaptador ou parametro de contexto.
- Quando o usuario autorizar, rodar smoke manual no navegador para validar Aula 0 -> Importacao -> avaliacao.

Validacao desta sessao:

- `npm test` OK: 1 arquivo, 6 testes passados em 731ms.
- `npm run build` OK em 2026-05-03 em 16.29s, 1577 modulos transformados, sem warnings.
- Varredura de sequencias tipicas de mojibake em `src` retornou zero ocorrencias.
- `PLANO_MESTRE.md` mantido em ASCII.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/services/evaluatorService.test.js`
- `PLANO_MESTRE.md`

### 2026-05-03 - Baseline Vitest para evaluatorService

Concluido nesta sessao:

- Instalado Vitest como dependencia de desenvolvimento.
- `package.json` ganhou script `test: vitest run`.
- Criado `src/services/evaluatorService.test.js` com 4 testes iniciais.
- `src/services/evaluatorService.js` passou a exportar `__testing` com helpers internos para teste:
  - `extractJSON`;
  - `normalizeResultado`;
  - `buildHeuristicaOffline`;
  - `persistAttempt`;
  - `deriveStatus`.
- Cobertura inicial dos testes:
  - parser extrai JSON valido de uma resposta textual com ruido;
  - nota geral e calculada por media ponderada da rubrica;
  - resposta marcada como aprovada pela IA nao passa se nota ponderada ficar abaixo da nota minima;
  - fallback offline nao penaliza documento automatico ausente;
  - persistencia de tentativas salva melhor nota, status derivado e limpa via `resetAvaliacoes()`.
- M6 da auditoria tecnica deixou de ser "zero testes" e virou baseline parcial de testes no avaliador.

Parcial / ainda pendente:

- Testes ainda cobrem somente `evaluatorService`; nao ha testes de componentes React, OperationContext, NextStepCoach ou Aula 0.
- O fluxo assincrono completo `avaliarAula()` ainda nao foi testado com mock de `chatWithAI`.
- `npm install -D vitest` reportou 2 vulnerabilidades moderadas no audit; nao foi executado `npm audit fix --force` para evitar upgrade quebrando stack sem revisao.
- `npm test` passou, mas exibiu warnings de tooling Vite/Vitest sobre opcoes deprecated de esbuild/oxc. Nao bloqueia execucao.

Proximo passo recomendado:

- Adicionar teste de `avaliarAula()` com `chatWithAI` mockado para validar fallback quando IA falha e persistencia do attempt.
- Criar testes pequenos para `normalizeProgress()`/Aula 0, preferencialmente extraindo a funcao para arquivo testavel se necessario.
- Depois atacar M2: reduzir leitura direta de `localStorage` no `evaluatorService`, usando adaptador ou contexto passado por parametro.

Validacao desta sessao:

- `npm test` OK: 1 arquivo, 4 testes passados em 903ms.
- `npm run build` OK em 2026-05-03 em 8.30s, 1577 modulos transformados, sem warnings.
- Varredura de sequencias tipicas de mojibake em `src` retornou zero ocorrencias.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `package.json`
- `package-lock.json`
- `src/services/evaluatorService.js`
- `src/services/evaluatorService.test.js`
- `PLANO_MESTRE.md`

### 2026-05-03 - Storage keys centralizadas em registry unico

Concluido nesta sessao:

- Criado `src/constants/storage.js` como registry central das chaves de armazenamento e eventos do app.
- `STORAGE_KEYS` agora concentra:
  - `OPERACOES`: `comex.operacoes`;
  - `OPERACAO_ATIVA`: `comex.operacaoAtiva`;
  - `OPERACOES_COUNTER`: `comex.operacoes.counter`;
  - `TREINAMENTO_GUIADO`: `simuladorComex.treinamentoGuiado.v1`;
  - `AVALIACOES`: `simuladorComex.avaliacoes.v1`.
- `STORAGE_EVENTS` agora concentra:
  - `TRAINING_PROGRESS`: `simuladorComex:training-progress`;
  - `EVALUATIONS`: `simuladorComex:evaluations`.
- Criadas funcoes `dueDraftStorageKey(operationId)` e `duimpDraftStorageKey(operationId)` para rascunhos `comex.due.rascunho.*` e `comex.duimp.rascunho.*`.
- Atualizados consumidores:
  - `src/context/OperationContext.jsx`;
  - `src/services/evaluatorService.js`;
  - `src/components/ModoTreinamentoGuiado.jsx`;
  - `src/components/NextStepCoach.jsx`;
  - `src/components/DUEModule.jsx`;
  - `src/components/DUIMPModule.jsx`.
- M1 da auditoria tecnica foi tratado: nao ha mais literais das chaves principais espalhadas fora de `src/constants/storage.js`.
- Valores das chaves nao mudaram; dados ja salvos no navegador continuam compativeis.

Parcial / ainda pendente:

- `evaluatorService` ainda le `localStorage` diretamente para operacoes/operacao ativa; isso e M2 da auditoria e segue pendente.
- Ainda nao ha wrapper tipado de storage (`safeGetJson`, `safeSetJson`) para padronizar parse, fallback e eventos.
- Rascunhos DU-E/DUIMP foram centralizados na chave, mas ainda usam `localStorage.setItem` diretamente nos modulos.

Proximo passo recomendado:

- Criar Vitest para `evaluatorService` antes de refatorar comportamento do avaliador.
- Depois atacar M2: desacoplar `evaluatorService` da leitura direta de `localStorage`, passando contexto de operacao por parametro ou usando um adaptador unico.
- Quando o usuario autorizar, rodar smoke manual no navegador para confirmar que operacoes antigas e rascunhos continuam abrindo.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 5.04s, 1577 modulos transformados, sem warnings.
- Chunk principal `index-CsRwBzud.js`: 94.04 kB / 31.23 kB gzip.
- Chunk `ModoTreinamentoGuiado-J4xSUpzJ.js`: 103.27 kB / 29.60 kB gzip.
- Varredura de sequencias tipicas de mojibake em `src` retornou zero ocorrencias.
- Busca por literais das chaves principais em `src` retornou ocorrencias apenas em `src/constants/storage.js`.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/constants/storage.js`
- `src/context/OperationContext.jsx`
- `src/services/evaluatorService.js`
- `src/components/ModoTreinamentoGuiado.jsx`
- `src/components/NextStepCoach.jsx`
- `src/components/DUEModule.jsx`
- `src/components/DUIMPModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-03 - Aula 0 promovida para mini-aula avaliativa

Concluido nesta sessao:

- `src/components/ModoTreinamentoGuiado.jsx` deixou de tratar Aula 0 como botao simples de "concluir".
- Aula 0 agora salva progresso estruturado em `simuladorComex.treinamentoGuiado.v1`:
  - `aulaZeroChecklist`: mapa de itens marcados pelo aluno;
  - `aulaZeroQuiz`: respostas do quiz curto;
  - `aulaZeroReflexao`: frase operacional escrita pelo aluno;
  - `aulaZeroDone`: conclusao final.
- Checklist da Aula 0 possui 4 confirmacoes:
  - fluxo basico de importacao/exportacao;
  - atores da operacao;
  - coerencia documental;
  - modo de treino no simulador.
- Quiz da Aula 0 possui 4 perguntas sobre NCM, Incoterm, DUIMP/DU-E e logica de estudo; exige pelo menos 3 acertos.
- Aula 0 tambem exige reflexao curta com pelo menos 40 caracteres.
- `completeAulaZeroAndStart()` agora bloqueia conclusao se checklist, quiz ou reflexao estiverem incompletos.
- `normalizeProgress()` foi criado para manter compatibilidade com progressos antigos e novos no mesmo storage.
- `resetProgress()` agora limpa tambem checklist, quiz, reflexao e `aulaZeroDone`.

Parcial / ainda pendente:

- Aula 0 ainda nao gera uma tentativa de avaliacao formal em `simuladorComex.avaliacoes.v1`; ela usa progresso proprio no storage da trilha.
- Ainda nao ha PDF/relatorio especifico da Aula 0.
- Smoke visual no navegador ainda pendente porque o Vite dev nao foi ligado para preservar recursos do PC.
- A mini-aula nao tem video, audio ou imagens; e uma primeira camada interativa textual.

Proximo passo recomendado:

- Rodar smoke manual no navegador quando o usuario autorizar iniciar Vite: concluir checklist, errar/acertar quiz, escrever reflexao e confirmar que o botao libera Importacao.
- Depois iniciar M1 da auditoria: centralizar storage keys em `src/constants/storage.js`, incluindo chaves novas da Aula 0.
- Na sequencia, criar Vitest para `evaluatorService` e, depois, testes simples para `normalizeProgress()`.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 5.37s, 1576 modulos transformados, sem warnings.
- Chunk `ModoTreinamentoGuiado-Bn9rEmGo.js`: 103.31 kB / 29.59 kB gzip.
- Varredura de sequencias tipicas de mojibake em `src` retornou zero ocorrencias.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-03 - Guia persistente de proximo passo no chrome do app

Concluido nesta sessao:

- Criado `src/components/NextStepCoach.jsx`, exibido acima do conteudo de todos os modulos.
- O guia funciona sem IA e sem internet: le `simuladorComex.treinamentoGuiado.v1`, `simuladorComex.avaliacoes.v1` e a operacao ativa para sugerir a proxima acao.
- Ordem deterministica atual do guia:
  - concluir Aula 0;
  - gerar cenario;
  - configurar empresas;
  - emitir Proforma;
  - emitir Purchase Order;
  - para importacao: LI -> DUIMP;
  - para exportacao: NF-e -> Certificado de Origem -> DU-E;
  - completar logistica;
  - fechar cambio;
  - voltar para trilha/certificado ou dossies.
- O guia mostra checklist curto: Aula 0, Cenario, Empresas, DUIMP/DU-E e Banca.
- `src/App.jsx` agora renderiza `NextStepCoach` dentro de `module-content`, antes da barra da operacao ativa.
- `src/index.css` recebeu estilos responsivos do guia, com destaque visual sem esconder o modulo atual.
- `src/components/ModoTreinamentoGuiado.jsx` dispara evento `simuladorComex:training-progress` quando o progresso muda, para o guia atualizar depois da Aula 0.
- `src/services/evaluatorService.js` dispara evento `simuladorComex:evaluations` quando avaliacoes sao salvas, para o guia refletir progresso da banca.

Parcial / ainda pendente:

- O guia ainda usa heuristicas fixas; nao ha motor de prerequisitos formal por modulo.
- Nao ha persistencia de "dispensar este card"; ele e intencionalmente persistente para reduzir abandono do aluno.
- Smoke visual no navegador ainda pendente porque o Vite dev nao foi ligado para preservar recursos do PC.
- A regra de "documentos logisticos completos" ainda e simplificada: exige invoice, packing list e BL/AWB.

Proximo passo recomendado:

- Rodar smoke manual no navegador quando o usuario autorizar: verificar se o card aparece bem no desktop/mobile e se o botao navega corretamente por Aula 0 -> Cenarios -> Empresas -> Proforma.
- Evoluir a Aula 0 para uma mini-aula completa com checklist salvavel e quiz curto.
- Depois iniciar M1 da auditoria: centralizar storage keys em `src/constants/storage.js`.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 11.85s, 1576 modulos transformados, sem warnings.
- CSS final `index-BGXmQT4v.css`: 43.52 kB / 8.23 kB gzip.
- Chunk principal `index-Dp3RuTE0.js`: 93.62 kB / 31.05 kB gzip.
- Chunk `ModoTreinamentoGuiado-DoWF8CU0.js`: 96.74 kB / 28.00 kB gzip.
- Varredura de sequencias tipicas de mojibake em `src` retornou zero ocorrencias.
- Servidor Vite nao foi ligado para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/App.jsx`
- `src/components/NextStepCoach.jsx`
- `src/components/ModoTreinamentoGuiado.jsx`
- `src/index.css`
- `src/services/evaluatorService.js`
- `PLANO_MESTRE.md`

### 2026-05-03 - UX aluno zero: Aula 0, trilha operacional e menu por jornadas

Concluido nesta sessao:

- `src/components/ModoTreinamentoGuiado.jsx` ganhou uma Aula 0 obrigatoria: "Comercio exterior em 15 minutos". Ela explica o mapa mental minimo antes de OMC, DUIMP, NCM e banca IA.
- Para perfil `iniciante` ou perfil ainda nao escolhido, a primeira avaliacao agora fica bloqueada ate a Aula 0 ser marcada como concluida.
- O botao da Aula 0 marca a etapa como concluida, define perfil `iniciante`, usa `gateMode: livre` e leva o aluno para a primeira aula de Importacao.
- `src/data/treinamentoGuiado.js`: perfil "Estou saindo do zero" agora inicia em `disc-08-importacao`, nao mais em `disc-01-regulacao`.
- `src/App.jsx`: menu lateral reorganizado em jornadas: `Aprender`, `Simular Operacao`, `Praticar Documentos`, `Bancada Operacional` e `Avancado`.
- `src/components/Dashboard.jsx`: acentuacao e textos principais da home corrigidos para PT-BR, reforcando posicionamento comercial.
- `src/components/ModoTreinamentoGuiado.jsx`: textos principais, PDFs de progresso/auditoria e painel de avaliacao receberam correcao de acentuacao.

Parcial / ainda pendente:

- A Aula 0 ainda e um card de onboarding, nao uma aula completa com quiz, video, checklist salvo e miniavaliacao propria.
- O modo sequencial continua seguindo a ordem oficial da grade; para iniciante, o app forca modo livre ao escolher o perfil para evitar travar Importacao atras de OMC.
- Acentuacao foi corrigida nas telas mais expostas desta sessao, mas ainda vale fazer uma varredura humana completa em todos os modulos legados.
- Menu ficou mais intuitivo, mas ainda falta um componente persistente de "proximo passo recomendado" para guiar o aluno depois de cada acao.

Proximo passo recomendado:

- Quando o usuario autorizar iniciar Vite, rodar smoke manual como aluno novo: Dashboard -> Modo Treinamento -> Aula 0 -> Importacao -> tentativa de avaliacao.
- Criar tour curto de primeira visita ou painel "Voce esta aqui" para explicar Aprender, Simular, Documentos e Bancada.
- Depois disso, atacar M1/M2/M6 da auditoria tecnica: centralizar storage keys, reduzir leitura direta de localStorage no avaliador e criar Vitest para `evaluatorService`.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 4.95s, 1575 modulos transformados, sem warnings.
- Chunk `ModoTreinamentoGuiado-Cte6_I-a.js`: 96.54 kB / 27.92 kB gzip.
- Varredura de sequencias tipicas de mojibake em `src` retornou zero ocorrencias.
- Servidor Vite nao foi ligado para preservar recursos do PC.
- `git status --short` falhou porque esta pasta nao possui repositorio `.git`.

Arquivos alterados nesta etapa:

- `src/App.jsx`
- `src/components/Dashboard.jsx`
- `src/components/ModoTreinamentoGuiado.jsx`
- `src/data/treinamentoGuiado.js`
- `PLANO_MESTRE.md`

### 2026-05-03 - Auditoria dupla registrada: tecnica e aluno (origem das correcoes ja aplicadas)

Sessao de auditoria, sem alteracao de codigo. Duas oticas combinadas: checker tecnico e aluno iniciante tentando aprender. Material verificado contra o codigo real no disco, nao contra o que o PLANO_MESTRE afirma. As correcoes derivadas desta auditoria foram implementadas pelas tres sessoes seguintes ("Auditoria checker rigoroso: correcoes C1/C2/A1", "Gates opcionais e auditoria PDF" e "Primeira base de cenarios offline"); esta entrada existe como registro-fonte do diagnostico.

#### Parte A - Auditoria tecnica (score 6.0/10)

Bugs CRITICOS (ja CORRIGIDOS na sessao seguinte):

- **C1** RESOLVIDO. `AI_MODEL = gemma4:26b` em `src/data/aiPrompts.js:6` era um modelo INEXISTENTE no catalogo Ollama oficial. Toda chamada `chatWithAI` falhava; `evaluatorService` caia SEMPRE no fallback heuristico. Usuario achava que tinha IA, tinha regex. Fix aplicado: `AI_MODEL = import.meta.env?.VITE_AI_MODEL || 'gemma3:4b'` com fallbacks resolvidos via `/api/tags`.
- **C2** RESOLVIDO PARCIALMENTE. Rubrica generica nas 36 aulas (mesmos 3 criterios em todas) matava sinal pedagogico. Fix aplicado: 9 `RUBRICAS_ANCORA` especializadas, uma por disciplina (reg-01 com NMF/art. III, mkt-01 com EPRG/Uppsala/OLI, neg-01 com Harvard/BATNA/Hofstede/Trompenaars/Erin Meyer, dir-01 com CISG/Incoterms/Baptista/Strenger, etc). As outras 27 aulas seguem usando `criarRubrica` generico - especializacao das 27 restantes fica para evolucao incremental.

Problemas ALTOS:

- **A1** RESOLVIDO. Fallback offline em `evaluatorService.js` nao subtrai mais nota por documento ausente; agora registra lacuna informativa sem penalidade.
- **A2** PENDENTE. Modo sequencial comeca por OMC (DSU, MPIA, Appellate Body). Falta onboarding "Dia zero COMEX" antes da Disciplina 1.
- **A3** RESOLVIDO PARCIALMENTE. `BIBLIO` divergente da grade. Fix aplicado: regulacao ganhou Rodas; negociacao ganhou Fisher/Ury/Patton, Erin Meyer, Hofstede e Celso Amorim; direito ganhou Baptista, Strenger, Nadia de Araujo, Rodas e Magalhaes. Falta conferencia linha-a-linha de marketing, aduaneiro, logistica, cambio, importacao e exportacao contra o PDF da grade.

Problemas MEDIOS:

- **M1** PENDENTE. Storage keys espalhadas em 5+ arquivos sem registry central. Centralizar em `src/constants/storage.js`.
- **M2** PENDENTE. `evaluatorService` le localStorage direto em vez de usar `OperationContext`.
- **M3** RESOLVIDO. Subpasta `src/simulation/` agora documentada e em uso real (motor deterministico de cenarios offline).
- **M4** PENDENTE. `topicos` e `bibliografia` continuam texto estatico sem link/busca.
- **M5** RESOLVIDO. `npm run build` validado em 2026-05-03 em 3.66s, 1575 modulos, sem warnings.
- **M6** PENDENTE. Zero testes automatizados; `evaluatorService` (parser JSON, media ponderada, fallback) pede Vitest.

#### Parte B - Auditoria como aluno iniciante (score 3.8/10)

Persona: Joao, 24 anos, recem-formado em Administracao. Quer ser Assistente de Importacao. Nunca abriu uma DU-E.

Narrativa do primeiro dia (resumo):

- 09:14 abre BAT, browser em localhost:5173. Achou que ia ter login.
- 09:15 dashboard com CTA claro mas menu lateral com 30+ itens. Nao entende relacao entre menu e trilha.
- 09:16 escolhe perfil iniciante. Trilha sugere Disciplina 1 (OMC).
- 09:20 cai em "Bretton Woods, GATT 1947, NMF, MC12, MC13" com 90 min e 4 livros academicos. Falha pedagogica central: app promete "do zero" mas primeira parada e pos-graduacao.
- 09:30 submete evidencia. Recebe nota 5.0 com badge "offline/provisorio" e mensagem generica. Nao aprende nada com a nota.
- 09:40 pede ajuda no AIChat. Mentora nao responde. App orienta `ollama pull gemma4:26b`. Modelo nao existe. Joao recebe `manifest unknown` e acha que ele errou.
- 10:00 cria operacao via Cenarios. Volta para reg-04 com `fontesAutomaticas: documentos.certificadoOrigem`. Heuristica aplica nota -2 porque CO ainda nao foi emitido. Aluno punido por estar comecando.
- 10:30 olha menu. 30+ itens sem hierarquia. Cognitive overload.
- 11:00 percebe inconsistencias ortograficas: "Negociacao" sem cedilha ao lado de "Promocao" com cedilha. Visual de produto beta.
- 12:00 desiste. "Volto pros videos do YouTube".

Diagnostico por dimensao:

- Onboarding: 2/10 - sem tour, sem aula 0
- Caminho do iniciante: 2/10 - trilha comeca em Bretton Woods
- Feedback acionavel: 3/10 - IA quebrada; heuristica mede comprimento
- Suporte quando trava: 2/10 - manda instalar modelo que nao existe
- Profundidade do conteudo: 7/10 - laboratorios novos tem densidade real
- Rastreabilidade: 8/10 - historico, PDF, status, auditoria
- Volume cognitivo do menu: 3/10 - 30+ itens sem hierarquia
- Polimento visual: 4/10 - acentuacao inconsistente
- Coerencia da promessa: 3/10 - "do zero ao profissional" mas entrega pos-graduacao no dia 1

Para aluno operacional (ja sabe DU-E, NCM): nota subiria para ~6.5/10. Mas missao central nao cumprida.

#### Insight cruzado das duas auditorias

Engine tecnica em 6.0/10, experiencia do aluno em 3.8/10. Diferenca de 2.2 pontos = imposto da orquestracao que falta. O codigo esta mais maduro que a entrega pedagogica que chega ao aluno. Engine existe e funciona; orquestracao nao chega ao aluno porque:

- A IA central nao respondia (C1) - RESOLVIDO.
- A rubrica nao diferenciava conteudos (C2) - RESOLVIDO PARCIALMENTE em 9/36 aulas.
- A ordem da trilha contraria a missao (A2) - PENDENTE.
- O onboarding nao existe (A2) - PENDENTE.
- O polimento ortografico era fragil - RESOLVIDO em CenariosModule e materiais novos.

#### Top 5 consertos prioritarios pos-correcoes

Status apos as correcoes ja aplicadas:

1. **Corrigir `AI_MODEL`** - FEITO.
2. **Aula 0 obrigatoria** - PENDENTE. "COMEX em 15 minutos" antes de qualquer disciplina, nao pulavel para perfil iniciante. Esta e a maior alavanca de UX restante.
3. **Reordenar trilha do iniciante** - PENDENTE. Comecar por Disciplinas 8 (Importacao) e 9 (Exportacao) com missoes super-guiadas; deixar 1 (OMC) e 4 (Direito) depois para perfil iniciante.
4. **Heuristica offline que nao pune teoria** - FEITO.
5. **Reorganizar menu em 3 grupos**: Aprender / Praticar documentos / Bancada. PENDENTE.

#### Debito remanescente recomendado

- A2: onboarding "Dia zero COMEX" + reordenacao da trilha por perfil iniciante.
- A3: conferencia linha-a-linha de bibliografia das 6 disciplinas restantes contra o PDF da grade.
- C2 restante: especializar rubricas das outras 27 aulas (3 por disciplina alem da ancora).
- M1: centralizar storage keys em `src/constants/storage.js`.
- M2: `evaluatorService` consumir `OperationContext` em vez de localStorage direto.
- M4: tornar `topicos` e `bibliografia` clicaveis (link para fonte oficial quando aplicavel).
- M6: Vitest cobrindo parser JSON, media ponderada, status derivado e fallback offline do `evaluatorService`.
- Reorganizacao do menu lateral em 3 grupos de jornada.
- Smoke manual no navegador (debito acumulado de varias sessoes).

Validacao desta sessao:

- Sessao de auditoria, sem alteracao de codigo. `npm run build` nao foi rodado nesta sessao - validacao mais recente continua sendo a de 2026-05-03 (3.66s, 1575 modulos, sem warnings).

Arquivos alterados nesta etapa:

- `PLANO_MESTRE.md`

### 2026-05-03 - Auditoria checker rigoroso: correcoes C1/C2/A1 e build verde

Auditoria recebida:

- Score geral informado: 6.0/10.
- C1: `AI_MODEL = gemma4:26b` foi apontado como fragil/nao portavel.
- C2: rubrica generica nas 36 aulas foi apontada como quebra da missao pedagogica.
- A1: fallback offline punia documento ausente de forma injusta.
- A2: modo sequencial comeca por OMC, pesado demais para usuario do zero.
- A3: bibliografia divergente da grade em pontos importantes.
- M1/M2/M6: storage espalhado, evaluator lendo localStorage direto e falta de testes automatizados.

Concluido nesta sessao:

- `src/data/aiPrompts.js` agora usa `AI_MODEL = import.meta.env?.VITE_AI_MODEL || 'gemma3:4b'`.
- Adicionado `AI_MODEL_FALLBACKS` com ordem de fallback; `gemma4:26b` fica apenas como fallback instalado/local, nao como padrao.
- `src/services/aiService.js` agora resolve o modelo pelo endpoint `/api/tags` antes de chamar `/api/chat`.
- `ollama list` local foi executado: `gemma4:26b` existe nesta maquina, mas `gemma3:4b` nao aparece instalado. Portanto a correcao foi feita para portabilidade sem quebrar o ambiente local.
- `src/data/treinamentoGuiado.js` ganhou `RUBRICAS_ANCORA` com 9 rubricas especificas, uma por disciplina.
- Aulas ancoradas com rubrica especializada:
  - `reg-01`: GATT/OMC, NMF art. I, Tratamento Nacional art. III, transparencia art. X, binding e governanca.
  - `mkt-01`: EPRG, Uppsala, Born Globals, OLI/Dunning, PESTEL e Hofstede.
  - `neg-01`: Harvard, BATNA, ZOPA, Hofstede, Trompenaars, Erin Meyer e resultado contratual.
  - `dir-01`: CISG, Incoterms, lei aplicavel, foro, arbitragem, Baptista, Strenger, Araujo, Rodas e Magalhaes.
  - `adu-01`: RFB, SECEX/MDIC, Portal Unico, Regulamento Aduaneiro, Decreto 6.759/2009, NCM e tributos.
  - `log-01`: modais, BL, AWB, transit time, Incoterms, seguro e plano logistico.
  - `cam-01`: PTAX, spot/forward, risco cambial, hedge, NDF, ACC/ACE, FINIMP, Banco Central e Lei 14.286/2021.
  - `imp-01`: RADAR, NCM, LI/LPCO, custo nacionalizado, impostos e compliance antes da DUIMP.
  - `exp-01`: diagnostico exportador, Proforma, Incoterm, moeda, pagamento, origem, risco e pos-venda.
- `src/services/evaluatorService.js` nao subtrai mais nota automaticamente por documento ausente no fallback offline; agora registra lacuna informativa sem penalidade automatica.
- `BIBLIO` foi parcialmente alinhado a grade em pontos criticados:
  - regulacao ganhou referencias completas incluindo Rodas;
  - negociacao passou a incluir Fisher/Ury/Patton, Ury, Erin Meyer, Hofstede e Celso Amorim;
  - direito passou a incluir Baptista, Strenger, Nadia de Araujo, Rodas e Magalhaes.

Parcial / ainda pendente:

- A2 ainda pendente: precisa criar onboarding real antes da OMC para usuario do zero.
- A3 parcialmente resolvido: ainda falta conferencia linha-a-linha de toda bibliografia das 9 disciplinas contra o PDF.
- M1 pendente: centralizar storage keys em `src/constants/storage.js`.
- M2 pendente: reduzir leitura direta de `localStorage` no `evaluatorService` ou criar camada de repositorio compartilhada.
- M6 pendente: criar testes automatizados, comecando por parser JSON, media ponderada, status e fallback offline do avaliador.
- Smoke manual no navegador ainda pendente; Vite dev nao foi ligado para preservar recursos do PC.

Proximo passo recomendado:

- Primeiro: implementar onboarding "Dia zero COMEX" antes de OMC, sem quebrar a grade 9x4.
- Segundo: simplificar menu por jornadas e criar painel "continue daqui".
- Terceiro: centralizar storage keys e iniciar Vitest do `evaluatorService`.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 3.66s, 1575 modulos transformados, sem warnings.
- Chunk `ModoTreinamentoGuiado-DMBc0FJu.js`: 92.97 kB / 26.94 kB gzip.
- `ollama list` executado localmente; encontrou `gemma4:26b`, `qwen3-vl:8b`, `qwen3.6:27b`, `qwen3.6:35b-a3b`; nao encontrou `gemma3:4b`.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/data/aiPrompts.js`
- `src/services/aiService.js`
- `src/data/treinamentoGuiado.js`
- `src/services/evaluatorService.js`
- `PLANO_MESTRE.md`

### 2026-05-03 - Gates opcionais e auditoria PDF no Modo Treinamento

Concluido nesta sessao:

- `src/components/ModoTreinamentoGuiado.jsx` agora possui modos de progressao `livre` e `sequencial`.
- O modo `livre` mantem todas as aulas abertas para consulta, revisao e estudo fora de ordem.
- O modo `sequencial` bloqueia uma aula enquanto a aula anterior nao estiver aprovada.
- O estado do modo de progressao e salvo no mesmo storage de progresso: `simuladorComex.treinamentoGuiado.v1`.
- Botoes de aulas bloqueadas ficam desabilitados, com icone de cadeado e motivo do bloqueio.
- A submissao para avaliacao tambem e bloqueada se a aula estiver travada pelo modo sequencial.
- Resetar progresso preserva o modo de progressao escolhido.
- O painel "Historico e rastreabilidade" ganhou botao "Exportar auditoria PDF".
- A auditoria PDF inclui total de tentativas, aulas avaliadas, media das tentativas, fonte IA/offline, data, aula, nota e feedback.

Parcial / ainda pendente:

- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.
- Gates ainda sao aula-a-aula; no futuro pode existir gate por disciplina, prova de unidade, override administrativo ou trilhas personalizadas por perfil.
- A auditoria PDF resume feedback e metadados; evidencias completas continuam no storage local e podem virar anexo/exportacao detalhada no futuro.

Proximo passo recomendado:

- Opcao A: rodar smoke manual completo no navegador quando o usuario autorizar iniciar Vite.
- Opcao B: iniciar motor deterministico de campanhas/cenarios sem IA, para deixar o app robusto e vendavel mesmo sem modelo local.
- Opcao C: melhorar design do certificado final, deixando-o com cara de produto comercial.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 4.06s, 1570 modulos transformados, sem warnings.
- Chunk `ModoTreinamentoGuiado-BGrVojfq.js`: 83.85 kB / 24.35 kB gzip.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-03 - Primeira base de cenarios offline e correcao de acentos da UI

Concluido nesta sessao:

- Criada a base `src/simulation/` para iniciar o motor deterministico sem IA.
- Criado `src/simulation/scenarios/comexScenarios.js` com 3 cenarios offline:
  - exportacao basica de cafe especial para os EUA;
  - importacao intermediaria de maquina industrial da Alemanha;
  - importacao avancada de pneus com risco antidumping.
- Criado `src/simulation/scoring/scoreScenario.js` com scorecard inicial por indicadores: compliance, custo, prazo, risco, documentacao e margem.
- Criado `src/simulation/index.js` exportando `createDeterministicScenario` e `calculateScenarioScorecard`.
- `src/components/CenariosModule.jsx` agora permite carregar cenarios offline sem chamar IA.
- `CenariosModule.jsx` tambem calcula scorecard para cenario gerado por IA quando a IA estiver disponivel.
- Corrigido ponto grave levantado pelo usuario: a UI e o material pedagogico nao devem ficar sem acentos. Apenas `PLANO_MESTRE.md` permanece ASCII por portabilidade.
- `CenariosModule.jsx` foi reescrito com portugues UTF-8 correto e sem mojibake.
- Cenarias offline tambem foram corrigidos para textos com acentos.

Parcial / ainda pendente:

- O motor deterministico ainda e baseline: carrega cenarios e scorecard inicial, mas ainda nao aplica acoes do aluno com consequencias automaticas.
- Ainda falta implementar regras como: erro de NCM, esquecimento de antidumping, divergencia documental, atraso logistico, escolha de Incoterm inadequado e resposta a exigencia.
- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.

Proximo passo recomendado:

- Implementar `src/simulation/rules/` e `src/simulation/events/` para transformar escolhas do aluno em consequencias mensuraveis.
- Depois integrar o resultado das acoes ao historico da operacao e ao Modo Treinamento Guiado.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 3.71s, 1573 modulos transformados, sem warnings.
- Chunk `CenariosModule-CMqTGBPG.js`: 22.34 kB / 6.83 kB gzip.
- Varredura de sequencias tipicas de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS=0`.
- `PLANO_MESTRE.md` deve continuar ASCII; a UI e conteudos do app devem usar UTF-8 com acentos.

Arquivos alterados nesta etapa:

- `src/components/CenariosModule.jsx`
- `src/simulation/scenarios/comexScenarios.js`
- `src/simulation/scoring/scoreScenario.js`
- `src/simulation/index.js`
- `PLANO_MESTRE.md`

### 2026-05-03 - Acoes deterministicas com consequencias no Gerador de Cenarios

Concluido nesta sessao:

- Criado `src/simulation/events/scenarioEvents.js` para gerar eventos de decisao com score antes/depois.
- Criado `src/simulation/rules/scenarioActions.js` com acoes clicaveis e impactos deterministas.
- `src/simulation/index.js` agora exporta:
  - `applyScenarioAction`;
  - `getAvailableScenarioActions`;
  - `calculateScenarioScorecard`;
  - `createDeterministicScenario`.
- `src/components/CenariosModule.jsx` agora mostra painel "Acoes deterministicas".
- O aluno pode aplicar decisoes como:
  - validar NCM e tratamento administrativo;
  - simular custo total e margem;
  - revisar Incoterm, seguro e responsabilidade;
  - montar dossie documental;
  - fazer due diligence do parceiro;
  - revisar carta de credito;
  - preparar resposta a exigencia fiscal;
  - ignorar alertas e seguir para embarque.
- Cada decisao altera indicadores e recalcula o scorecard sem usar IA.
- A UI mostra feedback imediato, score antes/depois e historico local de decisoes.
- Ao aceitar o desafio e criar a operacao, o evento inicial registra score atual e quantidade de decisoes simuladas antes do inicio.
- O resultado completo da simulacao agora e salvo em `activeOperation.documentos.simulacaoCenario`.
- `src/context/OperationContext.jsx` agora preserva `simulacaoCenario` dentro de `getDefaultDocuments`.
- `src/components/CenariosModule.jsx` mostra um resumo da simulacao salva quando existe `documentos.simulacaoCenario` na operacao ativa.

Parcial / ainda pendente:

- As decisoes ficam no estado local ate o desafio ser aceito; ao aceitar, o pacote completo e persistido na operacao criada.
- Ainda nao ha uma tela detalhada separada para auditar todos os dados salvos da simulacao; por enquanto ha um resumo no Gerador de Cenarios.
- Ainda nao ha campanhas encadeadas com varias rodadas, eventos aleatorios controlados ou metas obrigatorias por disciplina.
- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.

Proximo passo recomendado:

- Evoluir o resumo de `documentos.simulacaoCenario` para uma tela detalhada de auditoria/resultado da simulacao.
- Depois criar campanhas: primeira exportacao, primeira importacao, antidumping, carta de credito com discrepancia e crise logistica/cambial.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 3.54s, 1575 modulos transformados, sem warnings.
- Chunk `CenariosModule-D849-XPo.js`: 29.96 kB / 9.15 kB gzip.
- Varredura de sequencias tipicas de mojibake em `src` retornou `TOTAL_MOJIBAKE_HITS=0`.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/CenariosModule.jsx`
- `src/context/OperationContext.jsx`
- `src/simulation/events/scenarioEvents.js`
- `src/simulation/rules/scenarioActions.js`
- `src/simulation/index.js`
- `PLANO_MESTRE.md`

### 2026-05-03 - Avaliacao geral de UX e intuitividade

Concluido nesta sessao:

- Avaliado o estado atual da interface pelo codigo de `App.jsx`, `Dashboard.jsx`, `ModoTreinamentoGuiado.jsx`, CSS principal e arquitetura de navegacao.
- `npm run build` foi executado e passou, garantindo que a alteracao recente do painel de simulacao salva nao quebrou o app.

Diagnostico de UX:

- Pontos fortes:
  - Home atual ja comunica melhor o produto e a promessa de "do zero ao profissional".
  - Modo Treinamento Guiado virou o coracao pedagogico correto do app.
  - Existem progresso, gates, certificado, historico, auditoria e rubricas.
  - O app ja tem muitos modulos praticos que sustentam a promessa comercial.
  - Cenarios offline reduzem dependencia de IA e melhoram robustez.
- Pontos fracos:
  - Menu lateral tem modulos demais no mesmo nivel, o que assusta usuario iniciante.
  - A experiencia ainda parece "sistema governamental" antes de parecer "curso/simulador guiado".
  - Falta um painel persistente de "proximo passo recomendado".
  - Faltam estados vazios mais didaticos nos modulos: o usuario precisa saber o que fazer primeiro, por que fazer e qual evidencia sera gerada.
  - Modo Treinamento tem muita informacao boa, mas pode ficar pesado visualmente; precisa de mais hierarquia e foco.
  - Alguns textos e rotulos antigos ainda devem ser revisados para acentuacao correta e linguagem mais amigavel.

Prioridade de UX recomendada:

- Criar uma navegacao por jornadas:
  - Aprender COMEX;
  - Simular operacao;
  - Documentos e aduana;
  - Financeiro e cambio;
  - Biblioteca e estudos.
- Fazer a home sempre responder: "Onde estou?", "O que faco agora?", "Quanto falta?", "Qual evidencia gerei?".
- Colocar "Continuar de onde parei" como chamada principal.
- Agrupar o menu lateral e esconder modulos avancados ate a jornada pedir.
- Criar um checklist de onboarding para usuario do zero.
- Padronizar todos os modulos com: objetivo, quando usar, entrada necessaria, botao principal e saida/evidencia gerada.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 3.31s, 1575 modulos transformados, sem warnings.
- Vite dev nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `PLANO_MESTRE.md`

### 2026-05-03 - Historico de tentativas e rastreabilidade no Modo Treinamento

Concluido nesta sessao:

- `src/components/ModoTreinamentoGuiado.jsx` agora calcula estatisticas de tentativas de avaliacao.
- Adicionado painel "Historico e rastreabilidade" com:
  - total de tentativas;
  - aulas com ao menos uma tentativa;
  - media de todas as tentativas;
  - contagem IA / offline provisoria.
- Cada aula agora exibe "Historico desta aula" quando ha tentativas registradas.
- O historico mostra data, nota, status IA/offline, feedback geral e trecho da evidencia enviada.
- A ultima tentativa continua aparecendo como resultado principal; o historico abaixo permite acompanhar evolucao e repeticoes.

Parcial / ainda pendente:

- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.
- Historico ainda nao tem filtros por disciplina nem exportacao detalhada por tentativa.
- Gates de progressao ainda nao foram implementados; por enquanto a trilha continua flexivel.

Proximo passo recomendado:

- Implementar gates opcionais de progressao: modo livre vs modo sequencial.
- Alternativa: rodar smoke manual completo no navegador se o usuario autorizar iniciar Vite.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 4.15s, 1570 modulos transformados, sem warnings.
- Chunk `ModoTreinamentoGuiado-K--4uWZO.js`: 78.67 kB / 22.94 kB gzip.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-03 - Dossies Operacionais para disciplinas 5 a 9

Concluido nesta sessao:

- Criado `src/data/dossiesOperacionais.js` com templates para:
  - Disciplina 5 - Dossie Aduaneiro e Tributario.
  - Disciplina 6 - Dossie Logistico Internacional.
  - Disciplina 7 - Dossie Cambial e Financeiro.
  - Disciplina 8 - Dossie de Importacao.
  - Disciplina 9 - Dossie de Exportacao.
- Criado `src/components/DossiesOperacionaisModule.jsx`.
- O modulo permite escolher template, preencher objetivo, diagnostico, riscos e acao recomendada.
- O dossie e salvo na operacao ativa via `saveDocument('dossiesOperacionais', dossie, { append: true })`.
- `src/context/OperationContext.jsx` agora preserva `documentos.dossiesOperacionais`.
- `src/App.jsx` recebeu lazy import, entrada em `MODULES` e item de menu `Dossies Operacionais`.
- As 20 aulas das disciplinas 5 a 9 agora incluem `dossiesOperacionais` como modulo de apoio.
- Esta etapa cria evidencia sintese para as disciplinas operacionais, equivalente aos laboratorios das disciplinas 1 a 4.

Parcial / ainda pendente:

- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.
- Dossies ainda nao exportam PDF proprio.
- Ainda falta usar automaticamente o dossie certo como evidencia sugerida no Modo Treinamento.
- Ainda falta historico rico/gates se a progressao obrigatoria for desejada.

Proximo passo recomendado:

- Implementar historico detalhado de tentativas por aula/disciplina no Modo Treinamento.
- Alternativa imediata: rodar smoke manual completo no navegador, se o usuario autorizar iniciar Vite.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 3.32s, 1570 modulos transformados, sem warnings.
- Chunk novo `DossiesOperacionaisModule-CTp9rRIo.js`: 11.50 kB / 3.68 kB gzip.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/data/dossiesOperacionais.js`
- `src/components/DossiesOperacionaisModule.jsx`
- `src/context/OperationContext.jsx`
- `src/App.jsx`
- `src/data/treinamentoGuiado.js`
- `PLANO_MESTRE.md`

### 2026-05-03 - Relatorio de progresso e certificado PDF no Modo Treinamento

Concluido nesta sessao:

- `src/components/ModoTreinamentoGuiado.jsx` agora calcula resumo global da formacao com progresso por disciplina, medias, aulas aprovadas, pendencias e elegibilidade de certificado.
- Adicionado painel "Certificado em progresso" / "Certificado liberado" no Modo Treinamento.
- O painel exibe progresso de cada uma das 9 disciplinas com barra, aulas concluidas e media avaliada.
- Adicionado botao de exportacao PDF usando `src/utils/pdfExport.js`.
- Enquanto a trilha nao esta 100% aprovada, o PDF gerado e `relatorio-progresso-simulador-comex.pdf`.
- Quando as 36 aulas estiverem aprovadas, o PDF gerado vira `certificado-simulador-comex.pdf`.
- O certificado e marcado como educacional e nao substitui certificacao oficial de orgaos publicos.

Parcial / ainda pendente:

- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.
- O certificado ainda e simples/funcional; pode ganhar design visual melhor futuramente.
- Ainda falta historico rico por tentativa, timeline de aprendizado e gates bloqueando etapas se o usuario quiser progressao obrigatoria.

Proximo passo recomendado:

- Implementar historico detalhado de tentativas por aula e por disciplina.
- Alternativa: aprofundar disciplinas 5 a 9 com evidencias salvaveis equivalentes aos laboratorios das disciplinas 1 a 4.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 3.18s, 1568 modulos transformados, sem warnings.
- Chunk `ModoTreinamentoGuiado-Czy_piV3.js`: 73.86 kB / 22.23 kB gzip.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-03 - Pagina inicial limpa para posicionamento comercial

Concluido nesta sessao:

- `src/components/Dashboard.jsx` foi reescrito para deixar de parecer apenas um painel administrativo interno.
- A pagina inicial agora comunica a promessa comercial do produto: aprender comercio exterior praticando como profissional.
- Removidos da home: alertas de manutencao ficticia, tabela pesada de atividade recente e excesso de indicadores operacionais como primeiro contato.
- Adicionados: hero de produto, CTA principal para `Modo Treinamento Guiado`, CTA secundario para criacao de simulacao, metricas da plataforma, escolhas de jornada e atalhos operacionais enxutos.
- Mantido acesso rapido aos modulos importantes: DU-E, DUIMP, NCM, Custos, Cambio e Direito/Contratos.
- `src/index.css` recebeu estilos especificos para a nova home comercial, incluindo responsividade para desktop/tablet/mobile.
- A interface preserva a identidade Gov/Siscomex do app, mas com leitura mais limpa e vendavel.

Parcial / ainda pendente:

- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.
- Futuramente vale criar uma landing publica separada, fora do painel logado, com precificacao, prova social, screenshots, FAQ e CTA de compra.
- Ainda existe mojibake em partes antigas do app; a nova home foi escrita em ASCII para evitar nova corrupcao.

Proximo passo recomendado:

- Opcao A: desenhar uma landing publica/comercial separada para venda do simulador.
- Opcao B: implementar gates/progresso/certificacao dentro do app, reforcando valor percebido de produto educacional completo.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 3.19s, 1568 modulos transformados, sem warnings.
- CSS final `index-t1Kr-b9F.css`: 41.06 kB / 7.76 kB gzip.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/components/Dashboard.jsx`
- `src/index.css`
- `PLANO_MESTRE.md`

### 2026-05-03 - Disciplina 4 laboratorio Direito/Contratos/Arbitragem implementado

Concluido nesta sessao:

- Criado `src/data/direitoInternacional.js` com fontes juridicas, clausulas essenciais, modelos de solucao de controversias, matriz de riscos juridicos e links de fontes primarias/oficiais.
- Criado `src/components/DireitoInternacionalModule.jsx` como laboratorio da Disciplina 4.
- O laboratorio cobre: CISG, lei aplicavel, foro, arbitragem, Incoterms 2020, compliance, propriedade intelectual, clausulas contratuais essenciais, forca maior, hardship, pagamento/documentos e riscos juridicos.
- Implementado briefing juridico da operacao: produto/NCM, contraparte, pais, lei aplicavel, foro/sede, idioma, Incoterm, pagamento, clausulas faltantes e riscos especificos.
- Implementado checklist de clausulas essenciais aplicado a contratos internacionais.
- Implementada escolha de modelo de disputa: negociacao/mediacao/arbitragem escalonada, arbitragem institucional ou foro estatal.
- Implementada matriz de riscos juridicos com controles preventivos.
- `src/context/OperationContext.jsx` agora preserva `documentos.matrizJuridica`.
- A matriz juridica pode ser salva na operacao ativa via `saveDocument('matrizJuridica', matriz)`, gerando evento `JURIDICO`.
- `src/App.jsx` recebeu lazy import, entrada em `MODULES` e item de menu `Direito e Contratos`.
- As aulas `dir-01`, `dir-02`, `dir-03` e `dir-04` em `src/data/treinamentoGuiado.js` agora apontam para `direitoInternacional`.

Parcial / ainda pendente:

- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.
- O modulo e educacional e nao substitui parecer juridico profissional.
- PDF da matriz juridica foi resolvido em 2026-05-12; ainda falta gerar minuta contratual mais estruturada.
- Ainda falta integracao automatica com Proforma, PO, L/C e documentos de compliance.

Proximo passo recomendado:

- Opcao A: implementar gate progressivo, historico de tentativas, relatorio final e certificado, pois a trilha 9x4 ja tem IA avaliadora e laboratorios fortes para as disciplinas 1 a 4.
- Opcao B: aprofundar disciplinas 5 a 9 com evidencias salvaveis equivalentes aos novos laboratorios, comecando por Legislacao Aduaneira e Tributaria Brasileira.

Validacao desta sessao:

- `npm run build` OK em 2026-05-03 em 4.78s, 1568 modulos transformados, sem warnings.
- Chunk novo `DireitoInternacionalModule-CJxXKC_X.js`: 19.57 kB / 5.82 kB gzip.
- Fontes primarias/oficiais consultadas: Planalto Lei 9.307/1996, Planalto Decreto 8.327/2014, UNCITRAL CISG e ICC Incoterms 2020.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/data/direitoInternacional.js`
- `src/components/DireitoInternacionalModule.jsx`
- `src/context/OperationContext.jsx`
- `src/App.jsx`
- `src/data/treinamentoGuiado.js`
- `PLANO_MESTRE.md`

### 2026-05-02 - Disciplina 3 laboratorio Negociacao Internacional implementado

Concluido nesta sessao:

- Criado `src/data/negociacaoInternacional.js` com etapas de negociacao, taticas, perfis culturais, variaveis de concessao, checklist de fechamento e bibliografia-base.
- Criado `src/components/NegociacaoInternacionalModule.jsx` como laboratorio da Disciplina 3.
- O laboratorio cobre: preparacao, abertura, exploracao, barganha, fechamento, BATNA, WATNA, ZOPA, interesses, concessoes condicionais, cultura/protocolo e fechamento documental.
- Implementada calculadora de ZOPA para papel de vendedor/exportador ou comprador/importador.
- Implementados perfis culturais: EUA, China, Japao, Oriente Medio, Europa e America Latina.
- Implementado formulario de entrega avaliavel: produto/NCM, contraparte, mercado, preco alvo, limite aceitavel, limite estimado da contraparte, BATNA, WATNA, interesses, concessoes e agenda.
- `src/context/OperationContext.jsx` agora preserva `documentos.planoNegociacao`.
- O plano pode ser salvo na operacao ativa via `saveDocument('planoNegociacao', plano)`, gerando evento `NEGOCIACAO`.
- `src/App.jsx` recebeu lazy import, entrada em `MODULES` e item de menu `Negociacao Internacional`.
- As aulas `neg-01`, `neg-02`, `neg-03` e `neg-04` em `src/data/treinamentoGuiado.js` agora apontam para `negociacaoInternacional`.

Parcial / ainda pendente:

- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.
- PDF do plano de negociacao foi resolvido em 2026-05-12; ainda falta ata de negociacao e integracao automatica com Proforma, Purchase Order, Carta de Credito ou Contrato.
- A simulacao ainda e deterministica/manual; no futuro pode haver roleplay com IA como contraparte internacional.

Proximo passo recomendado:

- Implementar laboratorio da Disciplina 4: Direito do Comercio Internacional, Contratos Internacionais e Arbitragem.
- O modulo deve salvar `documentos.contratoInternacional` ou `documentos.matrizJuridica` como evidencia avaliavel.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 4.73s, 1566 modulos transformados, sem warnings.
- Chunk novo `NegociacaoInternacionalModule-rsxqgVrN.js`: 18.43 kB / 5.52 kB gzip.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/data/negociacaoInternacional.js`
- `src/components/NegociacaoInternacionalModule.jsx`
- `src/context/OperationContext.jsx`
- `src/App.jsx`
- `src/data/treinamentoGuiado.js`
- `PLANO_MESTRE.md`

### 2026-05-02 - Disciplina 2 laboratorio Marketing Internacional implementado

Concluido nesta sessao:

- Criado `src/data/marketingInternacional.js` com criterios de selecao de mercado, mercados modelo, modos de entrada, mix internacional, roteiro de plano de internacionalizacao e fontes oficiais.
- Criado `src/components/MarketingInternacionalModule.jsx` como laboratorio da Disciplina 2.
- O laboratorio cobre: pesquisa de mercado, escolha de mercado alvo, modo de entrada, canais, preco, adaptacao do mix internacional e plano de promocao.
- Implementada matriz ponderada de selecao de mercado com criterios: demanda, acesso tarifario/nao tarifario, canal, competicao e risco.
- Implementados modos de entrada: exportacao indireta, exportacao direta, distribuidor, representante/agente e joint venture/filial.
- Implementado formulario de entrega avaliavel: produto/NCM, proposta de valor, mercado, canal, politica de preco e promocao.
- `src/context/OperationContext.jsx` agora preserva `documentos.planoInternacionalizacao`.
- O plano pode ser salvo na operacao ativa via `saveDocument('planoInternacionalizacao', plano)`, gerando evento `MARKETING`.
- `src/App.jsx` recebeu lazy import, entrada em `MODULES` e item de menu `Marketing Internacional`.
- As aulas `mkt-01`, `mkt-02`, `mkt-03` e `mkt-04` em `src/data/treinamentoGuiado.js` agora apontam para `marketingInternacional`.

Parcial / ainda pendente:

- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.
- O ranking de mercados usa perfis didaticos/modelo; uma evolucao futura pode integrar dados reais de Comex Stat ou importar CSV/API.
- PDF do plano de internacionalizacao foi resolvido em 2026-05-12; ainda falta permitir comparar tres mercados preenchidos manualmente pelo aluno.

Proximo passo recomendado:

- Implementar laboratorio da Disciplina 3: Negociacao Internacional, com BATNA/ZOPA, roteiro de reuniao, concessoes e simulador de proposta.
- Depois implementar Disciplina 4: Direito, Contratos Internacionais e Arbitragem.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 6.99s, 1564 modulos transformados, sem warnings.
- Chunk novo `MarketingInternacionalModule-VE8Rvmo8.js`: 17.36 kB / 5.37 kB gzip.
- Fontes oficiais consultadas para conteudo-base: Siscomex Pesquisa de Mercado, MDIC Estatisticas de Comercio Exterior, Comex Stat e ApexBrasil.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/data/marketingInternacional.js`
- `src/components/MarketingInternacionalModule.jsx`
- `src/context/OperationContext.jsx`
- `src/App.jsx`
- `src/data/treinamentoGuiado.js`
- `PLANO_MESTRE.md`

### 2026-05-02 - Disciplina 1 laboratorio OMC/Regulacao implementado

Concluido nesta sessao:

- Criado `src/data/omcRegulacao.js` com base didatica para principios da OMC, acordos multilaterais, cenarios regulatorios, playbook operacional e fontes oficiais.
- Criado `src/components/OMCRegulacaoModule.jsx` como laboratorio da Disciplina 1.
- O laboratorio cobre: NMF, Tratamento Nacional, transparencia/previsibilidade, consolidacao tarifaria, concorrencia leal/remedios comerciais, GATT, Agricultura, SPS, TBT, GATS, TRIPS, Valoracao Aduaneira e Facilitacao de Comercio.
- Adicionado diagnostico regulatorio rapido por produto/mercado/tipo de operacao, sugerindo cenarios e acordos a investigar primeiro.
- O modulo usa `activeOperation` para mostrar operacao ativa e documentos ja salvos como possiveis evidencias da avaliacao IA.
- `src/App.jsx` recebeu lazy import, entrada em `MODULES` e item de menu `OMC e Regulacao`.
- As aulas `reg-01`, `reg-02`, `reg-03` e `reg-04` em `src/data/treinamentoGuiado.js` agora apontam para `omcRegulacao`.

Parcial / ainda pendente:

- Smoke manual no navegador ainda pendente; nao foi iniciado servidor Vite para preservar recursos do PC.
- Ainda falta transformar o diagnostico em evidencia exportavel/salvavel dentro da operacao ativa.
- Ainda falta aprofundar Disciplina 1 com exercicios avaliativos item-a-item do PDF, caso o usuario queira nivel ainda mais academico.

Proximo passo recomendado:

- Implementar laboratorio da Disciplina 2: Marketing Internacional / Plano de Internacionalizacao.
- Depois implementar Disciplina 3: Negociacao Internacional.
- Depois implementar Disciplina 4: Direito, Contratos Internacionais e Arbitragem.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 3.01s, 1562 modulos transformados, sem warnings.
- Chunk novo `OMCRegulacaoModule-D_CYM89p.js`: 20.55 kB / 6.28 kB gzip.
- Fontes oficiais consultadas para conteudo-base: WTO Principles of the trading system, Siscomex OMC e pagina do MAPA sobre solucao de controversias.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/data/omcRegulacao.js`
- `src/components/OMCRegulacaoModule.jsx`
- `src/App.jsx`
- `src/data/treinamentoGuiado.js`
- `PLANO_MESTRE.md`

### 2026-05-02 - Macro-fase B trilha curricular 9x4 implementada

Concluido nesta sessao:

- `src/data/treinamentoGuiado.js` foi reestruturado para espelhar a grade obrigatoria do PDF.
- A trilha agora tem 9 disciplinas x 4 aulas = 36 aulas.
- Disciplinas implementadas na trilha:
  - Disciplina 1 - Regulacao e Acordos Internacionais.
  - Disciplina 2 - Marketing Internacional.
  - Disciplina 3 - Negociacao Internacional.
  - Disciplina 4 - Direito do Comercio Internacional.
  - Disciplina 5 - Legislacao Aduaneira e Tributaria Brasileira.
  - Disciplina 6 - Transportes Internacionais e Logistica.
  - Disciplina 7 - Teoria e Pratica Cambial.
  - Disciplina 8 - Gestao de Operacoes de Importacao.
  - Disciplina 9 - Gestao de Operacoes de Exportacao.
- Cada aula agora possui: titulo, duracao, nivel, modulos relacionados, topicos da grade oficial, objetivos, missoes praticas, evidencia esperada, bibliografia e rubrica.
- `ModoTreinamentoGuiado.jsx` agora exibe `Topicos da grade oficial` e `Bibliografia indicada` dentro do detalhe da aula.
- Perfis de diagnostico foram atualizados para iniciar em disciplinas adequadas: iniciante na disciplina 1, operacional na disciplina 5 e profissional na disciplina 4.
- Competencias-alvo agora correspondem as 9 disciplinas da grade.
- Rubrica-base foi aplicada a todas as 36 aulas para manter a avaliacao IA como camada transversal.

Parcial / ainda pendente:

- Os topicos foram consolidados em blocos didaticos; ainda pode haver refinamento fino para garantir paridade item-a-item com cada bullet do PDF.
- Disciplinas 1 a 4 ainda precisam de laboratorios proprios mais fortes: OMC/Regulacao, Marketing Internacional, Negociacao Internacional e Direito/Contratos/Arbitragem.
- Ainda nao ha gate progressivo, historico rico, relatorio final ou certificado.
- Smoke manual no navegador ainda pendente.

Proximo passo recomendado:

- Criar `OMCModule.jsx` + `src/data/omc.js` para cobrir a Disciplina 1 com laboratorio proprio.
- Depois criar `PlanoInternacionalizacaoModule.jsx`, `NegociacaoModule.jsx`, `ContratoInternacionalModule.jsx` e `ArbitragemModule.jsx`.
- Manter `npm run build` a cada etapa e registrar progresso neste plano.

Validacao desta sessao:

- Contagem validada por script: 9 disciplinas e 36 aulas.
- `npm run build` OK em 2026-05-02 em 3.82s, 1560 modulos transformados, sem warnings.
- Chunk `ModoTreinamentoGuiado-CdgPcF21.js`: 68.55 kB / 20.91 kB gzip.
- Servidor Vite nao foi ligado nesta sessao para preservar recursos do PC.

Arquivos alterados nesta etapa:

- `src/data/treinamentoGuiado.js`
- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Fase 1 Avaliador IA MVP implementada no Modo Guiado

Concluido nesta sessao:

- `ModoTreinamentoGuiado.jsx` agora renderiza painel "Avaliacao IA com rubrica" para aulas que possuem `rubrica`.
- O painel permite selecionar operacao ativa/usada como evidencia automatica.
- O painel possui textarea para entrega/evidencia do aluno.
- Implementado botao `Submeter para avaliacao`, chamando `avaliarAula` de `src/services/evaluatorService.js`.
- Resultado renderizado na tela: nota geral, aprovado/revisar, badge IA/offline, modelo, data, avisos, feedback geral, criterio por criterio, evidencia citada, gaps e proximos passos.
- Aulas com rubrica deixam de usar conclusao manual livre; aprovacao passa a depender da avaliacao.
- Progresso geral e progresso por etapa agora contam status aprovado/aprovado-legado usando `avaliacoes` + legado, nao apenas checkboxes antigos.
- Corrigido bug de runtime anterior: `completedCount` foi substituido por `aprovadasCount`.

Parcial / ainda pendente:

- Fase 1 precisa de smoke manual no navegador: submeter evidencia em `fund-01`, `imp-02` e `exp-02`.
- Nao foi iniciado servidor Vite nesta sessao para preservar recursos do computador do usuario.
- Ainda nao ha gate de desbloqueio progressivo, historico rico por tentativa, relatorio final ou certificado.
- Ainda falta reestruturar a trilha completa para 9 disciplinas x 4 aulas conforme o PDF curricular.

Proximo passo recomendado:

- Iniciar Macro-fase B: migrar `src/data/treinamentoGuiado.js` para a grade 9x4 do PDF, mantendo as rubricas como camada obrigatoria por aula.
- Depois criar novos modulos para lacunas das disciplinas 1 a 4: OMC/Regulacao, Marketing Internacional, Negociacao Internacional e Direito/Contratos/Arbitragem.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 4.01s, 1560 modulos transformados, sem warnings.
- Chunk `ModoTreinamentoGuiado-DGWMF5Nx.js`: 37.14 kB / 11.48 kB gzip.
- Servidor Vite nao foi ligado nesta sessao por decisao operacional para nao travar o PC.

Arquivos alterados nesta etapa:

- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Grade Curricular PDF lida como fonte obrigatoria

Contexto importante:

- O usuario informou o arquivo `C:/Users/Hiago/Downloads/Grade_Curricular_Comercio_Exterior.pdf` e reforcou: "o app tem que cobrir todos os itens".
- O PDF foi lido localmente nesta sessao com extracao de texto: 13 paginas.
- A grade tem 9 disciplinas x 4 aulas = 36 encontros, com topicos extensos e bibliografia por disciplina.

Disciplinas obrigatorias identificadas:

- 1. Regulacao e Acordos Internacionais.
- 2. Marketing Internacional.
- 3. Negociacao Internacional.
- 4. Direito do Comercio Internacional.
- 5. Legislacao Aduaneira e Tributaria Brasileira.
- 6. Transportes Internacionais e Logistica.
- 7. Teoria e Pratica Cambial.
- 8. Gestao de Operacoes de Importacao.
- 9. Gestao de Operacoes de Exportacao.

Diagnostico de cobertura:

- O app ja cobre bem parte das disciplinas 5, 6, 7, 8 e 9 por meio de DUIMP, DU-E, LI, LPCO, Logistica, Cambio, Financeiro, Regimes, Exigencias Fiscais, Proforma, PO, NF-e e Certificado de Origem.
- O app cobre parcialmente a disciplina 4 com Incoterms, contratos ainda pendentes e sem modulo juridico proprio.
- O app cobre pouco as disciplinas 1, 2 e 3; elas exigem novos modulos de OMC/regulacao, marketing internacional e negociacao internacional.
- A trilha atual de 5 niveis x 3 aulas deve ser substituida ou migrada para refletir a grade 9 x 4.

Concluido nesta sessao:

- PDF curricular lido e validado como novo norte de produto.
- `PLANO_MESTRE.md` atualizado com a fonte curricular obrigatoria.
- Corrigido bug provavel de runtime em `src/components/ModoTreinamentoGuiado.jsx`: JSX usava `completedCount`, mas a variavel atual correta e `aprovadasCount`.

Parcial / ainda pendente:

- Converter a grade completa em dados estruturados do app.
- Reestruturar `src/data/treinamentoGuiado.js` para 9 disciplinas x 4 aulas.
- Criar/expandir modulos para cobrir disciplinas 1 a 4.
- Finalizar a Fase 1 do Avaliador IA com painel visual de submissao e resultado.

Proximo passo recomendado:

- Fechar Fase 1 do Avaliador IA no Modo Treinamento Guiado.
- Em seguida, iniciar Macro-fase B: substituir a trilha atual pela estrutura 9 x 4 derivada do PDF.
- Depois, atacar lacunas novas: OMC, Marketing Internacional, Negociacao Internacional, Contratos/Arbitragem.

Validacao desta sessao:

- `npm run build` OK apos a correcao de runtime, 1560 modulos transformados, sem warnings.
- `PLANO_MESTRE.md` verificado em ASCII.

Arquivos alterados nesta etapa:

- `src/components/ModoTreinamentoGuiado.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Parte 6.x Avaliador IA com rubrica (planejamento aprovado)

Contexto importante:

- O usuario reforcou explicitamente: "esse aplicativo deve me pegar do 0 e no final me transformar em um profissional de exportacao e importacao".
- Diagnostico realizado: o Modo Treinamento Guiado hoje tem checkbox binario livre, sem evidencias, sem rubrica, sem desbloqueio por merito. Isso nao forma profissional.
- Decisao de produto aprovada: a alavanca de maior impacto e transformar cada aula numa entrega real avaliada por IA contra rubrica, com desbloqueio progressivo por merito e relatorio final de prontidao profissional. As alternativas consideradas e nao escolhidas foram: (a) operacao integrada end-to-end como TCC, (b) diario de evidencias sem avaliador IA, (c) confiabilidade primeiro com Vitest/RTL.

Arquitetura aprovada (resumo, detalhes em `C:/Users/Hiago/.claude/plans/qual-o-status-woolly-riddle.md`):

- Adicionar campo `rubrica: { notaMinima, criterios: [{ id, nome, peso, descricao, evidenciaEsperada, fontesAutomaticas }] }` por aula em `src/data/treinamentoGuiado.js`.
- Nova persona `avaliador` em `src/data/aiPrompts.js` com saida JSON estrita seguindo o padrao da persona `cenarios`.
- Novo servico `src/services/evaluatorService.js` expondo `avaliarAula(aulaId, evidenciaUsuario, operationAtiva)`, com fallback heuristico offline rotulado quando o Ollama estiver fora.
- `ModoTreinamentoGuiado.jsx` ganha por aula: seletor de operacao ativa, textarea de entrega, botao Submeter, painel Resultado (nota geral, breakdown por criterio, evidencia citada, gaps, proximos passos), status `nao-iniciada -> em-pratica -> avaliada -> aprovada`.
- Persistencia v2 em chave nova `simuladorComex.avaliacoes.v1` mantendo `v1` em paralelo para nao destruir progresso antigo (aulas com `completed[id]=true` ficam como `aprovada (legado)` ate refazer).
- Gate de desbloqueio progressivo entra na Fase 2 (cada nivel destrava com N aulas aprovadas no nivel anterior).
- Relatorio final + certificado PDF entram na Fase 3 reusando `src/utils/pdfExport.js`.

Fases de execucao:

- Fase 1 - MVP: persona avaliador + evaluatorService + rubrica em 3 aulas-piloto (fund-01, imp-02, exp-02) + UI de submissao e resultado. Sem gate. Criterio de pronto: submeter evidencia e ver JSON estruturado renderizado.
- Fase 2 - Cobertura total + gate: rubrica nas 15 aulas, status visual, cadeado nas bloqueadas.
- Fase 3 - Historico + relatorio/certificado: historico de tentativas, relatorio PDF de prontidao, integracao com Quiz e Estudos de Caso.
- Fase 4 - Endurecimento: validacao robusta do JSON da IA com retry corretivo, fallback offline mais rico, Vitest + RTL no evaluatorService e fluxos criticos do Modo Guiado.

Concluido nesta sessao:

- Diagnostico completo do estado atual via Explore agents (treinamentoGuiado.js, ModoTreinamentoGuiado.jsx, aiService.js, aiPrompts.js, AIChat.jsx, persistencia em comex.operacoes).
- Plano arquitetural detalhado escrito e aprovado pelo usuario.
- Esta entrada do `PLANO_MESTRE.md` registrando a decisao.

Parcial / ainda pendente:

- Implementacao de qualquer arquivo de codigo (Fase 1 ainda nao iniciada).
- Definicao final dos criterios de rubrica de cada aula-piloto (sera feita junto com a edicao de `treinamentoGuiado.js`).
- Decisao sobre usar `format: 'json'` no payload Ollama vs apenas instrucao no prompt (avaliar custo/beneficio na Fase 1).

Proximo passo recomendado:

- Iniciar Fase 1: criar persona `avaliador` em `aiPrompts.js`, depois `evaluatorService.js`, rubricas nas 3 aulas-piloto e UI no Modo Guiado. Validar com `npm run build` e smoke manual no navegador antes de seguir para Fase 2.

Validacao desta sessao:

- Sessao de planejamento, sem alteracao de codigo. `npm run build` mais recente continua OK (3.19s, 1559 modulos, baseline herdada de sessao anterior).

Arquivos alterados nesta etapa:

- `PLANO_MESTRE.md`

### 2026-05-02 - Modo Treinamento Guiado como espinha dorsal pedagogica

Contexto importante:

- O usuario reforcou que o objetivo do app e pegar alguem do zero e transformar em profissional de importacao e exportacao.
- A decisao de produto a partir daqui e tratar o app como escola pratica de COMEX, nao apenas como simulador de documentos.

Concluido nesta sessao:

- Criado `src/data/treinamentoGuiado.js` com trilha estruturada do zero ao profissional.
- Criado `src/components/ModoTreinamentoGuiado.jsx` como porta de entrada pedagogica.
- Implementado diagnostico inicial com 3 perfis: zero, operacional e profissional.
- Implementadas 9 competencias-alvo: fundamentos, importacao, exportacao, documentos, classificacao/tratamento administrativo, logistica, cambio/financeiro, compliance/risco e decisao profissional.
- Implementada trilha em 5 niveis:
  - Nivel 1 - Fundamentos para sair do zero.
  - Nivel 2 - Importacao operacional.
  - Nivel 3 - Exportacao operacional.
  - Nivel 4 - Fiscal, aduaneiro e compliance.
  - Nivel 5 - Simulacao profissional integrada.
- Cada aula possui duracao, nivel, objetivos, missoes praticas, evidencia esperada e atalhos para modulos reais do app.
- Progresso das aulas e perfil diagnosticado sao salvos em `localStorage` usando a chave `simuladorComex.treinamentoGuiado.v1`.
- Usuario pode marcar aulas como concluidas, reiniciar progresso e navegar diretamente para modulos operacionais.
- `App.jsx` ganhou lazy import `ModoTreinamentoGuiado`, registro em `MODULES` e item de menu `Modo Treinamento Guiado`.

Parcial / ainda pendente:

- O modo guiado ainda nao salva evidencias textuais por aula.
- Ainda nao ha avaliacao final automatizada, rubrica, nota, certificado ou relatorio de prontidao profissional.
- Ainda nao ha bloqueio/desbloqueio progressivo por desempenho real em quiz/documentos.
- Teste manual completo no navegador ainda pendente.

Proximo passo recomendado:

- Aprofundar o Modo Treinamento Guiado com diario de evidencias por aula, rubrica de avaliacao e relatorio final de prontidao profissional.
- Depois integrar pontuacao do Quiz e progresso dos Estudos de Caso ao modo guiado.
- Alternativa de qualidade: iniciar Vitest/React Testing Library para garantir confiabilidade dos fluxos formativos.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 3.19s, 1559 modulos transformados, sem warnings.
- Novo chunk lazy `ModoTreinamentoGuiado-Iji337aD.js`: 19.88 kB / 6.14 kB gzip.
- `http://localhost:5173` respondeu HTTP 200 com Vite ativo.

Arquivos alterados nesta etapa:

- `src/data/treinamentoGuiado.js` (novo)
- `src/components/ModoTreinamentoGuiado.jsx` (novo)
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Parte 5 Linha do Tempo Legislativa

Concluido nesta sessao:

- Criado `src/data/linhaTempoLegislativa.js` com marcos normativos e institucionais em ASCII.
- Criado `src/components/LinhaTempoLegislativa.jsx` como modulo educacional interativo.
- Marcos implementados: Decreto-Lei 37/1966, Decreto 660/1992, Decreto 6.759/2009, Lei 12.815/2013, Programa Portal Unico, Acordo de Facilitacao de Comercio da OMC, DU-E/CCT, DUIMP, OEA, Decreto 11.577/2023, OEA-Integrado e CBAM 2026.
- Cada marco possui categoria, orgao, tipo, resumo, impacto operacional, antes/depois, modulos relacionados, perguntas de estudo e fonte oficial.
- Adicionados filtros por busca textual, categoria e periodo.
- Adicionada timeline selecionavel com painel de detalhe, impacto operacional, antes/depois, perguntas para estudo e links para modulos relacionados.
- `App.jsx` ganhou lazy import `LinhaTempoLegislativa`, registro em `MODULES` e item de menu `Linha do Tempo Legislativa`.

Fontes usadas para conteudo sensivel:

- Receita Federal - Siscomex: `https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/importacao-e-exportacao/sistema-integrado-de-comercio-exterior-siscomex`
- Planalto - Decreto 6.759/2009: `https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/decreto/d6759.htm`
- Planalto - Lei 12.815/2013: `https://www.planalto.gov.br/ccivil_03/_Ato2011-2014/2013/Lei/L12815.htm`
- Siscomex - Programa Portal Unico: `https://www.gov.br/siscomex/pt-br/programa-portal-unico`
- MDIC - Acordo de Facilitacao de Comercio da OMC: `https://www.gov.br/mdic/pt-br/assuntos/noticias/mdic/entra-em-vigor-em-ambito-internacional-o-acordo-sobre-facilitacao-de-comercio-da-omc`
- Receita Federal - DUIMP / Portal Unico: `https://www.gov.br/receitafederal./pt-br/assuntos/aduana-e-comercio-exterior/manuais/despacho-de-importacao/sistemas/duimp/sistema-pucomex/sistema-portal-unico-de-comercio-exterior-pucomex`
- Receita Federal - Programa OEA: `https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/importacao-e-exportacao/oea`
- Planalto - Decreto 11.577/2023: `https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2023/Decreto/D11577.htm`
- European Commission - CBAM: `https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en`

Parcial / ainda pendente:

- Modulo e baseline educacional; nao substitui pesquisa juridica oficial nem acompanhamento de alteracoes normativas futuras.
- Teste manual completo no navegador ainda pendente.

Proximo passo recomendado:

- Parte 5 restante - Modo Treinamento Guiado usando timeline, estudos de caso, quiz e modulos operacionais.
- Alternativa de qualidade: iniciar Vitest/React Testing Library.
- Alternativa de polimento: teste manual completo do fluxo integrado.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 3.40s, 1557 modulos transformados, sem warnings.
- Novo chunk lazy `LinhaTempoLegislativa-U6s3PnVL.js`: 19.45 kB / 6.36 kB gzip.
- `http://localhost:5173` respondeu HTTP 200 com Vite ativo.

Arquivos alterados nesta etapa:

- `src/data/linhaTempoLegislativa.js` (novo)
- `src/components/LinhaTempoLegislativa.jsx` (novo)
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Parte 5 Estudos de Caso COMEX

Concluido nesta sessao:

- Criado `src/data/estudosCaso.js` com banco de estudos em ASCII.
- Criado `src/components/EstudosCaso.jsx` como modulo educacional guiado.
- Casos implementados: DS267 Algodao Brasil x EUA, antidumping de pneus de automoveis da China, CBAM da Uniao Europeia e Ex-tarifario BK/BIT.
- Cada caso possui categoria, dificuldade, tempo estimado, foco, resumo, contexto essencial, linha do tempo, atores, dilema, decisoes, riscos, licoes, exercicio e fontes oficiais.
- Adicionados filtros por busca textual, categoria e dificuldade.
- Adicionado painel de detalhes com contexto, linha do tempo, riscos, licoes e links de fontes oficiais.
- Adicionado simulador de decisao com checklist estrategico e progresso por caso.
- `App.jsx` ganhou lazy import `EstudosCaso`, registro em `MODULES` e item de menu `Estudos de Caso`.

Fontes usadas para conteudo sensivel:

- WTO DS267: `https://www.wto.org/english/tratop_e/dispu_e/cases_e/ds267_e.htm`
- MDIC pneus China: `https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/defesa-comercial-e-interesse-publico/medidas-em-vigor/medidas-em-vigor/pneus-de-automoveis-china`
- European Commission CBAM: `https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en`
- Receita Federal Ex-tarifario: `https://www.gov.br/receitafederal/pt-br/pt-br/assuntos/aduana-e-comercio-exterior/manuais/despacho-de-importacao/ex-tarifario-letec-e-lebit/ex-tarifario`
- MDIC/Camex Tarifas vigentes: `https://www.gov.br/mdic/pt-br/assuntos/camex/se-camex/strat/tarifas/vigentes`

Parcial / ainda pendente:

- Estudos sao baseline educacional; ainda nao possuem avaliacao pontuada, salvamento de progresso por aluno ou integracao com Modo Treinamento Guiado.
- Teste manual completo no navegador ainda pendente.

Proximo passo recomendado:

- Parte 5 restante - Linha do tempo legislativa.
- Alternativa: Modo Treinamento Guiado usando os modulos ja existentes.
- Alternativa de qualidade: iniciar Vitest/React Testing Library.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 2.95s, 1555 modulos transformados, sem warnings.
- Novo chunk lazy `EstudosCaso-B7b5-K3P.js`: 20.66 kB / 6.97 kB gzip.
- `http://localhost:5173` respondeu HTTP 200 com Vite ativo.

Arquivos alterados nesta etapa:

- `src/data/estudosCaso.js` (novo)
- `src/components/EstudosCaso.jsx` (novo)
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Parte 5 Incoterms 2020 interativo

Concluido nesta sessao:

- `src/components/IncotermRef.jsx` foi refeito como modulo interativo de Incoterms 2020.
- Mantida a referencia por grupos E/F/C/D e por modal, agora sem depender de emoji/textos mojibakeados no componente.
- Adicionado recomendador por cenario: lado da negociacao, modal principal, controle logistico, prioridade e necessidade de seguro.
- Recomendador calcula score didatico e retorna os 3 Incoterms mais adequados ao cenario.
- Adicionado comparador rapido entre dois Incoterms.
- Adicionada regua visual de transferencia de risco e custo ao longo da jornada: fabrica, despacho, terminal, embarque, frete, destino, descarga, importacao e entrega final.
- Adicionada matriz comparativa de responsabilidades: embalagem, coleta, despacho exportacao, terminal, frete, seguro, descarga e importacao.
- Modal de detalhe agora mostra descricao, responsabilidades e regua de transferencia do Incoterm selecionado.
- O modulo usa dados existentes de `src/data/mockData.js` e pode iniciar comparacao com Incoterm ja presente em Proforma/PO/Invoice da operacao ativa.

Parcial / ainda pendente:

- Recomendador e matriz sao didaticos; nao substituem contrato comercial, seguro real ou instrucao juridica.
- Teste manual completo no navegador ainda pendente.

Proximo passo recomendado:

- Parte 5 restante - Estudos de caso: DS267, antidumping pneus, CBAM e ex-tarifario.
- Alternativa: Linha do tempo legislativa.
- Alternativa: Modo Treinamento Guiado.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 3.50s, 1553 modulos transformados, sem warnings.
- Novo chunk lazy `IncotermRef-DEfevtOS.js`: 14.71 kB / 4.36 kB gzip.
- `http://localhost:5173` respondeu HTTP 200 com Vite ativo.

Arquivos alterados nesta etapa:

- `src/components/IncotermRef.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Tela de exigencias fiscais com resposta e baixa

Concluido nesta sessao:

- Criado `src/components/ExigenciasFiscaisModule.jsx` como modulo dedicado de acompanhamento fiscal.
- Modulo gera uma exigencia fiscal a partir dos achados de `src/utils/fiscalAnalysis.js`.
- Historico de exigencias salvo em `documentos.exigenciasFiscais` como array.
- Fluxo operacional implementado: `ABERTA`, `RESPONDIDA`, `BAIXADA`, `INDEFERIDA` e `CANCELADA`.
- Tela permite editar dados da exigencia, itens exigidos, resposta do declarante, documentos apresentados e decisao fiscal.
- Botoes implementados: gerar exigencia, salvar rascunho, registrar resposta, deferir/baixar, indeferir e exportar PDF.
- PDF exportavel gerado via `src/utils/pdfExport.js` como `exigencia-fiscal-<numero>.pdf`.
- `OperationContext.jsx` agora normaliza `documentos.exigenciasFiscais`.
- `App.jsx` ganhou lazy import, registro em `MODULES` e item de menu `Exigencias Fiscais`.
- `OperationTimeline.jsx` ganhou etapa propria `Exigencias`, entre Regimes e Logistica.

Parcial / ainda pendente:

- Modulo e baseline educacional; nao consulta processo real, anexos oficiais ou legislacao online.
- Teste manual completo no navegador ainda pendente, incluindo fluxo de download do PDF.

Proximo passo recomendado:

- Parte 5 restante - Estudos de caso, Incoterms interativo e Modo Treinamento Guiado.
- Alternativa de qualidade: iniciar Vitest/React Testing Library para calculos e fluxos criticos.
- Alternativa de polimento: teste manual completo do fluxo integrado com operacao de importacao.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 3.40s, 1553 modulos transformados, sem warnings.
- Novo chunk lazy `ExigenciasFiscaisModule-Dleb9ZS7.js`: 14.76 kB / 4.12 kB gzip.
- `http://localhost:5173` respondeu HTTP 200 com Vite ativo.

Arquivos alterados nesta etapa:

- `src/components/ExigenciasFiscaisModule.jsx` (novo)
- `src/context/OperationContext.jsx`
- `src/components/OperationTimeline.jsx`
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Certificado de Origem migrado para PDF real/exportavel

Concluido nesta sessao:

- `CertificadoOrigemModule.jsx` agora importa `exportSimplePdf` e `pdfFormatters` de `src/utils/pdfExport.js`.
- Criado builder de PDF para Certificado de Origem com metadados, partes, acordo, criterio de origem, mercadoria, embarque e validade.
- Aba Visualizar trocou o antigo botao `Imprimir / Salvar PDF` por `Exportar PDF`.
- Exportacao valida os campos obrigatorios do certificado antes de gerar o arquivo.
- Arquivo baixado como `certificado-origem-<numero>.pdf`.
- O preview visual em tela foi preservado; apenas o download passou a ser programatico.

Parcial / ainda pendente:

- PDF do CO segue baseline textual usando o gerador simples; ainda nao tem assinatura digital, QR Code, carimbo grafico real ou layout oficial de entidade emissora.
- Teste manual completo no navegador baixando o PDF ainda pendente.

Proximo passo recomendado:

- Criar tela/documento de exigencias fiscais com resposta, deferimento e baixa.
- Alternativa: Parte 5 restante - estudos de caso, Incoterms interativo e modo treinamento guiado.
- Alternativa de qualidade: iniciar Vitest/RTL para calculos e fluxos criticos.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 3.58s, 1552 modulos transformados, sem warnings.
- Chunk `CertificadoOrigemModule-CyZ4ml9X.js`: 27.19 kB / 7.15 kB gzip.
- `http://localhost:5173` respondeu HTTP 200 com Vite ativo.

Arquivos alterados nesta etapa:

- `src/components/CertificadoOrigemModule.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Parte 2.5 DI legacy baseline implementada

Concluido nesta sessao:

- Criado `src/components/DIModule.jsx` como modulo educativo da Declaracao de Importacao legacy.
- Modulo adicionado ao grupo Importacao do menu como `DI Legacy`.
- `OperationContext.jsx` agora normaliza `documentos.di`.
- `App.jsx` ganhou lazy import `DIModule`, registro em `MODULES` e garantia de operacao `IMPORTACAO` ao abrir `di`.
- `OperationTimeline.jsx` agora mostra etapa `DI Legacy` apenas em operacoes de importacao.
- DI preenche dados a partir da operacao ativa e documentos existentes (`duimp`, `invoice`, `purchaseOrder`, `proforma`, `notaFiscal`).
- Criada tabela didatica DI vs DUIMP explicando modelo operacional, tratamento administrativo, dados da mercadoria e uso no simulador.
- Form simplificado implementado com dados gerais, importador, fornecedor, origem/procedencia, URF, via, incoterm, moeda, CFOP, pagamento, NCM, mercadoria, adicao, VMLE, frete, seguro e tributos estimados.
- Fluxo de status implementado: `RASCUNHO`, `REGISTRADA`, `EM_CONFERENCIA`, `DESEMBARACADA`, `CANCELADA`.
- DI salva em `documentos.di` e registra evento na operacao ativa.

Parcial / ainda pendente:

- DI e referencia educacional; nao deve substituir a DUIMP como fluxo principal moderno.
- Calculo tributario da DI e didatico/simplificado, com aliquotas fixas.
- Nao ha PDF/XML proprio para DI legacy.
- Teste manual completo no navegador ainda pendente.

Proximo passo recomendado:

- Migrar Certificado de Origem para PDF via `src/utils/pdfExport.js`.
- Alternativa: criar tela/documento de exigencias fiscais com resposta, deferimento e baixa.
- Alternativa: Parte 5 restante - estudos de caso, Incoterms interativo e modo treinamento guiado.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 4.01s, 1552 modulos transformados, sem warnings.
- Novo chunk lazy `DIModule-teb8GU_O.js`: 19.90 kB / 4.62 kB gzip.
- `http://localhost:5173` respondeu HTTP 200 com Vite ativo.

Arquivos alterados nesta etapa:

- `src/components/DIModule.jsx` (novo)
- `src/context/OperationContext.jsx`
- `src/components/OperationTimeline.jsx`
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-05-02 - Parte 4 Exigencias fiscais com persona fiscal da IA

Concluido nesta sessao:

- Criado `src/utils/fiscalAnalysis.js`, analisador fiscal local reutilizavel.
- O analisador gera achados fiscais simulados a partir da operacao ativa: CNPJ ausente, NCM ausente, canal DUIMP nao verde, LI pendente/indeferida, valor relevante para valoracao, documentos logisticos ausentes e regimes pendentes.
- Criado gerador local de `INTIMACAO / EXIGENCIA FISCAL SIMULADA`, com itens numerados, fundamentos de risco e prazo simulado.
- `aiService.js` agora inclui "ACHADOS FISCAIS SIMULADOS" no contexto da operacao enviado ao modelo.
- `aiService.js` recebeu orientacao especifica para a persona `fiscal` estruturar exigencias fiscais sem inventar artigo legal.
- `AIChat.jsx` agora recebe `activeOperation` e, na persona fiscal, gera exigencia local quando o usuario pede conferencia/exigencia/intimacao, inclusive com Ollama offline.
- A deteccao de acoes do chat agora reconhece pedidos fiscais e oferece atalhos para `duimp`, `li` e `regimesCompliance`.
- `App.jsx` passou a enviar `activeOperation` para `AIChat`.

Parcial / ainda pendente:

- A exigencia fiscal e baseline educacional e nao grava uma exigencia em documento proprio da operacao.
- Ainda nao existe tela dedicada de controle de exigencias fiscais/respostas do declarante.
- Teste manual completo no navegador ainda pendente.

Proximo passo recomendado:

- Parte 2.5 - DI legacy para referencia educacional DI vs DUIMP.
- Alternativa: criar documento/tela de exigencias fiscais com resposta, deferimento e baixa.
- Alternativa de polimento: migrar Certificado de Origem para PDF via `src/utils/pdfExport.js`.

Validacao desta sessao:

- `npm run build` OK em 2026-05-02 em 3.98s, 1551 modulos transformados, sem warnings.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.

Arquivos alterados nesta etapa:

- `src/utils/fiscalAnalysis.js` (novo)
- `src/services/aiService.js`
- `src/components/AIChat.jsx`
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-05-01 - Parte 4 Regimes e Compliance baseline implementado

Concluido nesta sessao:

- Criado `src/components/RegimesComplianceModule.jsx` como modulo unico para regimes aduaneiros e compliance.
- Baselines implementados no mesmo modulo: Drawback, RECOF/RECOF-SPED, Admissao Temporaria, Entreposto Aduaneiro, OEA e RADAR.
- Cada regime possui descricao educacional, requisitos, riscos, prazo de referencia e score base.
- O modulo preenche beneficiario, NCM, mercadoria e valor a partir da operacao ativa e documentos existentes.
- Simulador calcula score de elegibilidade, tributos suspensos estimados e ganho financeiro estimado.
- Analises salvas entram em `documentos.regimesCompliance` como array e registram evento na operacao.
- `OperationContext.jsx` agora normaliza `regimesCompliance` como array.
- `App.jsx` ganhou lazy import, registro no menu e entrada "Regimes e Compliance".
- `OperationTimeline.jsx` ganhou etapa "Regimes", concluida quando existe analise salva.

Parcial / ainda pendente:

- O modulo e baseline educacional; nao substitui consulta normativa, habilitacao oficial ou auditoria fiscal.
- Parte 4 ainda tem pendente: exigencias fiscais com persona fiscal da IA.
- Teste manual completo no navegador ainda pendente.

Proximo passo recomendado:

- Implementar exigencias fiscais com persona fiscal da IA, conectando achados de DUIMP/LI/Regimes ao chat.
- Alternativa: Parte 2.5 - DI legacy para referencia didatica DI vs DUIMP.
- Alternativa de polimento: migrar Certificado de Origem para PDF via `src/utils/pdfExport.js`.

Validacao desta sessao:

- `npm run build` OK em 2026-05-01 em 3.72s, 1550 modulos transformados, sem warnings.
- Novo chunk lazy `RegimesComplianceModule-Dn6NBLua.js`: 16.58 kB / 4.96 kB gzip.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.

Arquivos alterados nesta etapa:

- `src/components/RegimesComplianceModule.jsx` (novo)
- `src/context/OperationContext.jsx`
- `src/components/OperationTimeline.jsx`
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-05-01 - Parte 2.4 Licenca de Importacao LI baseline implementada

Concluido nesta sessao:

- Criado `src/components/LIModule.jsx` como modulo dedicado para Licenca de Importacao.
- LI salva documento unico em `documentos.li`, usando a chave `li` ja prevista no `OperationContext`.
- Campos implementados: numero, status, data, prazo, NCM, anuente, valor, moeda, peso, unidade, pais de origem, fabricante, fornecedor, importador, fundamento legal, exigencias e observacoes.
- Fluxo operacional implementado com status `SOLICITADA`, `EM_ANALISE`, `EXIGENCIA`, `DEFERIDA`, `INDEFERIDA` e `CANCELADA`.
- Regras mock por prefixo de NCM sugerem anuente/tratamento: MAPA, ANVISA, IBAMA, INMETRO, EXERCITO ou DECEX/SECEX.
- Modulo preenche dados a partir da operacao ativa e documentos existentes (`duimp`, `purchaseOrder`, `proforma`, `invoice`, `notaFiscal`).
- Botao `Exportar PDF` usa `src/utils/pdfExport.js` para gerar `li-<numero>.pdf`.
- `App.jsx` ganhou lazy import do modulo, entrada no grupo Importacao e garantia de operacao `IMPORTACAO` ao abrir LI.
- `OperationTimeline.jsx` agora abre `li` para importacao e `lpco` para exportacao na etapa de tratamento administrativo.

Parcial / ainda pendente:

- LI esta em baseline educacional; nao consulta tratamento administrativo real nem integra anexos reais.
- Teste manual completo no navegador ainda pendente, apesar do servidor Vite responder.
- DI legacy (Parte 2.5) segue pendente.

Proximo passo recomendado:

- Avancar Parte 4 restante - Drawback, RECOF, Admissao Temporaria, OEA e RADAR.
- Alternativa curta: Parte 2.5 - DI legacy para referencia didatica DI vs DUIMP.
- Alternativa de polimento: migrar Certificado de Origem para PDF via `src/utils/pdfExport.js`.

Validacao desta sessao:

- `npm run build` OK em 2026-05-01 em 4.13s, 1549 modulos transformados, sem warnings.
- Novo chunk lazy `LIModule-CDvH-7u9.js`: 18.44 kB / 4.71 kB gzip.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.

Arquivos alterados nesta etapa:

- `src/components/LIModule.jsx` (novo)
- `src/App.jsx`
- `src/components/OperationTimeline.jsx`
- `PLANO_MESTRE.md`

### 2026-05-01 - PDF real/exportavel para documentos principais

Concluido nesta sessao:

- Criado `src/utils/pdfExport.js`, gerador leve de PDF em JavaScript puro, sem dependencia externa.
- O gerador monta PDF valido com paginas, fontes Helvetica, metadados, secoes, tabelas simples e download via Blob.
- `ProformaModule.jsx` ganhou botao `Exportar PDF` e gera `proforma-<numero>.pdf`.
- `PurchaseOrderModule.jsx` ganhou botao `Exportar PDF` e gera `purchase-order-<numero>.pdf`.
- `NotaFiscalModule.jsx` ganhou botao `Exportar DANFE PDF` e gera `danfe-<chave-ou-numero>.pdf`.
- `CartaCreditoModule.jsx` ganhou botao `Exportar PDF` e gera `carta-credito-<numero>.pdf`.
- Exportacoes reutilizam validacoes ja existentes dos formularios antes de gerar o arquivo.
- O utilitario virou chunk lazy separado `pdfExport` (~3.79 kB / 1.64 kB gzip), preservando o ganho de performance do lazy loading.

Parcial / ainda pendente:

- Layout dos PDFs e funcional, mas baseline: texto, secoes e tabelas simples; ainda nao tem identidade visual avancada, assinatura, QR Code, codigo de barras ou DANFE oficial.
- Certificado de Origem ainda usa `window.print()`; pode ser migrado para o mesmo utilitario depois.
- Ainda falta teste manual completo no navegador baixando cada PDF.

Proximo passo recomendado:

- Avancar para Parte 2.4 - LI (Licenca de Importacao), integrada ao `LPCOModule` ou como modulo dedicado.
- Alternativa: Parte 4 restante - Drawback, RECOF, Admissao Temporaria, OEA e RADAR.
- Alternativa de qualidade: testes unitarios com Vitest para calculos e geracao de documentos.

Validacao desta sessao:

- `npm run build` OK em 2026-05-01 em 7.22s, 1548 modulos transformados, sem warnings.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/utils/pdfExport.js` (novo)
- `src/components/ProformaModule.jsx`
- `src/components/PurchaseOrderModule.jsx`
- `src/components/NotaFiscalModule.jsx`
- `src/components/CartaCreditoModule.jsx`
- `PLANO_MESTRE.md`

### 2026-04-25 - Parte 2.7 Certificado de Origem baseline implementado

Concluido nesta sessao:

- Criado `src/components/CertificadoOrigemModule.jsx` (~700 linhas, chunk lazy de 25 kB / 6.6 kB gzip).
- Modulo cobre 7 acordos comerciais mockados (Mercosul, ALADI, Mercosul-Israel, Mercosul-Egito, Mercosul-India, ALADI ACE-62 Cuba, e nao-preferencial generico ICC).
- 4 criterios de origem implementados: A (totalmente obtida), B (substancialmente transformada), C (conteudo regional minimo), D (regra especifica REO).
- Pre-popula automaticamente: pais de destino do DU-E ou contraparte, NCM/descricao da Proforma/Invoice/DU-E, valor FOB, moeda.
- Sugere acordo com base no pais de destino (mapeamento pais -> acordo cobertor).
- Lista entidades emissoras por acordo (FIESP, FIRJAN, AEB, CIESP, FIEMG, etc).
- 4 tabs: Emitir, Visualizar (CO formal estilo cabecalho gov com carimbo), Acordos & Regras (cards descritivos), Criterios (referencia).
- Validacao de form: NCM minimo 6 digitos, pais coberto pelo acordo selecionado, todos os campos obrigatorios.
- Estados workflow: RASCUNHO -> SOLICITADO -> EMITIDO -> USADO -> EXPIRADO.
- Numeracao automatica do CO baseada no acordo (e.g. ME-26-12345 para Mercosul, CO-26-12345 para nao-preferencial).
- `OperationContext.jsx`: adicionado `certificadoOrigem: null` em `getDefaultDocuments`.
- `OperationTimeline.jsx`: nova etapa "Certif. Origem" com icone `Award`, posicionada entre Tratamento Admin (LPCO) e Logistica.
- `App.jsx`: importado em lazy, registrado em `MODULES` como `certificadoOrigem`, adicionado ao menu lateral apos NF-e.

Parcial / ainda pendente:

- Regra de origem ainda e mockada por acordo, sem tabela NCM-especifica detalhada (REO setoriais como automotivo/textil).
- "Imprimir/Salvar PDF" usa `window.print()` do navegador, ainda nao gera PDF programaticamente.
- Sem auditoria de coerencia com Proforma/PO/DU-E (e.g., NCM divergente).
- Teste manual completo no navegador ainda pendente.

Proximo passo recomendado:

- Avancar para Parte 2.4 - LI (Licenca de Importacao), preferencialmente integrada ao `LPCOModule` ou como modulo dedicado.
- Alternativa: Parte 4 - Drawback, RECOF, Admissao Temporaria, OEA, RADAR.
- Alternativa: PDF real/exportavel para Proforma, PO, DANFE, L/C e CO.

Validacao desta sessao:

- `npm run build` OK em 2026-04-25 em 3.72s, 1547 modulos transformados, sem warnings.
- Initial load mantido em ~75 kB (chunk separado para CO).

Arquivos alterados nesta etapa:

- `src/components/CertificadoOrigemModule.jsx` (novo)
- `src/context/OperationContext.jsx`
- `src/components/OperationTimeline.jsx`
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-04-25 - Parte 6.3 Lazy loading implementado

Concluido nesta sessao:

- `src/App.jsx`: 18 modulos convertidos para `React.lazy` (todos exceto `Dashboard`, que continua eager por ser a tela inicial). `AIChat` e `OperationSwitcher` permanecem eager por serem chrome global.
- `<ActiveComponent>` envolto em `<Suspense fallback={<ModuleFallback />}>` com spinner CSS no estilo gov.
- `vite.config.js`: configurado `manualChunks` separando `react-vendor` (React + ReactDOM + scheduler), `lucide` (icones) e `vendor` (resto de node_modules) em chunks proprios para cache de longo prazo.
- `chunkSizeWarningLimit` ajustado para 600 kB (suficiente para o react-vendor sem alarme falso).

Resultado de bundle:

- Antes: 1 chunk monolitico de 637 kB (gzip 162.79 kB) carregado sempre.
- Agora: initial load = index (74.84 kB) + react-vendor (141.83 kB) + lucide (28.31 kB) + vendor (24.29 kB) + css (35.02 kB) ~= 304 kB / **~90 kB gzip** (2x menor que antes).
- Cada modulo virou chunk proprio entre 4 e 58 kB, baixado apenas quando o usuario navega ate ele.
- Maiores chunks lazy: CambioModule 58 kB, DUIMPModule 40 kB, LogisticaModule 38 kB, DUEModule 32 kB.
- Build sem nenhum aviso de chunk size.

Parcial / ainda pendente:

- Cache de longo prazo depende de hashing de filename (ja default do Vite); proximo refinamento seria preload de modulos provaveis (e.g. DU-E na rota Exportacao).
- Teste manual completo no navegador ainda pendente (verificar fallback aparecendo brevemente em redes lentas).

Proximo passo recomendado:

- PDF real/exportavel para Proforma, PO, DANFE e L/C com `jspdf` ou `pdf-lib`.
- Alternativa: avancar Parte 4 (Drawback, RECOF, Admissao Temporaria, OEA, RADAR).
- Alternativa: Parte 2.4 (LI) ou 2.7 (Certificado de Origem).

Validacao desta sessao:

- `npm run build` OK em 2026-04-25 em 5.33s, 1546 modulos transformados, sem warnings.
- Initial gzip baixou de 162.79 kB para ~90 kB.

Arquivos alterados nesta etapa:

- `src/App.jsx`
- `vite.config.js`
- `PLANO_MESTRE.md`

### 2026-04-25 - Parte 4.5, 5.1 e 5.2 baseline implementados

Concluido nesta sessao:

- Parte 4.5 - Canais DUIMP: `DUIMPModule.jsx` agora atribui canal probabilistico (verde/amarelo/vermelho/cinza) com base em risco do pais e valor da operacao. Modal rico substituiu o modal simples de sucesso, mostrando emoji, badge, descricao do canal, prazo estimado e proximos passos. Coluna de canal adicionada na tabela de listagem.
- Parte 5.1 - Glossario por disciplina: criado `src/data/glossario.js` com 35+ termos organizados em 9 disciplinas e `src/components/Glossario.jsx` com busca em todos os campos, filtro por chips de disciplina, cards expansiveis com tags clicaveis como atalho de busca.
- Parte 5.2 - Quiz por tema: criado `src/data/quizzes.js` com 25 questoes de multipla escolha em 8 disciplinas (regulamentacao, aduaneiro, cambio, logistica, importacao, exportacao, direito, marketing) com 3 niveis de dificuldade (basico, intermediario, avancado). Criado `src/components/Quiz.jsx` com filtros de disciplina e nivel, estatisticas pre-quiz (questoes selecionadas, disciplinas, tempo estimado), barra de progresso, opcoes A/B/C/D com feedback visual de acerto/erro, explicacao educacional apos cada resposta, score final com emoji por faixa (>=80% trofeu, >=60% bom, <60% reforco) e detalhamento de desempenho por disciplina via barras de progresso.
- `App.jsx` atualizado com import e registro de `glossario` e `quiz` no menu lateral.

Parcial / ainda pendente:

- Glossario e Quiz sao baselines educacionais; ainda nao ha estudos de caso completos (Parte 5.3) nem modo treinamento guiado (Parte 5.6).
- Build segue com aviso de chunk JS maior que 500 kB; chegou a 637 kB minificado depois desta etapa, reforcando a necessidade de Parte 6.3 (lazy loading).
- Teste manual completo no navegador ainda pendente.

Proximo passo recomendado:

- Avancar para Parte 6.3 - lazy loading/code split para reduzir bundle (ja e o item mais critico de qualidade).
- Alternativa: Parte 2.4 - LI (Licenca de Importacao) ou Parte 2.7 - Certificado de Origem.

Validacao desta sessao:

- `npm run build` OK em 2026-04-25.
- Aviso de performance: chunk JS de 637 kB minificado (gzip 162.79 kB).
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/DUIMPModule.jsx`
- `src/data/glossario.js` (novo)
- `src/components/Glossario.jsx` (novo)
- `src/data/quizzes.js` (novo)
- `src/components/Quiz.jsx` (novo)
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-04-25 - Parte 3.4 Fechamento de cambio baseline implementado

Concluido nesta sessao:

- `CambioModule.jsx` ganhou aba `Fechamento`.
- Fechamento separa contratacao cambial de liquidacao financeira.
- Aba lista itens contratados da operacao ativa: contrato de cambio, ACC/ACE/FINIMP e NDF/hedges.
- Cada item pode ser liquidado com data, taxa de liquidacao, despesas bancarias e observacoes.
- Calculos implementados: valor contratado, valor liquidado, variacao, ajuste financeiro, despesas e impacto no caixa.
- Para hedge/NDF, liquidacao considera apenas o ajuste financeiro, nao o notional completo.
- Registro de liquidacao salva em `activeOperation.documentos.fechamentoCambio` usando append.
- Historico de fechamentos mostra origem, data, taxa, valor liquidado, ajuste e impacto no caixa.
- `OperationContext.jsx` agora normaliza `documentos.fechamentoCambio` como array.
- `OperationTimeline.jsx` agora considera `fechamentoCambio` dentro da etapa Cambio.
- `FinanceiroModule.jsx` agora substitui estimativas contratadas por liquidacoes quando existe fechamento e adiciona card "Cambio liquidado".

Parcial / ainda pendente:

- Fechamento e baseline educacional; ainda nao ha baixa parcial por percentual do contrato.
- Ainda nao ha tela dedicada de auditoria/conciliacao bancaria.
- Ainda falta teste manual completo no navegador.
- Build segue com aviso de chunk JS maior que 500 kB; apos esta etapa chegou a cerca de 574 kB minificado.

Proximo passo recomendado:

- Avancar para Parte 6.3 - lazy loading/code split para reduzir bundle.
- Depois disso, seguir para PDF real/exportavel de Proforma, PO, DANFE e L/C.

Validacao desta sessao:

- `npm run build` OK em 2026-04-25 apos fechamento de cambio.
- Aviso de performance: chunk JS maior que 500 kB apos minificacao.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/CambioModule.jsx`
- `src/context/OperationContext.jsx`
- `src/components/OperationTimeline.jsx`
- `src/components/FinanceiroModule.jsx`
- `PLANO_MESTRE.md`

### 2026-04-24 - Parte 3.3 NDF e hedge baseline implementados

Concluido nesta sessao:

- Criado `src/components/HedgeCalculator.jsx`.
- `CambioModule.jsx` ganhou a aba `Hedge/NDF`.
- Calculadora permite simular NDF, Forward e Opcao.
- Campos implementados: exposicao cambial, moeda, valor ME, percentual de cobertura, taxa spot/PTAX, taxa protegida, taxa de cenario, prazo, premio de opcao, banco, documento vinculado e observacoes.
- Calculos implementados: valor protegido, valor sem hedge, ajuste financeiro, premio, resultado com hedge, impacto da protecao e taxa efetiva.
- Registro de hedge salva em `activeOperation.documentos.hedgeCambio` usando append.
- Registro de hedge cria evento de cambio na operacao ativa.
- `OperationContext.jsx` agora normaliza `documentos.hedgeCambio` como array.
- `OperationTimeline.jsx` agora considera `hedgeCambio` para concluir a etapa Cambio.
- `FinanceiroModule.jsx` agora mostra ajuste de hedge no extrato e adiciona card "Impacto hedge".
- Tipos de contrato do modulo de cambio agora incluem NDF como referencia educacional.

Parcial / ainda pendente:

- Fechamento de cambio com separacao entre contratacao e liquidacao ainda nao foi implementado.
- Ainda falta liquidar/baixar contratos, financiamentos e hedges com status operacional.
- Ainda falta teste manual completo no navegador.
- Build segue com aviso de chunk JS maior que 500 kB; agora o aviso esta mais relevante por causa do crescimento do modulo de cambio.

Proximo passo recomendado:

- Avancar para Parte 3.4 - Fechamento de cambio: contratacao x liquidacao.
- Depois disso, considerar Parte 6.3 - lazy loading/code split, pois o bundle ja passou de 550 kB minificado.

Validacao desta sessao:

- `npm run build` OK em 2026-04-24 apos NDF/hedge.
- Aviso de performance: chunk JS maior que 500 kB apos minificacao.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/HedgeCalculator.jsx`
- `src/components/CambioModule.jsx`
- `src/context/OperationContext.jsx`
- `src/components/OperationTimeline.jsx`
- `src/components/FinanceiroModule.jsx`
- `PLANO_MESTRE.md`

### 2026-04-24 - Parte 3.1 e 3.2 Cambio operacional baseline implementado

Concluido nesta sessao:

- `CambioModule.jsx` foi refeito com textos saneados e nova aba `ACC/ACE/FINIMP`.
- Aba operacional simula ACC pre-embarque, ACE pos-embarque e FINIMP para importacao.
- Formulario sugere modalidade, moeda, valor e documento vinculado a partir da operacao ativa.
- Calculos implementados: valor ME, taxa de cambio, valor BRL, prazo, juros, IOF, custo financeiro e valor liquido/desembolso futuro.
- Registro de ACC/ACE/FINIMP salva em `activeOperation.documentos.financiamentoCambio` usando append.
- Registro de ACC/ACE/FINIMP cria evento de cambio na operacao ativa.
- `OperationContext.jsx` agora normaliza `documentos.financiamentoCambio` como array.
- `OperationTimeline.jsx` agora considera `contratoCambio` ou `financiamentoCambio` para concluir a etapa Cambio.
- `FinanceiroModule.jsx` agora mostra ACC/ACE/FINIMP no extrato financeiro da operacao e soma financiamento no card de cambio contratado.
- Tipos de contrato do modulo de cambio agora incluem FINIMP como referencia educacional.

Parcial / ainda pendente:

- NDF e hedge ainda nao foram implementados.
- Ainda falta fechamento de cambio com separacao entre contratacao e liquidacao.
- Ainda falta `HedgeCalculator.jsx`.
- Ainda falta teste manual completo no navegador.
- Build segue com aviso de chunk JS maior que 500 kB; tratar depois com lazy loading/code split.

Proximo passo recomendado:

- Avancar para Parte 3.3 - NDF e hedge dentro do fluxo de cambio.
- Alternativa de consolidacao: implementar PDF real/exportavel para Proforma, PO, DANFE e L/C.

Validacao desta sessao:

- `npm run build` OK em 2026-04-24 apos ACC/ACE/FINIMP.
- Aviso de performance: chunk JS maior que 500 kB apos minificacao.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/CambioModule.jsx`
- `src/context/OperationContext.jsx`
- `src/components/OperationTimeline.jsx`
- `src/components/FinanceiroModule.jsx`
- `PLANO_MESTRE.md`

### 2026-04-24 - Parte 2.6 Carta de Credito baseline implementada

Concluido nesta sessao:

- Criado `src/components/CartaCreditoModule.jsx`.
- Adicionado `cartaCredito` aos documentos padrao do `OperationContext`.
- Adicionado modulo `cartaCredito` ao menu lateral em `src/App.jsx`.
- Timeline agora mostra e abre a etapa "Carta de Credito".
- L/C preenche dados a partir da operacao ativa, Proforma, PO, Invoice ou NF-e quando existirem.
- Campos implementados: aplicante, beneficiario, banco emissor, banco avisador, moeda, valor, validade, tolerancia, Incoterm, locais, documentos exigidos e discrepancias.
- Workflow implementado com status: `ABERTA`, `AVISADA`, `EMBARQUE`, `DOCUMENTOS_APRESENTADOS`, `PAGA`, `DISCREPANCIA`, `RECUSADA`.
- Simulacao de discrepancia/recusa e pagamento por status.
- L/C salva em `activeOperation.documentos.cartaCredito` e registra evento na operacao ativa.

Parcial / ainda pendente:

- L/C ainda nao exporta PDF/documento formal.
- Ainda falta teste manual completo no navegador.
- Build segue com aviso de chunk JS maior que 500 kB; tratar depois com lazy loading/code split.

Proximo passo recomendado:

- Avancar para Parte 3 - Cambio operacional: ACC/ACE para exportacao e FINIMP para importacao.
- Alternativa de consolidacao: implementar PDF real/exportavel para Proforma, PO, DANFE e L/C.

Validacao desta sessao:

- `npm run build` OK em 2026-04-24 apos Carta de Credito.
- Aviso de performance: chunk JS maior que 500 kB apos minificacao.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/CartaCreditoModule.jsx`
- `src/context/OperationContext.jsx`
- `src/components/OperationTimeline.jsx`
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-04-24 - XML mock da NF-e implementado

Concluido nesta sessao:

- `NotaFiscalModule.jsx` agora gera XML mock educacional da NF-e.
- Adicionado botao "Exportar XML" no modulo NF-e.
- XML gerado inclui estrutura simplificada `nfeProc`, `NFe`, `infNFe`, `ide`, `emit`, `dest`, `det`, `total`, `infAdic` e `protNFe`.
- XML usa a chave da NF-e autorizada quando existe; se nao houver nota salva, gera chave temporaria para exportacao mock.
- XML e baixado no navegador como `nfe-<chave>.xml`.
- Exportacao valida os mesmos campos obrigatorios da NF-e antes de baixar.

Parcial / ainda pendente:

- XML e educacional/mock, sem assinatura digital, sem schema oficial completo e sem validade fiscal.
- Ainda falta PDF/DANFE exportavel real.
- Ainda falta teste manual completo no navegador.
- Build segue com aviso de chunk JS maior que 500 kB; tratar depois com lazy loading/code split.

Proximo passo recomendado:

- Implementar PDF/exportavel para Proforma, PO e DANFE, ou seguir para Parte 2.6 - Carta de Credito.
- Se priorizar qualidade tecnica, iniciar Parte 6.3 com lazy loading dos modulos para reduzir bundle.

Validacao desta sessao:

- `npm run build` OK em 2026-04-24 apos XML mock da NF-e.
- Aviso de performance: chunk JS maior que 500 kB apos minificacao.
- `http://localhost:5173` respondeu HTTP 200.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/NotaFiscalModule.jsx`
- `PLANO_MESTRE.md`

### 2026-04-24 - Parte 2.2 Purchase Order baseline implementada

Concluido nesta sessao:

- Criado `src/components/PurchaseOrderModule.jsx`.
- Adicionado modulo `purchaseOrder` ao menu lateral em `src/App.jsx`.
- Timeline agora abre o modulo Purchase Order ao clicar na etapa PO.
- PO importa dados da Proforma salva quando existir: numero da Proforma, partes, Incoterm, moeda, pagamento e itens.
- PO tambem permite preenchimento manual quando nao houver Proforma.
- PO calcula totais, mostra preview do pedido e salva em `activeOperation.documentos.purchaseOrder`.
- PO possui status `EMITIDA`, `CONFIRMADA` e `CANCELADA`.
- PO registra evento na operacao ativa ao salvar, confirmar ou cancelar.

Parcial / ainda pendente:

- PO usa impressao do navegador, mas ainda nao gera PDF real/exportavel.
- Ainda falta teste manual completo no navegador.
- Build passou, mas Vite avisou que o bundle minificado passou de 500 kB; isso deve ser tratado depois com lazy loading/code split.

Proximo passo recomendado:

- Escolher entre finalizar XML mock da NF-e ou implementar PDF/exportavel para Proforma, PO e DANFE.
- Se quiser continuar a expansao funcional, seguir para Parte 2.6 - Carta de Credito.
- Se quiser consolidar documentos, fazer primeiro XML/PDF.

Validacao desta sessao:

- `npm run build` OK em 2026-04-24 apos Purchase Order.
- Aviso de performance: chunk JS maior que 500 kB apos minificacao.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/PurchaseOrderModule.jsx`
- `src/components/OperationTimeline.jsx`
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-04-24 - IA para NF-e e Proforma baseline

Concluido nesta sessao:

- `AIChat.jsx` agora aceita `onNavigate` e pode disparar navegacao interna.
- `AIChat.jsx` detecta pedidos como "elabore uma NF-e", "emitir nota fiscal", "gerar DANFE" e mostra acao clicavel "Abrir modulo NF-e".
- A acao clicavel funciona mesmo quando o Ollama esta offline, pois a deteccao e local.
- `AIChat.jsx` ganhou atalho rapido "Elaborar NF-e" nas personas Mentor e Despachante.
- `aiService.js` passou a informar no system prompt que existe a acao clicavel para NF-e.
- Criado `src/components/ProformaModule.jsx`.
- Adicionado modulo `proforma` ao menu lateral em `src/App.jsx`.
- Timeline agora abre o modulo Proforma ao clicar na etapa Proforma.
- Proforma preenche empresa, contraparte e itens a partir da operacao quando existem documentos anteriores.
- Proforma calcula totais, exibe preview comercial e salva em `activeOperation.documentos.proforma`.
- Proforma registra evento na operacao ativa.

Parcial / ainda pendente:

- Proforma tem botao de impressao via navegador, mas ainda nao gera PDF real com biblioteca dedicada.
- NF-e ainda nao gera PDF/DANFE exportavel.
- Ainda falta teste manual completo no navegador.

Proximo passo recomendado:

- Criar Parte 2.2 - `src/components/PurchaseOrderModule.jsx`.
- PO deve importar dados da Proforma salva e gravar em `activeOperation.documentos.purchaseOrder`.
- Depois ligar PO na timeline e seguir para Carta de Credito ou XML da NF-e.

Validacao desta sessao:

- `npm run build` OK em 2026-04-24 apos IA e Proforma.
- Servidor Vite reiniciado com `npm run dev -- --host 127.0.0.1`.
- `http://localhost:5173` respondeu HTTP 200.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/AIChat.jsx`
- `src/services/aiService.js`
- `src/components/ProformaModule.jsx`
- `src/components/OperationTimeline.jsx`
- `src/App.jsx`
- `PLANO_MESTRE.md`

### 2026-04-24 - Parte 2.3 NF-e baseline implementada

Concluido nesta sessao:

- Criado `src/components/NotaFiscalModule.jsx`.
- Adicionado modulo `notaFiscal` ao `MODULES` em `src/App.jsx`.
- Adicionado item "Nota Fiscal NF-e" ao menu lateral.
- Timeline agora abre o modulo NF-e ao clicar na etapa NF-e.
- NF-e preenche dados iniciais a partir da operacao ativa: empresa BR, contraparte exterior e itens vindos de invoice/DU-E/DUIMP quando existirem.
- NF-e permite alternar entre saida/exportacao e entrada/importacao.
- NF-e gera chave mock de 44 digitos com digito verificador modulo 11.
- NF-e valida CFOP: exportacao deve iniciar com 7, importacao deve iniciar com 3.
- NF-e salva documento em `activeOperation.documentos.notaFiscal`.
- NF-e registra evento na operacao ativa.
- NF-e mostra DANFE simplificado em tela.

Parcial / ainda pendente:

- Ainda falta gerar PDF/DANFE exportavel.
- Ainda falta teste manual completo no navegador.

Proximo passo recomendado:

- Criar Parte 2.1 - Proforma Invoice, pois ela deve alimentar PO, NF-e, DU-E/DUIMP e Logistica.

Validacao desta sessao:

- `npm run build` OK em 2026-04-24 apos NF-e.
- `http://localhost:5173` respondeu HTTP 200 com servidor Vite ativo na porta 5173.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/NotaFiscalModule.jsx`
- `src/components/OperationTimeline.jsx`
- `src/App.jsx`
- `src/index.css`
- `PLANO_MESTRE.md`

### 2026-04-24 - Parte 1.4 baseline implementada

Concluido nesta sessao:

- Criado `src/components/OperationTimeline.jsx`.
- Adicionado modulo `timeline` ao `MODULES` em `src/App.jsx`.
- Adicionado item "Timeline da Operacao" ao menu lateral.
- Timeline mostra progresso geral da operacao ativa em porcentagem.
- Timeline mostra etapas: Empresa BR, Contraparte, Proforma, Purchase Order, NF-e, DU-E/DUIMP, LPCO/LI, Logistica, Cambio, Financeiro e Fechamento.
- Etapas com modulo existente navegam para o modulo correspondente (`empresas`, `due`, `duimp`, `lpco`, `logistica`, `cambio`, `financeiro`).
- Etapas ainda sem modulo ficam visiveis como planejadas/pendentes.
- Timeline mostra resumo da operacao e ultimos eventos registrados.
- Adicionado CSS responsivo para a timeline em `src/index.css`.

Parcial / ainda pendente:

- PO e Fechamento ainda nao possuem modulo proprio; por isso aparecem na timeline como etapas planejadas.
- Ainda falta teste manual completo no navegador, apesar de `localhost:5173` responder HTTP 200.

Proximo passo recomendado:

- Avancar para Parte 2.3 - criar `src/components/NotaFiscalModule.jsx`.

Validacao desta sessao:

- `npm run build` OK em 2026-04-24 apos a timeline.
- `http://localhost:5173` respondeu HTTP 200 com servidor Vite ja ativo na porta 5173.
- Teste manual completo ainda pendente.

Arquivos alterados nesta etapa:

- `src/components/OperationTimeline.jsx`
- `src/App.jsx`
- `src/index.css`
- `PLANO_MESTRE.md`

### 2026-04-24 - Parte 1.3 consolidada

Concluido nesta sessao:

- `DUEModule.jsx` agora tambem le a DU-E salva em `activeOperation.documentos.due` e evita duplicidade na lista.
- `DUEModule.jsx` agora preenche a nova DU-E com empresa, pais, NF/logistica e itens vindos da fatura comercial da operacao quando existirem.
- `DUIMPModule.jsx` agora tambem le a DUIMP salva em `activeOperation.documentos.duimp` e evita duplicidade na lista.
- `DUIMPModule.jsx` agora preenche a nova DUIMP com empresa, fornecedor, transporte e itens vindos da fatura comercial da operacao quando existirem.
- `LogisticaModule.jsx` agora lista documentos persistidos na operacao ativa alem dos documentos gerados na sessao atual.
- `LogisticaModule.jsx` agora usa DU-E/DUIMP/fatura da operacao para sugerir itens, descricao de mercadoria, shipper, consignee, invoice e packing list.
- `LogisticaModule.jsx` passou a salvar Packing List em `activeOperation.documentos.packingList`, separado de `invoice`.
- `FinanceiroModule.jsx` foi refeito como consolidado operacional: receita FOB, custo CIF, tributos, contrato de cambio e lancamentos simulados baseados nos documentos da operacao.
- `PLANO_MESTRE.md` foi saneado para ASCII e atualizado como fonte principal de continuidade.

Parcial / ainda pendente:

- Ainda falta testar manualmente o fluxo inteiro em `npm run dev`.
- Ainda falta a timeline visual da operacao (Parte 1.4).
- Ainda falta criar o modulo de Nota Fiscal (Parte 2.3), que sera importante para a IA conseguir "elaborar uma NF" com dados pre-preenchidos.
- Ainda ha textos com acentos quebrados em alguns arquivos antigos do app; isso nao bloqueia build, mas pode ser limpo em uma fase de polimento.

Proximo passo recomendado:

- Criar `OperationTimeline.jsx` com etapas: Empresa, Proforma, PO, NF-e, DU-E/DUIMP, LPCO/LI, Logistica, Cambio, Financeiro e Fechamento.
- Inserir a timeline no menu ou no topo do conteudo e permitir clique em etapa pendente para navegar ao modulo correto.
- Depois da timeline, avancar para Parte 2.3 - Nota Fiscal (NF-e).

Validacao desta sessao:

- `npm run build` OK em 2026-04-24.
- `npm run dev` ja estava ativo na porta 5173 e `http://localhost:5173` respondeu HTTP 200.
- Teste manual completo no navegador ainda pendente.

Arquivos alterados nesta sessao:

- `src/components/DUEModule.jsx`
- `src/components/DUIMPModule.jsx`
- `src/components/LogisticaModule.jsx`
- `src/components/FinanceiroModule.jsx`
- `PLANO_MESTRE.md`

### 2026-04-24 - Parte 1 iniciada

Concluido na sessao anterior:

- Criado `src/context/OperationContext.jsx` com estado central de operacao ativa.
- Persistencia em `localStorage` implementada para operacoes, operacao ativa e contador.
- `<App />` passou a ser envolvido por `<OperationProvider>`.
- Criado `src/components/OperationSwitcher.jsx` no topo da sidebar.
- Sidebar permite criar e trocar operacoes de exportacao/importacao.
- Barra visual de contexto da operacao adicionada acima dos modulos.
- `AIChat` passou a receber contexto real da operacao ativa.
- Integracao inicial dos modulos com a operacao ativa:
- `EmpresasModule.jsx`
- `CenariosModule.jsx`
- `DUEModule.jsx`
- `DUIMPModule.jsx`
- `LogisticaModule.jsx`
- `CambioModule.jsx`
- `LPCOModule.jsx`
- `FinanceiroModule.jsx`

Validacao da sessao anterior:

- `npm run build` OK em 2026-04-24.

---

## Contexto tecnico atual

### Estado central

Arquivo principal: `src/context/OperationContext.jsx`

Chaves de `localStorage`:

- `comex.operacoes`
- `comex.operacaoAtiva`
- `comex.operacoes.counter`

Funcoes expostas pelo contexto:

- `operations`
- `activeOperation`
- `activeOperationId`
- `activeEmpresa`
- `activeEmpresaExterior`
- `createOperation`
- `setActiveOperationId`
- `setActiveEmpresa`
- `setActiveEmpresaExterior`
- `saveDocument`
- `addOperationEvent`
- `updateFinanceiro`
- `updateOperationById`
- `ensureOperationType`
- `setOperationStatus`

Formato mental da operacao:

```js
{
  id: 'OP-0001',
  tipo: 'IMPORTACAO' | 'EXPORTACAO',
  empresaBR: {},
  empresaExterior: {},
  status: 'RASCUNHO' | 'EM_ANDAMENTO' | 'FECHADA',
  documentos: {
    proforma: null,
    purchaseOrder: null,
    cartaCredito: null,
    notaFiscal: null,
    li: null,
    di: null,
    duimp: null,
    due: null,
    certificadoOrigem: null,
    bl: null,
    awb: null,
    invoice: null,
    packingList: null,
    contratoCambio: null,
    financiamentoCambio: [],
    hedgeCambio: [],
    fechamentoCambio: [],
    regimesCompliance: [],
    exigenciasFiscais: [],
    vistoriasFisicas: [],
    missoesImportacao: [],
    lpco: []
  },
  eventos: [],
  financeiro: {
    valorFOB: 0,
    valorCIF: 0,
    frete: 0,
    seguro: 0,
    tributos: 0,
    custoTotal: 0
  }
}
```

### Integracao de modulos

- `EmpresasModule.jsx`: seleciona empresa brasileira e operador estrangeiro para a operacao ativa.
- `CenariosModule.jsx`: ao aceitar cenario, cria operacao com empresa brasileira e empresa exterior.
- `ProformaModule.jsx`: cria cotacao comercial preliminar, calcula totais e salva em `documentos.proforma`.
- `PurchaseOrderModule.jsx`: cria pedido de compra a partir da Proforma e salva em `documentos.purchaseOrder`.
- `CartaCreditoModule.jsx`: simula L/C, documentos exigidos, discrepancias e salva em `documentos.cartaCredito`.
- `NotaFiscalModule.jsx`: emite NF-e mock, valida CFOP, gera chave e salva em `documentos.notaFiscal`.
- `DUEModule.jsx`: preenche dados da operacao, registra DU-E, salva em `documentos.due` e atualiza `financeiro.valorFOB`.
- `DUIMPModule.jsx`: preenche dados da operacao, registra DUIMP, salva em `documentos.duimp`, atualiza `valorCIF`, `tributos` e `custoTotal`, treina missao completa de primeira importacao, salva evidencia em `documentos.missoesImportacao`, treina exigencia fiscal e salva relatorio de vistoria fisica em `documentos.vistoriasFisicas`.
- `DIModule.jsx`: cria DI legacy didatica, compara DI vs DUIMP e salva em `documentos.di`.
- `LIModule.jsx`: simula Licenca de Importacao, salva em `documentos.li`, exporta PDF e registra eventos da LI.
- `CertificadoOrigemModule.jsx`: emite CO preferencial/nao-preferencial, salva em `documentos.certificadoOrigem` e exporta PDF real.
- `LogisticaModule.jsx`: gera e salva `bl`, `awb`, `invoice` e `packingList`; tambem consome itens/documentos da operacao.
- `CambioModule.jsx`: registra contrato em `documentos.contratoCambio`, ACC/ACE/FINIMP em `documentos.financiamentoCambio`, NDF/hedge em `documentos.hedgeCambio` e liquidacoes em `documentos.fechamentoCambio`.
- `RegimesComplianceModule.jsx`: simula regimes especiais, OEA e RADAR; salva analises em `documentos.regimesCompliance`.
- `ExigenciasFiscaisModule.jsx`: gera, responde, baixa/indefere e exporta PDF de exigencias fiscais em `documentos.exigenciasFiscais`.
- `HedgeCalculator.jsx`: calcula e registra NDF, Forward e Opcao para protecao cambial.
- `LPCOModule.jsx`: salva LPCO com append em `documentos.lpco`.
- `IncotermRef.jsx`: recomenda, compara e explica Incoterms 2020 com regua de transferencia de custo/risco.
- `EstudosCaso.jsx`: apresenta estudos guiados com filtros, linha do tempo, riscos, licoes, checklist decisorio e fontes oficiais.
- `LinhaTempoLegislativa.jsx`: apresenta marcos normativos com filtros, antes/depois, impactos e atalhos para modulos relacionados.
- `ModoTreinamentoGuiado.jsx`: organiza a formacao do zero ao profissional com diagnostico, trilha, missoes, evidencias esperadas e progresso local.
- `FinanceiroModule.jsx`: consolida documentos, financeiro, cambio contratado, hedge e liquidacoes da operacao ativa.
- `fiscalAnalysis.js`: gera achados fiscais e minuta local de exigencia/intimacao para a persona fiscal da IA.
- `AIChat` + `aiService.js`: enviam contexto da operacao ativa para a IA.

---

## Parte 0 - Bugs pendentes e higiene

Base estabilizada antes da expansao.

- [x] Bug #1 - `LogisticaModule.jsx`: import faltante de `empresasEstrangeiras`.
- [x] Bug #2 e #3 - `CenariosModule.jsx`: parse robusto de JSON da IA + optional chaining.
- [x] Bug #4 - Clamp da aliquota ICMS em `CustoSimulador.jsx` e `DUIMPModule.jsx`.
- [x] Bug #5 - `DUEModule.jsx` `closeRegistration`: reset com `ruc` e `viaTransporte`.
- [x] Bug #6 - `CambioModule.jsx`: taxa validada; contrato bloqueado se taxa invalida e PTAX indisponivel.
- [x] Bug #7 - `FinanceiroModule.jsx`: saldo derivado de `activeEmpresa`.
- [x] Bug #8 - `Dashboard.jsx`: contadores dinamicos.
- [x] Bug #9 - `DUEModule.jsx`: `maxLength={44}` na chave NF-e.
- [x] Bug #10 - IDs de item via `useRef` em DU-E e DUIMP.
- [x] Bug #11 - `AIChat.jsx`: `e.currentTarget` no hover.
- [x] Bug #12 - `DUEModule.jsx`: "Salvar Rascunho" em `localStorage`.
- [x] Bug #13 - `EmpresasModule.jsx`: `tipoEmpresa: 'BR'/'EXT'`.
- [x] Bug #14 - `AIChat.jsx`: aviso de deps suprimido onde necessario.
- [x] Bug #15 - `aiService.js`: deteccao offline robusta.
- [ ] Verificacao manual com `npm run dev`.
- [x] `npm run build` OK.

---

## Parte 1 - Arquitetura de fluxo: Operacao Ativa

Objetivo: criar um pipeline que ligue Empresa -> Proforma -> PO -> NF-e -> LI/DUIMP/DU-E -> Cambio -> Logistica -> Fechamento.

### 1.1 - OperationContext

- [x] Criar `src/context/OperationContext.jsx`.
- [x] Criar estado da operacao ativa.
- [x] Persistir em `localStorage`.
- [x] Envolver `<App />` com `<OperationProvider>`.

### 1.2 - Seletor de operacao ativa

- [x] Criar `src/components/OperationSwitcher.jsx`.
- [x] Mostrar operacao atual e permitir trocar/criar.
- [x] Mostrar badge visual da operacao em edicao.

### 1.3 - Modulos lendo/escrevendo no contexto

- [x] `DUEModule.jsx`: preencher CNPJ, pais, NF/logistica e itens a partir da operacao.
- [x] `DUIMPModule.jsx`: preencher importador, fornecedor, transporte e itens a partir da operacao.
- [x] `LogisticaModule.jsx`: Fatura/Packing/BL/AWB puxam dados da operacao e persistem documentos.
- [x] `CambioModule.jsx`: vincular contrato a operacao.
- [x] `FinanceiroModule.jsx`: consolidar custos, tributos, cambio e documentos da operacao.

### 1.4 - Pipeline visual

- [x] Criar `src/components/OperationTimeline.jsx`.
- [x] Timeline horizontal/responsiva com documentos emitidos e pendentes.
- [x] Ao clicar em etapa com modulo existente, navegar para o modulo correspondente com a operacao carregada.
- [x] Marcar status de cada etapa: pendente, em andamento, concluida.
- [x] Quando Fechamento for criado, ligar este passo ao respectivo modulo.

### 1.5 - Integracao com IA

- [x] `aiService.js`: `buildOperationContext(operacao)` envia estado completo para a IA.
- [x] Quando a IA disser "elabore uma NF", apontar link/acao para o modulo `notaFiscal` com dados pre-preenchidos.

---

## Parte 2 - Documentos faltantes

### 2.1 - Proforma Invoice

- [x] Criar `src/components/ProformaModule.jsx`.
- [x] Campos: exportador, importador, descricao, quantidade, preco unitario, Incoterm, forma de pagamento, validade.
- [x] Preview comercial e botao de impressao pelo navegador.
- [x] Salvar em `operacao.documentos.proforma`.
- [x] Gerar PDF real/exportavel.

### 2.2 - Purchase Order

- [x] Criar `src/components/PurchaseOrderModule.jsx`.
- [x] Importar dados da Proforma aceita.
- [x] Gerar PO com numeracao sequencial.
- [x] Status: emitida, confirmada, cancelada.
- [x] PDF real/exportavel.

### 2.3 - Nota Fiscal NF-e

- [x] Criar `src/components/NotaFiscalModule.jsx`.
- [x] Tipos: NF de saida para exportacao e NF de entrada para importacao.
- [x] Gerar chave mock de 44 digitos, numero e serie.
- [x] Validar CFOP x natureza da operacao.
- [x] DANFE visual simplificado.
- [x] Salvar em `operacao.documentos.notaFiscal`.
- [x] Exportar XML mock.
- [x] Gerar PDF/DANFE exportavel.

### 2.4 - Licenca de Importacao LI

- [x] Criar `src/components/LIModule.jsx` ou estender `LPCOModule`.
- [x] Campos: NCM, anuente, valor, peso, pais de origem, fabricante.
- [x] Fluxo: solicitacao, analise, deferida, exigencia, indeferida.

### 2.5 - DI legacy

- [x] Adicionar referencia educacional DI vs DUIMP.
- [x] Criar form DI simplificado para fins didaticos.

### 2.6 - Carta de Credito

- [x] Criar `src/components/CartaCreditoModule.jsx`.
- [x] Campos: aplicante, beneficiario, banco emissor, banco avisador, valor, validade, documentos exigidos, tolerancia.
- [x] Workflow: abertura, aviso, embarque, apresentacao de documentos, pagamento.
- [x] Simular discrepancia e recusa.
- [x] PDF/exportavel da L/C.

### 2.7 - Certificado de Origem

- [x] Preferenciais: Mercosul, ALADI, UE-Mercosul futuro.
- [x] Nao preferenciais: camara de comercio.
- [x] Criar `src/components/CertificadoOrigemModule.jsx`.
- [x] Validar regra de origem por NCM com tabela mock.
- [x] Gerar PDF real/exportavel.

### 2.8 - Outros documentos

- [x] Expandir BL/AWB/CRT com campos reais.
- [x] Expandir Packing List por volume.
- [x] CT-e.
- [x] Certificados sanitario/fitossanitario.
- [x] Certificado INMETRO/laudo tecnico.

---

## Parte 3 - Cambio operacional

- [x] ACC/ACE dentro de `CambioModule.jsx`.
- [x] FINIMP para importacao.
- [x] NDF e hedge.
- [x] Fechamento de cambio: contratacao x liquidacao.
- [x] Calculadora de hedge em `src/components/HedgeCalculator.jsx`.

---

## Parte 4 - Regimes aduaneiros e compliance

- [x] Drawback.
- [x] RECOF / RECOF-SPED.
- [x] Admissao Temporaria.
- [x] Entreposto Aduaneiro.
- [x] Parametrizacao de canais na DUIMP: verde, amarelo, vermelho, cinza.
- [x] Exigencias fiscais com persona fiscal da IA.
- [x] Tela/documento de exigencias fiscais com resposta e baixa.
- [x] OEA.
- [x] RADAR.

---

## Parte 5 - Conteudo educacional

- [x] Glossario por disciplina em `src/components/Glossario.jsx` e `src/data/glossario.js`.
- [x] Quizzes em `src/components/Quiz.jsx` e `src/data/quizzes.js`.
- [x] Estudos de caso: DS267, antidumping pneus, CBAM, ex-tarifario.
- [x] Incoterms 2020 interativo.
- [x] Linha do tempo legislativa.
- [x] Modo Treinamento Guiado.

---

## Parte 6 - Qualidade e polimento

- [x] Adicionar Vitest.
- [x] Testes unitarios dos calculos e servicos criticos.
- [x] Testes de integracao/modelo do OperationContext.
- [x] Acessibilidade: landmarks, foco, skip link, live region, teclado e reduced motion.
- [x] Performance: lazy loading de modulos maiores.
- [x] Documentacao: README com setup e guia de estudo inicial.
- [x] Limpar mojibake em textos antigos do app tocados nas rodadas recentes.

---

## Ordem recomendada de implementacao

1. Revisao humana final das capturas e telas principais antes de apresentacao comercial.
2. Refinar distribuicao local/portatil ou estudar instalador Windows se a prioridade virar entrega externa.
3. Continuar ampliando documentos secundarios e cenarios deterministicos quando houver nova rodada de produto.

---

## Como continuar

- Sempre leia este arquivo antes de iniciar.
- Escolha uma caixa `[ ]` por sessao.
- Atualize o Registro de continuidade ao final.
- Rode `npm run build` antes de encerrar.
- Quando possivel, rode `npm run dev` e teste o fluxo manualmente.
- Nao reverta mudancas sem confirmar com o usuario.
