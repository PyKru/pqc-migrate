#!/usr/bin/env tsx
import { assertProductionCustody } from "../core/providers/production-custody";

const report = assertProductionCustody();
console.log(JSON.stringify(report, null, 2));
process.exit(report.ready ? 0 : 1);
