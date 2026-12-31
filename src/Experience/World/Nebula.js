import * as THREE from 'three'
import vertexShader from '../../Shaders/nebula.vert.glsl?raw'
import fragmentShader from '../../Shaders/nebula.frag.glsl?raw'
import noise from '../../Shaders/noise.glsl?raw'

// The nebula is expensive to compute, so it is painted once into a cube map at startup
export default class Nebula
{
    constructor(experience)
    {
        this.target = new THREE.WebGLCubeRenderTarget(experience.quality.nebulaSize, { type: THREE.HalfFloatType })
        const scene = new THREE.Scene()
        const geometry = new THREE.SphereGeometry(10, 32, 16)
        const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader: noise + fragmentShader, side: THREE.BackSide })
        scene.add(new THREE.Mesh(geometry, material))
        new THREE.CubeCamera(0.1, 100, this.target).update(experience.renderer.instance, scene)
        geometry.dispose()
        material.dispose()
        experience.scene.background = this.target.texture
    }

    destroy()
    {
        this.target.dispose()
    }
}
