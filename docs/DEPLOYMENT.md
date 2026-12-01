# Existing-droplet deployment handover — not yet executed

No server was accessed or modified for this build. Target deadline supplied by the user: December 1, 2026, 1 PM EST. Hosted foundations are still required for the course Build submission.

## Resolve the actual baseline first

The portfolio repository describes `portfolio-edge`, a file-provider Traefik and QA/production routes. The later Studio 1 record describes a replacement server using `hosting-web` and assigns `j5port-qa.duckdns.org` to the calculator. **Do not assume either file set is the running configuration. Do not use that QA hostname for RAG.** Do not run the old portfolio fresh-server script, replace its proxy, remove existing containers, or publish another port 80/443.

When DigitalOcean is available, use existing authorized SSH access and inspect only:

```sh
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Ports}}'
docker network ls
free -m
df -h
```

Inspect the known proxy's Compose file and command flags locally on the server: provider type (file versus Docker), mounted dynamic configuration path, network, HTTPS entrypoint, certificate resolver. Avoid dumping environment secrets or certificate stores into evidence. Record existing portfolio/calculator HTTP results before making changes. Confirm an unused hostname, DNS target and available capacity. The app's 192 MB memory/0.5 CPU caps are proposed safeguards, not measured host fit.

## Build and add only this application

Transfer this repository's reviewed source to a new application directory. Create `.env` from `.env.example`; set `PROXY_NETWORK` to the verified existing network and `PUBLIC_ORIGIN` to the new HTTPS origin, with no trailing slash. Leave generation disabled. Set a unique immutable release tag, e.g. `RAG_IMAGE=is373-rag:<commit>`; retain the old tag for rollback.

```sh
docker compose config --quiet
docker compose build
docker compose -p is373-rag up -d
docker compose -p is373-rag ps
```

The service has no published host ports and does not mount the Docker socket. The named volume persists the imported index. On startup it imports the bundled checksum-verified corpus, replacing the derived index atomically, then serves as the non-root `node` user. Read-only application filesystem, dropped capabilities, bounded logs and health check are included.

## Integrate with the current proxy

For a **file provider**, use `deploy/traefik-rag.example.yaml` as entries to merge into the existing `http.routers` and `http.services` maps, retaining every existing route. Replace hostname, entrypoint and resolver with verified values. The service target is `http://is373-rag:8080`; the proxy must share the selected network.

If the proxy mounts a dynamic directory, a separate RAG file may be placed in that directory. If it mounts only one file, merge into that file; adding an unmounted file has no effect. Back up the current route file first and validate the merged YAML. File-provider reload behavior depends on the existing mount/watch settings; inspect logs and reload only the known proxy if necessary. Do not blindly replace its static configuration.

If the actual proxy uses the **Docker provider**, prepare equivalent uniquely named router/service labels after confirming provider and network settings; the example is deliberately not a second proxy stack. Do not apply file-only instructions to a label-only host.

## Verify and record

```sh
curl --fail --show-error https://YOUR_UNUSED_HOST/api/status
curl --fail --show-error https://YOUR_UNUSED_HOST/
```

Use the browser to ask exit 127, expand its source, and verify the localhost warning question. Capture status/mode, expected and observed results, commit/image identity, HTTPS certificate validation, resource use, and timestamp. Check portfolio and calculator again against the pre-change results. Never use `curl -k` as proof of trusted HTTPS.

Restart only this Compose service and verify the index and citations again. Reimport the same corpus and confirm identical corpus hash/counts. The index is derived from committed snapshots, so recovery can regenerate it. For a volume backup, stop only RAG briefly and copy `/app/data/index.json` from its container into a private backup; restore to an isolated test volume, reload, and compare corpus hash. Backup/restore on the droplet has not been exercised.

## Rollback

If adding RAG breaks routing, restore the backed-up dynamic route configuration and verify the original sites; stop only `docker compose -p is373-rag stop`. For an app regression, restore the previous `RAG_IMAGE` and run `docker compose -p is373-rag up -d --no-build`. The previous image regenerates its matching bundled corpus. Do not remove the shared network, proxy, certificates, or other services. Never run a global prune or `down -v` as rollback.

Generation can be enabled later using FREE-MODELS.md and private environment configuration. Do not enable a paid plan or publish private credentials. Add proxy-level abuse controls/authentication if this becomes more than a limited public class demo.


## Actual December 1 deployment

Preflight confirmed Docker-provider Traefik, network `hosting-web`, entrypoint `websecure` and resolver `letsencrypt`. No replacement proxy or new hostname was needed. The deployed app is in `/opt/is373-rag` using `docker compose -p is373-rag -f compose.yaml -f deploy/compose.shared-site.yaml`; include both files for subsequent operations. `PUBLIC_ORIGIN=https://j5port.duckdns.org` (origin only, no path). Canonical app URL includes trailing slash: https://j5port.duckdns.org/rag/ . Relative assets/API URLs and StripPrefix preserve the existing portfolio root route. No host port is published for RAG. The deployed 192 MB cap held a sampled 75.81 MiB runtime; this is not a load test.

Portfolio HTML was atomically replaced in its existing read-only Apache mount after backup to `/root/review2-backups/portfolio-before-review2.html`. To roll back portfolio content, restore that backup as the mounted `index.html`; do not replace the hosting stack. To remove the new RAG route, stop only the RAG Compose service; Docker-provider discovery removes its router. The calculator remains at its existing QA hostname. Server restart was checked; rollback and full backup/restore were not executed.
