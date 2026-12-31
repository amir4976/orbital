import * as THREE from 'three'
import vertexShader from '../../Shaders/flame.vert.glsl?raw'
import fragmentShader from '../../Shaders/flame.frag.glsl?raw'


// Exhaust flames, engine light and a pooled particle trail
export default class ShipEffects
{
    constructor(experience, model, def)
    {
        this.experience = experience
        this.model = model
        this.power = 0
        this.nozzles = def.nozzles.map((position) => new THREE.Vector3(...position))
        this.size = def.exhaustSize
        this.cruise = new THREE.Color(def.exhaustColor)
        this.boost = new THREE.Color(def.boostColor)
        this.parts = new THREE.Group()
        model.add(this.parts)

        this.material = new THREE.ShaderMaterial({
            vertexShader, fragmentShader,
            uniforms: { uTime: { value: 0 }, uPower: { value: 0 }, uColor: { value: this.cruise.clone() } },
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
        })

        const cone = new THREE.ConeGeometry(0.34, 1, 16, 1, true)
        cone.rotateX(Math.PI / 2)
        cone.translate(0, 0, 0.5) // base at the nozzle, tip pointing back
        // Glowing disc at each exhaust, also used by custom models
        this.nozzleGlow = new THREE.MeshBasicMaterial()
        const disc = new THREE.CircleGeometry(0.34 * this.size, 20)
        this.flames = this.nozzles.map((nozzle) =>
        {
            const flame = new THREE.Mesh(cone, this.material)
            flame.position.copy(nozzle)
            flame.scale.set(this.size, this.size, 1)
            const glow = new THREE.Mesh(disc, this.nozzleGlow)
            glow.position.copy(nozzle)
            glow.position.z -= 0.02
            this.parts.add(flame, glow)
            return flame
        })

        this.light = new THREE.PointLight(this.cruise, 4, 16, 1.5)
        for(const nozzle of this.nozzles) this.light.position.add(nozzle)
        this.light.position.divideScalar(this.nozzles.length || 1)
        this.light.position.z += 0.9
        this.parts.add(this.light)

        // Particle pool: a fixed buffer that is recycled, so nothing is allocated while flying
        const count = experience.quality.particles
        this.positions = new Float32Array(count * 3)
        this.colors = new Float32Array(count * 3)
        this.velocities = new Float32Array(count * 3)
        this.life = new Float32Array(count)
        this.cursor = 0
        this.emit = 0

        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage))
        geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3).setUsage(THREE.DynamicDrawUsage))
        // Soft round sprite, otherwise points are drawn as squares
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 32
        const context = canvas.getContext('2d')
        const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16)
        gradient.addColorStop(0, '#ffffff')
        gradient.addColorStop(1, '#000000')
        context.fillStyle = gradient
        context.fillRect(0, 0, 32, 32)

        this.particles = new THREE.Points(geometry, new THREE.PointsMaterial({
            map: new THREE.CanvasTexture(canvas),
            size: 0.3, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
        }))
        this.particles.frustumCulled = false
        experience.scene.add(this.particles)

        this.point = new THREE.Vector3()
        this.velocity = new THREE.Vector3()
    }

    spawn(physics)
    {
        if(!this.nozzles.length) return
        const i = this.cursor
        this.cursor = (this.cursor + 1) % this.life.length
        const nozzle = this.nozzles[i % this.nozzles.length]

        this.point.copy(nozzle)
        this.point.x += (Math.random() - 0.5) * 0.3
        this.point.y += (Math.random() - 0.5) * 0.3
        // Follow the model's banking too, so the trail stays attached to the nozzle
        this.point.applyQuaternion(this.model.quaternion).applyQuaternion(physics.renderQuaternion).add(physics.renderPosition)
        this.velocity.set((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, 10 + Math.random() * 8)
            .applyQuaternion(physics.renderQuaternion).addScaledVector(physics.velocity, 0.85)

        this.point.toArray(this.positions, i * 3)
        this.velocity.toArray(this.velocities, i * 3)
        this.life[i] = 0.35 + Math.random() * 0.35
    }

    update(delta, physics, boostAmount)
    {
        const target = physics.boosting ? 1 : physics.thrusting * 0.5 + Math.min(Math.abs(physics.speed) / 300, 0.2)
        this.power = THREE.MathUtils.damp(this.power, target, 7, delta)

        this.material.uniforms.uTime.value = this.experience.time.elapsed
        this.material.uniforms.uPower.value = this.power
        this.material.uniforms.uColor.value.lerpColors(this.cruise, this.boost, boostAmount)
        this.nozzleGlow.color.copy(this.material.uniforms.uColor.value).multiplyScalar(0.7 + this.power * 2.8)
        for(const flame of this.flames) flame.scale.z = (0.5 + this.power * 4.2) * this.size
        this.light.color.copy(this.material.uniforms.uColor.value)
        this.light.intensity = 3 + this.power * 30

        this.emit += delta * this.power * this.life.length * 1.6
        while(this.emit >= 1)
        {
            this.spawn(physics)
            this.emit -= 1
        }

        const color = this.material.uniforms.uColor.value
        for(let i = 0; i < this.life.length; i++)
        {
            const j = i * 3
            this.life[i] = Math.max(this.life[i] - delta, 0)
            const glow = this.life[i] * 1.8
            this.positions[j] += this.velocities[j] * delta
            this.positions[j + 1] += this.velocities[j + 1] * delta
            this.positions[j + 2] += this.velocities[j + 2] * delta
            this.colors[j] = color.r * glow
            this.colors[j + 1] = color.g * glow
            this.colors[j + 2] = color.b * glow
        }
        this.particles.geometry.attributes.position.needsUpdate = true
        this.particles.geometry.attributes.color.needsUpdate = true
    }

    destroy()
    {
        this.parts.removeFromParent()
        this.particles.removeFromParent()
        this.parts.traverse((child) => child.geometry?.dispose())
        this.material.dispose()
        this.nozzleGlow.dispose()
        this.particles.geometry.dispose()
        this.particles.material.map.dispose()
        this.particles.material.dispose()
    }
}
