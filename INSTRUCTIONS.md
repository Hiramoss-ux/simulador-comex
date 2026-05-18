# SIMULADOR COMEX — INSTRUÇÕES COMPLETAS PARA CONTINUAÇÃO

> **Última atualização:** 2026-04-21  
> **Status:** v2.0 operacional — v3.0 (Real-Life Parity) em desenvolvimento  
> **Plano v3.0:** Paridade 100% com o Siscomex real, Login gov.br, Persistência e Correção de Bugs Core

---

## 📋 O QUE É ESTE PROJETO

Simulador educacional do **Portal Único Siscomex (PUCOMEX)** / **SimulaComex** para treinamento em Comércio Exterior brasileiro. Aplicação web SPA que replica fielmente o sistema governamental, com integração de **IA local via Ollama** para criar cenários dinâmicos e interativos.

**Objetivo final:** Ser a plataforma mais realista possível para simular o dia-a-dia de um profissional de COMEX, com IA atuando como despachante, fiscal, fornecedor e mentor.

---

## 🏗️ STACK TÉCNICA

| Item | Tecnologia |
|------|-----------|
| Framework | React 18 + Vite 5 |
| CSS | CSS customizado extenso (Paridade visual Gov.br) |
| Ícones | lucide-react |
| Routing | Estado React (sem react-router) |
| Dados | Mock Data local (src/data/) + LocalStorage (em breve) |
| IA | Ollama (localhost:11434) + System Prompts customizados |
| Hosting | Local dev server (npm run dev, porta 5173) |

---

## 📁 ESTRUTURA DE ARQUIVOS (v2.0 Completa)

```
SIMULADOR COMEX/
├── index.html                     # Entry HTML (PT-BR)
├── package.json                   # Deps: react, react-dom, lucide-react
├── vite.config.js                 # Vite config (port 5173, auto-open)
├── tailwind.config.js             # TW3 config (em processo de remoção)
├── postcss.config.js
├── INICIAR_SIMULADOR.bat          # Script de auto-inicialização (Ollama + Vite)
├── INSTRUCTIONS.md                # ← ESTE ARQUIVO
│
└── src/
    ├── main.jsx                   # React root mount
    ├── index.css                  # CSS COMPLETO — Design system Gov.br
    ├── App.jsx                    # Layout: topbar + header + sidebar + content + breadcrumb
    │
    ├── data/
    │   ├── mockData.js            # ✅ NCMs, países, moedas, CFOPs, Incoterms, URFs
    │   ├── empresas.js            # ✅ 10 empresas BR + 15 estrangeiras completas
    │   ├── cambio.js              # ✅ Taxas câmbio simuladas, histórico
    │   ├── logistica.js           # ✅ Transportadoras, rotas, portos, armadores
    │   ├── lpco.js                # ✅ Modelos e órgãos anuentes
    │   └── aiPrompts.js           # ✅ System prompts completos para 5 personas
    │
    ├── services/
    │   └── aiService.js           # ✅ Comunicação com Ollama API
    │
    └── components/
        ├── Dashboard.jsx          # ✅ Stats, atalhos, atividade recente
        ├── DUEModule.jsx          # ✅ Wizard DU-E
        ├── DUIMPModule.jsx        # ✅ Wizard DUIMP com tributos
        ├── NCMConsulta.jsx        # ✅ Busca NCM com alíquotas e LPCO
        ├── CustoSimulador.jsx     # ✅ Calculadora FOB→CIF→Tributos→Total
        ├── IncotermRef.jsx        # ✅ 11 Incoterms
        ├── CatalogoProdutos.jsx   # ✅ CRUD de produtos com NCM
        ├── EmpresasModule.jsx     # ✅ Simulador de empresas BR/estrangeiras
        ├── CambioModule.jsx       # ✅ Cotações, conversor, contratos
        ├── FinanceiroModule.jsx   # ✅ PCCE, Contas
        ├── LogisticaModule.jsx    # ✅ Gerador BL, AWB, Fatura
        ├── LPCOModule.jsx         # ✅ Anuência com fluxo completo
        ├── CenariosModule.jsx     # ✅ Biblioteca + gerador de cenários
        └── AIChat.jsx             # ✅ Chat flutuante com IA (5 personas)
```

✅ = Totalmente Implementado

---

## 🔲 PLANO DE AÇÃO: v3.0 (REAL-LIFE PARITY)

O foco agora é fazer com que o sistema opere **exatamente** como a vida real no Siscomex, além de corrigir infraestrutura técnica.

### Fase 1: Infraestrutura e IA (Correções Imediatas)
- [ ] Arrumar `INICIAR_SIMULADOR.bat` para reconhecer o caminho absoluto do Ollama (`%LOCALAPPDATA%\Programs\Ollama\ollama.exe`) em máquinas Windows onde ele não está no `PATH`.
- [ ] Remover `dangerouslySetInnerHTML` do `AIChat.jsx` para segurança e estabilidade.
- [ ] Implementar engine de `localStorage` para que declarações, cadastros e contratos não sumam no reload.

### Fase 2: Experiência Realística Siscomex
- [ ] **Login gov.br:** Adicionar tela inicial de login com CPF/Certificado Digital simulado.
- [ ] **Paridade DU-E:** Reorganizar abas exatamente como no Portal: *Informações Gerais, Notas Fiscais, Carga e Itens*. Incluir RUC.
- [ ] **Paridade DUIMP:** Reorganizar abas para *Identificação, Carga, Tratamento Administrativo, Tributos*.
- [ ] **Integração de Dados:** Fazer a Empresa Ativa preencher automaticamente CNPJs em todos os módulos.

### Fase 3: Clean Up
- [ ] Remover TailwindCSS (já que todo o visual usa `.gov-*` do `index.css`).
- [ ] Refatorar código duplicado entre DU-E e DUIMP em componentes reutilizáveis.

---

## 🤖 INTEGRAÇÃO COM IA LOCAL — DETALHES TÉCNICOS

### Requisitos
1. **Ollama** instalado na máquina.
2. **Modelo utilizado:** `gemma3:4b` (definido no BAT).
3. **Comando interno do BAT:** `%LOCALAPPDATA%\Programs\Ollama\ollama.exe serve`

---

## 🚀 COMO RODAR

```bash
# Método Automático (Recomendado)
Dê um duplo-clique no arquivo INICIAR_SIMULADOR.bat

# Método Manual
cd "c:\Users\Hiago\Desktop\SIMULADOR COMEX"
npm run dev
# Abre em http://localhost:5173
```
