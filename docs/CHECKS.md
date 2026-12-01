# Observed checks — November 28, 2026

## Local automated checks

Windows, Node v25.9.0: `node --test` passed **11 tests, zero failures, zero skips**. See [captured output](../evidence/test-output.txt). Tests exercise actual source import, hash/path rejection, exact passage offsets, long-paragraph coverage, normalized vectors, deterministic persistence/reload, retrieval caveats, unsupported queries, HTTP routes/input limits, request limiting, disabled generation and mocked provider success/failure. Provider mocks are not live inference.

`node scripts/evaluate.mjs` executed seven queries. [Actual trace](../evidence/query-traces.json) records four sources, nine chunks, 290 dimensions and 38,048 serialized index bytes; corpus hash `72c4c2a1975f558dfa63e6f6c931faad5462892bfbcd1c87e42293c6f88bbd72`. E1–E4/E7 found the expected source in the top four with both lexical methods. E5 (private password) and E6 (unrelated tennis) abstained. Timings and process memory are single local observations, not benchmarks or production sizing.

## Assistant browser checks

Actual local UI showed four sources/nine chunks and generation disabled. Submitted the port question, expanded its citation and observed the mapping plus pre-28.0.0 warning and source links. A request to invent a server password abstained. Exit status 127 retrieved its expected source. Input focus returned after submission. At the measured 319-pixel viewport, document width was 304 pixels with no horizontal overflow. A desktop RAG viewport check was not established; no full keyboard/accessibility audit is claimed. These are assistant observations, not learner or peer feedback.

## Container and hosting checks

Local Docker daemon is unavailable. GitHub Actions is configured to build the actual image and run the supplied read-only, non-root Compose service on an isolated CI network, query it and restart/recheck it. **[GitHub Actions run 46165936640](https://github.com/jakai211/is373-devops-knowledge-assistant/actions/runs/46165936640) passed on commit `f68261627c67536c20effb2c6ba73f28f56abd85`.** The Linux runner used Node v24.22.3 for tests/evaluation. Docker built Node 22 Alpine; the actual Compose service returned cited source-only evidence both before and after restart. All test, Compose-validation, image-build and service-check steps succeeded. This is CI-container evidence, not droplet/TLS evidence. CI cleanup removes only its temporary CI volume/network. Deployment instructions deliberately retain the production volume.

No DigitalOcean changes, public DNS/TLS checks, server recovery drill, real provider request, quota/billing test, student interpretation or peer review occurred. Existing calculator runtime evidence remains historical and was not rerun.

## GitHub review state

The complete `review2/build` branch is pushed. Opening its PR was blocked by connector HTTP 403 (repository access) and a signed-out browser. No permissions were expanded. [Open the prepared comparison](https://github.com/jakai211/is373-devops-knowledge-assistant/compare/main...review2/build). The branch itself is saved and inspectable.

## December 1 — actual Groq check

The user privately configured Groq. A real local HTTP POST to `/api/chat` asked “What does Docker exit status 127 mean?”; the app retrieved D1-exit, Groq `openai/gpt-oss-20b` returned HTTP 200, and the app returned `mode: generated` with citation S1. [Saved actual response and retrieved passage](../evidence/groq-live-check.json). The answer's command-not-found explanation agrees with the source. This is one successful question, not broad accuracy or hosted HTTPS validation.

Initial restricted-network execution failed (EACCES). A permitted request exposed the model's typographic citation `【S1】`; the adapter now normalizes that form to `[S1]` before validating IDs. Regression checks accept the known ID and still reject invented IDs; all 11 tests passed. One later app attempt also fell back without a captured provider diagnostic; a subsequent instrumented full HTTP request succeeded. No claim of uniformly successful generation is made. Keys remain in ignored local configuration, never in this record. Earlier November 28 no-generation statements describe that earlier checkpoint.

## December 1 hosted Build checkpoint

Live app: https://j5port.duckdns.org/rag/ . The existing Docker-provider Traefik serves `/rag/` on the portfolio hostname, using `deploy/compose.shared-site.yaml` with `hosting-web`. Runtime source commit: `0d2531ca9ee118fa8f69c2855715d53f7a4f447b`; image `is373-rag:0d2531c`. The existing proxy, portfolio container and calculator were retained. Private provider settings were transferred into a restricted server directory and excluded from source/Git.

[Actual hosted check](../evidence/hosted-check.json) includes the import event, exact stored chunk and vector, retrieved passage, real Groq answer, citation, corpus identity and public HTTPS results. The check ran on the droplet against public hostnames using default certificate validation. Portfolio, RAG HTML/JS/CSS and calculator page returned HTTP 200. The generated exit-127 explanation matches the imported Docker passage. [After-restart check](../evidence/hosted-check-after-restart.json) repeated the generated response and confirmed the same corpus hash. A first check three seconds after restart received 404 while the proxy route recovered; a subsequent check succeeded. This is not a zero-downtime claim.

Local automated tests: 11 passed after the path-prefix change. The assistant's local browsers received connection resets and did not complete hosted visual checks. The user subsequently reported “it worked” in response to the access check; no device, network, screenshots or detailed usability observations are inferred from that reply. An external GitHub check is prepared separately; only its actual run result may be counted.

The small corpus, lexical retrieval, limited model evaluation, potential provider quotas, incomplete accessibility review and missing detailed learner/peer feedback remain limits. Earlier no-hosting/no-generation sections in this document describe historical checkpoints, superseded by this dated evidence.

External verification completed: [public-site check 46727209181](https://github.com/jakai211/is373-devops-knowledge-assistant/actions/runs/46727209181) passed from GitHub's runner, including real hosted generation. [Foundation/container run 46727208416](https://github.com/jakai211/is373-devops-knowledge-assistant/actions/runs/46727208416) passed on 3baefe2. These resolve external HTTP access verification; local browser resets remain a separate observation.
