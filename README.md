# Finance Dash — terminal de mercado

Painel em **tela única**, no estilo terminal Bloomberg, com tudo o que um financista
precisa acompanhar no dia a dia do mercado brasileiro — atualizado quase em tempo real.

Feito para quem acompanha mercado (tesouraria, controladoria, diretoria financeira):
abra num monitor e deixe rodando.

## Funcionalidades

| Painel    | O que mostra                                                                                                                                                               | Fonte                          | Atualização |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ----------- |
| **IBOV**  | Ibovespa ao vivo, variação, máx/mín e gráfico intradiário com fechamento anterior                                                                                          | Yahoo Finance                  | 15 s        |
| **IDX**   | Índices BR (Ibov, BOVA11, SMAL11, EWZ) e globais (S&P, Nasdaq, Dow, VIX, Europa, Ásia)                                                                                     | Yahoo Finance                  | 15 s        |
| **EQS**   | Ações selecionadas — lista editável na própria tela (adicionar/remover, ordenar por maiores altas/baixas), salva no Postgres                                               | Yahoo Finance + Postgres       | 15 s        |
| **JUROS** | Selic meta, CDI, Focus Selic, inclinação da curva, **curva DI futuro** (hoje × ajuste D-1) e vértices com variação em bp                                                   | B3, BCB, Focus                 | 20 s        |
| **FX**    | Dólar spot, PTAX, **DOL futuro** por vencimento (com prêmio sobre o spot), Focus câmbio, EUR, DXY, MXN, CNY                                                                | B3, BCB, Yahoo                 | 15–20 s     |
| **CMDTY** | Petróleo, ouro, prata, cobre, gás, soja, milho, café, açúcar, boi, Bitcoin, Ethereum, Treasuries 5a/10a                                                                    | Yahoo Finance                  | 15 s        |
| **ECO**   | IPCA (mês e 12m), IGP-M, PIB (a/a e t/t), IBC-Br, desemprego (PNAD), dívida bruta/PIB + **expectativas do Boletim Focus** (ano corrente e seguinte, com tendência semanal) | BCB (SGS, Focus), IBGE (SIDRA) | 30 min      |
| **NEWS**  | Notícias de mercado e economia das últimas horas                                                                                                                           | InfoMoney, Google News         | 90 s        |

Também: faixa de cotações rolando no topo, relógios SP/NY/Londres/Tóquio, status do pregão da
B3 e um indicador por painel (verde = ao vivo, âmbar = atualizando, vermelho = fonte com erro —
o último dado bom continua na tela).

> Cotações de ações da B3 via Yahoo podem ter atraso de até 15 minutos. Todas as fontes são
> públicas e gratuitas; nenhuma chave de API é necessária.

Em monitores ≥ 1600 px o painel ocupa uma tela só (4 colunas). Em telas menores vira um layout
em 2 colunas (ou 1, no celular) com rolagem.

## Como funciona

- `lib/sources/*` — clientes e _parsers_ de cada fonte (Yahoo, B3, BCB/SGS, Focus, SIDRA, RSS).
- `lib/cache.ts` — cache _stale-while-revalidate_ em memória: a resposta sai na hora e a
  revalidação roda em segundo plano; se a fonte cair, o último valor bom é mantido.
- `lib/dashboard.ts` — monta cada bloco do painel e define os intervalos de atualização.
- `app/api/{market,curves,macro,news}` — rotas que o navegador consulta periodicamente.
- `app/api/watchlist` + `models/watchlist.ts` — CRUD da lista de ações selecionadas (Postgres).
- `app/page.tsx` — primeira renderização no servidor; depois o cliente só faz _polling_
  (pausado quando a aba está oculta).

## Rodando localmente

Pré-requisitos: Node 24 e Docker (para o Postgres local).

```bash
npm install
```

```bash
cp .env.example .env.development
```

```bash
npm run dev
```

O `npm run dev` sobe o Postgres (`infra/compose.yaml`), roda as migrations, popula a lista de
ações padrão e inicia o Next.js em <http://localhost:3000>.

## Testes

```bash
npm test
```

Roda Prettier, ESLint, typecheck, migrations e os testes Jest (unitários com respostas reais
das fontes gravadas em `tests/fixtures/` e de integração com o Postgres de teste).

```bash
npm run test:e2e
```

Sobe o `next dev` de verdade e testa a página e as rotas da API ponta a ponta (este usa as
fontes externas reais, então precisa de internet).

## Variáveis de ambiente

| Variável       | Descrição                                                                         |
| -------------- | --------------------------------------------------------------------------------- |
| `DATABASE_URL` | Connection string do Postgres (local: o de `infra/compose.yaml`; produção: Neon). |

Veja `.env.example`. Nunca commite `.env.development`.
