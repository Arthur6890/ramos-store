# Roadmap — Ramos Store

Trabalho dividido em fases para caber em sessões curtas. Cada fase fecha com um commit/PR.
Decisões tomadas no grilling ficam registradas em "Decisões"; as estruturais viram ADR em `docs/adr/`.

## Fase 1 — Popular o banco (seed)

Objetivo: carregar Clubs, Jerseys e imagens sem cadastrar um por um no admin.

- [x] Definir fonte dos dados (planilha/CSV/JSON) e de onde vêm as imagens
- [x] Script `src/seed/` rodando via Payload Local API (`getPayload` + `payload.create`), idempotente (upsert por chave natural)
- [x] Upload das imagens para Media (Vercel Blob em prod, disco local em dev)
- [x] Comando `npm run seed` + instrução no README
- [x] Teste de integração do parser/validação dos dados

## Fase 2 — Repaginada visual (impeccable)

Objetivo: cara de loja profissional de camisas de time, respeitando ADR-0003 (MUI + Sass) e ADR-0005 (brand assets).

- [x] Direção visual + `DESIGN.md` via skill `impeccable`
- [x] Home, Catálogo, Página da Jersey, Carrinho, Header/Footer
- [x] Chamada "Não achou o que queria? Fale com a gente e veja se está disponível" com link pro WhatsApp (catálogo e/ou fim da home)
- [x] Seletor de tamanho com "Tamanho especial (consultar)" + opções pagas (jogador, manga longa, personalização, patch) — opções pagas entregues na Fase 3 (PR #6)
- [x] Revisão de acessibilidade e responsivo (mobile primeiro — tráfego vem do WhatsApp/Instagram)

## Fase 3 — Engenharia: segurança, testes, qualidade

- [x] Auditoria (`security-review` em cada PR + revisão final, 2026-12-10):
  - Access control: catálogo, clubes, depoimentos e mídia com leitura pública; pedidos e usuários só com login; nada se cria, edita ou apaga sem login (teste `access-control.int.spec.ts`).
  - OrderRequests: create público do REST/GraphQL fechado; pedido só por `/api/pedido` com BotID e preço recalculado no servidor. Sem rate limit próprio: o BotID cobre o envio por robô.
  - Headers: nosniff, Referrer-Policy, X-Frame-Options SAMEORIGIN, Permissions-Policy, sem X-Powered-By. CSP fica de fora (o admin do Payload precisa de scripts inline).
  - Secrets: nenhum segredo nos arquivos versionados; `.env*` fora do git. Pendente com o Arthur: girar o token do Blob que passou pelo chat.
- [x] TDD nas regras de domínio: preço e opções, linhas da sacola (`cartLineKey`), `buildOrderMessage`, `buildWhatsAppUrl`, validação de Order Request, busca do catálogo
- [x] E2E do fluxo principal: catálogo → carrinho → WhatsApp (PR #9)
- [x] CI no GitHub Actions: lint + typecheck + build + test:int + e2e, com Postgres próprio (PR #9)
- [x] Limpezas: package.json (descrição, `private`, Node 24.x como na Vercel e no CI), sobras de pnpm/yarn e do Dockerfile do template, docker-compose em Node 24 + npm, README

## Decisões

### Fase 1 (2026-12-09)
- Ordem: seed → visual → engenharia.
- Só dados reais: o site já está no ar; o seed é para começar a vender.
- Imagens: o Arthur baixa as fotos; o script sobe para Media. Nada de scraping automático.
- Volume: ~10 ligas × ~20 clubes × até 5 camisas ≈ 1000 Jerseys, 200 Clubs.
- Rodar de novo = upsert (cria + atualiza), nunca apaga (Order Requests referenciam Jerseys).
- Mesmo script para local e produção, usa o `DATABASE_URL` do `.env`; pede confirmação em produção.
- Testar o plugin forge-playbook (`forge-feature`) na Fase 1.
- Dados vêm do caminho das fotos: `<pasta>/<Liga>/<Clube>/<temporada>_<casa|fora|terceira>_<masc|fem|inf>[_n].jpg`. Sem planilha. Arquivo fora do padrão → relatório de erro, não importa.
- As fotos sobem para Media do Payload (Vercel Blob), como as manuais. A pasta local é só a origem: fica fora do git.
- Nome automático ("Flamengo Casa 2025 — Masculina"); descrição padrão curta por linha.
- Camisas já cadastradas à mão são mantidas; mesma chave (clube+edição+linha+temporada) → atualiza.
- Temporada: `2025` ou `2025-26` no arquivo → "2025" / "2025/26" na loja.
- Infantil não tem seleção de tamanho: o cliente informa no WhatsApp.
- Preço base: R$110 para todas (era R$100; fornecedor subiu em 2026-12-09). Adicionais: tamanho acima de XXG +10, retrô +50, personalização (nome e número) +20, kit infantil +40, manga longa +30, patch +15, versão jogador +50.
- Ligas (nomes na loja): Brasileirão, Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Liga Portugal, MLS, Liga Argentina, Seleções. Pasta sem acento é mapeada para o nome com acento.
- Características da Jersey (preço do produto): retrô (+50), kit infantil (+40).
- Escolhas do cliente na página/carrinho, com total calculado e listadas no WhatsApp: versão jogador (+50), manga longa (+30), personalização com nome e número (+20), patch (+15). Implementação na Fase 2/3, não no seed.
- Tamanhos no site: até XG. Acima disso, o cliente consulta a disponibilidade pelo WhatsApp.
- Clubes: eu gero a lista completa da temporada atual por liga e o Arthur corta o que não vende.
- Fonte principal: site do fornecedor (catalogooesportivo.online). Fornecedor autorizou o uso de fotos e dados, mas não manda planilha: o script lê o site. A convenção de pastas fica só para o que faltar lá.
- Do fornecedor importamos só camisas (torcedor, retrô, feminina, infantil). Kit Regata, Kit Treino e Conjuntos ficam de fora por enquanto. Os times de "Alternativos" (Ajax, Celtic, Al-Nassr...) entram na liga "Outros".
- Importação por comando manual, re-executável (upsert). Sem sincronização automática.
- Tamanho especial: opção no seletor + campo "Qual tamanho?" → vai na mensagem do WhatsApp.
- Nome da Jersey = nome do fornecedor, sem "- Versão Torcedor".
- Nova edição "Especial" (Centenário, goleiro, comemorativas) — migração no campo `edition`.
- Preço sempre pela regra da loja, nunca o do fornecedor. Infantil do fornecedor = kit = R$150 (110+40). Retrô = R$160. - Upsert só pelo `supplierId`. As 8 camisas do Cruzeiro cadastradas à mão (sem `supplierId`, edições inconsistentes) são apagadas e substituídas pelas do fornecedor; a tentativa de casar por clube + edição + linha + temporada trocava camisas erradas (ex.: goleiro virava "Third").
- Produtos "Versão Jogador" do fornecedor são pulados (é opção do cliente); se só existir a versão jogador, entra como camisa normal. Não implementado: o catálogo de 2026-12-09 não tem nenhum produto "Jogador".
- Escudos dos clubes vêm do fornecedor.
- Todos os clubes listados pelo fornecedor (+ 53 seleções) entram, mesmo sem camisa. Na loja, clube sem camisa mostra card "Sob consulta" que abre o WhatsApp com "Oi! Vocês têm camisa do <clube>?" (visual na Fase 2).
- Fluxo: simulação com relatório CSV (criar/atualizar/pulado+motivo) → Arthur revisa → banco local → produção.
- Seleções (53): África do Sul, Alemanha, Argélia, Argentina, Austrália, Bélgica, Brasil, Cabo Verde, Canadá, Catar, Colômbia, Coreia do Sul, Costa do Marfim, Croácia, Curaçao, Egito, Emirados Árabes Unidos, Equador, Escócia, Espanha, Estados Unidos, França, Gana, Holanda, Inglaterra, Irã, Itália, Japão, Jordânia, Marrocos, México, Noruega, Nova Zelândia, Paraguai, Polônia, Portugal, Tchéquia, Senegal, Suécia, Suíça, Tunísia, Turquia, Uruguai, Nigéria, Haiti, RD Congo, Áustria, Uzbequistão, Panamá, Arábia Saudita, Jamaica, Eslováquia, Irlanda.

### Fase 3 (2026-12-10)
- Três PRs: (1) pedidos: recálculo no servidor, opções pagas e BotID; (2) CI + E2E; (3) limpezas e auditoria final.
- O servidor recalcula `priceAtOrder` e `totalPrice` a partir da camisa e das opções; o que o navegador manda não vale. Tamanho precisa estar entre os da camisa.
- Anti-robô no envio do pedido: Vercel BotID.
- Opções pagas entram na página da camisa e na sacola: versão jogador (+50), manga longa (+30), personalização (+20) com campos "Nome" e "Número", patch (+15). Vão no pedido salvo e na mensagem do WhatsApp.
- CI no GitHub Actions com um Postgres temporário no próprio job (migrations + seed pequeno de teste); não toca no Neon.

## Ordem sugerida

Seed primeiro (o redesign fica muito melhor com catálogo real), depois design, depois engenharia.
Testes das partes tocadas entram em cada fase; a Fase 3 fecha o que sobrar.
