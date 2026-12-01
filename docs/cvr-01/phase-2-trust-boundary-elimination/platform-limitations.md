# Platform Limitations

## Linux (tested)

- OS users `cvr-evidence` / `cvr-worker` created; store at `/var/lib/cvr-evidence`.
- Direct-write denial from app and worker verified with `sudo -u` / app UID probes.
- Unix domain sockets + HMAC IPC operational.
- Node 22: no `socket.getPeerCredential`; SO_PEERCRED not available without native addon.

## macOS

- UDS + HMAC portable.
- Distinct OS users / directory ACLs must be configured analogously (`dscl` / `chmod`).
- SO_PEERCRED unavailable (Linux-specific); Local Peer Credential (`LOCAL_PEERCRED`) not implemented.

## Windows

- UDS path not claimed. Named-pipe security model **not implemented**.
- Windows deployments are unsupported for TB-1 OS isolation in this release.

## Filesystem

- Atomic rename + fsync on Linux ext4/xfs assumed for broker commit durability.
- Network filesystems / shared mounts may weaken rename atomicity — not tested.
