# Review 4 peer feedback

The reviewer reported that “How do I start a Docker container so it keeps running in the background?” returned the detached-mode command with the supporting Foreground and background passage and an unrelated port-publishing passage. “How much does the annual billing plan cost?” returned Insufficient evidence without a price or source.

Answer evidence now keeps hits scoring at least half the strongest hit. This heuristic removes the weak port match for this prompt and keeps complete parent passages for qualifying hits. It is not a measure of factual confidence. Locally, the Docker prompt retained only D1-background and billing still abstained. All 14 tests passed. The existing evaluation retained the expected source for all five supported prompts and abstained on both unsupported prompts.

Same-reviewer retry pending. Repeat both original questions after deployment. [Live app](https://j5port.duckdns.org/rag/) · [Evaluation script](../scripts/evaluate.mjs) · [Sources](../corpus/manifest.json) · [Checks](CHECKS.md)

## Final demo repair — December 10

The real classmate retry and deployment checks are preserved in the [individual record](https://github.com/jakai211/Studio-1-Calculator/blob/review2/build-evidence/SPEC.md#review4-rag). The earlier pending-retry statement above is historical; no additional human retry after deployment is supplied.

Provider diagnostics returned HTTP 200 but rendered citations as [ S1 ], triggering the strict adapter fallback. [Fix 575e8b9](https://github.com/jakai211/is373-devops-knowledge-assistant/commit/575e8b9) normalizes whitespace while preserving allowed-ID validation. All 15 local tests passed. [Actual final hosted checks](../evidence/final-demo.json): three background-question repeats and exit 127 generated cited answers; billing abstained without sources. The background answers retained only D1-background. These are Codex automated checks from the server, not peer observations or a guarantee of future provider uptime.

[Final presentation page](https://j5port.duckdns.org/final/) · [RAG article](https://j5port.duckdns.org/articles/rag/)
