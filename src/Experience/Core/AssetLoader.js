import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import ships from '../Ship/ships.js'

// Downloads every custom ship model and engine sound before the game starts.
// A missing file never stops the game: the built-in shape or sound is used instead.
export async function loadAssets(onProgress)
{
    const assets = { models: new Map(), sounds: new Map(), missing: new Map() }
    const loader = new GLTFLoader()
    const base = import.meta.env.BASE_URL
    const jobs = []
    const note = (ship, what) => assets.missing.set(ship.id, [...(assets.missing.get(ship.id) ?? []), what])

    for(const ship of ships)
    {
        if(ship.model) jobs.push(async () =>
        {
            try { assets.models.set(ship.id, (await loader.loadAsync(`${base}models/${ship.model}`)).scene) }
            catch(error) { note(ship, ship.model); console.warn(`Model not loaded: ${ship.model}`, error) }
        })
        if(ship.engine.file) jobs.push(async () =>
        {
            try
            {
                const response = await fetch(`${base}sounds/${ship.engine.file}`)
                // The dev server answers a missing file with a web page, so check the type too
                if(!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('not found')
                assets.sounds.set(ship.id, await response.arrayBuffer())
            }
            catch(error) { note(ship, ship.engine.file); console.warn(`Sound not loaded: ${ship.engine.file}`, error) }
        })
    }

    let done = 0
    onProgress(0)
    await Promise.all(jobs.map(async (job) => { await job(); onProgress(++done / jobs.length) }))
    onProgress(1)
    return assets
}
