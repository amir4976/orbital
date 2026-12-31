import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

export default class Renderer
{
    constructor(experience)
    {
        this.experience = experience
        const { canvas, sizes, quality, scene, camera } = experience

        this.instance = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
        this.instance.toneMapping = THREE.ACESFilmicToneMapping
        this.instance.toneMappingExposure = 1.05

        const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: quality.samples })
        this.composer = new EffectComposer(this.instance, target)
        this.composer.addPass(new RenderPass(scene, camera.instance))

        // The cockpit pass is inserted here once the ship exists (see addOverlay)
        if(quality.bloom)
        {
            this.bloom = new UnrealBloomPass(new THREE.Vector2(sizes.width, sizes.height), 0.65, 0.55, 0.85)
            this.composer.addPass(this.bloom)
        }
        this.composer.addPass(new OutputPass())
        this.resize()
    }

    // Draws a second scene on top with a fresh depth buffer, so it never clips into the world
    addOverlay(scene, camera)
    {
        const pass = new RenderPass(scene, camera)
        pass.clear = false
        pass.clearDepth = true
        this.composer.insertPass(pass, 1)
        return pass
    }

    resize()
    {
        const { width, height, pixelRatio } = this.experience.sizes
        this.instance.setPixelRatio(pixelRatio)
        this.instance.setSize(width, height, false)
        this.composer.setPixelRatio(pixelRatio)
        this.composer.setSize(width, height)
    }

    render()
    {
        this.composer.render()
    }

    destroy()
    {
        for(const pass of this.composer.passes) pass.dispose?.()
        this.composer.dispose()
        this.instance.dispose()
    }
}
