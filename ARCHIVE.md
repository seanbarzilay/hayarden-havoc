# HaYarden Havoc archive

This branch preserves ten earlier builds and the screenshots and verification script from the #94 chaos review. The current playable build remains [`index.html`](index.html).

## Milestones, oldest first

1. [Initial playable build](milestones/01-initial-playable.html)
2. [Realism pass](milestones/02-realism.html)
3. [Mapillary façades](milestones/03-mapillary-facades.html)
4. [Realistic dog and cars](milestones/04-realistic-dog-cars.html)
5. [Storefronts and street detail](milestones/05-storefronts-street-detail.html)
6. [Recentered on #94](milestones/06-recenter-94.html)
7. [Buildings #89, #85, and #98 fixes](milestones/07-buildings-89-85-98-fix.html)
8. [Camera, UI, and petting](milestones/08-camera-ui-petting.html)
9. [Traffic and pedestrians](milestones/09-traffic-pedestrians.html)
10. [Chaos build before the review fixes](milestones/10-chaos-pre-fix.html)

## Screenshots

- [Review](artifacts/review/): [cover still](artifacts/review/cover-still.png), [desktop title](artifacts/review/01-title-desktop-1280x720.png), and [#94 storefronts](artifacts/review/05-storefronts-94-desktop.png).
- [Verification](artifacts/verification/): [desktop peak chaos](artifacts/verification/peak-chaos-1280x720.png), [camera near the umbrellas](artifacts/verification/umbrellas-camera-1280x720.png), [portrait chaos](artifacts/verification/portrait-chaos-390x844.png), and [finish overlay](artifacts/verification/finish-overlay-1280x720.png).

## Verification script

[`scripts/hayarden-verify.mjs`](scripts/hayarden-verify.mjs) uses Node.js 22+ and an already-running headed Chrome with hardware WebGL, a separate profile, and a local DevTools port. Use a dedicated window: the script navigates the first page tab it finds.

Run `node scripts/hayarden-verify.mjs desktop` and `node scripts/hayarden-verify.mjs portrait` sequentially. Chrome's DevTools port defaults to `9227` (override with `CHROME_DEBUG_PORT`), and captures go to `~/verify_shots/` (override with `VERIFY_OUT`). The script loads the offline build, then opens a temporary test copy for repeatable game scenarios. It does not modify `index.html`.
