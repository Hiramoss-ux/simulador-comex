# Simulador COMEX

Aplicativo local de estudo e treinamento em comércio exterior. A meta do projeto é pegar o aluno do zero e conduzir até uma prática profissional de importação e exportação, combinando trilha guiada, documentos, cenários, dossiês, rubricas e avaliação por IA quando o Ollama estiver disponível.

## Como abrir para estudar

### Opção recomendada

Dê duplo clique em:

```bat
INICIAR_SIMULADOR.bat
```

O navegador deve abrir em:

```txt
http://localhost:5173
```

O launcher verifica Node.js/npm, instala dependências com `npm install` se a pasta `node_modules` ainda não existir, inicia o Ollama quando disponível e só baixa o modelo `gemma3:4b` se você confirmar.

Antes de uma sessão longa, você também pode dar duplo clique em:

```bat
VERIFICAR_SIMULADOR.bat
```

Esse verificador roda doctor local, testes automatizados, build de produção e smoke HTTP do preview local. Se ele terminar com `SAUDE OK`, o app está pronto para uma sessão de estudo.

### Demo local em modo build

Para apresentar uma versao de producao local, sem depender do servidor de desenvolvimento do Vite, de duplo clique em:

```bat
ABRIR_DEMO_BUILD.bat
```

Ele gera `dist` e abre um servidor estatico em:

```txt
http://127.0.0.1:4173
```

Tambem e possivel rodar manualmente:

```powershell
npm run build
npm run serve:dist -- --open
```

### Demo segura com senha

Para apresentar o app rodando neste computador com acesso controlado por senha, de duplo clique em:

```bat
ABRIR_DEMO_SEGURA.bat
```

Esse modo gera o build de producao, abre um servidor local protegido, mostra uma senha temporaria no terminal e expira a sessao automaticamente. Para gerar um link externo temporario, rode um tunel apontando para `http://127.0.0.1:4174`.

Leia tambem:

```txt
docs\DEMO_REMOTA_SEGURA.md
```

### Empacotar demo para levar

Para gerar uma pasta portatil e um `.zip` da demo local, de duplo clique em:

```bat
EMPACOTAR_DEMO.bat
```

Saida esperada:

```txt
release\simulador-comex-demo
release\simulador-comex-demo.zip
```

Dentro da pasta empacotada, abra `ABRIR_DEMO_PORTATIL.bat`. A maquina que receber a demo precisa ter Node.js instalado.

### Opção manual

```powershell
cd "C:\Users\Hiago\Desktop\SIMULADOR COMEX"
npm run dev
```

## Como estudar no app

1. Abra o Dashboard e clique em `Começar pela trilha`.
2. Conclua a `Aula 0`; ela cria o mapa mental básico antes de jogar siglas e documentos em você.
3. Siga o card `Próximo passo recomendado`.
4. Crie uma operação simulada em `Cenários`.
5. Configure empresa brasileira e contraparte exterior.
6. Para importação: passe por Proforma/PO, LI, DUIMP, logística, câmbio e financeiro.
7. Para exportação: passe por Proforma/PO, NF-e, Certificado de Origem, DU-E, logística, câmbio e financeiro.
8. Volte ao `Modo Treinamento Guiado` e submeta evidências para avaliação.
9. Use os links de tópicos, bibliografia e fontes guiadas para aprofundar cada aula.
10. Exporte relatórios/certificados quando o progresso estiver consolidado.

## IA local com Ollama

O app funciona mesmo sem IA generativa, usando avaliação de apoio do simulador para orientação básica. Para feedback mais rico do avaliador, instale o Ollama e tenha pelo menos um modelo compatível.

Modelo leve padrão recomendado:

```powershell
ollama pull gemma3:4b
```

O launcher tenta selecionar automaticamente um modelo já instalado nesta ordem: `gemma3:4b`, `qwen3-vl:8b`, `qwen3.6:35b-a3b`, `qwen3.6:27b`, `gemma4:26b`. Se nenhum estiver disponível, ele pergunta se deve baixar `gemma3:4b`. Quando nenhum modelo local responde, o app usa avaliação de apoio do simulador.

## Quando a IA estiver pesada ou travando o PC

Dê duplo clique em:

```bat
FECHAR_SIMULADOR.bat
```

Ou feche manualmente a janela do servidor Vite e encerre o Ollama pelo Gerenciador de Tarefas. Pelo PowerShell, o equivalente é:

```powershell
taskkill /f /im ollama.exe
taskkill /f /im node.exe
```

Atenção: isso fecha outros processos `node.exe` ou `ollama.exe` que estiverem rodando no computador.

## Validação rápida de saúde

Antes de uma sessão longa de estudo, você pode validar:

```powershell
npm run health
```

Estado mais recente registrado em `PLANO_MESTRE.md`:

- Validação técnica local: ambiente, build, testes, smoke HTTP e empacotamento conferidos.
- `npm run doctor`: 43/43 checagens locais obrigatórias OK.
- `npm test`: 20 arquivos, 129 testes passados.
- `npm run smoke:local`: preview local abriu e assets do build responderam HTTP 200.
- `npm run checklist:final`: 8/8 itens da checklist cobertos por contrato e evidências.
- `npm run serve:dist`: demo build abre `dist` em servidor estático Node.
- `npm run package:demo`: gera pasta portatil em `release\simulador-comex-demo`.
- `npm run build`: build verde, 1602 módulos transformados.
- `PLANO_MESTRE.md`: mantido em ASCII para evitar corrupção de acentos.

## Arquivo mais importante para continuidade

Leia sempre:

```txt
PLANO_MESTRE.md
```

Ele registra o status real, pendências, validações e próximos passos para qualquer IA ou desenvolvedor continuar sem perder contexto.
