# Individual Review 3 — December 8, 2026

## Local

[13 tests passed](../evidence/review3-tests.txt), zero skipped. Added real separate-process loading/querying without reimport and rejection of unapproved licenses/citation hosts. Existing tests cover deterministic repeat imports, hashes/paths, version caveats, abstention, HTTP boundaries and mocked providers. Corpus and application behavior unchanged. Manifest, included licenses and pinned provenance remain inspectable; software allowlisting is not an independent legal review.

## Hosted

[Actual December 8 trace](../evidence/review3-hosted.json): public HTTPS from Windows, no server change. Portfolio, RAG HTML/JS/CSS/status returned 200. Four sources, nine chunks; unchanged corpus hash `72c4c2a1975f558dfa63e6f6c931faad5462892bfbcd1c87e42293c6f88bbd72`.

Three of four supported prompts generated cited answers (port mapping, exit 127, cgroup v2). Background-process prompt fell back to retrieved evidence. This is **3/4 generated**, not an all-pass result. Both unsupported prompts abstained. Port answer includes loopback binding and pre-28.0.0 warning; exit 127 matches command-not-found; cgroup identifies core/controllers. The cgroup response adds CPU/memory/I/O examples beyond the selected introduction; the port answer's fix-version phrasing merits upstream verification. Citation IDs do not guarantee support for every claim.

Browser observed exit-127 generation, matching expanded source, keyboard submission/disclosure, visible focus, 390-pixel layout without document overflow, and password abstention. Assistant checks are not learner/peer feedback or full accessibility certification.

## Persistence and historical evidence

Fresh local separate-process persistence and repeat imports passed. No production restart/reimport/restore drill performed. Reuse December 1 [hosted check](../evidence/hosted-check.json), [after restart](../evidence/hosted-check-after-restart.json), [external CI](https://github.com/jakai211/is373-devops-knowledge-assistant/actions/runs/46727209181), and [container CI](https://github.com/jakai211/is373-devops-knowledge-assistant/actions/runs/46727208416) as dated evidence, not fresh operations.

Remaining: check new CI; investigate provider fallback and claim-level support; detailed learner explanation and actual peer feedback remain unprovided. No production recovery exercise was invented.

[Review 4 peer feedback and change](REVIEW4.md).
