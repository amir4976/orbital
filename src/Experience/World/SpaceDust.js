import * as THREE from 'three'
import vertexShader from '../../Shaders/dust.vert.glsl?raw'
import fragmentShader from '../../Shaders/dust.frag.glsl?raw'

const SIZE = 160

export default class SpaceDust
{
    constructor(experience)
    {
        this.experience = experience
        const count = experience.quality.dust
        const positions = new Float32Array(count * 6)
        const tails = new Float32Array(count * 2)
        for(let i = 0; i < count; i++)
        {
            const x = Math.random() * SIZE, y = Math.random() * SIZE, z = Math.random() * SIZE
            positions.set([x, y, z, x, y, z], i * 6)
            tails[i * 2 + 1] = 1
        }
        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
        geometry.setAttribute('aTail', new THREE.BufferAttribute(tails, 1))
        this.material = new THREE.ShaderMaterial({
            vertexShader, fragmentShader,
            uniforms: { uCenter: { value: new THREE.Vector3() }, uVelocity: { value: new THREE.Vector3() }, uSize: { value: SIZE } },
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
        })
        const lines = new THREE.LineSegments(geometry, this.material)
        lines.frustumCulled = false
        experience.scene.add(lines)
    }

    follow(position)
    {
        this.material.uniforms.uCenter.value.copy(position)
        this.material.uniforms.uVelocity.value.copy(this.experience.ship.physics.velocity)
    }
}
