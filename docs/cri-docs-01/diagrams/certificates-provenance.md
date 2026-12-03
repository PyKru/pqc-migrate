# Diagram — certificates provenance vertical (CRI-COLLECT-01)

```mermaid
flowchart TD
  FS["Scoped filesystem certs<br/>.pem/.crt/.cer/.der"] --> COL["collector: certificates<br/>method x509-parse"]
  COL --> EV["DiscoveryEvidence"]
  EV --> CSK["collectionSourceKind =<br/>filesystem_x509"]
  EV --> SP["optional sharedProvenance"]
  SP --> SK["EvidenceProvenance.sourceKind =<br/>automated_harness"]
  SP --> TC["trustClass =<br/>locally_reproducible"]
  EV --> INV["Model B inventory + executionState"]
  INV --> REC["INV-CUST receipts<br/>HMAC over verified bytes"]
  REC --> EXP["Exposure CONFIRMED gate<br/>(receipts required)"]
  SP -.->|does NOT imply| CERT["certification / FIPS / 3P attestation"]
  SP -.->|does NOT bypass| REC
```

Never write `filesystem_x509` into `EvidenceProvenance.sourceKind`.  
`provenanceImpliesCertification` → **false**.
