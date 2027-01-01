# Disabled drivetrain implementation plan
Goal: prevent powered reverse movement with a disabled powertrain.
Architecture: web substep gate and native zero-crossing clamp.
Stack: JavaScript, portable C++20.
Spec: docs/superpowers/specs/2027-01-01-disabled-drivetrain-design.md
- Add regression assertions for empty fuel and destroyed engine in both tests; verify red.
- Clamp braking to zero in each web substep and native drive update; verify green.
- Rerun web simulation and native suite; rebuild web bundle with fresh cache version.
- Preserve import tags and record actual results.
