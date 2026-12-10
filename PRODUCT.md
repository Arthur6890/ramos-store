# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Torcedores no Brasil (B2C) comprando camisa de futebol para si ou de presente. Chegam quase sempre pelo celular, vindos de links no Instagram e no WhatsApp da loja, muitas vezes já sabendo o clube que querem.

## Product Purpose

Catálogo online de uma loja de um vendedor só (Ramos Store). O cliente monta o carrinho e o site transforma o carrinho numa mensagem pronta para o WhatsApp, onde o vendedor confirma disponibilidade, frete e pagamento (ADR-0001). Sucesso é o cliente achar a camisa rápido e mandar a mensagem.

## Positioning

- Preço fixo e acessível: R$110 a camisa padrão, retrô +R$50, kit infantil +R$40, sem surpresa.
- Variedade: cerca de 1.300 modelos e 220 clubes e seleções, inclusive retrô, feminina, infantil e times pouco comuns.
- Atendimento pessoal: conversa direta com o vendedor no WhatsApp antes de pagar.
- Confiança: entrega para todo o Brasil, com clientes reais.

## Operating Context

- Navegação por três facetas: Clube, Liga (via clube) e Linha (masculina, feminina, infantil).
- Não há pagamento online, estoque ao vivo nem conta de cliente. Nenhuma camisa aparece como "esgotada".
- Cada pedido vira um Order Request no admin (Payload) antes do redirecionamento ao WhatsApp.
- O catálogo é importado do fornecedor pelo `npm run seed:supplier`.

## Capabilities and Constraints

- Next.js 16 + Payload 3 na Vercel, Postgres no Neon, imagens no Vercel Blob (ADR-0002, ADR-0007).
- MUI é a fonte de verdade de componentes e tema. Sass Modules só para seções sob medida (ADR-0003).
- Tamanhos: masculina P–XG, feminina P–GG, infantil "Infantil".
- Ainda não decidido: os valores das opções pagas (versão jogador, manga longa, personalização, patch) e o texto de "Tamanho especial (consultar)".

## Brand Commitments

- O brasão oficial em `public/logo-oficial.png` e a marca d'água `public/marca-dagua.png` definem a paleta: rosa `#E42478`, azul `#489CCC` e preto `#242424`. Nenhuma cor de marca nova (ADR-0005).
- A tipografia da interface fica neutra e não imita o letreiro do brasão (ADR-0005).
- O rodapé mantém o crédito "Powered by Forge Software", com o ícone branco sobre fundo escuro (ADR-0004).
- Idioma: português do Brasil, preços em R$.

## Evidence on Hand

- Fotos reais de 1.287 camisas e escudos de 218 clubes, já no Blob.
- Depoimentos: só os que o vendedor cadastra no admin. A seção fica escondida enquanto não houver nenhum, e nunca se inventa um.
- Não afirmar nada sobre a qualidade, origem ou licenciamento das camisas. Isso é conversado no WhatsApp.
- Frete: envio para todo o Brasil, valor combinado à parte. Não prometer prazo nem frete grátis.

## Product Principles

1. Chegar à camisa certa em poucos toques no celular.
2. O preço aparece sempre, claro e sem asterisco.
3. O WhatsApp é o caixa: todo caminho termina numa conversa com o vendedor.
4. Não prometer o que a loja não confirma (qualidade, prazo, estoque).

## Accessibility & Inclusion

Mobile primeiro, com alvos de toque confortáveis. Contraste WCAG AA, sobretudo com o rosa e o azul do brasão sobre o preto.
