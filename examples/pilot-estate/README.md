# Representative enterprise pilot estate (v0.1.0)

Synthetic multi-tier estate for Enterprise Pilot Readiness validation:

- Certificates (RSA 2048/3072/4096, ECC)
- TLS terminators (nginx/haproxy)
- SSH daemon config
- Database TDE metadata
- Backup KEK policy
- Cloud KMS shape reference
- Application envelope hints
- API gateway TLS

**No private keys.** Discovery must remain read-only.

```bash
npm run pqc -- discover --path examples/pilot-estate
npm run pilot:validate
```
