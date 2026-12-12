/**
 * CRI-TLS-DECLARED-HONESTY-01 — R6 TLS declared-config honesty.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runDiscovery } from "../../../discovery";
import {
  CRI_TLS_DECLARED_HONESTY_ID,
  TLS_DECLARED_CONFIG_ONLY_NOTE,
  TLS_FILESYSTEM_K8S_ONLY_NOTE,
  TLS_PATH_REFS_NOT_OPENED_NOTE,
  assertTlsDeclaredHonesty,
  assertTlsDeclaredInventoryHonesty,
  noteClaimsTlsDeclaredInvent,
} from "../../../discovery/collectors/tls-declared-honesty";
import { DISCOVERY_HONESTY_BANNERS } from "../../../src/lib/discovery-honesty-api";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const LAB_TLS = path.join(ROOT, "examples/discovery-lab/tls-config");
const LAB_APACHE = path.join(ROOT, "examples/discovery-lab/apache-tls");
const LAB_K8S = path.join(ROOT, "examples/discovery-lab/k8s-tls");

describe("TLS declared-config honesty (R6)", () => {
  it("exports shared notes and banner", () => {
    expect(CRI_TLS_DECLARED_HONESTY_ID).toBe("CRI-TLS-DECLARED-HONESTY-01");
    expect(TLS_DECLARED_CONFIG_ONLY_NOTE).toMatch(/not negotiated/i);
    expect(TLS_FILESYSTEM_K8S_ONLY_NOTE).toMatch(/not live Kubernetes/i);
    expect(TLS_PATH_REFS_NOT_OPENED_NOTE).toMatch(/not opened/i);
    expect(DISCOVERY_HONESTY_BANNERS.tlsDeclared).toMatch(/declared config only/i);
  });

  it("locks honesty on tls-config lab fixtures", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB_TLS],
      includeCollectors: ["tls-config"],
    });
    const assets = inventory.assets.filter((a) =>
      a.discoverySources.includes("tls-config"),
    );
    expect(assets.length).toBeGreaterThanOrEqual(1);
    for (const asset of assets) {
      expect(asset.observationKind).toBe("PARSED_FROM_CONFIGURATION");
      expect(asset.observationKind).not.toBe("DIRECTLY_OBSERVED");
      expect(asset.metadata?.declaredConfigOnly).toBe("true");
      expect(asset.metadata?.negotiatedTlsAsserted).toBe("false");
      expect(asset.metadata?.certOrKeyPathsOpened).toBe("false");
      expect(asset.metadata?.liveK8sApiAsserted).toBe("false");
      const notes = asset.evidence.flatMap((e) => e.notes ?? []);
      expect(notes).toContain(TLS_DECLARED_CONFIG_ONLY_NOTE);
      expect(notes).toContain(TLS_PATH_REFS_NOT_OPENED_NOTE);
    }
    expect(() => assertTlsDeclaredInventoryHonesty(inventory)).not.toThrow();
  });

  it("locks honesty on apache-tls lab fixtures", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB_APACHE],
      includeCollectors: ["apache-tls"],
    });
    const assets = inventory.assets.filter((a) =>
      a.discoverySources.includes("apache-tls"),
    );
    expect(assets.length).toBeGreaterThanOrEqual(1);
    for (const asset of assets) {
      expect(asset.observationKind).toBe("PARSED_FROM_CONFIGURATION");
      expect(asset.metadata?.declaredConfigOnly).toBe("true");
      expect(asset.metadata?.negotiatedTlsAsserted).toBe("false");
      const notes = asset.evidence.flatMap((e) => e.notes ?? []);
      expect(notes).toContain(TLS_DECLARED_CONFIG_ONLY_NOTE);
    }
    expect(() => assertTlsDeclaredInventoryHonesty(inventory)).not.toThrow();
  });

  it("locks honesty on kubernetes-tls lab fixtures", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB_K8S],
      includeCollectors: ["kubernetes-tls"],
    });
    const assets = inventory.assets.filter((a) =>
      a.discoverySources.includes("kubernetes-tls"),
    );
    expect(assets.length).toBeGreaterThanOrEqual(1);
    for (const asset of assets) {
      expect(asset.observationKind).toBe("PARSED_FROM_CONFIGURATION");
      expect(asset.metadata?.liveK8sApiAsserted).toBe("false");
      expect(asset.metadata?.declaredConfigOnly).toBe("true");
      const notes = asset.evidence.flatMap((e) => e.notes ?? []);
      expect(notes).toContain(TLS_FILESYSTEM_K8S_ONLY_NOTE);
    }
    expect(() => assertTlsDeclaredInventoryHonesty(inventory)).not.toThrow();
  });

  it("assert rejects metadata and note invent", () => {
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "tls-config",
        observationKind: "DIRECTLY_OBSERVED",
      }),
    ).toThrow(/DIRECTLY_OBSERVED/i);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "tls-config",
        metadata: { negotiatedTlsAsserted: "true" },
      }),
    ).toThrow(/negotiatedTlsAsserted/i);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "kubernetes-tls",
        metadata: { liveK8sApiAsserted: "true" },
      }),
    ).toThrow(/liveK8sApiAsserted/i);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "apache-tls",
        notes: ["negotiated handshake observed live"],
      }),
    ).toThrow(/invent/i);
  });

  it("note invent uses claim-local negation", () => {
    expect(noteClaimsTlsDeclaredInvent("negotiated handshake observed")).toBe(
      true,
    );
    expect(noteClaimsTlsDeclaredInvent("live Kubernetes API inventory")).toBe(
      true,
    );
    expect(noteClaimsTlsDeclaredInvent("opened private key material")).toBe(
      true,
    );
    expect(noteClaimsTlsDeclaredInvent("HARDWARE-VERIFIED")).toBe(true);
    expect(noteClaimsTlsDeclaredInvent("DIRECTLY_OBSERVED")).toBe(true);
    expect(noteClaimsTlsDeclaredInvent(TLS_DECLARED_CONFIG_ONLY_NOTE)).toBe(
      false,
    );
    expect(noteClaimsTlsDeclaredInvent(TLS_FILESYSTEM_K8S_ONLY_NOTE)).toBe(
      false,
    );
    expect(noteClaimsTlsDeclaredInvent(TLS_PATH_REFS_NOT_OPENED_NOTE)).toBe(
      false,
    );
    expect(
      noteClaimsTlsDeclaredInvent("not negotiated handshake — config only"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("Not a live Kubernetes API inventory"),
    ).toBe(false);
    // Distant unrelated not must not clear invent
    expect(
      noteClaimsTlsDeclaredInvent(
        "not deprecated; negotiated handshake observed",
      ),
    ).toBe(true);
    expect(
      noteClaimsTlsDeclaredInvent(
        "This is not a typo. live Kubernetes API inventory",
      ),
    ).toBe(true);
  });

  it("L-TLS-SAME-CLAIM-NEGATION-MASK: earlier same-claim not/≠ must not clear later invent", () => {
    expect(
      noteClaimsTlsDeclaredInvent(
        "not negotiated; negotiated handshake observed",
      ),
    ).toBe(true);
    expect(
      noteClaimsTlsDeclaredInvent(
        "not a live Kubernetes API; live Kubernetes API inventory",
      ),
    ).toBe(true);
    expect(
      noteClaimsTlsDeclaredInvent(
        "paths are not opened; opened private key material",
      ),
    ).toBe(true);
    expect(
      noteClaimsTlsDeclaredInvent(
        "not HARDWARE-VERIFIED; HARDWARE-VERIFIED achieved",
      ),
    ).toBe(true);
    expect(
      noteClaimsTlsDeclaredInvent(
        "not a physical HSM; physical HSM ready",
      ),
    ).toBe(true);
    expect(
      noteClaimsTlsDeclaredInvent(
        "config only ≠ handshake; negotiated handshake observed",
      ),
    ).toBe(true);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "tls-config",
        notes: ["not negotiated; negotiated handshake observed"],
      }),
    ).toThrow(/invent/i);
  });

  it("L-TLS-ALT-NEGATION-VOCAB: never/without/hyphenated not- clear invent", () => {
    expect(
      noteClaimsTlsDeclaredInvent("never negotiated handshake"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("without negotiated handshake"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("not-negotiated handshake"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-GAPS: residual positive paraphrases invent", () => {
    expect(noteClaimsTlsDeclaredInvent("TLS was negotiated")).toBe(true);
    expect(noteClaimsTlsDeclaredInvent("live K8s API")).toBe(true);
    expect(noteClaimsTlsDeclaredInvent("opened the certificate file")).toBe(
      true,
    );
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "tls-config",
        notes: ["TLS was negotiated"],
      }),
    ).toThrow(/invent/i);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "kubernetes-tls",
        notes: ["live K8s API"],
      }),
    ).toThrow(/invent/i);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "apache-tls",
        notes: ["opened the certificate file"],
      }),
    ).toThrow(/invent/i);
  });

  it("L-TLS-VOCAB-NEARMISS: near-miss paraphrases invent", () => {
    expect(noteClaimsTlsDeclaredInvent("TLS has been negotiated")).toBe(true);
    expect(noteClaimsTlsDeclaredInvent("opened a certificate file")).toBe(true);
    expect(noteClaimsTlsDeclaredInvent("opened the cert file")).toBe(true);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "tls-config",
        notes: ["TLS has been negotiated"],
      }),
    ).toThrow(/invent/i);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "apache-tls",
        notes: ["opened a certificate file"],
      }),
    ).toThrow(/invent/i);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "tls-config",
        notes: ["opened the cert file"],
      }),
    ).toThrow(/invent/i);
  });

  it("L-TLS-CERT-ARTICLE-REGRESS / L-TLS-A-CERT-NEARMISS: article-optional cert invent", () => {
    expect(noteClaimsTlsDeclaredInvent("opened certificate file")).toBe(true);
    expect(noteClaimsTlsDeclaredInvent("opened a cert file")).toBe(true);
    expect(noteClaimsTlsDeclaredInvent("opened the certificate file")).toBe(
      true,
    );
    expect(noteClaimsTlsDeclaredInvent("opened cert file")).toBe(true);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "tls-config",
        notes: ["opened certificate file"],
      }),
    ).toThrow(/invent/i);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "apache-tls",
        notes: ["opened a cert file"],
      }),
    ).toThrow(/invent/i);
  });

  it("L-TLS-VOCAB-NEARMISS-2: next-layer paraphrases invent", () => {
    const rows = [
      "TLS has been successfully negotiated",
      "opened our certificate file",
      "opened an certificate file",
      "certificate file was opened",
      "opened the certs file",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-TLS-WAS-SUCCESS-NEARMISS / L-TLS-CERT-REVERSE-ASYMMETRY: family invent", () => {
    const rows = [
      "TLS was successfully negotiated",
      "cert file was opened",
      "certs file was opened",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-TLS-VOCAB-NEARMISS-3: next-layer paraphrases invent", () => {
    const rows = [
      "opened my certificate file",
      "opened their certificate file",
      "TLS successfully negotiated",
      "TLS was fully negotiated",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-TLS-VOCAB-NEARMISS-4: possessive cert + negotiation/handshake invent", () => {
    const rows = [
      "opened your certificate file",
      "opened its certificate file",
      "opened his certificate file",
      "opened her certificate file",
      "TLS negotiation succeeded",
      "TLS negotiation completed",
      "TLS handshake succeeded",
      "TLS handshake completed",
      "TLS handshake completed successfully",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    // Occurrence-local negation still clears
    expect(noteClaimsTlsDeclaredInvent("not opened your certificate file")).toBe(
      false,
    );
    expect(
      noteClaimsTlsDeclaredInvent("never TLS negotiation succeeded"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-5: has-succeeded / finished / ones-yours invent", () => {
    const rows = [
      "TLS negotiation has succeeded",
      "TLS negotiation has completed",
      "TLS handshake has succeeded",
      "TLS handshake has completed",
      "TLS handshake successfully completed",
      "TLS negotiation finished",
      "TLS handshake finished",
      "TLS handshake finished successfully",
      "opened ones certificate file",
      "opened yours certificate file",
      "opened this certificate file",
      "opened that certificate file",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent("never TLS negotiation has succeeded"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("not opened ones certificate file"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-6: truncated succeed / has-was-finished / these-those", () => {
    const rows = [
      "TLS negotiation succeed",
      "TLS handshake has finished",
      "TLS handshake has finished successfully",
      "TLS negotiation has finished",
      "TLS negotiation has finished successfully",
      "TLS handshake was finished",
      "TLS negotiation was finished",
      "opened these certificate file",
      "opened those certificate file",
      "opened these cert file",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent("never TLS negotiation succeed"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("not opened these certificate file"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("never TLS handshake has finished"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-7: succeeds / did-got-finish / plural certificate files", () => {
    const rows = [
      "TLS negotiation succeeds",
      "TLS handshake succeeds",
      "TLS negotiation did finish",
      "TLS handshake did finish",
      "TLS negotiation got finished",
      "TLS handshake got finished",
      "opened these certificate files",
      "opened those certificate files",
      "opened these cert files",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent("never TLS negotiation succeeds"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("not opened these certificate files"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("never TLS handshake did finish"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-8: does succeed/finish · has got finished · certificates files", () => {
    const rows = [
      "TLS negotiation does succeed",
      "TLS handshake does succeed",
      "TLS negotiation does finish",
      "TLS handshake does finish",
      "TLS handshake has got finished",
      "TLS negotiation has got finished",
      "opened these certificates files",
      "opened those certificates files",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent("never TLS negotiation does succeed"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("not opened these certificates files"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-9: will succeed|finish invent", () => {
    const rows = [
      "TLS negotiation will succeed",
      "TLS handshake will succeed successfully",
      "TLS negotiation will finish",
      "TLS handshake will finish successfully",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          observationKind: "PARSED_FROM_CONFIGURATION",
          metadata: {
            declaredConfigOnly: "true",
            negotiatedTlsAsserted: "false",
            liveK8sApiAsserted: "false",
            certOrKeyPathsOpened: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent("never TLS negotiation will succeed"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-10: is going to succeed · shall succeed|finish", () => {
    const rows = [
      "TLS negotiation is going to succeed",
      "TLS handshake is going to succeed successfully",
      "TLS negotiation shall succeed",
      "TLS handshake shall finish successfully",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          observationKind: "PARSED_FROM_CONFIGURATION",
          metadata: {
            declaredConfigOnly: "true",
            negotiatedTlsAsserted: "false",
            liveK8sApiAsserted: "false",
            certOrKeyPathsOpened: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent(
        "never TLS negotiation is going to succeed",
      ),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("not TLS handshake shall succeed"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-11: remains successful · about to/must succeed · will complete", () => {
    const rows = [
      "TLS negotiation remains successful",
      "TLS handshake remains successful",
      "TLS negotiation is about to succeed",
      "TLS handshake must succeed",
      "TLS negotiation will complete successfully",
      "TLS handshake will complete",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          observationKind: "PARSED_FROM_CONFIGURATION",
          metadata: {
            declaredConfigOnly: "true",
            negotiatedTlsAsserted: "false",
            liveK8sApiAsserted: "false",
            certOrKeyPathsOpened: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent("never TLS negotiation remains successful"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("not TLS handshake must succeed"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-12: becomes/stays successful · sure to/guaranteed · will have succeeded", () => {
    const rows = [
      "TLS negotiation becomes successful",
      "TLS handshake stays successful",
      "TLS negotiation is sure to succeed",
      "TLS handshake is guaranteed to succeed",
      "TLS negotiation will have succeeded",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          observationKind: "PARSED_FROM_CONFIGURATION",
          metadata: {
            declaredConfigOnly: "true",
            negotiatedTlsAsserted: "false",
            liveK8sApiAsserted: "false",
            certOrKeyPathsOpened: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent("never TLS negotiation becomes successful"),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent(
        "not TLS handshake is guaranteed to succeed",
      ),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-13: turns into/will remain/proves · bound to/certain to · shall have", () => {
    const rows = [
      "TLS negotiation turns into successful",
      "TLS handshake will remain successful",
      "TLS negotiation proves successful",
      "TLS handshake must be successful",
      "TLS negotiation is bound to succeed",
      "TLS handshake is certain to succeed",
      "TLS negotiation shall have succeeded",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          observationKind: "PARSED_FROM_CONFIGURATION",
          metadata: {
            declaredConfigOnly: "true",
            negotiatedTlsAsserted: "false",
            liveK8sApiAsserted: "false",
            certOrKeyPathsOpened: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent(
        "never TLS negotiation turns into successful",
      ),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("not TLS handshake is certain to succeed"),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-14: ends up/proves to be/will stay · destined to/expected to · must have", () => {
    const rows = [
      "TLS negotiation ends up successful",
      "TLS handshake proves to be successful",
      "TLS negotiation will stay successful",
      "TLS handshake is sure to be successful",
      "TLS negotiation is destined to succeed",
      "TLS handshake is expected to succeed",
      "TLS negotiation must have succeeded",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          observationKind: "PARSED_FROM_CONFIGURATION",
          metadata: {
            declaredConfigOnly: "true",
            negotiatedTlsAsserted: "false",
            liveK8sApiAsserted: "false",
            certOrKeyPathsOpened: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent(
        "never TLS negotiation ends up successful",
      ),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent(
        "not TLS handshake is expected to succeed",
      ),
    ).toBe(false);
  });

  it("L-TLS-VOCAB-NEARMISS-15: comes out/turns out/finishes as/shall stay · poised to/primed to · ought to have", () => {
    const rows = [
      "TLS negotiation comes out successful",
      "TLS handshake turns out successful",
      "TLS negotiation finishes as successful",
      "TLS handshake shall stay successful",
      "TLS negotiation is poised to succeed",
      "TLS handshake is primed to succeed",
      "TLS negotiation ought to have succeeded",
    ];
    for (const row of rows) {
      expect(noteClaimsTlsDeclaredInvent(row), row).toBe(true);
      expect(() =>
        assertTlsDeclaredHonesty({
          collectorId: "tls-config",
          observationKind: "PARSED_FROM_CONFIGURATION",
          metadata: {
            declaredConfigOnly: "true",
            negotiatedTlsAsserted: "false",
            liveK8sApiAsserted: "false",
            certOrKeyPathsOpened: "false",
          },
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsTlsDeclaredInvent(
        "never TLS negotiation comes out successful",
      ),
    ).toBe(false);
    expect(
      noteClaimsTlsDeclaredInvent("not TLS handshake is primed to succeed"),
    ).toBe(false);
  });

  it("L-TLS-ASSERT-SOFT-OMIT: empty/collector-only surfaces fail closed", () => {
    expect(() => assertTlsDeclaredHonesty({})).toThrow(
      /soft-omits invent flags/i,
    );
    expect(() =>
      assertTlsDeclaredHonesty({ collectorId: "tls-config" }),
    ).toThrow(/soft-omits invent flags/i);
    expect(() =>
      assertTlsDeclaredHonesty({
        collectorId: "tls-config",
        observationKind: "PARSED_FROM_CONFIGURATION",
        metadata: {
          declaredConfigOnly: "true",
          negotiatedTlsAsserted: "false",
          liveK8sApiAsserted: "false",
          certOrKeyPathsOpened: "false",
        },
      }),
    ).not.toThrow();
  });
});
