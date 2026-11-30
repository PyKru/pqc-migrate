# Clean installation (v0.1.0)

Reproducible local-first install for supported platforms. Product version stays **0.1.0**.

## Supported platforms

| Platform | Runtime | Notes |
|----------|---------|-------|
| Linux x86_64 | Node.js **20**, **22**, or **24** | Primary CI / Docker base |
| macOS arm64/x86_64 | Node.js **20**, **22**, or **24** | SoftHSM optional via Homebrew |
| Windows | Node.js **20**, **22**, or **24** + WSL2 recommended | Native SoftHSM optional |

### SoftHSM2 (PKCS#11 classical RSA fixture)

SoftHSM is a **software** PKCS#11 token for labs/CI — not hardware validated. CI job `gate-hsm-kms` installs it and runs `npm run test:pkcs11` with `PQC_REQUIRE_SOFTHSM=1`.

**Ubuntu / Debian (matches GitHub `ubuntu-latest`):**

```bash
sudo apt-get update
sudo apt-get install -y softhsm2 libsofthsm2
# Module paths (first existing wins via PKCS11_MODULE / auto-detect):
#   /usr/lib/x86_64-linux-gnu/softhsm/libsofthsm2.so
#   /usr/lib/softhsm/libsofthsm2.so
export PKCS11_MODULE=/usr/lib/x86_64-linux-gnu/softhsm/libsofthsm2.so
export SOFTHSM2_CONF="$PWD/.pqc-migrate/softhsm/softhsm2.conf"
npm run test:pkcs11
```

**macOS:** `brew install softhsm` then set `PKCS11_MODULE` to the Homebrew `libsofthsm2.so` path.

Without SoftHSM, integration tests soft-skip unless `PQC_REQUIRE_SOFTHSM=1`.

## Reproducible install

```bash
git clone <repo-url> pqc-migrate && cd pqc-migrate
# Prefer lockfile install (peer deps: pkcs11js)
npm ci
npm test
npm run install:smoke
```

Air-gapped: copy the repo + `node_modules` tarball (or a pre-built image) into the environment; no outbound network is required for discover → assess → plan → simulate after install.

## Smoke checks (`npm run install:smoke`)

1. `package.json` version is `0.1.0`  
2. Node major is 20, 22, or 24  
3. Lockfile present  
4. CLI `selftest` path resolves  
5. Sample estate exists for discovery  

## Docker install

```bash
docker compose -f deployment/docker/docker-compose.yml build
docker compose -f deployment/docker/docker-compose.yml up -d
curl -sf http://127.0.0.1:3457/api/status
```

See [`docs/pilot-readiness.md`](./pilot-readiness.md) for the full pilot pack.
