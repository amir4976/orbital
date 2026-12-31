# ORBITAL — Beyond the Horizon (Phases 1–6)

## Run
Needs Node 20.19+ or 22.12+.

    npm install
    npm run dev

Open the address Vite prints. `npm run build` creates the production site in `dist/`.

## Controls
| Key | Action |
|---|---|
| W / S | Accelerate / decelerate and reverse |
| A / D | Turn |
| Up / Down | Pitch |
| Left / Right | Roll |
| Space | Boost |
| Shift | Brake |
| V | Cockpit / chase view |
| Right-drag, wheel | Look around, camera distance |
| Left click or J | Fire |
| Q | Switch lasers / missiles |
| F | Cycle targets |
| M | Music player |
| E | Explore the nearby planet, or return |
| P or Esc | Pause: hostiles on/off, open any section directly |

## Music
Copy audio files (.mp3, .ogg, .wav, .m4a, .flac) into the `music` folder, then run `npm run dev`
or `npm run build`. They appear in the player (button on the left, or M) with their file names as titles.
Nothing plays until the visitor presses play.

## Sound effects
Engine, boost, laser, missile and explosion sounds are generated in code (`Audio/AudioManager.js`).
They start after the first key press or click. Volume: the "Engine & effects" slider in the music panel (M).

## Your own ships and engine sounds
All three ships are defined in `src/Experience/Ship/ships.js`, one block each.
- Model: copy a `.glb` into `public/models`, set `model: 'file.glb'`.
- Gas, lasers, missile, cockpit camera: `nozzles`, `muzzles`, `missileLaunch`, `cockpitEye`.
  Set `showMarkers: true` to see the points while adjusting.
- Engine sound: copy a loop into `public/sounds`, set `engine.file`. Without a file the sound is
  generated, shaped by `engine.pitch`, `volume` and `wave`.

## Put your content in
Edit `src/Experience/Portfolio/PlanetData.js`: your name, email, links, projects, skills and history.
Set `profile.isSample` to `false` when done. Links left empty show as "not set".

## How the files connect
- `main.js` creates `Experience`, which creates every system and updates them in order.
  Its `state` is `flight`, `explore` or `paused`.
- `Ship/` turns keys into intentions, runs the fixed 120 Hz physics and handles weapons and hull.
- `Camera/CameraController` blends the chase, cockpit and exploration shots. Cameras only read the ship.
- `Combat/CombatManager` owns lasers, missiles, explosions and enemy drones (all pooled).
- `Gameplay/` finds the nearest planet, tracks your target and records visited planets.
- `UI/HUD` composes speed, radar, compass and target readouts.
- `Portfolio/PortfolioManager` enters and leaves a planet; `UI/PortfolioInterface` builds the screen.
- World sizes, orbits and colors: `World/solarSystemConfig.js`.

## Test checklist
1. Fly, boost and press V: speed carries across both views.
2. Hold click or J at an asteroid: it breaks apart and the laser energy drains.
3. Press Q, then F on a target, then fire: the missile homes in.
4. Fly away from all planets for about 30 seconds: a drone arrives. Planets are safe zones.
5. Near a planet press E; read, switch tabs, press Esc. You resume where you were.
6. Press P: everything freezes, and each section can be opened from the menu.

`?quality=low` or `?quality=high` forces a quality level. `?debug` exposes `window.orbital`.

## Not built yet
Ambient space audio, UI sounds and mini-missions (rest of Phase 7). Full intro cinematic, touch controls and final polish (Phase 8).
