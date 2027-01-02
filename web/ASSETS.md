# Web 26 additions

New architecture, signage, merchandise, furniture, grooming details, wheels, body trim, shader code and visual effects are authored procedurally in src. No new external textures, music, fonts or vehicle models ship with Web 26. Existing media and its prior attribution remain unchanged. No commercial rights review was performed. QA replay requires separately installed @napi-rs/canvas, Mesa EGL/GLES and Pillow. Those packages are absent from the game bundle.

# Web 20 additions

All new content is project-authored code. src/coast-world.js generates the beach, pavement, cargo yard, cranes, tower, runway lights, farm plots and buildings. src/country.js generates the ridge. src/atlas.js draws relief and navigation. src/threshold.js adds domestic fittings. src/spatial.js alters synthesis and playback placement. No additional media or third-party assets are bundled. The inherited rights review below remains open.

# Web 19 asset register

All Web 19 additions are local procedural code. They introduce no downloaded art, sound, characters, fonts or licensed brand assets.

| Asset or source | Origin and use | Release review |
| --- | --- | --- |
| src/detail.js, src/neighborhood.js | New 3-by-5 shop lettering, cutaway furnishings and people, four shared rooftop designs across 18 stops | Created for this project |
| src/threshold.js, src/tide.js, src/game.js | Existing procedural rooms, buildings, human geometry and lighting with new counter identifiers, shelf contents, eyewear, hair, blinking and clothing trim | Retained project code with original additions |
| src/country.js, geography.js, coast-world.js, street.js, generation.js, production.js | Existing terrain, districts, roads, effects, scenery, props and interiors | Existing project history |
| src/motors.js, visuals.js, after.js, optics.js, radiance.js, spatial.js | Existing vehicle variants and equipment, shaders, generated texture maps and synthesized environmental effects | Existing project history. Variants share geometry |
| dist/bay.webp | Existing title background, see tools/bay.py and tools/compact-media.sh | Retained unchanged |
| dist/icon-192.png, dist/icon-512.png | Existing PWA icons | Original provenance needs confirmation |
| dist/city-ambience.m4a, dist/engine-loop.m4a, dist/crosswind-radio.m4a | Existing mono AAC clips retained from Web 18. Earlier transcode script names the source files | Commercial and redistribution rights not independently verified |
| CSS, web UI, src/atlas.js | System typefaces, local procedural graphics | No hosted web font |
| tools/package-lock.json | Terser and locked transitive build tools | Development only. See individual npm package licenses |
| server/ | Original development server using Node standard modules, bundled SQLite API | Node runtime distributed separately |

No additional music was composed or downloaded. An inventory is not a commercial rights clearance. Retain source records, obtain licenses or replace unresolved assets before public distribution.

Web 21 adds original programmatically drawn shop artwork, lettering via browser system fonts, shelf displays, wood grain, pavement and skyline approximation in src/quay.js. Architecture, door panels and cross-body bags are generated in code. No new external media or distributed fonts.

## Web 27.1

The skyline relief is generated from the project's own dist/icon-192.png using tools/relief27.py. Its baked samples live in src/relief27.js. Window cells, loose glass, park benches, tree crowns, seabirds, wheel rims around the fenders, cockpit gauges, face and body meshes are generated in code. No external game assets or new runtime libraries were added. Pillow and @napi-rs/canvas are optional local tooling and are not distributed. Existing media and attribution entries remain in effect.
