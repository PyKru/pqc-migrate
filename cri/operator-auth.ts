/**
 * Compatibility re-export (CRI-TRANSFORM-01-B20).
 *
 * SoT moved to `capabilities/ri/operator-auth.ts`. This path remains for
 * existing importers; do not add new logic here.
 */
export type { CriOperatorRole, CriAuthContext } from "../capabilities/ri/operator-auth";
export {
  AUTHORIZE_RESEARCH_MUTATION,
  actorLabel,
  requireReconcileOperator,
  requireResearchReviewer,
  requireHistoryRewriteAuthority,
} from "../capabilities/ri/operator-auth";
