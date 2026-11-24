# IS373 DevOps Knowledge Assistant

**Checkpoint, November 24, 2026: research and corpus preparation only. Application implementation and tests are not yet complete. Not deployed.**

This separate IS373 Review 2 application will import a small permitted technical corpus, chunk and embed it, retrieve passages, and show a chat interface with citations. Until a generation provider is configured, results must be explicitly labeled retrieval-only excerpts, not generated answers.

## Prepared

Four source sections in `corpus/`: Docker foreground/background, exit status, port publishing (including the pre-28.0.0 localhost caveat), and Linux cgroup v2 introduction. `manifest.json` records source URLs, upstream blob identities, attribution, licenses and extraction notes. License texts are included. **These are source snapshots, not an executed import or retrieval index.**

## Class foundations

- [Portfolio](https://github.com/jakai211/little-hours-demo): preserve design and deployment infrastructure.
- [Studio 1 and combined individual record](https://github.com/jakai211/Studio-1-Calculator/blob/main/SPEC.md): extend the existing two sections; retain history.
- [Login / Studio 2](https://github.com/jakai211/IS373-App-Studio-studio2): same class progression; relevant segments may be reused with attribution.
- SteamTrophies belongs to another class and is portfolio evidence only, not work completed for IS373.

## Remaining

Implement import/chunking/embeddings/retrieval, chat and citations, tests and real query traces; Docker and integration instructions; technical comparisons and decisions; update the portfolio and existing record. Deployment, live HTTPS, real model generation and peer feedback remain pending.

Do not replace the current proxy or reuse the calculator hostname. The historical replacement host used network `hosting-web`, while the portfolio repository describes `portfolio-edge`; inspect the actual server later. No DigitalOcean access or credentials are needed for the next build steps.

