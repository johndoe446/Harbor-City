# Web 27.2 • January 2, 2027

- Added swept particle collisions with ground and indexed static scenery, per-effect impact responses and roof-aware rain.
- Added automated tests for tunneling, clearance, particle cleanup and rain visibility.

# Web 27.1 • January 2, 2027

- Added a 90 Hz joint solver for pedestrian falls, weighted links, ground friction and a recovery blend.
- Added deterministic Voronoi window fracture, local debris and persistent glass states tied to vehicle damage and repair.
- Added a skyline relief and an image conversion tool for baking a square surface and material channels.
- Web 27 checkpoint added live cockpit gauges, wiper animation, steering, synchronized crew instruments, near car body detail, improved portraits and framing, benches, trees and coastal birds.
- Reduced distant shadow geometry. Versioned the asset cache and preserved existing save keys.

# Web 26 · Market Street

- Updated the WebGL 1 renderer with layered moving clouds, filtered surface detail, masonry, irregular asphalt seams, water normal interference, puddle ripples, a dielectric paint highlight and simplified indoor corner shading. The existing GGX, sky map, local probes and planar pass remain in use.
- Rebuilt central avenue surfaces with corner cutouts, lane dividers, four crossing directions, stop lines, drain grates and repair patches. Added projecting office fins, equipment housings, architectural trim and nearby physical merchandise. Cases reuse a 12-entry cache. Low detail keeps the original facade shading.
- Corrected wheel normal transforms during steering and rotation. Added rim and tire details, panel seams and fixed wiper geometry. Reworked ellipsoid normals, removed degenerate pole triangles, raised feet on downtown pavement and indoor floors, added idle shifts, hair motion, face and clothing geometry and wind displacement for palm fronds.
- Frustum-tested static city shadow casters. Moved contact shadows behind opaque geometry in draw order with depth writes off. Trimmed hidden package faces. Kept the chosen quality on Quick Drive. Moved market texture creation into startup. Added device-local display controls and expanded paused photo controls.
- Online now has four repurposed storefronts with server-checked services, a towel route, grooming replication, three additional garage variants, distance-based dirt and a functional counter wash. Existing cooperative deliveries and Story remain separate.
- Added frame capture and replay tools, display and geometry checks, an independent-client barber visit, wash validation and restart coverage.

## Web 25 · Staged startup, cached surface and sky maps, anisotropic filtering where supported, offline single-file export and startup regression tests.

## Web 24 · Separate Story and Online menus, persistent driver styling, crew garage tunes, business contracts and heat. See README.md for controls.

# Web 23 — Drivetrain hotfix

Prevent dead engines and empty fuel tanks from powering reverse after braking. Added automated regression assertions. No changes to save data.

# Web 22 — Impact

- Four impact regions, velocity-based collision severity, deformed mesh positions and recalculated normals, removable bumpers and mirrors, glass cracking, failed lamps, wheel damage and smoke.
- Engine output, steering and traction depend on damage; severe damage disables the engine.
- Existing garage repairs and roadside assistance restore damage by different amounts. Owned-vehicle saves and crew state preserve regional damage.
- Added deterministic collision and geometry regression tests.

# Web 21 — Market Street

Two shop facades, moving door inserts, dusk-dependent spill lighting and tiled pavement. Both shader paths use the same atlas. Added shoulder bags and moved desktop prompts clear of signs. Save schema unchanged.

# Web 20 · Coast Run

- Expanded the playable coastline, built a ring road, added regional links, neighborhoods, crop rows, port and airfield assets. Added Coast Run to Coastal passport.
- Updated phone filters, hill shading, navigation, interior props, street population queries, gait blending, vehicle fuel accounting, sound placement, room caching and crew response handling.
- Preserved the original 6,152 address signatures. Use client and server from the same ZIP. The previous browser save keys and SQLite schema are retained.

# Web 19 · Private Crew

- Added an optional, separately hosted Node co-op mode. Two players can pick up crates in Coast Provisions and deliver them to Daybreak Market together. Online characters, shop purchases, crew inventory and payouts use a local SQLite database. One shared sedan supports driving and passenger seats.
- Added walking routines through doors, in-store purchases, returning visitors and recognition dialogue. Extended ownership, manager wages, stock, pricing, earnings and rest to generated ground floors. Added three-point packing work at counters.
- Added 18 passport destinations, four rooftop designs, 3D shop signage, clothing and facial detail, cutaway walking view and weather changes. Added controller input, accessibility controls and a previous-save fallback. Town and story coordinates are preserved.
- Fixed an exterior-only pedestrian collision check, prevented closing on visitors and excluded a storefront without a pedestrian route from sale. Shift bonus time carries across saves. Added numeric collision keys and reused local HUD cells in the light renderer.
- Added shared headless engine loading, development server tests, private distribution tooling, release checks, operations notes and a provenance inventory.

# Web 18 · Walk Downtown

- Added sliding front doors and furnished ground floors for 6,152 generated addresses, including 415 storefronts. Furnishings and walls have collision. The geometry cache holds at most ten recently opened rooms. Indoor camera constraints, ceiling light falloff, rain suppression and audio changes use physical locations.
- Added window schedules, curtains, occasional animated silhouettes and store lighting tied to opening hours. A live day is 20 minutes at normal simulation speed. Added Walk Downtown using the existing Quick Drive save.
- Added 817 hill formations, 500 planted plots and 6,109 tree and shrub groupings, plus bridge lighting. All 11 intercity routes received scenery. These are placements of shared procedural designs. The atlas and overhead view draw from the same records.
- Fixed panel overlap, changed benches near entrances and added companion steering when reversing direction inside. Retained previous save keys and story coordinates.
- Static assets total 557,732 bytes (Web 17 was 542,288). The local compressed dist archive is 389,505 bytes. Browser transfer size, real-device memory and mobile FPS have not been measured.
- The door suite walks into a market, purchases an item, reloads inside, crosses midnight, exits with the companion and checks after-hours egress. It checks each generated doorway at sampled points in the collision system, all commercial counter positions and finite vertex data for representative rooms. This is distinct from visual inspection of individual buildings.

# Web 17 · Tidewater

- Replaced the regional map with generated shorelines and 18 named neighborhoods. Retained the central street anchors and rebuilt the surrounding lots.
- Created 3,362 detached house exteriors, 1,443 duplex exteriors, 735 apartment exteriors, 197 offices and 415 storefronts. These are placements of procedural designs. Shops use 12 trading names, hours, GPS, counters, meal prices and clothing services.
- Added 1,098 clearance-tested walking circuits. Up to 94 extra nearby pedestrians follow local routines, including shifts, errands, rain shelter and breaks. Added neighborhood traffic, new roof silhouettes in overhead view and local map filtering.
- Reused collision grid storage, limited radar work to nearby cells, and added relocation checks for saved characters and vehicles. Fixed a traffic initialization error affecting paint and target speed.
- Bundled 17 scripts. Converted title art to WebP, reduced PNG palettes, and transcoded three clips from 600,389 to 200,328 bytes total using mono AAC. Audio is cached on demand. Unplayed clips need a network connection on first use. Lossy compression reduces image and audio detail.
- Static files total 542,288 bytes in 11 files, down from 1,505,663 bytes in 27. Local gzip tar archives measured 382,769 and 1,000,203 bytes respectively. These measurements exclude source history, browser overhead and runtime allocations. They do not measure actual network transfer or installation size.
