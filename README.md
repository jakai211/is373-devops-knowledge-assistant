# IS373 DevOps Knowledge Assistant

**December 1: [hosted app](https://j5port.duckdns.org/rag/) with real Groq generation. [Current hosted checks](docs/CHECKS.md#december-1-hosted-build-checkpoint). Earlier dated checkpoints below are retained as history.**

**Review 2 build, November 28, 2026. Implemented and locally checked; not deployed.**

A small source-backed chat app for Docker and Linux questions. It imports four permitted documentation excerpts, checks their hashes, chunks them, builds actual normalized TF-IDF vector embeddings, persists an index and retrieves by cosine similarity. These are lexical vectors, not neural semantic embeddings.

**Default: retrieval-only excerpts with citations. No model account or API key is needed.** The UI explicitly labels this limitation. Optional Groq generation requires your own account/key and model selection; no live inference has been verified. Citation-ID checks do not prove every generated statement is supported.

## Run locally

Requires Node.js 22 or newer; no package installation or external service.

```sh
node scripts/import.mjs
node --test
node scripts/evaluate.mjs
node src/server.mjs
```

Open http://127.0.0.1:8080. Local binding defaults to loopback. The Docker image binds inside its container. Restart after reimporting source snapshots. `.env.example` documents optional settings; Node does not load `.env` automatically (use `node --env-file=.env src/server.mjs` when needed). Never commit keys.

## Evidence and decisions

- [Actual checks and limitations](docs/CHECKS.md), [test output](evidence/test-output.txt), [seven actual query traces](evidence/query-traces.json).
- [Technical research, alternatives and class foundations](docs/RESEARCH.md).
- [Free model comparison and optional Groq setup](docs/FREE-MODELS.md).
- [Existing-droplet Docker/Traefik deployment and rollback instructions](docs/DEPLOYMENT.md).
- [Source manifest](corpus/manifest.json), [attribution and licenses](corpus/NOTICE.md).

Import produces four sources, nine chunks and 290 vocabulary dimensions. The small evaluation found no advantage over the keyword baseline; this does not establish general retrieval quality. No arbitrary uploads, user documents, accounts or chat-history storage are implemented. The public demo has bounded inputs, a global request limit and one concurrent generation request; it is not a production abuse-control system.

## IS373 progression

[Portfolio](https://github.com/jakai211/little-hours-demo), [Studio 1 / existing combined record](https://github.com/jakai211/Studio-1-Calculator/blob/review2/build-evidence/SPEC.md), and [login / Studio 2](https://github.com/jakai211/IS373-App-Studio-studio2) are the same class progression. This is the separate RAG app repository. SteamTrophies is another class and portfolio evidence only.

AI assisted with implementation, source research, checks and documentation. Automated and assistant browser checks are not learner explanations or peer feedback. Hosted HTTPS, actual provider inference, user review and peer feedback remain pending. Do not replace the existing proxy or reuse the calculator hostname.

## December 1 generation update

Groq is privately configured locally. One actual HTTP app request generated a source-supported answer with a validated citation. See [check and limitations](docs/CHECKS.md#december-1--actual-groq-check) and [actual trace](evidence/groq-live-check.json). Public deployment and broader model evaluation are still pending. The November 28 no-live-inference statements above are historical.
