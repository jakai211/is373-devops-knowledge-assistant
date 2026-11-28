# Free generation options

Researched November 28, 2026 from provider documentation. Free quotas and available models can change; account-specific limits must be checked before enabling. No account was created, billing enabled, terms accepted, key obtained, or live model request made.

| Option | What is free / constraints | Decision |
|---|---|---|
| **Groq Free plan — recommended first trial** | Official [limits page](https://console.groq.com/docs/rate-limits) lists a Free plan. At inspection, `openai/gpt-oss-20b` was listed at 30 requests/minute, 1,000/day, 8,000 tokens/minute and 200,000/day; actual organization limits may differ. Requires an account and API key. | Avoids running a model on the small droplet. Optional adapter is ready. Confirm the model still appears in your free account, keep the account on Free, and test the evaluation questions. No quota is guaranteed. |
| **Gemini Developer API Free tier** | [Pricing](https://ai.google.dev/gemini-api/docs/pricing) offers limited models with free input/output. Free-tier content may be used to improve products. [Rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) vary by model/project and active limits are shown in AI Studio. Requires account/key. | Viable alternative; not wired into this build. Select a currently free text model in the account rather than assuming an older model remains free or available. |
| **Local Ollama + Qwen2.5 1.5B** | [Model library](https://ollama.com/library/qwen2.5) lists a roughly 986 MB download for 1.5B; runtime/context need additional RAM. No hosted API key or per-request API fee. | Hardware, electricity and server resources still cost money. Do not add it to the existing droplet until spare RAM/CPU and latency are measured. No local model installed or tested. |
| **Current retrieval-only mode** | No key, model, network call or provider quota. Returns exact public excerpts with citations. | Works now, but is not generated question answering and must remain labeled. |

Groq's [data policy](https://console.groq.com/docs/your-data) says inference content is not retained by default, with reliability/abuse exceptions up to 30 days and optional Zero Data Retention controls; usage metadata is retained. The app warns against private inputs. The [compatibility documentation](https://console.groq.com/docs/openai) supplies the fixed endpoint used by the adapter. Never paste a key into the frontend, a committed file, screenshots, or chat.

## Enable later, without changing source

Use an ignored `.env` file loaded into the server process, or deployment environment secrets:

```dotenv
GENERATION_PROVIDER=groq
GROQ_MODEL=openai/gpt-oss-20b
GROQ_API_KEY=YOUR_PRIVATE_KEY
```

The placeholder is not a key. Verify the actual model/free plan before choosing it. Run `node --env-file=.env src/server.mjs` locally, or pass the variables through Compose. The app sends only the current question and selected public passages to Groq, sets a 20-second timeout and 512 output-token cap, and allows one concurrent generation. Provider quota/errors or invalid citation IDs fall back to clearly labeled excerpts. No automatic paid fallback is implemented. The local 30 requests/minute shared demo limit does not guarantee staying within provider token/day quotas.

After enabling, rerun E1–E5 three times; record exact model, date, response, passages, citation support, missed caveats and latency. A valid `[S1]` is not proof that its sentence is supported. Until that is done, live generation remains unverified.
