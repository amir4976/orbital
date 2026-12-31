// ═════════════════════════════════════════════════════════════
// YOUR THREE SHIPS. Each block below is one ship in the hangar.
//
// Positions are [x, y, z] from the centre of the ship:
//   x: left (-) / right (+)     y: down (-) / up (+)     z: front (-) / back (+)
//
// To use your own model:
//   1. copy my-ship.glb into  public/models/
//   2. set   model: 'my-ship.glb'
//   3. set   showMarkers: true   and move the points until the dots sit correctly:
//      BLUE = exhaust (gas)   RED = lasers   YELLOW = missile   GREEN = cockpit camera
//
// To use your own engine sound: copy it into public/sounds/ and set engine.file
// ═════════════════════════════════════════════════════════════
export default [
    {
        id: 'milano',
        name: 'MILANO',
        description: 'Balanced exploration fighter. one engines',
        model: '/milano.glb',            // null = built-in shape, or e.g. 'my-ship.glb'
        style: 'vanguard',      // which built-in shape to use when model is null
        size: 13,              // your model's longest side is scaled to this
        rotation: [0, 0, 0],    // degrees. Nose pointing backwards? use [0, 180, 0]
        offset: [0, 0, 0],      // nudge the model if it looks off-centre
        showMarkers: false,

        nozzles: [[0,0.6,2]],   // GAS positions
        exhaustSize: 0.8,
        exhaustColor: '#27b8ff',
        boostColor: '#b06bff',

        muzzles: [[-3.62, -0.08, 0], [3.62, -0.08, 0]],
        missileLaunch: [0, -0.9, -1],
        cockpitEye: [0, 0.95, -1.1],

        engine: { file: null, volume: 1, pitch: 1, wave: 'sawtooth' }
    },
    {
        id: 'Rickship',
        name: 'RICK SHIP',
        description: 'Slim interceptor. One large engine, high-pitched.',
        model: '/Rick ship.glb',
        style: 'raptor',
        size: 8.5,
        rotation: [0, 90, 0],
        offset: [0, 0, 0],
        showMarkers: false,

        nozzles: [[-3.3, 0.5, 1.7], [2.9, 0.5, 1.7]],
        exhaustSize: 1.7,
        exhaustColor: '#ff8a2a',
        boostColor: '#ff3d6e',

        muzzles: [[-2.3, -0.1, -0.6], [2.3, -0.1, -0.6]],
        missileLaunch: [0, -0.8, -1.4],
        cockpitEye: [0, 0.95, -1.4],

        engine: { file: null, volume: 1, pitch: 1.55, wave: 'square' }
    },
    {
        id: 'Millennium-Falcon',
        name: 'The Millennium Falcon',
        description: 'Heavy cruiser. Four engines, deep rumble.',
        model: '/millennium.glb',
        style: 'atlas',
        size: 13,
        rotation: [0, 180, 0],
        offset: [0, 0, 0],
        showMarkers: false,

        nozzles: [[0,-0.5,5]],
        exhaustSize: 0,
        exhaustColor: '#3dffb0',
        boostColor: '#d9ff5c',

        muzzles: [[-2.2, -0.05, -2.2], [2.2, -0.05, -2.2]],
        missileLaunch: [0, -1.2, -1],
        cockpitEye: [0, 1.15, -1.8],

        engine: { file: null, volume: 1.2, pitch: 0.65, wave: 'sawtooth' }
    },
    {
        id: 'interstellar',
        name: 'interstellar',
        description: 'Heavy cruiser. Four engines, deep rumble.',
        model: '/interstellar.glb',
        style: 'atlas',
        size: 5,
        rotation: [0, 180, 0],
        offset: [0, 0, 0],
        showMarkers: false,

        nozzles: [[1.7,0.8,0.5],[-1.7,0.8,0.5],[-1.7,-1.1,0.5],[1.7,-1.1,0.5]],
        exhaustSize: 0.5,
        exhaustColor: '#3dffb0',
        boostColor: '#d9ff5c',

        muzzles: [[-2.2, -0.05, -2.2], [2.2, -0.05, -2.2]],
        missileLaunch: [0, -1.2, -1],
        cockpitEye: [0, 1.15, -1.8],

        engine: { file: null, volume: 1.2, pitch: 0.65, wave: 'sawtooth' }
    },
]
