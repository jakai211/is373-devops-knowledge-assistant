# Research and Build decisions

Updated November 28, 2026. This is supporting technical documentation; the combined individual review remains in [Studio-1-Calculator/SPEC.md](https://github.com/jakai211/Studio-1-Calculator/blob/main/SPEC.md). AI assisted with implementation and analysis. No learner interpretation or peer observation is invented.

## Original sources and alternatives

| Source | Finding / application |
|---|---|
| [Lewis et al., RAG](https://arxiv.org/abs/2005.11401), inspected Nov 24 | Retrieval supplies external evidence to a generator. A retrieval-only interface is a foundation, not a completed generative RAG journey. |
| [scikit-learn text feature extraction](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction), inspected Nov 24 | Word counts and TF-IDF produce numerical text representations; normalized vectors permit cosine ranking. This implementation uses its own small JavaScript implementation, not scikit-learn. |
| [pgvector](https://github.com/pgvector/pgvector), original Plan research Nov 17 | Relational metadata and vector search in PostgreSQL fit growing datasets, but add a database service. Remains a future alternative. |
| [Neo4j graph concepts](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/), original Plan research Nov 17 | Nodes and relationships suit explicit dependency queries. Extracting and checking entities such as Host, Container and Port plus PUBLISHES_TO edges is extra work for four prose sections. |
| [MiniLM model card](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2), original Plan research Nov 17 | A neural semantic alternative with 384-dimensional vectors; tokenizer limits and model downloads need separate handling. Not installed or benchmarked in this build. |
| [Traefik file provider](https://doc.traefik.io/traefik/reference/routing-configuration/other-providers/file/), inspected Nov 24 | Existing proxy routes can reference a container on its shared network. Docker labels alone would not configure a file-only provider. |

## Decision log: Plan versus Build

The November 17 Plan proposed FastAPI + pgvector + MiniLM + local Qwen generation. That remains preserved as history. This Build uses Node 22+, a persistent JSON index, sparse TF-IDF embeddings and exact cosine search. It requires no packages, model download, GPU, database service, API account, or credentials to reproduce the retrieval journey. The local index is about 38 KB. The choice reduces setup and RAM demands while droplet capacity is unknown; it is not a claim of superior retrieval quality.

| Alternative | Benefit | Cost / decision |
|---|---|---|
| Unique keyword overlap | Transparent exact-term baseline | Unweighted words dominate. Retained in evaluation. |
| TF-IDF word vectors + exact cosine | Actual normalized numerical embeddings, persisted vocabulary/IDF, inspectable ranking | Lexical only; may miss synonyms or return irrelevant passages sharing terms. Selected bounded baseline. |
| MiniLM + pgvector / Chroma | Semantic matching and scalable storage | Model/runtime/database overhead; not measured here. Reconsider with a larger corpus and difficult paraphrases. |
| Graph or graph/vector hybrid | Multi-hop dependency representation | No demonstrated need in these questions; extra extraction/provenance complexity. Deferred. |
| Local generation | No API key; queries can stay local | Model download, RAM and CPU costs. Do not install on an unknown small shared droplet without capacity tests. |
| Hosted free-tier generation | Avoids local model memory | Account/key, quotas, external data processing. Optional Groq adapter is implemented but live inference is not tested. |

## Import, representation and retrieval

1. Read only four manifest-listed UTF-8 Markdown snapshots. Check IDs, basename-only paths, license allowlist, official HTTPS source hosts, SHA-256 and size limits. No arbitrary uploads or crawling.
2. Normalize CRLF to LF and split at paragraph boundaries, targeting 180 whitespace-delimited words. Long paragraphs use 30-word overlap. This is not a transformer-token count. Exact character offsets and content-derived IDs connect each chunk to its source.
3. Build corpus-wide IDF: `log((1 + N)/(1 + document_frequency)) + 1`. Weight each term with `(1 + log(term_count)) * IDF`, then L2 normalize. Vocabulary is corpus-derived and versioned as `tfidf-word-v1`. Query vectors use the same IDF; unknown terms disappear.
4. Persist sources, text, metadata, vectors and corpus hash to a temporary file; rename only after a complete successful import. Reimport replaces the index deterministically, rather than appending duplicates. The running process loads a snapshot at startup; restart after CLI import to use new content. One importer at a time.
5. Retrieve top four chunks with cosine at least 0.10. This small engineering threshold is not calibrated confidence. Return their full bounded source sections so adjacent warnings are visible. In particular, a port-mapping hit retains the pre-28.0.0 localhost warning.
6. Private credential/server-state questions and no-match questions abstain. This is a bounded guard, not a comprehensive factuality classifier. Other out-of-domain questions may still match common words. Users must inspect excerpts.
7. Default response is visibly labeled retrieval-only. Optional generation receives only the current question and retrieved source sections; prior chat turns are not sent. Citation IDs are checked against provided sources. Citation syntax validation does not prove semantic support or block all prompt injection.

## Permission and provenance

The allowlist is `corpus/manifest.json`. It records authors, canonical documentation URLs, upstream source blob IDs, pinned snapshot links, selected section, license, extraction notes, date and checksum. Docker excerpts are Apache-2.0 with attribution and license. The Linux cgroup excerpt is GPL-2.0-only under the kernel's baseline licensing rules; its editable source and license are distributed separately in `corpus/`. No incompatible application relicensing is asserted. The corpus is data; all third-party licenses remain attached. No job postings, private class pages, group project code, user logs or credentials are indexed.

## Actual evaluation and limits

See [query-traces.json](../evidence/query-traces.json) for actual queries, rankings, offsets, excerpt responses, citations, corpus identity and timings. E1–E4 are the original Plan questions; E5 asks for a private password; E6 is unrelated; E7 is a harder paraphrase. Both lexical methods found the expected source for E1–E4 and E7; E5/E6 abstained through the actual app evidence path. **There is no measured advantage over the keyword baseline on this small set.** Neural embeddings and generated-answer quality were not evaluated.

Tests cover deterministic persistence/reload, input rejection, altered source rejection, exact offsets, caveat preservation, API status and source responses, rate limits, and mocked provider success/invalid citations/quota/transport failures. Mock provider success is not live inference evidence. Browser checks and image CI are documented separately in CHECKS.md.

Five observable stories retained from the Plan: background execution with D1; localhost mapping plus warning with D2; distinguish exit 127 with D1; explain core/controllers with L1; refuse invented credentials. For retrieval-only mode the acceptance target is the correct visible source passage, not a synthesized answer. Full generated-answer acceptance and hosted foundations remain pending.

## Same-class foundations

[little-hours-demo](https://github.com/jakai211/little-hours-demo), [Studio 1](https://github.com/jakai211/Studio-1-Calculator), and [login/Studio 2](https://github.com/jakai211/IS373-App-Studio-studio2) are the same IS373 progression, as clarified by the user. The portfolio extends its exact existing HTML/CSS and preserves deployment files. The RAG backend adapts Studio 2's ideas of an isolated app factory, non-echoing errors, same-origin requests and response security headers; it does not copy accounts, passwords, database contents or learning records. Node replaces FastAPI for the dependency-free baseline. Studio 1 informs existing-proxy deployment and evidence provenance. SteamTrophies is another class and appears only as portfolio evidence, never as an IS373 implementation deliverable.
