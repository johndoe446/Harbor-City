# Private crew | Development server

The static private game and the server edition use the same Web 27.1 client (crew wire protocol 19). The static host cannot run a long-lived Node process. HARBOR CITY ONLINE appears when the included Node server serves the client. The four-slot server is for trusted local play. No public session, subscription or third-party account is required.

## Start locally

1. Install Node 24 with node:sqlite. Open a terminal in the extracted folder containing package.json. The prebuilt client and server have no npm runtime dependencies.
2. Copy server/env.example to .env in the project root. Set HC_INVITE to a new long random private passphrase of at least 12 characters. Do not use a personal password. Keep .env private.
3. Run `node --env-file=.env server/run.cjs`. Wait for the port message. Open http://127.0.0.1:8080/ in two tabs or separate browser profiles. Keep the terminal open.
4. Select Harbor City Online. Each player chooses a different driver name, jacket and skin tone, then enters the same invite. Resume driver uses the exact name and the token saved in this browser profile. For separate devices use an authenticated private HTTPS reverse proxy to loopback and set HC_ORIGIN to that proxy's origin. Do not forward a raw port to the internet.
5. Open the front door with F. Walk inside. Each player collects one crate at the counter with F. Leave and turn toward the next marker on the same block. Enter Daybreak Market together. With both players at the counter either may press F to deliver. Both earn $175 once. Repeat from Coast Provisions.
6. E boards the amber car when it is stopped. The first player drives. The other players ride. Exit while stopped. With no driver, exit and board again to drive. Crew opens with P. Find or recall the car, return to the start, buy a pack at an open counter, or spend a pack to service the stopped car nearby. F away from interactive objects waves. Crew play is passive. The campaign, full traffic and real estate economy remain in solo mode.
7. Leave through Crew. Stop the server with Ctrl+C.

## Architecture

One Node process hosts one world. server/headless.cjs loads trusted local source in the original script order with inert rendering and DOM adapters. server/world.js reuses the collision grid, room obstacles, doors, NPC routines and vehicle simulation. The engine runs at a fixed 30 Hz with bounded catch-up. The server sends complete compact tuple snapshots, including up to four local walkers near the first block, relevant doors, the shared sedan and crew members. Inputs use ordered same-origin JSON POSTs about 10 times per second, slower in menus. No browser coordinates, money amounts, grants or damage values are accepted. Remote poses are smoothed and a short walking prediction is corrected by later snapshots. This build has no rollback or multi-server replication.

A 24-byte random bearer token identifies each profile. Only its SHA-256 digest is persisted on the server. Profile names are public to connected players. Session inactivity clears movement after 380 ms and removes the avatar after 12 seconds. The client attempts to rejoin with the same token. Rejoining after eviction returns to spawn. Closing a menu cannot pause the shared world. The server does not persist vehicle location, temporary poses, doors, weather or world clock through a restart.

server/001.sql applies schema v1 on startup. SQLite WAL with FULL synchronization and IMMEDIATE transactions stores profile identity, appearance, money, packs, crates, completed jobs and the last accepted action sequence. The two reward rows commit in one transaction. If a request is lost, the client retries its sequence. Duplicate actions are ignored. Transient world interactions and database transactions are separate. Stop the server before copying the database and any matching WAL/SHM sidecars as a unit. Restore into a new folder with matching code and point HC_DB at the recovered file before resuming. Never replace the only copy. Never store credentials, database files or backups in dist.

## Operations and privacy

Run npm start only with HC_INVITE already exported. The managed preview script is limited to the managed environment and loopback and uses a disposable in-memory database. Production-style hosting requires private HTTPS, origin configuration, proxy restrictions and protected storage. Use one process per database. Node's core HTTP server allowlists static extensions and files, rate limits requests per source address, accepts bounded JSON and validates inputs. SIGINT/SIGTERM print aggregate tick, CPU, RSS and response byte data. Tests use throwaway local databases. There is no third-party analytics SDK, public matchmaker, chat recording or external telemetry.

These are development safeguards. A profile token in browser storage grants access, can be lost on storage clearance and can be reused on the same browser. Keep separate profiles on shared machines. Invite rotation alone does not revoke existing profiles. No account recovery, simultaneous-login arbitration, moderation, abuse reporting, self-service deletion, data retention policy, audited security, encryption at rest or public service protection is provided. Use aliases and trusted participants. Public launch requires privacy, licensing, platform, child-safety and security review.

## Web 26 migration

Stop the server and copy the SQLite database and any matching WAL and SHM files together. Startup runs pending 002.sql and 003.sql migrations for older profiles. Version 3 adds cut and nails, both defaulting to zero. Use client and server from the same build. For rollback, stop the server, restore the complete backup in an empty data directory and launch the matching previous version. Do not run an older server against an upgraded database.
