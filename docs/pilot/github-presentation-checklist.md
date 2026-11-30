# GitHub public presentation checklist (v0.1.0)

**Repo:** https://github.com/PyKru/pqc-migrate  
**Verified (API, 2026-11-30):** public · default branch `main` · HEAD includes evidence/demo work when synced  

Agents cannot always change GitHub Settings UI. Owner actions are marked **Owner**.

---

## Recommended metadata

| Field | Recommended value | Status |
|-------|-------------------|--------|
| Description | Local-first post-quantum cryptographic migration platform. Discover RSA/ECC dependencies, assess quantum exposure, and build evidence-backed migration plans while preserving existing infrastructure. | **Owner:** verify Settings → General (current description is close; prefer “quantum exposure” wording above) |
| Website | Leave empty **or** set only after a published docs/app URL exists | **Do not claim** a website — `has_pages: false`; Cursor publish-app optional |
| Topics | `post-quantum-cryptography` `pqc` `cryptographic-inventory` `quantum-readiness` `ml-kem` `ml-dsa` `cryptographic-agility` `tls` `x509` | Mostly present; **Owner:** add `cryptographic-agility` if missing; optional remove `migration-tool`/`cryptography` if decluttering |
| Social preview | `docs/media/social-preview.jpg` (also `public/og.jpg`) | **Owner:** Settings → General → Social preview → upload if not set |
| Releases | No product release required for doc-only evidence work | Keep **0.1.0** tag semantics; do not cut a fake “certification” release |

---

## README navigation (in-repo)

Already present on `main`:

- [ ] Quick Start  
- [ ] Demonstration (GitHub-playable GIF + narrated MP4 note)  
- [ ] Visual overview  
- [ ] Provider matrix link  
- [ ] Design-partner invite  
- [ ] Install verify  
- [ ] Limitations  

Positioning must stay: visibility + migration planning — not RSA replacement / obsolescence.

---

## Owner click-path (if Settings unavailable to agents)

1. Open https://github.com/PyKru/pqc-migrate → **Settings** → **General**  
2. Paste description (table above)  
3. Website: blank until published  
4. Topics: ensure list includes suggested set  
5. Scroll to **Social preview** → upload `docs/media/social-preview.jpg`  
6. Confirm README Demonstration GIF animates on the repository home page  

---

## Honesty (do not put in description)

- SoftHSM ≠ physical HSM  
- Mock cloud ≠ live AWS  
- KATs ≠ FIPS  
- No “enterprise certified” claim in the GitHub blurb  
