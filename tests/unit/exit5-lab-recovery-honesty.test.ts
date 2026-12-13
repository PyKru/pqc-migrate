/**
 * CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01 — thin lab recovery honesty unit.
 * Live backup→restore integrityOk + non-cutover; adversarial tamper fail-closed.
 * Does not seal Exit 5 Met or claim production recovery / fleet cutover.
 */
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { CRI_PQM_LEAF_EXTRACT_RECOVERY } from "../../capabilities/pqc_migration/boundary";
import {
  backupRecoveryState,
  restoreRecoveryState,
} from "../../capabilities/pqc_migration/recovery";
import {
  assertExit5LabRecoveryHonestyFloor,
  assertExit5OpsGapAnalysisHonestyFloor,
} from "../../core/security-assessment/maturity-exit-claims";

describe("CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01 lab recovery honesty", () => {
  it("backup→restore yields integrityOk without implying cutover", () => {
    const root = fs.mkdtempSync(
      path.join(os.tmpdir(), "pqc-exit5-recovery-honesty-"),
    );
    try {
      const backup = backupRecoveryState({
        checkpoints: [],
        jobs: [],
        dir: root,
      });
      const restored = restoreRecoveryState(backup.dir);
      expect(restored.integrityOk).toBe(true);
      expect(restored.checkpoints).toEqual([]);
      expect(restored.jobs).toEqual([]);
      expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.recoveryImpliesCutover).toBe(false);
      expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.destructiveByDefault).toBe(false);

      fs.writeFileSync(
        path.join(backup.dir, "state.json"),
        '{"checkpoints":[],"jobs":[],"tampered":true}',
        { mode: 0o600 },
      );
      expect(restoreRecoveryState(backup.dir).integrityOk).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it("tip floors pass live and fail adversarial cutover/integrity invent", () => {
    expect(assertExit5LabRecoveryHonestyFloor()).toBe(true);
    expect(
      assertExit5LabRecoveryHonestyFloor({ recoveryImpliesCutover: true }),
    ).toBe(false);
    expect(assertExit5LabRecoveryHonestyFloor({ integrityOk: false })).toBe(
      false,
    );
    expect(assertExit5OpsGapAnalysisHonestyFloor()).toBe(true);
    expect(
      assertExit5OpsGapAnalysisHonestyFloor({
        closesProductionOrchestrationGap: true,
      }),
    ).toBe(false);
  });
});
