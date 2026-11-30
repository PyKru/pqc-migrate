# Clean installation (v0.1.0)

Reproducible local-first install for supported platforms. Product version stays **0.1.0**.

## Supported platforms

| Platform | Runtime | Notes |
|----------|---------|-------|
| Linux x86_64 | Node.js **20** or **22** LTS | Primary CI / Docker base |
| macOS arm64/x86_64 | Node.js **20** or **22** LTS | SoftHSM optional via Homebrew |
| Windows | Node.js **20** or **22** LTS + WSL2 recommended | Native SoftHSM optional |

Optional: SoftHSM2 for PKCS#11 classical RSA validation (`softhsm2-util`, `libsofthsm2.so`).

## Reproducible install

```bash
git clone <repo-url> pqc-migrate && cd pqc-migrate
# Prefer lockfile install (peer deps: pkcs11js)
npm ci --legacy-peer-deps
npm test
npm run install:smoke
```

Air-gapped: copy the repo + `node_modules` tarball (or a pre-built image) into the environment; no outbound network is required for discover → assess → plan → simulate after install.

## Smoke checks (`npm run install:smoke`)

1. `package.json` version is `0.1.0`  
2. Node major is 20 or 22  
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
