import * as THREE from 'three'
import vertexShader from '../../Shaders/stars.vert.glsl?raw'
import fragmentShader from '../../Shaders/stars.frag.glsl?raw'

export default class StarField
{
    constructor(experience)
    {
        const count = experience.quality.stars
        const positions = new Float32Array(count * 3)
        const colors = new Float32Array(count * 3)
        const sizes = new Float32Array(count)
        const palette = ['#ffffff', '#bcd8ff', '#ffe6c2', '#9fe8ff'].map((c) => new THREE.Color(c))
        const point = new THREE.Vector3()

        for(let i = 0; i < count; i++)
        {
            point.randomDirection().multiplyScalar(6000 + Math.random() * 2000)
            point.toArray(positions, i * 3)
            const bright = Math.random() > 0.985
            const color = palette[i % palette.length]
            const power = bright ? 2.2 : 0.4 + Math.random() * 0.7
            colors.set([color.r * power, color.g * power, color.b * power], i * 3)
            sizes[i] = bright ? 3.6 : 0.9 + Math.random() * 1.4
        }

        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
        geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
        this.material = new THREE.ShaderMaterial({
            vertexShader, fragmentShader,
            uniforms: { uTime: { value: 0 }, uPixelRatio: { value: experience.sizes.pixelRatio } },
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
        })
        this.points = new THREE.Points(geometry, this.material)
        this.points.frustumCulled = false
        experience.scene.add(this.points)
    }

    follow(delta, position)
    {
        this.points.position.copy(position) // stars are infinitely far away
        this.material.uniforms.uTime.value += delta
    }
}
