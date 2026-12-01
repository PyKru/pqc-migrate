# CRI-01 Mathematical Foundation Taxonomy

| Field | Value |
|---|---|
| Assignment | `CRI-01-ARCHITECTURE-PROPOSAL-01` |
| Status | **Proposal only — not implemented / not authorized** |
| Parent | [`architecture-proposal.md`](./architecture-proposal.md) |

## Purpose

Vendor-neutral taxonomy of **mathematical foundations** underlying cryptographic constructions. A foundation is **not** a homogeneous security category: parameter sets, algebraic structure, and attack models must remain distinct.

## Top-level foundation classes

| Code | Foundation | Typical problem families (non-exhaustive) |
|---|---|---|
| `IF` | Integer factorization | RSA moduli; related number-field sieves |
| `FF-DL` | Finite-field discrete logarithms | Multiplicative-group DL; pairing-friendly fields (separate assumptions) |
| `EC-DL` | Elliptic-curve discrete logarithms | ECDLP over prime/binary curves; twist/security caveats as parameters |
| `LATTICE` | Lattice problems | LWE / Ring-LWE / Module-LWE / NTRU-class / SIS / related |
| `CODE` | Code-based problems | Syndrome decoding; related code families |
| `MQ` | Multivariate polynomial problems | MQ / HFE-class / related |
| `HASH` | Hash-based constructions | Stateless/stateful signatures; hash assumption binding |
| `ISOGENY` | Isogeny-based problems | Isogeny graphs / related (maturity labeled) |
| `SYM` | Symmetric cryptography | Block/stream/hash PRFs; not PQC-public-key foundations |
| `OTHER` | Emerging / uncategorized | Explicitly labeled; never silently folded into another class |

Each class may have subclasses. Classification of a **standardized algorithm** is a many-to-one or many-to-many mapping through constructions and assumptions—not a single tag on a product name.

## Lattice specialization (mandatory distinctions)

Do **not** treat “lattices” as one bucket.

| Dimension | Required discrimination |
|---|---|
| Structure | **Structured** (ring/module structure) vs **unstructured** (plain LWE / generic lattices) |
| Problem family | Ring-LWE · Module-LWE · LWE · (related: SIS, NTRU-class — separate codes) |
| Module rank | Explicit integer / symbolic parameter |
| Ring degree | Explicit (e.g. fixed \(n=256\) vs growing) |
| Modulus | \(q\) and representation |
| Error distribution | Family + parameters (e.g. centered binomial, discrete Gaussian bounds) |
| Parameter set | Named standardized sets (e.g. ML-KEM-512/768/1024) as first-class objects |
| Attack assumption class | Classical vs quantum (and hybrid classical+quantum resource models) |

### Structured vs unstructured (normative)

| Label | Meaning in this taxonomy |
|---|---|
| `STRUCTURED_LATTICE` | Hardness relies on algebraic structure (rings/modules) beyond generic lattices |
| `UNSTRUCTURED_LATTICE` | Hardness stated for generic / unstructured LWE-class instances |

A result that applies only to structured module lattices **must not** be recorded as applying to unstructured LWE without an explicit applicability determination.

### Ring-LWE / Module-LWE / LWE

| Family | Sketch |
|---|---|
| `LWE` | Learning With Errors over \(\mathbb{Z}_q^n\) (unstructured unless otherwise stated) |
| `RING_LWE` | Errors over ring \(R_q\) (degree \(n\)) |
| `MODULE_LWE` | Module rank \(k\) over ring \(R_q\); rank and degree are **separate** parameters |

**Design rule:** Fixed ring degree with increasing module rank is a different scaling regime than growing ring degree. Models must store both.

## Non-lattice notes

- **IF / FF-DL / EC-DL:** classical vs quantum (Shor-class) assumptions recorded per attack model, not collapsed into “broken.”
- **HASH:** distinguish hash primitive security from signature construction parameters (FORS/Winternitz sizes, etc.).
- **SYM:** out of scope for “PQC foundation concentration” unless explicitly linked via hybrid designs (CRI-04 territory — not authorized here).

## Mapping rule

`StandardizedAlgorithm` → `CryptographicConstruction` → `SecurityAssumption[]` → `ProblemFamily` → `MathematicalFoundation`

Never skip to “ML-KEM = lattices = weak.”

## Open taxonomy questions

1. How finely to subclass isogeny and multivariate candidates as standards evolve.
2. Whether pairing-based assumptions need a top-level class vs FF-DL subclass.
3. Cross-foundation hybrid edges (owned later by CRI-04 proposal — not implemented here).
