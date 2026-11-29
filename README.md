# Paperbound

Paperbound turns a research paper into a five-level reading game. Explore the illustrated Highlands, speak with its residents, inspect source passages, answer challenges, and write a field note at each stop. The final quest asks what distinguishes the work and how far its evidence reaches.

## Run locally

For setup from a fresh clone, a first-level walkthrough, and the development session logs, see [START.md](START.md).

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open **http://localhost:3000**. The included expedition follows [Attention Is All You Need](https://arxiv.org/html/1706.03762v7). For a production build, run `npm run build` and then `npm start`.

## Play with a paper

Choose **New expedition** and enter a public HTTPS full-text article link or upload a searchable PDF. Uploads can be up to 4 MB. Linked files can be up to 12 MB. The importer reads up to 120 pages per PDF. For a paywalled article, use a PDF you can access. Scanned PDFs need a text layer.

Each stop has a guide, a source passage, a question, and a writing prompt. Passing a level awards 100 XP and unlocks the next stop. The field journal saves your answers for this tab, including after a refresh. Starting another expedition replaces the current paper and notes.

## How the guides work

The starter expedition has an authored lesson at every stop. On import, the server selects passages for the research problem, core idea, method, evidence, and contribution. In passage mode it combines the selected text with authored reading prompts, matched concept primers, and source-reading challenges. Short-answer notes are reflections and are not automatically graded.

For optional AI explanations, set `AI_GATEWAY_API_KEY` in `.env.local` or provide Vercel OIDC. The import form then offers an AI option. Choosing it sends the selected passages to Vercel AI Gateway for explanations and conceptual questions. Set `AI_GATEWAY_MODEL` to override the default model. An AI generation failure leaves the current expedition intact and lets the player retry in passage mode.

Paper extraction runs on the server. The application keeps selected passages and progress in browser session storage and does not save uploaded PDFs to a database.

