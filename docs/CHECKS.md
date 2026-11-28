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
