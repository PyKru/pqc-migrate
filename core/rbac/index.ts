export type Role = "viewer" | "operator" | "approver" | "admin";

export interface Principal {
  id: string;
  displayName: string;
  role: Role;
}

const ROLE_PERMS: Record<Role, Set<string>> = {
  viewer: new Set(["discover", "assess", "report", "status", "compatibility"]),
  operator: new Set([
    "discover",
    "assess",
    "report",
    "status",
    "compatibility",
    "migration.simulate",
    "encrypt",
    "decrypt",
  ]),
  approver: new Set([
    "discover",
    "assess",
    "report",
    "status",
    "compatibility",
    "migration.simulate",
    "migration.execute",
    "orchestrate",
    "encrypt",
    "decrypt",
  ]),
  admin: new Set([
    "discover",
    "assess",
    "report",
    "status",
    "compatibility",
    "migration.simulate",
    "migration.execute",
    "orchestrate",
    "encrypt",
    "decrypt",
    "policy.write",
    "keys.rotate",
  ]),
};

export function can(principal: Principal, action: string): boolean {
  return ROLE_PERMS[principal.role]?.has(action) ?? false;
}

export function assertCan(principal: Principal, action: string) {
  if (!can(principal, action)) {
    throw new Error(
      `RBAC denied: role=${principal.role} cannot perform "${action}"`,
    );
  }
}

export const DEMO_PRINCIPALS: Principal[] = [
  { id: "u-viewer", displayName: "Viewer", role: "viewer" },
  { id: "u-operator", displayName: "Operator", role: "operator" },
  { id: "u-approver", displayName: "Approver", role: "approver" },
  { id: "u-admin", displayName: "Admin", role: "admin" },
];
