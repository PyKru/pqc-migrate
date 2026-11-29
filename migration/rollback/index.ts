/**
 * Rollback keeps original RSA material available.
 * v1: document + return guidance; destructive deletion is never automatic.
 */
export function rollbackGuidance(jobId: string) {
  return {
    jobId,
    destructive: false,
    steps: [
      "Continue serving the retained legacy RSA blob / certificate.",
      "Stop issuing new PQ-only envelopes for affected systems.",
      "Revert phase to hybrid-dual or rsa-legacy via explicit authorization.",
      "Invalidate only the newly emitted hybrid envelopes if they were never consumed.",
    ],
  };
}
