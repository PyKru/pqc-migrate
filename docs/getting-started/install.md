# Clean installation (v0.1.0)

Reproducible **local-first** install for supported platforms. Product version stays **0.1.0**.

This package is published as a **source repository** (`"private": true` in `package.json`). Install from git or an internal mirror with `npm ci`. A public npm CLI distribution (`npx pqc-migrate` / registry package) needs a **separate packaging decision** later — do not assume `npm install -g pqc-migrate` works today.

---

## Honesty (read before you install SoftHSM or cloud adapters)

1. SoftHSM ≠ physical HSM  
2. `cloud-kms-mock` ≠ live cloud KMS  
3. Self-tests / KATs ≠ FIPS validation  

---

## Prerequisites

| Platform | Runtime | Notes |
|----------|---------|-------|
| Linux x86_64 | Node.js **20**, **22**, or **24** | Primary CI / Docker base |
| macOS arm64/x86_64 | Node.js **20**, **22**, or **24** | SoftHSM optional via Homebrew |
| Windows | Node.js **20**, **22**, or **24** + WSL2 recommended | Native SoftHSM optional |

Optional tools: Docker (compose deploy), SoftHSM2 (PKCS#11 **fixture**), OpenSSL CLI (cert interop helpers).

---

## Exceptional path: clone → verify in one sitting

From a **completely clean** machine (no prior `node_modules`):

```bash
git clone <repo-url> pqc-migrate && cd pqc-migrate

# 1) Lockfile install (preferred — matches CI)
npm ci

# 2) Fast confidence
npm run install:smoke
npm run lint
npm run build

# 3) Full suite + progressive gates
npm test
npm run test:gates

# 4) Integration / pilot / evidence
npm run test:e2e
npm run test:pkcs11          # soft-skips without SoftHSM unless PQC_REQUIRE_SOFTHSM=1
npm run deploy:validate
npm run pilot:validate
npm run evidence
npm run limitations:status
```

Air-gapped: copy the repo + `node_modules` tarball (or a pre-built image) into the environment; after install, discover → assess → plan → simulate need no outbound network.

---

## Verification matrix (clean machine)

| Step | Command | Expect |
|------|---------|--------|
| Clean installation | `npm ci` | Exit 0; lockfile honored |
| Lint | `npm run lint` | Exit 0 |
| Production build | `npm run build` | Next.js build succeeds |
| Unit / integration tests | `npm test` | Re-run on tip before citing (CRI-DOCS-01 tip `d5a04f9` probe: **1186** passed / **3** skipped) |
| Progressive gates | `npm run test:gates` | All four gates green |
| End-to-end | `npm run test:e2e` | Lifecycle suite green |
| SoftHSM fixture | `npm run test:pkcs11` | Pass when SoftHSM installed; soft-skip otherwise |
| Pilot validation | `npm run pilot:validate` | Pilot checks pass |
| Evidence generation | `npm run evidence` | Evidence pack written under `docs/evidence/` |

**Clean-machine verification (this workspace, 2026-11-29):** after `rm -rf node_modules .next` and a fresh `npm ci`, the full matrix above exited **0** for lint, build, test, test:gates, test:e2e, test:pkcs11, pilot:validate, and evidence. Re-run the same commands on your machine before treating a clone as independently confirmed.

---

## SoftHSM2 (software PKCS#11 fixture — not hardware)

CI job `gate-hsm-kms` installs SoftHSM and runs `PQC_REQUIRE_SOFTHSM=1 npm run test:pkcs11`.

**Ubuntu / Debian:**

```bash
sudo apt-get update
sudo apt-get install -y softhsm2 libsofthsm2
export PKCS11_MODULE=/usr/lib/x86_64-linux-gnu/softhsm/libsofthsm2.so
export SOFTHSM2_CONF="$PWD/.pqc-migrate/softhsm/softhsm2.conf"
npm run test:pkcs11
```

**macOS:** `brew install softhsm`, then point `PKCS11_MODULE` at Homebrew’s `libsofthsm2.so`.

---

## Smoke checks (`npm run install:smoke`)

1. `package.json` version is `0.1.0`  
2. Node major is 20, 22, or 24  
3. Lockfile present  
4. CLI `selftest` path resolves  
5. Sample estate exists for discovery  

---

## First useful commands after install

```bash
npm run pqc -- --version
npm run pqc -- discover --path ./examples/sample-estate
npm run pqc -- assess --path ./examples/enterprise-estate --posture elevated
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html
npm run dev   # dashboard on port 3457
```

---

## Docker install

```bash
docker compose -f deployment/docker/docker-compose.yml build
docker compose -f deployment/docker/docker-compose.yml up -d
curl -sf http://127.0.0.1:3457/api/status
```

---

## Packaging note (`"private": true`)

| Today | Later (deliberate) |
|-------|--------------------|
| Source/git install via `npm ci` | Publish a scoped public package or binary |
| `"private": true` prevents accidental npm publish | Versioning, LICENSE, CLI `bin` entry, provenance |

Do not change `private` without a written distribution plan.

See [`pilot-readiness.md`](../pilot/pilot-readiness.md) for the full pilot pack and [`production-custody.md`](../pilot/production-custody.md) for AWS KMS / production go/no-go.
