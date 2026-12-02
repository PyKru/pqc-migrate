/**
 * L-CRCR3-04 suite hygiene — opt-in lab override for INTEGRITY_VERIFIED
 * elevation in specific tests. Not set suite-wide via package.json.
 */
export function withLabIrInt01Override<T>(fn: () => T): T {
  const envMut = process.env as NodeJS.ProcessEnv & {
    CRI_IR_INT_01_LAB_OVERRIDE?: string;
  };
  const prev = envMut.CRI_IR_INT_01_LAB_OVERRIDE;
  envMut.CRI_IR_INT_01_LAB_OVERRIDE = "1";
  try {
    return fn();
  } finally {
    if (prev === undefined) delete envMut.CRI_IR_INT_01_LAB_OVERRIDE;
    else envMut.CRI_IR_INT_01_LAB_OVERRIDE = prev;
  }
}
