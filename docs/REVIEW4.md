# Review 4 peer feedback

The reviewer reported that “How do I start a Docker container so it keeps running in the background?” returned the detached-mode command with the supporting Foreground and background passage and an unrelated port-publishing passage. “How much does the annual billing plan cost?” returned Insufficient evidence without a price or source.

Answer evidence now keeps hits scoring at least half the strongest hit. This heuristic removes the weak port match for this prompt and keeps complete parent passages for qualifying hits. It is not a measure of factual confidence. Locally, the Docker prompt retained only D1-background and billing still abstained. All 14 tests passed. The existing evaluation retained the expected source for all five supported prompts and abstained on both unsupported prompts.

Same-reviewer retry pending. Repeat both original questions after deployment. [Live app](https://j5port.duckdns.org/rag/) · [Evaluation script](../scripts/evaluate.mjs) · [Sources](../corpus/manifest.json) · [Checks](CHECKS.md)
