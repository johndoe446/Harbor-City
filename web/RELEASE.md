# Harbor City Web 27.2 • Private development preview

Open Harbor-City-Story27.html in a desktop WebGL browser for offline Story Mode. The Pages archive contains a static build with index.html at its root. Extract the Web27 archive for the server, readable source, tests, tools and web media. Follow README.md for Node 24 local crew play. This branch is based on development/web26. Switch back to that branch to recover the previous game. Back up the SQLite database while stopped and keep the same browser origin for existing local saves.

## Changes and verification

The Web 27 checkpoint added real instrument geometry, first-person steering and rain wipers, crew dashboard data, close-up car and character detail, framing, benches and tree planters. The Web 27.1 checkpoint added an image-derived checkout emblem, jointed falls and Voronoi fracture. Web 27.2 adds continuous segment tests for effects against indexed scenery and ground. A test moving a spark five metres through a four-centimetre barrier in a single update failed before implementation and passed afterwards. Roof and clearance tests passed. The previous rain test required every drop to draw even through roofs. The updated test counts all four unobstructed layers and checks roof occlusion separately.

The production bundle compiled and its service worker and standalone script passed syntax checks. A Node browser adapter exercised the embedded boot and geometry initialization. The regression campaign covered 19 distinct suites across these checkpoints. The 27.1 pass included all 8,908 entrance checks and two independent HTTP clients, a shared vehicle, reconnect, purchase deduplication and database restart. Short local load runs reached 32 scripted clients. Those are not independent browsers or a capacity certification. Shared driving uses the existing private server. Glass debris and ragdoll poses are local effects and are not replicated.

### Matched render submissions

| High preset, 960 × 540 | Web 26 triangles | Web 27.2 triangles | Draw calls in both |
|---|---:|---:|---:|
| Driver | 76,915 | 87,114 | 145 |
| Avenue | 70,706 | 81,094 | 132 |
| Parked car | 78,566 | 87,489 | 145 |

Offline Node command capture and Mesa GLES replay, including auxiliary passes. Screens are renderer frames without browser overlays. The portrait camera changed framing. The first avenue pass submitted 91,391 triangles. Coarser distant shadow casters saved 10,297 of those, with the tradeoff of less distant fine shadow detail. The final bundle grew from 317,719 to 359,616 bytes. No trustworthy live FPS, GPU memory, or device-level performance data. No browser, iPhone, Mac, live hosting or UE5 validation in this pass.

### Scope and known issues

- Vehicle windows use 45 clipped cells per pane or half pane. At 50 regional damage the cracks appear, at 70 the interior cells separate. The damage record reproduces the glass state after loading. Up to 96 cosmetic shards can be active for 2.6 seconds. Panels are estimates and the cabin remains simplified.
- Nearby pedestrian impacts use 17 constrained points, a 90 Hz accumulator and a short recovery blend. Limits approximate joints. The simulation uses a floor plane and can intersect scenery or the vehicle. No self collision, player ragdoll or full skeletal deformation.
- Sparks, dust, smoke, spray and fragments use static obstacle bounds. Rain checks height at the drop position. Moving objects, sloped roof triangles, particle pairs and fluid interactions remain outside this solver.
- The 40 × 40 relief is a height field. Its PBR channels are estimates from the original icon, with zero metallic for ceramic. It cannot recover hidden geometry or real measured materials. The asset is visible in selected shops. The broader city and characters remain stylized.
- No public release. Further work includes independent browser testing, device profiling, moving collision surfaces, character rigging, better cabin geometry and a full release review.

---

# Harbor City Web 26 development build

Status — private development only. The original Web 25 remains on development/web25. This build uses WebGL 1 and JavaScript, with a separate Node 24 and SQLite server. UE5 was unchanged. No hosting or public launch.

## Verified work

The production bundle built successfully. Node syntax checks passed for the game, service worker and embedded Story script. The standalone boot check used a mock browser environment with full geometry generation. Source simulation and local server tests passed for damage, simulation, doors, neighborhood, media, region, circuit, coastrun, graphics26, barber26, venues26, material25, boot25, modes24, online24 and network. Tests ran across checkpoints. The final contact-shadow ordering change was followed by graphics26, simulation, modes24, doors, standalone boot and six scene replays.

The door sweep checked 8,908 entrances and sampled 45 room meshes. It does not establish interior artistic quality or full pathfinding coverage. Display geometry checks ran on 673 shop lots. Independent HTTP clients verified hair appearance, position-based charging, restart persistence, shared driving, delivery and reconnect. Local short polling tests ran through 32 clients with a temporary raised test cap. At 2 clients 60 polls had a 2.90 ms p95, at 32 clients 960 polls had a 93.09 ms p95. Other local tests ran concurrently. These are loopback observations only. Keep the four-slot private default. No public capacity is certified.

## Rendering evidence

The scene recorder captures source game draw commands and actual game meshes, and builds the procedural atlas with @napi-rs/canvas 0.1.100. Python uses Mesa surfaceless EGL/GLES and Pillow for output. All six final scenes compiled, linked and replayed without reported GL errors. These are single 960 × 540 world renders, excluding HTML overlays and browser compositing. Color, antialiasing, canvas fonts and precision may vary by device. The installed Chromium launcher lacked its binary. These captures do not establish real-browser behavior.

| View | Before calls | Web 26 calls | Before triangles | Web 26 triangles |
| --- | ---: | ---: | ---: | ---: |
| Day, Market Street, High | 184 | 132 | 80,186 | 70,706 |
| Coast Provisions at dusk, High | 76 | 81 | 28,709 | 38,588 |
| Storm, Ultra | — | 203 | — | 111,028 |
| Barber interior | — | 2 | — | 5,262 |
| Stationary car, first person | — | 145 | — | 78,566 |
| Midday, Low | — | 48 | — | 21,748 |

Before means the pre-rendering Web 26 checkpoint with the original Web 25 renderer. Same camera, time, quality and scene in each pair. Counts include shadow and reflection passes. The new culling reduced daylight submissions. Storefront geometry increased load in the second view. The alpha contact pass adds one draw where used. No browser FPS, sustained memory, startup, GPU or 1% low claims. Tracing writes buffers to disk and CPU timings include instrumentation.

Static web files totaled 619,773 bytes in Web 25 and 638,177 in Web 26. Static ZIP 422,658 bytes. Offline HTML 709,081 bytes. No external game downloads are needed for Story. The game still generates procedural textures locally.

To reproduce from web/ with optional QA dependencies installed, use a new empty directory for each run. Only replay self-generated traces.

    node tests/frame26.cjs /tmp/hc-day "camYaw=1.45;day=14;p.x=23;p.z=6;"
    python3 tools/replay26.py /tmp/hc-day
    node tests/frame26.cjs /tmp/hc-shop
    python3 tools/replay26.py /tmp/hc-shop

## Open release gates

- [ ] P1 validation on real Safari, iOS, Android, Chrome, Windows and Apple Silicon. Check startup, saves, touch, gamepads, camera, PNG downloads, graphics fallback and recovery.
- [ ] P1 interactive multiplayer browser testing, production security and privacy review, independent moderation and long-duration server testing.
- [ ] P2 profile frame times and heap on target devices. Investigate shader compilation, first entry and streamed geometry stalls. The loading stages still include synchronous work.
- [ ] P2 improve vehicle silhouettes, intersections, distant line aliasing, shadow precision, exterior scenery and interior variety. Shop products project in front of existing window imagery and use simplified shapes. Doors keep their old clearance. Some furnishings and surface accents are visual only.
- [ ] P2 refine body proportions, facial features, shoes and limb placement beyond the current procedural meshes. Terrain grounding is approximate. No motion matching or full facial rig.
- [ ] P2 validate weather continuity and moving reflections over long drives. Water uses animated normals, not a displacement or depth simulation. Wipers are fixed geometry. Cloud layers are projected. Street shadow maps still use cached static geometry.
- [ ] P3 expand photo controls and accessibility. No depth-of-field, unrestricted free camera or controller-specific lens control.
- [ ] Platform and commercial rights review. No WebGPU, hardware ray tracing, native UE rendering update, upscaler integration, photorealistic model set, or release certification.
# Web 23 development verification

This development branch preserves Web 22. Browser/device validation and FPS benchmarking are outstanding; see repository verification report for actual test outcomes.

# Web 22 impact verification

Built 24 scripts; JS bundle 296389 bytes. Collision/mesh/persistence/repair tests and simulation, doors, region, neighborhood, circuit, network, coast run and media regression suites passed. Network regression used local independent HTTP clients up to 32; rendering and new damage interactions were not individually verified across 32 players. Browser quick drive started and accelerated to 50 MPH; cloud rendering reported 1 FPS, not a device benchmark. No reliable before/after FPS or VRAM measurement. Deformation is procedural and quantized, not full soft-body simulation. Detached pieces are bounded cosmetic debris; component collision shapes are not individually simulated. Bikes and boats lack body deformation. Existing saves load scalar wear without invented impact locations. Online shared vehicle repair is session state; detached debris is not replicated. Release acceptance remains incomplete.

# Web 21 — Private visual test

Release remains blocked. Web 20 is recoverable at bf5feca379b13f3adb724b341a0fe404f56a3020. Verified Walk Downtown and door opening in desktop Chromium. The HUD showed 1 FPS in Web 20 and 2 FPS in Web 21 at capture. These are individual readings. Profile on physical devices before rolling out wider. No mobile performance claim. Headless final sample rose from 11,447 to 13,203 triangles at 27 calls. Concurrent test load affected timing. JS grew from 285,040 to 292,803 bytes. RGBA8 mipmapped 2048 atlas costs approximately 21.3 MiB excluding temporary canvas. Display goods and reflections are texture approximations. Character models remain stylized. No new ray tracing.

Historical notes follow.

# Harbor City • Web 20 • Coast Run

Private engineering build. Release on hold. Follow README.md for solo play and server/README.md for self-hosted co-op. The last complete deployed baseline was Web 19, Git revision 5b23a90516d55ef3c02620974020d1fee43f2b98. The development environment disconnected during the first map pass. The map was reconstructed from the recorded changes, checked and committed as dd47ac3cd101cc29dfffebc623161c1a446bf4dc before optimizing. Both revisions remain in source history. The Web 19 report below is historical. Its original unchecked release gates remain open.

## Priority review of 25 findings

| # | Problem observed in source, testing or supplied screenshot | Web 20 action and verification status |
|---|---|---|
| 1 | Very low frame delivery | P1 open. Managed Chrome showed 1 FPS in the downtown HUD. Profiled the CPU, reduced transient work and retained the overhead option. No target hardware clearance. |
| 2 | Startup increased with map density | Partial. Indexed shop and route searches and packed static geometry. More work remains in generating the world before the first input. |
| 3 | Vertex staging duplicated the static mesh | Replaced intermediate vertex lists with triangle offsets and one typed buffer per tile. Geometry and LOD regression checks pass. Heap reduction unproven. |
| 4 | Server constructs browser drawing buffers | Suppressed vertex output, city tile baking and deferred render callbacks on the dedicated server. It still shares initialization code and allocates collision data. |
| 5 | All shops scanned for every proximity query | Added 120 m bins for nearby shops. Benchmark below. |
| 6 | All pedestrian loops scanned during population refresh | Indexed local circuits and retained deterministic route ordering. Pedestrian simulation regression passed. |
| 7 | Fixed-order eviction could discard a frequently used room | Refresh recently used rooms within the ten-room bound. Entry testing uses a sample of room layouts. |
| 8 | Repeated motion blur shader lookups and lower sky pixel allocations | Cache locations after link and fill the constant hemisphere in one operation. GPU timing still needed. |
| 9 | Filter carousel clipped at phone width | Six-column grid and compact destination panel. Verified at 390 by 724 CSS pixels. Very narrow phone and large text modes need further review. |
| 10 | Navigation clutter obscured streets | Reduced arrow and icon footprint, prioritized labels and moved some markers to dedicated filters or closer zoom. Some roads still pass behind text. |
| 11 | Land read as uniform green | Added cached slope, elevation, coastal depth and biome shading from world records. The overview consumes an additional raster buffer. |
| 12 | Angular, underdeveloped waterfront | Added coastal strips, barrier beach and Breakwater Beach roads. Partial. The underlying land survey still has stepped edges. |
| 13 | Isolated towns and undersized urban core | Appended housing, retail and offices with tiered block setbacks. Many blocks still share rectangular geometry. |
| 14 | Missing circumferential freeway | Added a coastal ring and connectors, plus regional and mountain roads. These are at-grade links. Grade-separated interchanges remain open. |
| 15 | GPS ignored intersections without matching endpoints | Spatially intersected road segments and rebuilt adjacency. All 3,727 nodes reachable. Some collinear roads and curb approaches still need hand review. |
| 16 | Airfield and freight district lacked detail | Added taxiway, apron, tower, hangars, runway lights, quays, cranes, cargo stacks and warehouses. These service structures are exterior scenery. No aircraft or port simulator. |
| 17 | Empty inland expanses | Added 224 crop parcels and a taller northern ridge. Mountains are obstacles. Road elevation and hiking terrain remain incomplete. |
| 18 | Regeneration could scramble owned addresses | Preserved generation order. Exact comparison passed for original IDs, coordinates, footprint dimensions, styles and shop names. Passport destinations kept within legacy parcels. |
| 19 | Little incentive to travel between landmarks | Added Coast Run, a four-stop solo tour with travel mode checks, GPS, saved stages and $450 total. Stage logic tested with direct position fixtures. Full continuous route drive still pending. |
| 20 | Repeated, sparse interiors | Added procedural kitchen fittings, prints, headboards and reading lights. Multi-floor access and deeper room diversity remain open. |
| 21 | Distant gait interpolation ignored accumulated time | Blend using the actual simulated interval. Added stride lean, varied blinking and jogging recovery. Full skeleton and foot IK remain open. |
| 22 | Rain shelter could point to a closed business | Corrected home fallback when a shop is unavailable. Full daily household simulation remains open. |
| 23 | Blocked vehicle motion charged for attempted travel | Fuel use follows actual displacement. Existing wet braking, steering and collision checks cover related handling. Dedicated consumption calibration remains open. |
| 24 | East-only coastal sound and outdoor footsteps inside | Added eight-direction shoreline detection, weather-dependent surf and room-aware steps. Audio graph tested with mocks. Listening tests required. |
| 25 | Late crew responses and vehicle prediction through walls | Reject responses after leaving and check projected car positions against static collision. Public lobbies, durable vehicle position, account recovery, moderation and multi-device stress tests remain open. |

## Evidence and reproduction

Use the README commands. tests/region.cjs compares a Web 19 address digest, samples each new road path at intervals up to 3 m against indexed buildings, traverses the GPS graph and checks routes to four landmarks. It does not prove every road is navigable in traffic. tests/coastrun.cjs checks wrong-mode rejection, save decoding and payout limits. tests/perf20.cjs runs four batches on the same shop sequence. Automated gameplay tests use mocked rendering. Browser checks used the production bundle on a local preview. Initial Chrome accessibility inspection timed out. Reattaching to the same tab confirmed the title, Walk Downtown, door operation, map and Coast Run phone entry.

| Managed Linux Node 24 harness | Web 19 | Expanded map before tuning | Web 20 tuning pass |
|---|---:|---:|---:|
| Startup ms | 4441 | 7194 | 5516 |
| Mean simulation ms per tick across four batches | 5.69 | 7.16 | 6.49 |
| End sampled JS heap MB | 256.13 | 146.65 | 215.83 |
| Intercepted draw calls at start | 27 | 27 | 27 |

These single runs on shared hardware include GC variability and precede the final interior and tour changes. Startup and tick costs remained above Web 19. Four batches of 12,000 shop lookups took 1658, 1723, 1389 and 1434 ms before indexing versus 41, 33, 33 and 36 ms after. All eight checksums were 33893301. These numbers do not measure browser FPS. Runtime asset bytes increased from 588,222 to 602,115 including the same three on-demand audio tracks. The separate project ZIP is excluded. No stable frame rate, peak GPU memory, physical mobile performance or long-session stability claim.

## Final Web 20 validation

All eight commands exited successfully. The main simulation, doors, neighborhood, circuit, media, network, region and coastrun suites passed. The JS bundle reproduced on rebuild. Tests checked 8,908 generated ground-floor doors, 673 counters, 2,019 packing positions, 671 eligible storefronts, all 18 original passport stops and 1,576 pedestrian circuits in the generated route list. Tests sample geometry and scripted situations. They do not constitute exhaustive playthroughs.

Two independent local HTTP clients tested the shared shop, purchases, duplicate suppression, driver and passenger, reconnection, SQLite restart and exactly one shared delivery payout. The functional sample logged 332 ticks, 0.90 ms mean, 32.00 ms maximum and 107.8 MB sampled process RSS. Subsequent bursts at 2, 4, 8, 16 and 32 automated clients each ran 30 polling rounds. Local p95 response times were 14.73, 13.50, 23.30, 31.11 and 77.62 ms. These do not certify public capacity. Web 20 did not repeat the Web 19 two-tab visual check. No public hosting, telemetry or monetization was added.

Next engineering gate is frame delivery on physical target hardware, including startup traces and sustained navigation. Then test latency and identity isolation, save conflicts, UI accessibility and the remaining commercial release gates. The existing checklist below remains a historical record, not a new sign-off.

---

# Harbor City • Web 19 engineering report

December 31, 2026 | Private development build | Release on hold

Use README.md for play, build and recovery instructions, server/README.md for private hosting and persistence, CHANGELOG.md for feature history and ASSETS.md for asset review. The included dist folder is the web build. Source is in src, server and tools. Tests live in tests. The previous Web 18 revision is retained separately in project history.

## Scope and checkpoints

1. Audited the existing browser project. The production path bundles classic JS with Terser. Browser WebGL, Canvas and Web Audio implement the game and an origin-scoped service worker handles static assets and audio ranges. The team kept the existing map, two leads, 33 chapters, 150 modular car configurations, traffic, jobs and solo save keys. The prior land sampling test reports 23.6 square miles. There was no multiplayer process in the static deployment. Broad shared script scope, startup generation and CPU-side geometry work remain architectural risks.
2. Added shared simulation and local networking in server, src/crew.js and the game loop. Node owns position, collisions, time, weather, store interactions, the crew vehicle and Double Drop. SQLite protects economic actions against replay. Checked two clients and server restart. The static version cannot run this process.
3. Connected residents, addresses, ownership and paid work in neighborhood, threshold, city-systems, generation and game. Added signage, rooftop landmarks, character detail, weather transitions and the walkable cutaway view in detail, tide, visuals, optics and atlas. Updated controls, mobile layout, HTML and CSS. Preserved story coordinates instead of replacing the region or renaming it to the proposed 14 districts. The passport adds destinations across the existing 18 districts. New art is generated in code.
4. Built, exercised and packaged Web 19. Only Web 18 and the integrated Web 19 are retained as independently recoverable release points. Individual internal iterations were not all archived as playable builds.

## Test evidence

- Node 24.24.0 on managed Linux x86_64. Syntax checks passed on all source, distribution, server and test scripts. Two consecutive builds reproduced all 11 runtime file hashes. Audio range, cache reuse and invalid range tests passed.
- Headless JS tests use the actual game logic with inert browser, audio and graphics adapters. Checks include 33-chapter progression paths, route and objective positions, driving, steering and braking, storms, solo slots, traffic, photo mode, collisions, jobs, transitions and model data. Automated doorway tests sampled collision clearance at 6,152 generated addresses and checked all 415 commercial counters. They also walked through a market, bought goods, reloaded and left. Only 45 room meshes were sampled. Room geometry cache limit observed at ten. No full visual inspection of every building or quantified coverage of all structures.
- Neighborhood and circuit suites passed. They exercise 1,245 packing locations, 414 eligible stores, a visitor entering, buying and leaving, payroll pause, pricing, stock, regional sales, property palette persistence, all 18 stamps and reward deduplication, precipitation transition, cutaways, simulated gamepad axes and button, truncated save recovery and older saves.
- Managed Chrome preview showed two signed-in crew identities in two tabs in the same browser session with a shared door changing state. This was an intermediate Web 19 build using the disposable preview backend. Final browser smoke covered solo walking, signage and the open shop. The two browser clients did not use isolated profiles or separate devices. Final server tests used separate programmatic clients over real loopback HTTP with a temporary database.
- Protocol tests passed for shared doors, occupancy, concurrent purchases, duplicate suppression, driver and passenger movement, disconnect and rejoin, SQLite restart with money, goods and cargo, and two simultaneous delivery requests. Both couriers received $175 once. No internet latency, packet impairment or prolonged soak test was performed.

## Measurements

Runtime sizes exclude the optional source ZIP. Exact on-disk bytes follow. Gzip estimates compress text locally while keeping encoded media as supplied. They are not measured network transfers.

| Measure | Web 18 | Web 19 |
| --- | ---: | ---: |
| Runtime files in bytes | 557,732 | 588,222 |
| Local gzip estimate in bytes | 392,445 | 405,185 |
| Harness startup in ms | 5,854.87 | 2,859.34 |
| Mean tick ms by batch | 5.20 / 4.11 / 4.06 / 7.73 | 4.41 / 3.65 / 3.48 / 3.90 |
| Mean render preparation ms by batch | 43.56 / 9.15 / 24.51 / 18.04 | 26.21 / 10.25 / 15.35 / 17.76 |
| Intercepted draw calls per render | 27 | 27 |
| Intercepted triangles | 10,183–10,899 | 10,671–11,447 |
| Final sampled JS heap in MB | 176.79 | 270.47 |

Web 19 adds 30,490 bytes. The non-audio files total 387,894 bytes. Three on-demand audio files total 200,328 bytes. The developer ZIP is a separate download excluded from the service worker's startup list. Exclude it from any public hosting.

tests/benchmark.cjs starts Walk Downtown on Low at 0.55 scale. Four batches each run 120 fixed ticks and 15 render preparations at the start location. The same harness ran against the prior source and new source once each. CPU load and garbage collection vary. The increased heap sample requires investigation. These timings do not establish a speedup, a GPU result or an FPS estimate. The managed Chrome HUD showed about 1 FPS in multiple checks, including overhead. The HUD rounds and floors the result at one. Actual GPU time, VRAM, device performance, 1% lows, 0.1% lows and thermal behavior remain unknown. The client targets a 60 FPS cap.

### Private server

One two-client functional interval recorded 322 ticks in 10.846 seconds, 1.131 ms mean and 61.149 ms worst tick. Ten database transactions took 1.975 ms total. Sampled RSS was 119.9 MB. The maximum tick exceeded the 33.33 ms simulation interval.

Local burst test, 30 polling rounds per client, about 3–4 seconds per row. Aggregate response body throughput excludes headers. CPU and RSS include the Node test process. Tick time is the mean. This tests protocol behavior only. The normal development cap remains four. Two browser tabs were exercised.

| Clients | Requests | p95 round trip ms | Bytes/s | Tick ms | CPU ms | RSS MB |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 60 | 20.38 | 12,072 | 0.80 | 677 | 144 |
| 4 | 120 | 26.54 | 29,053 | 0.89 | 671 | 149 |
| 8 | 240 | 17.59 | 79,963 | 0.51 | 719 | 153 |
| 16 | 480 | 31.66 | 232,812 | 0.95 | 984 | 169 |
| 32 | 960 | 49.45 | 721,605 | 2.89 | 1,876 | 207 |

## Defects, unknowns and next work in priority order

- P0 review incomplete. No known reproduced crash in the passing runs. No clearance for public deployment. Verify journal recovery under interrupted writes, session isolation, abuse controls, data deletion and protection of account credentials. A lost browser token has no self-service recovery. Clearing site storage can lose solo saves. Keep the ZIP private.
- P1 performance. Reproduce the slow Chrome session on physical desktop, iPhone Safari and Android, capture GPU timings and main thread traces and address the bottleneck. Compare retained heaps after identical garbage collection boundaries. Profile server tick spikes. Test reconnect during purchases and simultaneous logins with isolated devices.
- P2 multiplayer scope. One private world, one shared car, one co-op delivery and a limited starting crowd. Solo story, full traffic, combat and property management are outside crew sync. Finish state reconciliation, profile ownership and bandwidth reduction before scaling. Add impaired network and long-session coverage.
- P2 world fidelity. Modular low-poly designs and reused room layouts remain conspicuous. New interiors cover generated ground floors. Some legacy interiors use separate transitions. One local visitor can reserve a given store at a time. Distant sales use estimates. No continuously simulated citywide household graph. One storefront has no usable customer approach and is excluded from ownership. More realistic human rigs, multi-floor access, vehicle variety, curated roads and neighborhood-specific architecture remain open.
- P2 product. Confirm inherited media rights and complete privacy, moderation, platform and security review. Physical controller, touch ergonomics, full remapping, display compatibility and actual audio output need device testing. Graphics and accessibility settings have partial coverage.
- P3 and expansion. Test HUD alignment, door camera and marker occlusion on small screens. Extend careers, story choices, interactive property layouts, physical services, public transit, social play and exploration once the release blockers are resolved. No Unreal, hardware ray tracing, native console, App Store or Google Play build is claimed.

## Release acceptance

Checks indicate evidence in the stated scope only. Unchecked items are outstanding or only partially exercised.

- [x] Production web bundle builds reproducibly
- [ ] Game starts consistently on supported devices
- [ ] Main menu fully exercised
- [x] New Walk Downtown session starts
- [ ] Continue flow fully verified through browser UI
- [ ] Complete character creation
- [x] Character movement in tested session
- [ ] Cameras verified across obstruction and vehicle cases
- [ ] Full character animation coverage
- [ ] All vehicles fully drivable and individually tested
- [x] Shared sedan passenger movement in protocol test
- [x] Generated ground floor entrances pass collision checks
- [x] Walk-through market entry and exit
- [x] Resident navigation and shopping on sampled route
- [ ] Traffic follows all connected roads
- [x] Day and night simulation tests
- [x] Weather transition tests
- [x] Sampled missions and co-op delivery complete
- [x] Tested job payouts
- [x] Store operation in solo
- [x] Tested purchases persist
- [x] Tested solo property persists
- [x] Tested inventory persists
- [ ] Save and load reliable across failure modes
- [x] Independent connected network clients
- [ ] Complete multiplayer state synchronization
- [x] Protocol client reconnect
- [x] Server economic persistence across restart
- [ ] Audible output verified on supported hardware
- [ ] Graphics settings verified on supported hardware
- [ ] Physical controller verified
- [ ] All supported platforms tested
- [ ] Performance targets measured across target hardware
- [x] Runtime file sizes measured
- [ ] P0 clearance
- [ ] P1 clearance
- [ ] Data loss scenarios cleared
- [ ] Commercial asset rights confirmed
- [ ] Production infrastructure configured and documented
- [ ] Security and privacy reviewed
- [ ] Extended stability testing passed
- [ ] Complete commercial release delivered
