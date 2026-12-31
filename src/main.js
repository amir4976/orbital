import './style.css'
import Experience from './Experience/Experience.js'
import { loadAssets } from './Experience/Core/AssetLoader.js'

const loading = document.querySelector('#loading')
const bar = loading.querySelector('[data-progress]')
const label = loading.querySelector('[data-status]')
const progress = (value, text) =>
{
    bar.style.transform = `scaleX(${value})`
    label.textContent = text
}
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

let experience = null

async function boot()
{
    try
    {
        // First 70% of the bar: files. The rest: building the solar system.
        const assets = await loadAssets((value) => progress(value * 0.7, 'LOADING SHIPS'))
        progress(0.8, 'BUILDING THE SOLAR SYSTEM')
        await nextFrame()
        experience = new Experience(document.querySelector('#webgl'), assets)
        await nextFrame()
        progress(1, 'READY')
        loading.classList.add('done')

        // Debug handle: available in dev mode, or by adding ?debug to the URL
        if(import.meta.env.DEV || location.search.includes('debug')) window.orbital = experience
    }
    catch(error)
    {
        console.error(error)
        label.textContent = 'COULD NOT START. THIS BROWSER NEEDS WEBGL 2.'
    }
}

boot()

if(import.meta.hot)
{
    import.meta.hot.accept()
    import.meta.hot.dispose(() => location.reload())
}
