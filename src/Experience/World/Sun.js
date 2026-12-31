import * as THREE from 'three'
import vertexShader from '../../Shaders/surface.vert.glsl?raw'
import noise from '../../Shaders/noise.glsl?raw'
import fragmentShader from '../../Shaders/sun.frag.glsl?raw'
import { SUN } from './solarSystemConfig.js'

export default class Sun
{
    constructor(experience)
    {
        this.material = new THREE.ShaderMaterial({ vertexShader, fragmentShader: noise + fragmentShader, uniforms: { uTime: { value: 0 } } })
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(SUN.radius, 64, 48), this.material)

        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 256
        const context = canvas.getContext('2d')
        const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128)
        gradient.addColorStop(0, 'rgba(255, 214, 150, 0.9)')
        gradient.addColorStop(0.3, 'rgba(255, 140, 50, 0.35)')
        gradient.addColorStop(1, 'rgba(255, 80, 20, 0)')
        context.fillStyle = gradient
        context.fillRect(0, 0, 256, 256)
        const texture = new THREE.CanvasTexture(canvas)
        texture.colorSpace = THREE.SRGBColorSpace
        const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, blending: THREE.AdditiveBlending, depthWrite: false }))
        corona.scale.setScalar(SUN.radius * 5.5)

        const light = new THREE.PointLight( '#C5D8F5', 2.6, 0, 0) // no falloff, so far planets stay readable
        experience.scene.add(mesh, corona, light, new THREE.HemisphereLight( '#5573A8', '#140C1C',0.75))
    }

    update(delta)
    {
        this.material.uniforms.uTime.value += delta
    }
}
