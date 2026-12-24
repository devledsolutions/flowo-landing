# Flowo Landing

Site público da Flowo para barbearias brasileiras: Next.js 15 (App Router), React 18, TypeScript estrito,
Tailwind com componentes shadcn, conteúdo em pt-BR. Use pnpm.

Este repositório apresenta o produto e capta contatos. Login, onboarding, operação, pagamentos e webhooks
ficam no monorepo da aplicação (`flowo-app-v2/flowo-app`). O mapa entre os dois está em
`docs/operations/production-runtime.md`.

## O que não pode sair errado

- **`main` publica.** `vercel.json` só publica a `main`, e todo merge nela vai para
  https://www.flowo.com.br. `vercel --prod` à mão exige autorização explícita.
- **Preço, teste grátis e planos** vêm de `data/flowo-product-contract.json` e `data/pricing-data.ts`.
  `pnpm product:contract` compara os dois e trava o build. Mudança comercial começa na especificação do
  produto, no repositório da aplicação, e só depois chega aqui.
- **Promessas.** Descreva o que existe hoje e em que condição. Não invente depoimento, logo, cliente ou
  número. Não cite fornecedor de infraestrutura; a única exceção está em `PRODUCT.md`.
- **Dados pessoais.** Contatos entram por `app/api/lead-capture/route.ts` e `app/api/contact-form`, com
  validação, limite de envios e Turnstile. Ao mexer em medição, revise `lib/observability/` e rode
  `pnpm consent:audit`.
- **Ambientes.** QA e produção não compartilham recursos; `pnpm env:check` confere. Segredos ficam em
  `.env.local`, a partir de `.env.example`.

## Interface

`PRODUCT.md` define público, tom e limites; `DESIGN.md` define a direção "Barbearia Noir". O celular é o
primeiro cenário. Uma página está pronta quando o celular, o teclado, o zoom de 200%, o foco visível e
`prefers-reduced-motion` têm o mesmo acabamento do desktop, com imagens reais do produto como prova.

Seções ficam em `components/`, primitivas em `components/ui/`, conteúdo fixo em `data/`, regras em `lib/`.
Reaproveite os tokens de `app/globals.css` e o alias `@/`.

## Comandos

| Quando | Comando |
| --- | --- |
| Ver a página | `pnpm dev`, em http://localhost:3001 |
| Depois de mudar código | `pnpm lint`, `pnpm typecheck` e `pnpm exec vitest run <arquivo>` |
| Preço, plano ou teste grátis | `pnpm product:contract` |
| Marca, logotipo ou ícones | `pnpm brand:check` |
| Título, descrição, rota ou sitemap | `pnpm seo:audit` |
| Materiais para baixar | `pnpm materials:generate`, depois `pnpm materials:audit` |
| Antes de abrir PR | `pnpm build`, que roda ambiente, contrato, marca, consentimento e testes |

Commits seguem Conventional Commits, em uma linha. PR com mudança visual leva capturas do celular e do
desktop. No relato, separe o que foi visto localmente, em preview e em produção.
