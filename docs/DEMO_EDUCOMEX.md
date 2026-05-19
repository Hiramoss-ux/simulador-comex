# Demo EduComex - Simulador COMEX

Objetivo: apresentar o Simulador COMEX como uma camada pratica complementar para capacitacao profissional em comercio exterior, com foco em execucao operacional, evidencia e tomada de decisao.

Tempo ideal: 12 a 15 minutos.

Publico: Yuri da Cunha Ferreira / EduComex.

## Posicionamento

Frase central:

> A EduComex ja trabalha a frente de capacitacao e conteudo. O Simulador COMEX entra como laboratorio pratico: o profissional sai do conceito e executa uma operacao em ambiente seguro, com documentos, cenarios, auditoria, evidencias e feedback.

Evitar:

- "aluno" como termo principal;
- "curso" como promessa central;
- "app didatico";
- "mock", "sem validade", "offline", "checklist interno", "rumo aos 100%".

Preferir:

- profissional;
- participante;
- pessoa em capacitacao;
- equipe operacional;
- laboratorio pratico;
- bancada operacional;
- simulacao guiada;
- evidencia de aprendizagem;
- ambiente seguro antes dos sistemas oficiais.

## Abertura da conversa

Fala sugerida:

> Yuri, eu conheci a EduComex recentemente e vi uma conexao muito clara com o que venho construindo. A proposta aqui nao e competir com conteudo, mas criar uma camada pratica: um laboratorio onde profissionais conseguem executar operacoes de importacao e exportacao, preencher documentos, lidar com exigencias, simular custos, cambio, logistica e gerar evidencias.

> A ideia e simples: a capacitacao explica o conceito; o simulador transforma isso em operacao.

## Preparacao tecnica

Antes da call:

1. Rodar `VERIFICAR_SIMULADOR.bat` ou `npm run health`.
2. Abrir a demo local com `ABRIR_DEMO_BUILD.bat`.
3. Deixar o navegador em tela cheia.
4. Conferir que a sidebar esta visivel.
5. Se a maquina estiver pesada, fechar outros apps e evitar modelos locais grandes.

URL esperada da demo build:

```txt
http://127.0.0.1:4173
```

Se estiver usando o servidor atual:

```txt
http://127.0.0.1:4177
```

## Roteiro de 15 minutos

### 1. Visao geral - 1 minuto

Tela: Dashboard / Visao Geral.

Mostrar:

- jornada por blocos;
- operacao ativa;
- auditoria da operacao;
- alertas documentais;
- proximo passo recomendado.

Fala:

> A tela inicial nao e uma vitrine. Ela mostra a operacao ativa, o nivel de prontidao e o proximo passo. A pessoa nao fica perdida entre modulos; ela e conduzida pela operacao.

Ponto para Yuri:

> Isso pode funcionar como camada pratica depois de uma trilha da EduComex: a pessoa aprende e entra aqui para executar.

### 2. Trilha guiada e evidencias - 2 minutos

Tela: Modo Treinamento Guiado.

Mostrar:

- trilha estruturada em 9 disciplinas x 4 aulas;
- Aula 0 como base de orientacao;
- modo livre/sequencial;
- evidencias e avaliacao por rubrica;
- exportacao de relatorio/certificado PDF.

Fala:

> Aqui a trilha organiza a progressao. Mas o diferencial nao e so assistir ou ler: cada etapa pede evidencia. A avaliacao pode usar rubrica, apoio do simulador e, quando disponivel, IA local ou futura IA em nuvem.

Evitar chamar de "aluno"; usar "participante" ou "profissional".

### 3. Cenario operacional - 2 minutos

Tela: Gerador de Cenarios.

Fluxo sugerido:

- escolher importacao;
- usar caso de maquina industrial da Alemanha ou pneus com risco antidumping;
- mostrar indicadores de risco, custo, prazo e documentacao;
- mostrar etapas recomendadas.

Fala:

> O profissional nao pratica no vazio. Ele recebe um caso operacional com empresa, contraparte, mercadoria, NCM, condicoes comerciais, riscos e proximas acoes. Isso aproxima a capacitacao da tomada de decisao real.

Caso preferido para EduComex:

- Importacao de maquina industrial da Alemanha: bom para NCM, LI/LPCO, DUIMP, custo, FINIMP e logistica.

Caso alternativo mais forte:

- Importacao de pneus com risco antidumping: bom para compliance, NCM, defesa comercial, carta de credito e exigencia fiscal.

### 4. Bancada DUIMP/importacao - 4 minutos

Tela: DUIMP - Importacao.

Mostrar as abas internas:

- Missao completa;
- Pratica guiada;
- Casos com erro;
- Exigencia fiscal;
- Canal vermelho.

Fala:

> Esta e a bancada mais forte hoje. A pessoa treina a importacao do zero, corrige erros de campos, responde exigencia fiscal, simula canal vermelho e salva evidencias na operacao. Nao e apenas preencher uma tela: e raciocinar como operador.

Pontos fortes:

- roteiro de 45 minutos;
- casos com erro e modo prova;
- canal amarelo/exigencia fiscal com anexos;
- geracao de exigencia fiscal simulada;
- canal vermelho/vistoria fisica;
- historico de tentativas;
- PDF exportavel;
- rascunho persistente por operacao.

Frase para parceria:

> Essa bancada poderia ser acoplada a uma trilha de DUIMP/Portal Unico: depois do conteudo, o participante executa uma missao de importacao e gera evidencia.

### 5. Documentos e PDFs - 2 minutos

Telas sugeridas:

- Proforma Invoice;
- Purchase Order;
- LI;
- NF-e;
- Carta de Credito;
- Certificado de Origem;
- Logistica Internacional.

Mostrar:

- documentos preenchidos a partir da operacao;
- exportacao PDF;
- consistencia documental;
- auditoria de qualidade documental.

Fala:

> O simulador trabalha a consistencia entre documentos. Proforma, PO, LI, DUIMP, logistica, cambio e financeiro precisam conversar. Isso e exatamente onde muita capacitacao teorica nao consegue chegar.

### 6. Logistica, cambio e financeiro - 2 minutos

Telas:

- Logistica Internacional;
- Cambio e Contratos;
- Financeiro / Pagamentos;
- Simulador de Custos.

Fala:

> A operacao nao termina na declaracao. O ambiente conecta custo, frete, seguro, tributos, cambio, pagamento, FINIMP, hedge e documentos logisticos. Isso ajuda a formar visao operacional completa.

### 7. Fechamento - 2 minutos

Fala sugerida:

> Minha proposta inicial nao e vender uma ideia fechada. Eu queria ouvir sua visao sobre aderencia com a EduComex. Vejo tres caminhos possiveis: um piloto de bancada DUIMP, uma trilha pratica complementar para um curso existente, ou uma validacao com um pequeno grupo de profissionais.

Perguntas para Yuri:

- Onde voce ve maior dor hoje: DUIMP, documentos, Portal Unico, logistica, cambio ou compliance?
- A EduComex sente falta de uma camada pratica pos-conteudo?
- Faria sentido validar uma bancada DUIMP com um grupo pequeno?
- O que precisaria existir para isso parecer integrado a jornada da EduComex?

## Demo curta de 7 minutos

Se ele tiver pouco tempo:

1. Dashboard: operacao ativa e proximo passo.
2. Cenarios: importar maquina da Alemanha.
3. DUIMP: mostrar as cinco abas da bancada.
4. Exigencia fiscal/canal vermelho: mostrar evidencia e PDF.
5. Fechar com proposta de piloto.

Fala final curta:

> Em resumo: o simulador pega uma capacitacao e transforma em pratica guiada, com rastreabilidade e evidencias. Para a EduComex, eu enxergo especialmente uma oportunidade em DUIMP e Portal Unico.

## Mensagem de follow-up apos a demo

```text
Yuri, obrigado pelo tempo de hoje.

Como conversamos, vejo o Simulador COMEX como uma camada pratica complementar a uma plataforma como a EduComex: capacitacao de um lado, execucao operacional simulada do outro.

O ponto mais maduro para um piloto hoje e a bancada DUIMP/importacao, com missao completa, casos com erro, exigencia fiscal, canal vermelho, documentos, custos e evidencias exportaveis.

Fico a disposicao para evoluir um recorte piloto com base no que fizer mais sentido para voces.
```

## Checklist de apresentacao

Antes de iniciar:

- [ ] Demo build aberta.
- [ ] Zoom do navegador em 90% ou 100%, sem cortes.
- [ ] Operacao ativa criada.
- [ ] Cenario de importacao escolhido.
- [ ] DUIMP aberta na bancada.
- [ ] Prints em `prints-linkedin/` disponiveis como plano B.
- [ ] Roteiro de 7 minutos pronto caso a conversa seja curta.

## Plano B com prints

Se a demo travar:

1. Abrir `prints-linkedin/Imagex.png` para visao geral.
2. Abrir `prints-linkedin/02-duimp-missao-completa-aberta.png`.
3. Abrir `prints-linkedin/03-duimp-missao-exemplos-checklist-aberto.png`.
4. Abrir `prints-linkedin/04-duimp-exigencia-fiscal-aberta.png`.
5. Abrir `prints-linkedin/05-duimp-canal-vermelho-aberto.png`.
6. Abrir `prints-linkedin/06-simulador-custos.png`.

Fala:

> Vou te mostrar pelos prints para nao perdermos tempo tecnico, mas isso ja esta rodando localmente como aplicacao navegavel.

