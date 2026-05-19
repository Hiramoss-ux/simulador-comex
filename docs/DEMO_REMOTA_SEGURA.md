# Demo remota segura - Simulador COMEX

Objetivo: rodar o Simulador COMEX neste PC e liberar um acesso externo temporario para avaliacao, sem entregar ZIP, repositorio ou servidor de desenvolvimento.

## Modelo recomendado

```txt
Seu PC
  -> build de producao do Simulador COMEX
  -> servidor seguro local com senha e sessao temporaria
  -> tunel temporario
  -> link externo para o convidado
```

Importante: qualquer acesso via navegador ainda baixa o JavaScript buildado do frontend. Este modelo protege o repositorio, arquivos fonte, ambiente dev, dados locais e futuras regras que forem movidas para backend. Para maxima protecao na primeira conversa, prefira compartilhamento de tela.

## Abrir demo segura local

Opcao simples:

```bat
ABRIR_DEMO_SEGURA.bat
```

O terminal vai mostrar:

- URL local, normalmente `http://127.0.0.1:4174`;
- senha temporaria da demo;
- tempo de expiracao da sessao.

Opcao manual:

```powershell
npm run build
npm run serve:secure-demo -- --port 4174 --open
```

Definir senha propria:

```powershell
$env:DEMO_PASSWORD="SenhaForteAqui"
npm run serve:secure-demo -- --port 4174 --open
```

Definir expiracao em minutos:

```powershell
$env:DEMO_TTL_MINUTES="60"
npm run serve:secure-demo -- --port 4174 --open
```

## Expor para internet com tunel

### Opcao A - Cloudflare Tunnel

Instalar `cloudflared` e rodar:

```powershell
cloudflared tunnel --url http://127.0.0.1:4174
```

Use o link HTTPS gerado pela Cloudflare e envie a senha separadamente.

### Opcao B - ngrok

Com ngrok instalado e autenticado:

```powershell
ngrok http http://127.0.0.1:4174
```

Use o link HTTPS gerado pelo ngrok e envie a senha separadamente.

### Opcao C - Tailscale Funnel

Com Tailscale configurado:

```powershell
tailscale funnel http://127.0.0.1:4174
```

Use o link HTTPS informado pelo Tailscale.

## Regras de seguranca na demo

- Nao rode `npm run dev` para convidado externo.
- Nao envie o ZIP da demo se o objetivo for proteger o codigo.
- Nao abra VS Code, GitHub, terminal ou Explorer durante teste remoto.
- Use senha diferente para cada pessoa.
- Encerre o tunel ao final da conversa.
- Encerre o servidor seguro com `Ctrl+C`.
- Evite colocar dados pessoais ou comerciais reais na operacao demonstrada.
- Para teste com clique, acompanhe a sessao ao vivo.

## Encerramento

Ao finalizar:

1. Feche o tunel (`Ctrl+C`).
2. Feche o servidor seguro (`Ctrl+C`).
3. Se quiser limpar processos locais, use `FECHAR_SIMULADOR.bat`.
