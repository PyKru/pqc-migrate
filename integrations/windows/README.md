# Windows infrastructure notes

PQC Migrate’s HTTP API and CLI run on Windows via Node.js.

## Tested approach

- Run `npm run pqc -- discover --path <estate>` under Windows Node 22+
- Point dashboard/API at `localhost` for operators

## Identity / schannel

- Certificate inventory uses X.509 PEMs; convert from Windows cert stores before scan
- Do not force unsupported PQ leaves into Windows trust stores

## Not claimed

- Native CNG PQ provider coverage for every Windows SKU
