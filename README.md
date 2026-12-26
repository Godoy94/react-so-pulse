# SO Pulse

Radar de perguntas técnicas do **Stack Overflow** em português, com filtro por tags, ordenação, estatísticas e favoritos, usando a [Stack Exchange API](https://api.stackexchange.com) pública, sem chave.

![Captura de tela do SO Pulse](docs/screenshot.png)

## Funcionalidades

- Perguntas por tag: TypeScript, React, Angular, Vue, Node.js, Python ou todas.
- Ordenação por votos, atividade recente, data de criação ou "em alta"; filtro por período (todo o período, últimos 30 ou 7 dias) e paginação.
- Filtro local por texto (título ou tag, inclusive clicando em uma tag) e por situação (respondidas / sem resposta).
- Cada pergunta mostra votos, respostas (destacando resposta aceita), visualizações, tags, autor e tempo relativo em pt-BR.
- **Estatísticas do radar**: total, taxa de respondidas, sem resposta, média de votos, visualizações e tags mais frequentes.
- **Favoritos** salvos no `localStorage` e exportáveis em Markdown.
- Estados de carregamento, erro com **Tentar novamente** (incluindo limite de requisições) e estados vazios.
- Layout responsivo.

## Stack

- React 19.3.1 + React DOM 19.3.1
- TypeScript 6.0.3
- Vite 8
- Vitest + Testing Library (fetch mockado, sem rede nos testes)
- ESLint 10
- GitHub Actions (Node 22)

## Estrutura de pastas

```
src/
├── components/     # QuestionItem, StatsPanel, StatusViews
├── hooks/          # useAsyncData, useLocalStorage
├── services/       # stackExchangeApi
├── utils/          # format, stats
├── types/          # tipos do domínio
├── test/           # setup e fixtures
├── App.tsx
└── main.tsx
```

## Como rodar

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
npm run preview
```

## API

- `GET https://api.stackexchange.com/2.3/questions?order=desc&sort=votes&site=stackoverflow&tagged=typescript`

O conteúdo das perguntas é de autoria dos usuários do Stack Overflow, sob licença CC BY-SA. Este projeto não é afiliado à Stack Exchange.
