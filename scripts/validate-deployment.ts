#!/usr/bin/env tsx
/**
 * Structural Docker/Kubernetes deployment validation (v0.1.0).
 * Does not require a live cluster — validates manifests and Dockerfile contracts.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "..");
const failures: string[] = [];

function requireContains(file: string, needles: string[], label: string) {
  const abs = path.join(root, file);
  if (!existsSync(abs)) {
    failures.push(`missing ${file}`);
    return;
  }
  const body = readFileSync(abs, "utf8");
  for (const n of needles) {
    if (!body.includes(n)) failures.push(`${label}: expected "${n}" in ${file}`);
  }
}

requireContains(
  "deployment/docker/Dockerfile",
  [
    "FROM node:24",
    "EXPOSE 3457",
    "npm run build",
    '"npm", "run", "start"',
    "npm ci",
    "USER pqc",
  ],
  "Dockerfile",
);
requireContains(
  "deployment/docker/docker-compose.yml",
  ["3457:3457", "PORT", "pqc-migrate", "volumes:"],
  "compose",
);
requireContains(
  "deployment/kubernetes/deployment.yaml",
  [
    "replicas: 2",
    "/api/status",
    "containerPort: 3457",
    "pqc-migrate:0.1.0",
    "readinessProbe",
    "livenessProbe",
    "ClusterIP",
    "runAsNonRoot: true",
    "allowPrivilegeEscalation: false",
    "readOnlyRootFilesystem: true",
  ],
  "k8s",
);
requireContains(
  "deployment/kubernetes/pilot-overlay.yaml",
  ["PersistentVolumeClaim", "pqc-audit", "pilot-estate", "readOnly: true"],
  "k8s-pilot",
);

const result = {
  productVersion: "0.1.0",
  docker: existsSync(path.join(root, "deployment/docker/Dockerfile")),
  compose: existsSync(path.join(root, "deployment/docker/docker-compose.yml")),
  kubernetes: existsSync(path.join(root, "deployment/kubernetes/deployment.yaml")),
  passed: failures.length === 0,
  failures,
};
console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exit(1);
