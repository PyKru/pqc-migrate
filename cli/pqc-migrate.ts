#!/usr/bin/env node
/**
 * pqc-migrate — enterprise CLI for post-quantum migration operations.
 * Destructive / mutating commands require --authorize YES.
 */
import {
  assessDiscovery,
  loadRiskWeights,
  parseRiskPosture,
} from "../migration/assessment";
import {
  assessEncryptedData,
  discoverCryptoEstate,
} from "../migration/discovery";
import { buildSequencingReport } from "../migration/planning/dependency-map";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
  simulateNewWrite,
} from "../migration/execution";
import { roundTripProof } from "../migration/validation";
import { inventoryCertificates } from "../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../infrastructure/tls/assess";
import {
  createHybridKeyring,
  evaluateSlhDsa,
  generateHybridKemKeyPair,
  hybridKemDecapsulate,
  hybridKemEncapsulate,
  toBase64,
  utf8Encode,
} from "../core/crypto";
import {
  createDefaultPolicy,
  createPolicyForPosture,
  enforceNegotiation,
  enforceNegotiationForPosture,
  MIGRATION_PHASES,
  type MigrationPhase,
} from "../core/policy-engine";
import { ALGORITHM_REGISTRY } from "../core/algorithm-registry";
import {
  hsmProvisionKey,
  hsmPublicMaterial,
  kmsCreateKey,
  kmsDecapsulate,
  kmsEncapsulate,
  listProviders,
} from "../core/providers";
import { toYaml } from "../core/reporting/formats";
import { configureLogger, log } from "../core/logging/logger";
import { cliMutateAuthz } from "./authorize-mutate";
import { readFileSync } from "node:fs";
import path from "node:path";

type Format = "json" | "text" | "yaml" | "html" | "csv";

function argValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

function hasFlag(args: string[], name: string): boolean {
  return args.includes(name);
}

/** Parse `--collectors`; empty list after parse fails closed (L-SILENT-COLLECTOR). */
function parseCollectorsFlag(
  collectorsRaw: string | undefined,
  defaults: string[],
): { ok: true; ids: string[] } | { ok: false; message: string } {
  if (collectorsRaw === undefined) {
    return { ok: true, ids: defaults };
  }
  const ids = collectorsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (ids.length === 0) {
    return {
      ok: false,
      message:
        'Invalid --collectors: empty list after parsing. Provide one or more registered collector ids (comma-separated), or omit --collectors for defaults.',
    };
  }
  return { ok: true, ids };
}

function packageVersion(): string {
  try {
    const pkg = JSON.parse(
      readFileSync(path.resolve(__dirname, "../package.json"), "utf8"),
    ) as { version?: string };
    return pkg.version ?? "0.1.0";
  } catch {
    return "0.1.0";
  }
}

function print(data: unknown, format: Format) {
  if (format === "text" && typeof data === "string") {
    console.log(data);
    return;
  }
  if (format === "yaml") {
    console.log(typeof data === "string" ? data : toYaml(data));
    return;
  }
  if (format === "html" || format === "csv") {
    console.log(typeof data === "string" ? data : JSON.stringify(data, null, 2));
    return;
  }
  console.log(JSON.stringify(data, null, 2));
}

function usage() {
  return `pqc-migrate — PQC Migrate (Post-Quantum Cryptographic Migration Platform)

Discovery & assessment (first product):
  discover --path <dir> [--deep|--no-deep] [--runtime --pid <n> --authorize YES]
  discovery run --path <dir> [--collectors certificates,tls-config,apache-tls[,…]] [--tls host:port --authorize-tls YES] [--passive <dir>] [--out <file.json>] [--preserve-evidence]
  discovery plan --path <dir> [--collectors certificates,tls-config,apache-tls,jwks,ssh,kubernetes-tls[,…]] [--posture baseline|elevated|emergency] [--out <file.json>]
  discovery ri --path <dir> [--collectors certificates,jwks,source-code,ssh,tls-config[,…]] [--posture baseline|elevated|emergency] [--authorize-ri-feed YES] [--out <file.json>]
  discovery reassess --path <dir> [--collectors …] [--posture baseline|elevated|emergency] [--include-ri] [--authorize-ri-feed YES] [--out <file.json>]
  discovery passive import --input <telemetry-dir> [--out <file.json>]
  discovery passive verify --inventory <inventory.json> | --manifest <manifest.json>
  inventory --path <dir>
  assess --path <dir> [--weights <json>] [--posture baseline|elevated|emergency]
  report --path <dir> [--weights <json>] [--posture baseline|elevated|emergency] [--format json|yaml|html|csv] [--out <file>]
  maturity --path <dir> [--posture baseline|elevated|emergency]
  certificates inspect --path <dir>
  tls assess --path <dir>
  tls endpoint --host <name> --authorize YES [--port 443] [--max-connections 12] [--sni name] [--alpn h2,http/1.1]
  data inspect --path <dir>
  ssh assess --path <dir>
  plan --path <dir> [--weights <json>] [--posture baseline|elevated|emergency]
  hsm probe|provision --label <name>
  kms create --alias <name>
  kms status
  custody status

Interop (compose external intelligence — do not rebuild scanners):
  cbom export --path <dir> [--out <file.json>] [--spec-version 1.6|1.7]
  cbom from-inventory --file <inventory.json> [--out <cbom.json>] [--spec-version 1.6|1.7]
  cbom import --file <cbom.json>
  cbom validate --file <cbom.json> [--schema]
  adapter pqcscan parse --file <scan.json>
  adapter oqs probe
  evidence package --path <dir> [--out <dir>] [--posture baseline|elevated|emergency]
  evidence verify --dir <evidence-dir>
  pilot evidence --path <dir> [--out <dir>]

Crypto / providers:
  compatibility
  algorithms
  providers
  openssl probe
  selftest
  kats
  phase3 evaluate
  policy packs|show --pack <id>

Enterprise (phases 4–5):
  certificates plan --path <dir>
  certificates interop
  tls hybrid
  validate
  orchestrate [--authorize YES]
  security assess
  security evidence
  enterprise all --path <dir>
  pilot validate [--path <dir>]
  estate assess [--path <dir>] [--posture baseline|elevated|emergency]
  bench
  audit [--out <file>]

Migration:
  migration simulate [--message <text>] [--phase <phase>]
  migration execute --message <text> --authorize YES [--phase <phase>]
  migration proof [--phase <phase>]
  migration status
  migration rollback --authorize YES
  migration target --kind database-tde|backup-kek|cloud-kms|certificate|tls-terminator|application-envelope

CVR research intelligence (Phase 2):
  cvr case create [--label <s>] [--seed <s>] --store <dir>
  cvr research ingest --case <id>|--create-case --artifact <path> [--source <id>] --store <dir>
  cvr research list|show --case <id> [--disclosure <id>] --store <dir>
  cvr research demo [--store <dir>]
  cvr research sources
  cvr claims list|show|extract|assess|verify-evidence --case <id> …
  cvr scope show --case <id> [--scope <id>|--claim <id>] --store <dir>

CVR Phase 3 organizational exposure (lab/non-authoritative; CRI-00 EXTERNAL_HOLD):
  cvr phase3 demo [--store <dir>] [--repo <dir>]

CRI shared research intelligence (CRI-ENGINEERING-08 + CRI-03 diversity + CRI-04 hybrid + CRI-05 agility):
  cri cirg [--store <dir>] [--repo <dir>]
  cri foundation --store <dir> (--parameter-set|--family|--claim) <id>
  cri diversity [--store <dir>] [--with-hash-alt] [--persist]
  cri hybrid [--store <dir>] [--persist]
  cri agility [--store <dir>] [--persist]
  cri complexity --store <dir> --claim <id>
  cri correct-structure --store <dir> --parameter-set <id> --algebraic-structure <id|null> --rationale <text>
  cri demo [--store <dir>] [--repo <dir>]
  cri catalog --store <dir>
  cri ingest --store <dir> --artifact <path> --title <t> [--published-at <iso>]
  cri verify --store <dir> --source <id>
  cri status --store <dir>
  cri pipeline --store <dir>
  cri help

Global:
  --version
  --help
  --format json|yaml|html|csv|text
  --out <file>   (write report body for html/csv/json/yaml)
  --verbose | --quiet
  --authorize YES

Exit codes: 0 ok · 1 usage/error · 2 authorization refused · 3 invalid input

Phases: ${MIGRATION_PHASES.join(", ")}
Local-first: discovery and reports stay on this machine unless you copy --out files.
`;
}

async function fullReport(
  root: string,
  weightsPath?: string,
  postureRaw?: string,
) {
  const weights = await loadRiskWeights(weightsPath);
  const riskPosture = parseRiskPosture(postureRaw);
  const discovery = await discoverCryptoEstate(root);
  const encrypted = await assessEncryptedData(root);
  const certificates = await inventoryCertificates(root);
  const tls = await assessTlsConfigs(root);
  const assessment = assessDiscovery(discovery, weights, encrypted, {
    riskPosture,
  });
  const sequencing = buildSequencingReport({
    discovery,
    assessment,
    certificates,
    tls,
    encrypted,
  });
  return { discovery, encrypted, certificates, tls, assessment, sequencing };
}

async function writeOut(path: string | undefined, body: string) {
  if (!path) {
    console.log(body);
    return;
  }
  const { writeFileSync, mkdirSync } = await import("node:fs");
  const { dirname } = await import("node:path");
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
  console.error(`Wrote ${path}`);
}

async function main() {
  const args = process.argv.slice(2);
  const format = (argValue(args, "--format") as Format) || "json";
  const outPath = argValue(args, "--out");
  const cmd = args[0];
  const sub = args[1];

  configureLogger({
    quiet: hasFlag(args, "--quiet"),
    level: hasFlag(args, "--verbose") ? "debug" : "info",
  });

  if (cmd === "--version" || cmd === "-V" || cmd === "version") {
    console.log(`pqc-migrate ${packageVersion()}`);
    return;
  }

  if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") {
    console.log(usage());
    return;
  }

  if (cmd === "openssl" && (sub === "probe" || !sub)) {
    const {
      probeOpenSsl,
      opensslCliRsaRoundTrip,
      ensureOpenSslProviderRegistered,
      openSslHonestyBanners,
      assertOpenSslHonesty,
      CRI_OPENSSL_HONESTY_ID,
    } = await import("../core/providers/openssl-provider");
    ensureOpenSslProviderRegistered();
    const probe = probeOpenSsl();
    assertOpenSslHonesty({
      pqcBackend: probe.pqcBackend,
      fips1403ModuleValidated: probe.fips1403ModuleValidated,
      oqsDetectionChangesDispatch: probe.oqsDetectionChangesDispatch,
      executedThroughOpenSsl: false,
      openSslPqExecOptIn: false,
      wholeProductFips1403Claimed: false,
      notes: probe.notes,
    });
    const honestyBanners = openSslHonestyBanners();
    for (const line of honestyBanners) {
      console.error(`[honesty] ${line}`);
    }
    // L-OPENSSL-CLI-PROBE: top-level honestyId/banners parity with custody CLI.
    print(
      {
        honestyId: CRI_OPENSSL_HONESTY_ID,
        honestyBanners,
        probe,
        cliRsa: opensslCliRsaRoundTrip(),
      },
      format,
    );
    return;
  }

  if (cmd === "cbom") {
    const root = argValue(args, "--path") || "./examples/sample-estate";
    if (sub === "from-inventory") {
      const file = argValue(args, "--file");
      if (!file) {
        console.error("cbom from-inventory requires --file <inventory.json>");
        process.exitCode = 3;
        return;
      }
      if (hasFlag(args, "--no-preserve-evidence")) {
        console.error(
          "Refusing --no-preserve-evidence: CRI-COLLECT-05 requires full multi-observation CBOM aggregation (CL-06 closed).",
        );
        process.exitCode = 3;
        return;
      }
      try {
        const { discoveryInventoryToCbom } = await import("../discovery");
        const { normalizeCbomSpecVersion } = await import("../core/interop/cbom");
        const inventory = JSON.parse(readFileSync(file, "utf8"));
        const specRaw = argValue(args, "--spec-version");
        const specVersion = specRaw
          ? normalizeCbomSpecVersion(specRaw)
          : undefined;
        if (specRaw && !specVersion) {
          console.error(
            `Unsupported --spec-version "${specRaw}"; use 1.6 or 1.7`,
          );
          process.exitCode = 3;
          return;
        }
        const document = discoveryInventoryToCbom(
          inventory,
          specVersion ? { specVersion } : undefined,
        );
        const body = JSON.stringify(document, null, 2);
        const dest = outPath || argValue(args, "--out");
        await writeOut(dest, body);
        if (dest) {
          print(
            {
              ok: true,
              componentCount: document.components.length,
              aggregation: "CRI-COLLECT-05",
              preserveEvidence: true,
              out: dest,
            },
            format,
          );
        } else {
          // body already written to stdout via writeOut(undefined)
        }
      } catch (e) {
        console.error(e instanceof Error ? e.message : String(e));
        process.exitCode = 3;
      }
      return;
    }
    if (sub === "export") {
      const { assessSshConfigs } = await import("../infrastructure/ssh/assess");
      const { exportCbom, normalizeCbomSpecVersion } = await import(
        "../core/interop/cbom"
      );
      const discovery = await discoverCryptoEstate(root);
      const certificates = await inventoryCertificates(root);
      const tls = await assessTlsConfigs(root);
      const ssh = await assessSshConfigs(root);
      const specRaw = argValue(args, "--spec-version");
      const specVersion = specRaw
        ? normalizeCbomSpecVersion(specRaw)
        : undefined;
      if (specRaw && !specVersion) {
        console.error(
          `Unsupported --spec-version "${specRaw}"; use 1.6 or 1.7`,
        );
        process.exitCode = 3;
        return;
      }
      const result = exportCbom({
        discovery,
        certificates,
        tls,
        ssh,
        rootName: root,
        ...(specVersion ? { specVersion } : {}),
      });
      const body = JSON.stringify(result.document, null, 2);
      await writeOut(outPath || argValue(args, "--out"), body);
      if (outPath || argValue(args, "--out")) {
        print(
          {
            ok: true,
            componentCount: result.componentCount,
            unmappedCount: result.unmapped.length,
            out: outPath || argValue(args, "--out"),
          },
          format,
        );
      }
      return;
    }
    if (sub === "import" || sub === "validate") {
      const file = argValue(args, "--file");
      if (!file) {
        console.error("cbom import/validate requires --file <cbom.json>");
        process.exitCode = 3;
        return;
      }
      const { validateCbomDocument, validateCbomAgainstOfficialSchema, ingestCbom } =
        await import("../core/interop/cbom");
      let parsed: unknown;
      try {
        parsed = JSON.parse(readFileSync(file, "utf8"));
      } catch (e) {
        console.error(
          `Malformed JSON: ${e instanceof Error ? e.message : String(e)}`,
        );
        process.exitCode = 3;
        return;
      }
      if (sub === "validate") {
        const useSchema =
          args.includes("--schema") ||
          args.includes("--authoritative") ||
          process.env.PQC_CBOM_SCHEMA === "1";
        const validation = useSchema
          ? validateCbomAgainstOfficialSchema(parsed)
          : validateCbomDocument(parsed);
        print(validation, format);
        if (!validation.ok) process.exitCode = 3;
        return;
      }
      const ingested = ingestCbom(parsed);
      print(ingested, format);
      if (!ingested.ok) process.exitCode = 3;
      return;
    }
    console.error("cbom requires export | from-inventory | import | validate");
    process.exitCode = 1;
    return;
  }

  if (cmd === "adapter") {
    if (sub === "pqcscan") {
      const action = args[2] || "parse";
      if (action !== "parse") {
        console.error(
          "adapter pqcscan supports parse only (does not recreate scanning)",
        );
        process.exitCode = 1;
        return;
      }
      const file = argValue(args, "--file");
      if (!file) {
        console.error("adapter pqcscan parse requires --file <scan.json>");
        process.exitCode = 3;
        return;
      }
      const {
        parsePqcscanJsonFile,
        pqcscanFindingsToDependencies,
      } = await import("../core/interop/adapters/pqcscan");
      const parsed = parsePqcscanJsonFile(file);
      print(
        {
          ...parsed,
          dependencies: pqcscanFindingsToDependencies(parsed.findings),
        },
        format,
      );
      if (!parsed.ok) process.exitCode = 3;
      return;
    }
    if (sub === "oqs") {
      const { discoverOqsCapabilities } = await import(
        "../core/interop/adapters/oqs"
      );
      print(discoverOqsCapabilities(), format);
      return;
    }
    console.error("adapter requires pqcscan | oqs");
    process.exitCode = 1;
    return;
  }

  if (cmd === "evidence" || (cmd === "pilot" && sub === "evidence")) {
    const action = cmd === "evidence" ? sub : "package";
    if (action === "verify") {
      const dir = argValue(args, "--dir") || argValue(args, "--out");
      if (!dir) {
        console.error("evidence verify requires --dir <evidence-dir>");
        process.exitCode = 3;
        return;
      }
      const { verifyEvidencePackage } = await import(
        "../core/evidence/package"
      );
      const result = verifyEvidencePackage(dir);
      print(result, format);
      if (!result.ok) process.exitCode = 3;
      return;
    }
    if (action === "package" || cmd === "pilot") {
      const root = argValue(args, "--path") || "./examples/sample-estate";
      const out =
        argValue(args, "--out") ||
        `./docs/evidence/partner-package-${Date.now()}`;
      const { buildEvidencePackage } = await import(
        "../core/evidence/package"
      );
      try {
        const result = await buildEvidencePackage({
          estatePath: root,
          outDir: out,
          posture: argValue(args, "--posture"),
        });
        print(
          {
            ok: true,
            outDir: result.outDir,
            bundleSha256: result.manifest.integrity.bundleSha256,
            packageVersion: result.manifest.packageVersion,
            fileCount: result.manifest.files.length,
          },
          format,
        );
      } catch (e) {
        console.error(e instanceof Error ? e.message : String(e));
        process.exitCode = 1;
      }
      return;
    }
    console.error("evidence requires package | verify");
    process.exitCode = 1;
    return;
  }

  if (cmd === "selftest") {
    const { runPqcSelfTests } = await import("../core/crypto/self-tests");
    print(runPqcSelfTests(), format);
    return;
  }

  if (cmd === "kats") {
    const { runOfficialStyleKats } = await import("../core/crypto/kats");
    print(runOfficialStyleKats(), format);
    return;
  }

  if (cmd === "validate") {
    const { runValidationSuite } = await import("../migration/validation/suite");
    print(await runValidationSuite(), format);
    return;
  }

  if (cmd === "policy" && sub === "packs") {
    const { listPolicyPacks } = await import("../core/policy-engine/packs");
    print(listPolicyPacks(), format);
    return;
  }

  if (cmd === "policy" && sub === "show") {
    const { loadPolicyPack } = await import("../core/policy-engine/packs");
    const pack = (argValue(args, "--pack") || "default") as
      | "default"
      | "finance-strict"
      | "healthcare-hndl"
      | "hybrid-pilot"
      | "pq-cutover";
    print(loadPolicyPack(pack), format);
    return;
  }

  if (cmd === "audit") {
    const { getAuditTrail, persistAuditTrail, auditEvent } = await import(
      "../core/audit/log"
    );
    auditEvent({
      action: "cli.audit",
      dryRun: true,
      authorized: false,
      detail: "audit trail snapshot",
      actor: "cli",
    });
    if (outPath) {
      print({ path: persistAuditTrail(outPath), events: getAuditTrail() }, format);
    } else {
      print(getAuditTrail(), format);
    }
    return;
  }

  if (cmd === "pilot" && (sub === "validate" || !sub)) {
    const { runPilotValidation } = await import("../migration/pilot/validate");
    const estate =
      argValue(args, "--path") || "./examples/pilot-estate";
    print(await runPilotValidation(estate), format);
    return;
  }

  if (cmd === "estate" && (sub === "assess" || !sub)) {
    const { assessEnterpriseEstate } = await import(
      "../migration/estate/assess-enterprise"
    );
    const estate =
      argValue(args, "--path") || "./examples/enterprise-estate";
    let riskPosture;
    try {
      riskPosture = parseRiskPosture(argValue(args, "--posture"));
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 3;
      return;
    }
    const result = await assessEnterpriseEstate(estate, { riskPosture });
    print(
      {
        productVersion: result.productVersion,
        coherent: result.coherent,
        failures: result.failures,
        coverage: result.coverage,
        discoveryTotal: result.discoveryTotal,
        organizationScore: result.organizationScore,
        maturityLevel: result.maturityLevel,
        riskPosture: result.riskPosture,
        postureBanner: result.postureBanner,
        rsaUrgency: result.rsaUrgency,
        purePqEndState: result.purePqEndState,
        classicalDependencyCount: result.classicalDependencyCount,
        historicalPlaybookTitle: result.historicalPlaybookTitle,
        custodyHardwareBacked: result.custodyHardwareBacked,
        encryptedEnvelopeCandidates: result.encryptedEnvelopeCandidates,
        certificateCount: result.certificateCount,
        sequencingWaves: result.sequencingWaves,
        executiveSummary: result.executiveSummary,
        auditCorrelationId: result.auditCorrelationId,
      },
      format,
    );
    return;
  }

  if (cmd === "ssh" && sub === "assess") {
    const { assessSshConfigs } = await import("../infrastructure/ssh/assess");
    print(
      await assessSshConfigs(argValue(args, "--path") || "./examples/sample-estate"),
      format,
    );
    return;
  }

  if (cmd === "algorithms") {
    print(ALGORITHM_REGISTRY, format);
    return;
  }

  if (cmd === "providers") {
    print(
      listProviders().map((p) => ({ id: p.id, label: p.label })),
      format,
    );
    return;
  }

  if (cmd === "compatibility") {
    const { buildCompatibilityReport } = await import("../core/compatibility");
    print(
      MIGRATION_PHASES.map((phase) => buildCompatibilityReport(phase)),
      format,
    );
    return;
  }

  if (cmd === "phase3" && sub === "evaluate") {
    const slh = evaluateSlhDsa();
    const keys = generateHybridKemKeyPair();
    const enc = hybridKemEncapsulate({
      recipientEcdhPublicKey: keys.ecdhPublicKey,
      recipientMlkemPublicKey: keys.mlkemPublicKey,
    });
    const dec = hybridKemDecapsulate({
      ciphertext: enc.ciphertext,
      recipientEcdhSecretKey: keys.ecdhSecretKey,
      recipientMlkemSecretKey: keys.mlkemSecretKey,
    });
    const handle = hsmProvisionKey("cli-eval");
    const alias = `cli/${Date.now()}`;
    kmsCreateKey(alias);
    const kmsCt = kmsEncapsulate(alias);
    kmsDecapsulate(alias, kmsCt.cipherText);

    const policy = createDefaultPolicy();
    const denied = enforceNegotiation(policy, {
      requested: "ML-KEM-768",
      negotiated: "RSA-OAEP-SHA256",
    });
    policy.allowExplicitDowngrade = true;
    policy.allowedDowngrades.push({ from: "ML-KEM-768", to: "ML-KEM-512" });
    const allowed = enforceNegotiation(policy, {
      requested: "ML-KEM-768",
      negotiated: "ML-KEM-512",
      reason: "interop pilot",
    });
    const emergencyPolicy = createPolicyForPosture("emergency");
    const emergencyDenied = enforceNegotiationForPosture(
      emergencyPolicy,
      "emergency",
      {
        requested: "ML-KEM-768",
        negotiated: "RSA-OAEP-SHA256",
        reason: "missing audit prefix",
      },
    );

    const hsm = hsmPublicMaterial(handle);
    print(
      {
        slhDsa: slh,
        hybridKemOk: Buffer.from(enc.sharedSecret).equals(Buffer.from(dec)),
        hsm: {
          handle: hsm.handle,
          label: hsm.label,
          kemId: hsm.kemId,
          kemPublicKeyB64: toBase64(hsm.kemPublicKey),
        },
        kmsAlias: alias,
        policy: {
          denied,
          allowed,
          emergencyDenied,
          audit: policy.auditLog,
        },
        destinationHint:
          "ML-KEM-768 + ML-DSA-65 with AES-256-GCM; hybrid transition-only",
      },
      format,
    );
    return;
  }

  if (cmd === "certificates" && sub === "inspect") {
    print(
      await inventoryCertificates(argValue(args, "--path") || "./examples/sample-estate"),
      format,
    );
    return;
  }

  if (cmd === "certificates" && sub === "plan") {
    const { planCertificateLifecycle } = await import(
      "../infrastructure/certificates/lifecycle"
    );
    const inventory = await inventoryCertificates(
      argValue(args, "--path") || "./examples/sample-estate",
    );
    print(planCertificateLifecycle(inventory), format);
    return;
  }

  if (cmd === "tls" && sub === "hybrid") {
    const { assessHybridTlsStacks } = await import(
      "../infrastructure/tls/hybrid-stacks"
    );
    const tls = await assessTlsConfigs(
      argValue(args, "--path") || "./examples/sample-estate",
    );
    print(assessHybridTlsStacks(tls.summary.total), format);
    return;
  }

  if (cmd === "orchestrate") {
    const { createOrchestratorJob, advanceOrchestrator, orchestratorStatusView, rollbackOrchestrator } =
      await import("../migration/orchestration/orchestrator");
    const { authorized, authorizeToken } = cliMutateAuthz(args);
    let job = createOrchestratorJob({
      dryRun: !authorized,
      authorize: authorized,
      ...(authorizeToken !== undefined ? { authorizeToken } : {}),
      actor: "cli",
    });
    for (let i = 0; i < 16 && job.status === "active"; i++) {
      job = advanceOrchestrator(job);
    }
    print(
      {
        final: orchestratorStatusView(job),
        rollback: orchestratorStatusView(rollbackOrchestrator({ ...job })),
      },
      format,
    );
    return;
  }

  if (cmd === "security" && sub === "assess") {
    const { runSecurityAssessment } = await import("../core/security-assessment");
    print(runSecurityAssessment(), format);
    return;
  }

  if (cmd === "security" && sub === "evidence") {
    const { verifySecurityClaims } = await import(
      "../core/security-assessment/verify-claims"
    );
    print(await verifySecurityClaims(), format);
    return;
  }

  if (cmd === "certificates" && sub === "interop") {
    const { runCertificateInteropHarness } = await import(
      "../infrastructure/certificates/interop"
    );
    print(await runCertificateInteropHarness(), format);
    return;
  }

  if (cmd === "bench") {
    const { runBenchmarks } = await import("../benchmarks/run");
    print(await runBenchmarks(), format);
    return;
  }

  if (cmd === "enterprise" && (sub === "all" || !sub)) {
    const root = argValue(args, "--path") || "./examples/sample-estate";
    const { planCertificateLifecycle } = await import(
      "../infrastructure/certificates/lifecycle"
    );
    const { assessHybridTlsStacks } = await import(
      "../infrastructure/tls/hybrid-stacks"
    );
    const { createOrchestratorJob, advanceOrchestrator, orchestratorStatusView } =
      await import("../migration/orchestration/orchestrator");
    const { runSecurityAssessment } = await import("../core/security-assessment");
    const inventory = await inventoryCertificates(root);
    const tls = await assessTlsConfigs(root);
    let job = createOrchestratorJob({ dryRun: true });
    for (let i = 0; i < 16 && job.status === "active"; i++) {
      job = advanceOrchestrator(job);
    }
    print(
      {
        certificateLifecycle: planCertificateLifecycle(inventory),
        tlsHybrid: assessHybridTlsStacks(tls.summary.total),
        orchestrator: orchestratorStatusView(job),
        securityAssessment: runSecurityAssessment(),
      },
      format,
    );
    return;
  }

  if (cmd === "tls" && sub === "endpoint") {
    const host = argValue(args, "--host");
    const port = Number(argValue(args, "--port") || "443");
    const authorize = argValue(args, "--authorize") === "YES";
    const maxConnections = Number(argValue(args, "--max-connections") || "12");
    const sni = argValue(args, "--sni") || undefined;
    const alpnRaw = argValue(args, "--alpn");
    const alpn = alpnRaw
      ? alpnRaw.split(",").map((s) => s.trim()).filter(Boolean)
      : undefined;
    if (!host) {
      console.error("tls endpoint requires --host <hostname>");
      process.exitCode = 3;
      return;
    }
    if (!authorize) {
      console.error(
        "Network TLS assessment requires --authorize YES and an explicit --host scope",
      );
      process.exitCode = 2;
      return;
    }
    const { assessTlsEndpoint } = await import("../infrastructure/tls/endpoint");
    print(
      await assessTlsEndpoint({ host, port, maxConnections, sni, alpn }),
      format,
    );
    return;
  }

  if (cmd === "hsm" && sub === "probe") {
    const { probePkcs11Module, hsmListHandles } = await import(
      "../core/providers/hsm-adapter"
    );
    const { softhsmAvailable, pkcs11CapabilityMatrix } = await import(
      "../core/providers/pkcs11-softhsm"
    );
    const { softHsmHonestyBanners, CRI_SOFTHSM_HONESTY_ID } = await import(
      "../core/providers/softhsm-honesty"
    );
    print(
      {
        ...probePkcs11Module(),
        handles: hsmListHandles(),
        softhsm: softhsmAvailable(),
        capabilityMatrix: pkcs11CapabilityMatrix(),
        honestyId: CRI_SOFTHSM_HONESTY_ID,
        honestyBanners: softHsmHonestyBanners(),
      },
      format,
    );
    return;
  }

  if (cmd === "hsm" && sub === "provision") {
    const { hsmProvisionKey, hsmPublicMaterial, hsmAssertNonExportable } =
      await import("../core/providers/hsm-adapter");
    const label = argValue(args, "--label") || "default";
    const handle = hsmProvisionKey(label);
    hsmAssertNonExportable(handle);
    print({ handle, public: hsmPublicMaterial(handle) }, format);
    return;
  }

  if (cmd === "kms" && sub === "create") {
    const { kmsCreateKey, kmsAssertDescribeHasNoSecrets } = await import(
      "../core/providers/kms-adapter"
    );
    const alias = argValue(args, "--alias") || `key-${Date.now()}`;
    const created = kmsCreateKey(alias);
    kmsAssertDescribeHasNoSecrets(alias);
    print(created, format);
    return;
  }

  if (cmd === "kms" && sub === "status") {
    const { cloudKmsTrackStatus } = await import(
      "../core/providers/cloud-kms-adapter"
    );
    const { custodyStatusReport } = await import(
      "../core/providers/custody-status"
    );
    const {
      CRI_CLOUD_KMS_HONESTY_ID,
      cloudKmsHonestyBanners,
    } = await import("../core/providers/cloud-kms-honesty");
    const track = await cloudKmsTrackStatus();
    const custody = custodyStatusReport();
    print(
      {
        honestyId: CRI_CLOUD_KMS_HONESTY_ID,
        honestyBanners: cloudKmsHonestyBanners({
          backend: track.backend,
          localStack: Boolean(process.env.PQC_CLOUD_KMS_ENDPOINT),
        }),
        trackStatus: track,
        cloudKms: custody.cloudKms,
        softHsm: custody.softHsm,
        fipsPosture: custody.fipsPosture,
        certTlsPolicy: custody.certTlsPolicy,
      },
      format,
    );
    return;
  }

  if (cmd === "custody" && sub === "status") {
    const { custodyStatusReport } = await import(
      "../core/providers/custody-status"
    );
    const {
      CRI_SEALED_CUSTODY_HONESTY_ID,
      sealedCustodyHonestyBanners,
    } = await import("../core/providers/sealed-custody-honesty");
    const report = custodyStatusReport();
    print(
      {
        honestyId: CRI_SEALED_CUSTODY_HONESTY_ID,
        honestyBanners: sealedCustodyHonestyBanners(),
        sealedHsm: report.sealedHsm,
        localSealedKms: report.localSealedKms,
        softHsm: report.softHsm,
        cloudKms: report.cloudKms,
        fipsPosture: report.fipsPosture,
        certTlsPolicy: report.certTlsPolicy,
        hardwareCloudRelease: report.hardwareCloudRelease,
        prioritizedAdapterPath: report.prioritizedAdapterPath,
        disclaimer: report.disclaimer,
      },
      format,
    );
    return;
  }

  if (cmd === "tls" && sub === "assess") {
    print(
      await assessTlsConfigs(argValue(args, "--path") || "./examples/sample-estate"),
      format,
    );
    return;
  }

  if (cmd === "data" && sub === "inspect") {
    print(
      await assessEncryptedData(argValue(args, "--path") || "./examples/sample-estate"),
      format,
    );
    return;
  }

  if (cmd === "maturity") {
    const root = argValue(args, "--path") || "./examples/sample-estate";
    const weightsPath = argValue(args, "--weights");
    let postureRaw: string | undefined;
    try {
      postureRaw = argValue(args, "--posture");
      parseRiskPosture(postureRaw);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 3;
      return;
    }
    const report = await fullReport(root, weightsPath, postureRaw);
    const { assessMaturity } = await import("../engines/risk/maturity");
    const { roundTripProof } = await import("../migration/validation");
    const { createHybridKeyring } = await import("../core/crypto");
    const proof = roundTripProof(createHybridKeyring(), "hybrid-dual");
    print(
      assessMaturity({
        discovery: report.discovery,
        assessment: report.assessment,
        hasMigrationPlan: true,
        hasPqcRoundTripProof: proof.ok,
        activePhase: "rsa-legacy",
      }),
      format,
    );
    return;
  }

  if (cmd === "discovery" && sub === "plan") {
    // CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 operator surface (R1). Planning ≠ execution.
    const root = argValue(args, "--path") || "./examples/discovery-lab";
    const postureRaw = argValue(args, "--posture");
    let riskPosture;
    try {
      riskPosture = parseRiskPosture(postureRaw);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 2;
      return;
    }
    const collectorsParsed = parseCollectorsFlag(argValue(args, "--collectors"), [
      "certificates",
      "apache-tls",
      "jwks",
      "ssh",
      "kubernetes-tls",
      "tls-config",
    ]);
    if (!collectorsParsed.ok) {
      console.error(collectorsParsed.message);
      process.exitCode = 2;
      return;
    }
    try {
      const {
        runDiscovery,
        assessAndPlanFromDiscoveryInventory,
        listCollectors,
      } = await import("../discovery");
      const registered = new Set(listCollectors().map((c) => c.id));
      const unknown = [
        ...new Set(
          collectorsParsed.ids.filter((id) => !registered.has(id)),
        ),
      ];
      if (unknown.length > 0) {
        console.error(
          `Unknown --collectors id(s): ${unknown.join(", ")}. Registered: ${[...registered].sort().join(", ")}`,
        );
        process.exitCode = 2;
        return;
      }
      const inventory = await runDiscovery({
        filesystemRoots: [root],
        includeCollectors: collectorsParsed.ids,
      });
      const result = assessAndPlanFromDiscoveryInventory(inventory, {
        rootPath: root,
        riskPosture,
      });
      const payload = {
        goldenPathId: result.goldenPathId,
        mergesDualInventory: result.mergesDualInventory,
        planningImpliesExecution: result.planningImpliesExecution,
        postureBanner: result.assessment.postureBanner,
        riskPosture: result.assessment.riskPosture,
        correlatedAssetIds: result.correlatedAssetIds,
        inventoryAssetCount: result.inventory.assets.length,
        assessmentOrganizationScore: result.assessment.organizationScore,
        planWaveCount: result.plan.sequence.length,
        cbomSchemaOk:
          "ok" in result.cbomSchema ? result.cbomSchema.ok : true,
        limitations: [
          "Local/offline Discovery→CBOM→Assess→Plan spine only",
          "Planning ≠ execution; no production mutation authorization",
          "Does not merge Model A/B inventories (ADR 0002)",
          "Not CONTINUOUS_INGESTION_READY; not org CONFIRMED; not live estate complete",
        ],
        assessment: result.assessment,
        plan: result.plan,
      };
      const out = argValue(args, "--out");
      if (out) {
        const { writeFileSync } = await import("node:fs");
        writeFileSync(out, JSON.stringify(payload, null, 2));
      }
      print(payload, format);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 3;
    }
    return;
  }

  if (cmd === "discovery" && sub === "ri") {
    // CRI-DISCOVERY-RI-BINDING-01 operator surface (R2). Lab RI only.
    const root = argValue(args, "--path") || "./examples/discovery-lab";
    const postureRaw = argValue(args, "--posture");
    let riskPosture;
    try {
      riskPosture = parseRiskPosture(postureRaw);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 2;
      return;
    }
    const collectorsParsed = parseCollectorsFlag(argValue(args, "--collectors"), [
      "certificates",
      "jwks",
      "source-code",
      "ssh",
      "tls-config",
    ]);
    if (!collectorsParsed.ok) {
      console.error(collectorsParsed.message);
      process.exitCode = 2;
      return;
    }
    const authorizeRiFeed = argValue(args, "--authorize-ri-feed");
    try {
      const { mkdtempSync } = await import("node:fs");
      const { tmpdir } = await import("node:os");
      const {
        runDiscovery,
        bindDiscoveryInventoryToRiApplicability,
        assertDiscoveryRiBindingHonesty,
        listCollectors,
        AUTHORIZE_RI_RISK_ANNOTATION_FEED,
      } = await import("../discovery");
      const registered = new Set(listCollectors().map((c) => c.id));
      const unknown = [
        ...new Set(
          collectorsParsed.ids.filter((id) => !registered.has(id)),
        ),
      ];
      if (unknown.length > 0) {
        console.error(
          `Unknown --collectors id(s): ${unknown.join(", ")}. Registered: ${[...registered].sort().join(", ")}`,
        );
        process.exitCode = 2;
        return;
      }
      const inventory = await runDiscovery({
        filesystemRoots: [root],
        includeCollectors: collectorsParsed.ids,
      });
      const storeRoot = mkdtempSync(path.join(tmpdir(), "pqc-discovery-ri-cli-"));
      const result = bindDiscoveryInventoryToRiApplicability(inventory, {
        rootPath: root,
        repoRoot: path.resolve("."),
        storeRoot,
        riskPosture,
        authorizeRiskAnnotationFeed: authorizeRiFeed,
      });
      assertDiscoveryRiBindingHonesty(result);
      const payload = {
        bindingId: result.bindingId,
        mergesDualInventory: result.mergesDualInventory,
        promotesToConfirmed: result.promotesToConfirmed,
        readinessClaim: result.readinessClaim,
        continuousIngestionReady: result.continuousIngestionReady,
        organizationalConfirmed: result.organizationalConfirmed,
        riskFeedAuthorized: result.riskFeedAuthorized,
        sourceTrustClass: result.sourceTrustClass,
        correlatedAssetIds: result.correlatedAssetIds,
        inventoryAssetCount: result.inventory.assets.length,
        determinationCount: result.determinations.length,
        authorizeRiFeedRequiredToken: AUTHORIZE_RI_RISK_ANNOTATION_FEED,
        limitations: [
          "Local/offline Discovery→RI applicability binding only",
          "Research trust remains quarantined unless independently elevated elsewhere",
          "Risk feed annotations require --authorize-ri-feed YES (display only)",
          "Does not merge Model A/B inventories (ADR 0002)",
          "Not CONTINUOUS_INGESTION_READY; not org CONFIRMED; no remote adapters",
        ],
        riAnnotations: result.riAnnotations,
        assessmentWithRiFeed: result.assessmentWithRiFeed ?? null,
        goldenPathId: result.goldenPath?.goldenPathId ?? null,
      };
      const out = argValue(args, "--out");
      if (out) {
        const { writeFileSync } = await import("node:fs");
        writeFileSync(out, JSON.stringify(payload, null, 2));
      }
      print(payload, format);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 3;
    }
    return;
  }

  if (cmd === "discovery" && sub === "reassess") {
    // CRI-DISCOVERY-REASSESS-01 — R7 local reassessment (never CONTINUOUS_INGESTION_READY).
    const root = argValue(args, "--path") || "./examples/discovery-lab";
    const postureRaw = argValue(args, "--posture");
    let riskPosture;
    try {
      riskPosture = parseRiskPosture(postureRaw);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 2;
      return;
    }
    const collectorsParsed = parseCollectorsFlag(argValue(args, "--collectors"), [
      "certificates",
      "apache-tls",
      "jwks",
      "ssh",
      "kubernetes-tls",
      "tls-config",
      "source-code",
    ]);
    if (!collectorsParsed.ok) {
      console.error(collectorsParsed.message);
      process.exitCode = 2;
      return;
    }
    const includeRi = hasFlag(args, "--include-ri");
    const authorizeRiFeed = argValue(args, "--authorize-ri-feed");
    try {
      const { mkdtempSync } = await import("node:fs");
      const { tmpdir } = await import("node:os");
      const {
        runDiscovery,
        reassessDiscoveryInventory,
        assertDiscoveryReassessHonesty,
        listCollectors,
        CONTINUOUS_INGESTION_READY_FORBIDDEN,
      } = await import("../discovery");
      const registered = new Set(listCollectors().map((c) => c.id));
      const unknown = [
        ...new Set(
          collectorsParsed.ids.filter((id) => !registered.has(id)),
        ),
      ];
      if (unknown.length > 0) {
        console.error(
          `Unknown --collectors id(s): ${unknown.join(", ")}. Registered: ${[...registered].sort().join(", ")}`,
        );
        process.exitCode = 2;
        return;
      }
      const inventory = await runDiscovery({
        filesystemRoots: [root],
        includeCollectors: collectorsParsed.ids,
      });
      const storeRoot = includeRi
        ? mkdtempSync(path.join(tmpdir(), "pqc-discovery-reassess-"))
        : undefined;
      const result = reassessDiscoveryInventory(inventory, {
        rootPath: root,
        riskPosture,
        includeRi,
        authorizeRiskAnnotationFeed: authorizeRiFeed,
        repoRoot: path.resolve("."),
        storeRoot,
      });
      assertDiscoveryReassessHonesty(result);
      const payload = {
        reassessId: result.reassessId,
        honestyBanners: result.honestyBanners,
        reassessmentImpliesIngestionReady: result.reassessmentImpliesIngestionReady,
        continuousIngestionReady: result.continuousIngestionReady,
        readinessClaim: result.readinessClaim,
        organizationalConfirmed: result.organizationalConfirmed,
        mergesDualInventory: result.mergesDualInventory,
        planningImpliesExecution: result.planningImpliesExecution,
        forbiddenReadinessToken: result.forbiddenReadinessToken,
        inventoryAssetCount: result.inventoryAssetCount,
        planWaveCount: result.planWaveCount,
        correlatedAssetIds: result.correlatedAssetIds,
        goldenPathId: result.goldenPath.goldenPathId,
        includeRi,
        riBindingId: result.riBinding?.bindingId ?? null,
        riskFeedAuthorized: result.riBinding?.riskFeedAuthorized ?? false,
        // L-FEED-BODY: parity with discovery ri CLI / reassess HTTP
        assessmentWithRiFeed: result.riBinding?.assessmentWithRiFeed ?? null,
        limitations: result.limitations,
        note: `Local reassess only; never claims ${CONTINUOUS_INGESTION_READY_FORBIDDEN}`,
      };
      const out = argValue(args, "--out");
      if (out) {
        const { writeFileSync } = await import("node:fs");
        writeFileSync(out, JSON.stringify(payload, null, 2));
      }
      print(payload, format);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 3;
    }
    return;
  }

  if (cmd === "discovery" && sub === "run") {
    const root = argValue(args, "--path") || "./examples/discovery-lab";
    const { runDiscovery, discoveryInventoryToCbom } = await import(
      "../discovery"
    );
    if (hasFlag(args, "--no-preserve-evidence")) {
      console.error(
        "Refusing --no-preserve-evidence: CRI-COLLECT-05 requires full multi-observation CBOM aggregation (CL-06 closed).",
      );
      process.exitCode = 3;
      return;
    }
    // --preserve-evidence is default-on; flag accepted as explicit affirmation.
    const tlsRaw = argValue(args, "--tls");
    const tlsEndpoints = tlsRaw
      ? tlsRaw.split(",").map((part) => {
          const [host, portStr] = part.split(":");
          return { host: host!, port: Number(portStr || 443) };
        })
      : [];
    const authorizeTls = argValue(args, "--authorize-tls") === "YES";
    const passive = argValue(args, "--passive");
    const collectorsRaw = argValue(args, "--collectors");
    const includeCollectors = collectorsRaw
      ? collectorsRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;
    try {
      const inventory = await runDiscovery({
        filesystemRoots: [root],
        tlsEndpoints,
        authorizeTls: tlsEndpoints.length ? authorizeTls : undefined,
        passiveTelemetryRoots: passive ? [passive] : undefined,
        includeCollectors,
      });
      const out = argValue(args, "--out");
      if (out) {
        const { writeFileSync } = await import("node:fs");
        writeFileSync(out, JSON.stringify(inventory, null, 2));
        const cbomOut = out.replace(/\.json$/i, "") + ".cbom.json";
        writeFileSync(
          cbomOut,
          JSON.stringify(discoveryInventoryToCbom(inventory), null, 2),
        );
      }
      print(inventory, format);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 3;
    }
    return;
  }

  if (cmd === "discovery" && sub === "passive") {
    const action = args[2];
    if (action === "verify") {
      const invPath = argValue(args, "--inventory");
      const manPath = argValue(args, "--manifest");
      if (!invPath && !manPath) {
        console.error(
          "Usage: discovery passive verify --inventory <inventory.json> | --manifest <manifest.json>",
        );
        process.exitCode = 2;
        return;
      }
      try {
        const { readFileSync } = await import("node:fs");
        const {
          verifyPassiveInventoryArtifacts,
          verifyPassiveArtifactManifest,
        } = await import("../discovery");
        let report;
        if (manPath) {
          const manifest = JSON.parse(readFileSync(manPath, "utf8"));
          report = await verifyPassiveArtifactManifest(manifest);
        } else {
          const inventory = JSON.parse(readFileSync(invPath!, "utf8"));
          report = await verifyPassiveInventoryArtifacts(inventory);
        }
        print(report, format);
        if (!report.allIntact) process.exitCode = 4;
      } catch (err) {
        console.error(err instanceof Error ? err.message : String(err));
        process.exitCode = 3;
      }
      return;
    }
    if (action !== "import") {
      console.error(
        "Usage: discovery passive import --input <dir> [--out file.json]\n" +
          "       discovery passive verify --inventory <inventory.json> | --manifest <manifest.json>",
      );
      process.exitCode = 2;
      return;
    }
    const input =
      argValue(args, "--input") ||
      argValue(args, "--source-dir") ||
      "./examples/discovery-lab/passive-telemetry";
    const { runDiscovery, discoveryInventoryToCbom, ingestPassiveTelemetryRoots } =
      await import("../discovery");
    try {
      const inventory = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [input],
        includeCollectors: ["passive-network"],
      });
      const ingested = await ingestPassiveTelemetryRoots([input], {
        maxFileBytes: 8_000_000,
        maxRecords: 50_000,
        ingestedAt: inventory.finishedAt,
      });
      const out = argValue(args, "--out");
      if (out) {
        const { writeFileSync } = await import("node:fs");
        writeFileSync(out, JSON.stringify(inventory, null, 2));
        writeFileSync(
          out.replace(/\.json$/i, "") + ".cbom.json",
          JSON.stringify(discoveryInventoryToCbom(inventory), null, 2),
        );
        if (ingested.artifactManifest) {
          writeFileSync(
            out.replace(/\.json$/i, "") + ".artifact-manifest.json",
            JSON.stringify(ingested.artifactManifest, null, 2),
          );
        }
      }
      print(
        {
          kind: inventory.kind,
          summary: inventory.summary,
          assetCount: inventory.assets.length,
          passiveAssets: inventory.assets.filter((a) =>
            a.discoverySources.some((s) => s.startsWith("passive-network")),
          ).length,
          artifactDigests: ingested.artifactManifest?.digests.length ?? 0,
          limitations: inventory.limitations,
          note: "Passive import is local-only; no outbound connections; flow-only NetFlow is not TLS evidence. Use discovery passive verify to re-hash artifacts.",
        },
        format,
      );
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 3;
    }
    return;
  }

  if (
    cmd === "discover" ||
    cmd === "inventory" ||
    cmd === "assess" ||
    cmd === "report" ||
    cmd === "plan"
  ) {
    const root = argValue(args, "--path") || "./examples/sample-estate";
    const weightsPath = argValue(args, "--weights");
    const postureRaw = argValue(args, "--posture");
    try {
      parseRiskPosture(postureRaw);
    } catch (err) {
      console.error(err instanceof Error ? err.message : String(err));
      process.exitCode = 3;
      return;
    }

    if (cmd === "discover" || cmd === "inventory") {
      const deep = !hasFlag(args, "--no-deep");
      const runtime =
        hasFlag(args, "--runtime")
          ? {
              pid: Number(argValue(args, "--pid")),
              authorize: argValue(args, "--authorize") === "YES",
            }
          : undefined;
      if (runtime) {
        if (!runtime.authorize) {
          console.error("Runtime discovery requires --authorize YES");
          process.exitCode = 2;
          return;
        }
        if (!Number.isInteger(runtime.pid) || runtime.pid <= 0) {
          console.error("Runtime discovery requires --pid <positive integer>");
          process.exitCode = 3;
          return;
        }
      }
      log("info", "discovery.start", { root, readOnly: true, deep: deep });
      const report = await discoverCryptoEstate(root, { deep, runtime });
      log("info", "discovery.complete", {
        total: report.summary.total,
        rsa: report.summary.rsaCount,
      });
      print(report, format);
      return;
    }

    const report = await fullReport(root, weightsPath, postureRaw);
    if (cmd === "assess") {
      print(report.assessment, format);
      return;
    }
    if (cmd === "plan") {
      print(report.sequencing, format);
      return;
    }
    if (cmd === "report") {
      const { assessMaturity } = await import("../engines/risk/maturity");
      const { buildFoundationReportBundle, renderFoundationReport } =
        await import("../core/reporting/discovery-report");
      const { roundTripProof } = await import("../migration/validation");
      const { createHybridKeyring } = await import("../core/crypto");
      const proof = roundTripProof(createHybridKeyring(), "hybrid-dual");
      const maturity = assessMaturity({
        discovery: report.discovery,
        assessment: report.assessment,
        hasMigrationPlan: Boolean(report.sequencing),
        hasPqcRoundTripProof: proof.ok,
        activePhase: "rsa-legacy",
      });
      const bundle = buildFoundationReportBundle({
        discovery: report.discovery,
        assessment: report.assessment,
        maturity,
      });
      const fmt =
        format === "yaml" || format === "html" || format === "csv"
          ? format
          : "json";
      const body = renderFoundationReport(bundle, fmt);
      await writeOut(outPath, body);
      return;
    }
    print(report, format);
    return;
  }

  if (cmd === "cvr") {
    if (args[1] === "phase3") {
      const { dispatchCvrPhase3Command } = await import("./cvr-phase3");
      const result = await dispatchCvrPhase3Command(args);
      print(result, format);
      if (result.ok === false) process.exitCode = 1;
      return;
    }
    const { dispatchCvrCommand } = await import("./cvr-research");
    const result = await dispatchCvrCommand(args);
    print(result, format);
    if (result.ok === false) process.exitCode = 1;
    return;
  }

  if (cmd === "cri") {
    const { dispatchCriCommand } = await import("./cri-research");
    const result = await dispatchCriCommand(args);
    print(result, format);
    if (result.ok === false) process.exitCode = 1;
    return;
  }

  if (cmd === "migration") {
    const phase = (argValue(args, "--phase") as MigrationPhase) || "hybrid-dual";
    const message = argValue(args, "--message") || "pilot record";
    const { authorized: authorize, authorizeToken } = cliMutateAuthz(args);

    if (sub === "simulate") {
      const result = simulateNewWrite(message, phase);
      print(
        {
          dryRun: true,
          ok: result.ok,
          phase,
          recovered: result.recovered,
          hasRsa: Boolean(result.envelope.rsaWrappedDek),
          hasPq: Boolean(result.envelope.pqCiphertext),
          keyringId: result.keyring.id,
        },
        format,
      );
      return;
    }

    if (sub === "proof") {
      print(roundTripProof(createHybridKeyring(), phase, message), format);
      return;
    }

    if (sub === "execute") {
      if (!authorize) {
        console.error("Refusing execute without --authorize YES");
        process.exitCode = 2;
        return;
      }
      const keyring = createHybridKeyring();
      const legacy = sealLegacyRsaDemo(utf8Encode(message), keyring);
      const result = migrateLegacyBlob({
        legacy,
        keyring,
        targetPhase: phase === "rsa-legacy" ? "hybrid-dual" : phase,
        authorize: true,
        ...(authorizeToken !== undefined ? { authorizeToken } : {}),
        dryRun: false,
        actor: "cli",
      });
      const { auditEvent } = await import("../core/audit/log");
      auditEvent({
        action: "migration.execute",
        dryRun: false,
        authorized: true,
        actor: "cli",
        detail: result.job.detail,
      });
      print(
        { job: result.job, recovered: result.plaintext, keyringId: keyring.id },
        format,
      );
      return;
    }

    if (sub === "status") {
      const {
        createOrchestratorJob,
        advanceOrchestrator,
      } = await import("../migration/orchestration/orchestrator");
      const { migrationStatusFromOrchestrator } = await import(
        "../migration/workflows/targets"
      );
      let job = createOrchestratorJob({ dryRun: true });
      for (let i = 0; i < 4 && job.status === "active"; i++) {
        job = advanceOrchestrator(job);
      }
      print(
        migrationStatusFromOrchestrator({
          id: job.id,
          stage: job.currentStage,
          dryRun: job.dryRun,
          status: job.status,
          canaryPercent: job.canaryPercent,
          history: job.checkpoints.map((c) => ({ detail: c.detail })),
        }),
        format,
      );
      return;
    }

    if (sub === "rollback") {
      if (!authorize) {
        console.error("Refusing rollback without --authorize YES");
        process.exitCode = 2;
        return;
      }
      const { createOrchestratorJob, rollbackOrchestrator, orchestratorStatusView } =
        await import("../migration/orchestration/orchestrator");
      const job = createOrchestratorJob({
        dryRun: false,
        authorize: true,
        ...(authorizeToken !== undefined ? { authorizeToken } : {}),
        actor: "cli",
      });
      print(orchestratorStatusView(rollbackOrchestrator(job)), format);
      return;
    }

    if (sub === "target") {
      const { planTargetMigration } = await import("../migration/workflows/targets");
      const kind = (argValue(args, "--kind") ||
        "application-envelope") as
        | "application-envelope"
        | "database-tde"
        | "backup-kek"
        | "cloud-kms"
        | "certificate"
        | "tls-terminator";
      print(
        planTargetMigration(kind, {
          dryRun: !authorize,
          authorize,
          ...(authorizeToken !== undefined ? { authorizeToken } : {}),
          actor: "cli",
        }),
        format,
      );
      return;
    }
  }

  console.error(usage());
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
