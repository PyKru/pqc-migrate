/**
 * PQC Migrate — minimal C integration header (HTTP JSON client outline).
 * Does not implement cryptography. Call the platform HTTP API instead.
 */
#ifndef PQC_MIGRATE_H
#define PQC_MIGRATE_H

#ifdef __cplusplus
extern "C" {
#endif

/** Base URL example: http://127.0.0.1:3457 */
typedef struct {
  const char *base_url;
  const char *bearer_token; /* optional; may be NULL */
} pqc_migrate_client;

/** POST /api/discover — body JSON path field. Returns 0 on HTTP success. */
int pqc_migrate_discover(const pqc_migrate_client *client, const char *path_json);

/** GET /api/status */
int pqc_migrate_status(const pqc_migrate_client *client);

#ifdef __cplusplus
}
#endif

#endif /* PQC_MIGRATE_H */
