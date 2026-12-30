# Muffin, native
Swift and Metal, iPhone only. The web game in `3d/` stays for everybody else and is the reference: same seed, same run.

## Why
The web view of an app is held at 60 pictures a second and has pauses of its own (nothing drawn: 5 late of 213 on a 13 Pro Max). He wants 120 and a product without a page inside.

## Ground rules
- Rules once, checked: `Rules` (Swift package) against `3d/src/sim.js` by `native/check.mjs` and `.github/workflows/rules.yml`. Whoever changes one changes the other.
- Models and pictures are not drawn again by hand: the web game builds them, an exporter writes them down (shapes, bones, textures), the app loads them.
- No photos of people or of the flat in the repository. No Swift compiler in Claude's workspace: Linux of GitHub for the rules, Mac of GitHub for the app.

## Phases, and when each is done
1. The run
   - [x] Rules in Swift: 400 corridors and 240 runs (1,657,222 ticks) give the same numbers to the last bit
   - [ ] Exporter: corridor, furniture, Muffin with his bones, the family with theirs, textures
   - [ ] Metal: floor and walls, things in the way, fur, soft shadows, the four hours of the day, light
   - [ ] Camera, poses of cat and pursuer, turns, being caught, as in `main.js`
   - [ ] Swipes, distance and points, start and end of a run, sounds
   - Done when: side by side with the web game it looks the same, and on his phone the run holds 120 with less than 1 % late in two minutes. If it does not hold, talk before going on
2. The room: care, family, things, sickness, photos, guests
3. Pages in SwiftUI, music, Game Center, reminders, links, and the old save taken over from the app of today
   - Done when: the update installs over the app of today and nobody loses a pillow
