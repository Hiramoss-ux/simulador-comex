# Demo cloud por 7 dias - Simulador COMEX

Objetivo: publicar uma demo estavel para avaliacao externa por uma semana, sem depender do computador do Hiago ligado.

## Decisao recomendada para a demo com EduComex

Usar **Cloudflare Pages Direct Upload** com uma protecao de borda por `_worker.js` ou, se a conta estiver com Zero Trust configurado, **Cloudflare Access** na frente.

Motivos:

- sobe apenas o build estatico da pasta `dist`;
- nao conecta o repositorio privado inteiro ao provedor;
- nao envia `src`, `.git`, `node_modules`, snapshots de registro ou documentos internos;
- permite link HTTPS estavel;
- permite controlar acesso por usuario/senha na borda ou por email/senha/OTP via Cloudflare Access;
- pode ser removido ao fim dos 7 dias.

## Limite importante

Qualquer demo web estatica entrega HTML, CSS e JavaScript compilado para o navegador do visitante. Isso nao entrega o repositorio nem o codigo-fonte organizado, mas o bundle final pode ser inspecionado por quem tem acesso.

Para demos comerciais, isso e aceitavel se:

- o acesso for fechado;
- o link tiver prazo;
- o repositorio permanecer privado;
- a logica mais sensivel for migrada para backend antes de escalar comercialmente.

## Preparar pacote

Na raiz do projeto:

```powershell
npm run build
npm run package:cloud-demo
```

Pasta gerada:

```txt
release/simulador-comex-cloud-demo
```

Essa pasta contem apenas o build cloud. Nao contem codigo-fonte organizado.

Para gerar o pacote ja protegido por usuario/senha na borda:

```powershell
$env:CLOUD_DEMO_USERNAME='demo'
$env:CLOUD_DEMO_PASSWORD='senha-temporaria-forte'
$env:CLOUD_DEMO_EXPIRES_AT='2026-05-27T23:59:59-03:00'
npm run build
npm run package:cloud-demo
```

O `_worker.js` gerado exige Basic Auth antes de servir qualquer arquivo do app.

## Publicar no Cloudflare Pages

1. Entrar no painel da Cloudflare.
2. Ir em **Workers & Pages**.
3. Criar projeto em **Pages**.
4. Escolher **Direct Upload**.
5. Nome sugerido: `simulador-comex-demo`.
6. Fazer upload da pasta `release/simulador-comex-cloud-demo`.
7. Aguardar deploy e copiar a URL gerada.

## Proteger com Cloudflare Access

1. Ir em **Zero Trust**.
2. Ir em **Access > Applications**.
3. Criar uma aplicacao do tipo **Self-hosted** ou proteger o dominio do Pages.
4. Informar o dominio da demo.
5. Criar politica de acesso com allowlist de emails:
   - email do Yuri;
   - emails da equipe EduComex autorizada;
   - email do Hiago.
6. Definir duracao de sessao de ate 7 dias.
7. Ao fim do teste, remover a aplicacao ou apagar o projeto Pages.

## Vercel como alternativa

Vercel tambem serve a pasta estatica, mas protecao por senha/deployment protection pode exigir plano pago ou configuracao adicional. Para esta demo, Cloudflare Pages + Access e preferivel.

## IA nesta opcao

Nesta opcao cloud estatica, a IA local via Ollama nao roda, porque o app nao esta mais chamando o computador do Hiago.

Opcoes:

- deixar a IA como fallback/offline durante a demo;
- manter a demo focada nos fluxos, documentos, simulacoes e treinamento;
- criar depois um backend minimo com endpoint de IA cloud ou multi-provider.

## Encerramento apos 7 dias

- Apagar o projeto Pages; ou
- Revogar a politica no Cloudflare Access; ou
- Trocar o dominio/URL e publicar uma nova versao.
