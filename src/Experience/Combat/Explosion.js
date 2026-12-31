import * as THREE from 'three'
import { createGlowTexture } from '../Core/textures.js'

const PARTICLES = 900
const DEBRIS = 160
const FLASHES = 10

// Pooled explosion effects: sparks, tumbling debris and a light flash
export default class Explosions
{
    constructor(scene, onExplode)
    {
        this.onExplode = onExplode
        const glow = createGlowTexture()

        this.positions = new Float32Array(PARTICLES * 3)
        this.colors = new Float32Array(PARTICLES * 3)
        this.sparks = Array.from({ length: PARTICLES }, () => ({ life: 0, max: 1, velocity: new THREE.Vector3(), color: new THREE.Color() }))
        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage))
        geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3).setUsage(THREE.DynamicDrawUsage))
        const points = new THREE.Points(geometry, new THREE.PointsMaterial({
            map: glow, size: 1.4, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
        }))
        points.frustumCulled = false
        this.points = points

        this.debrisMesh = new THREE.InstancedMesh(
            new THREE.TetrahedronGeometry(1),
            new THREE.MeshStandardMaterial({ color: '#8d8079', roughness: 0.9, flatShading: true }),
            DEBRIS
        )
        this.debrisMesh.frustumCulled = false
        this.debris = Array.from({ length: DEBRIS }, () => ({
            life: 0, size: 1, position: new THREE.Vector3(), velocity: new THREE.Vector3(), rotation: new THREE.Euler()
        }))
        this.dummy = new THREE.Object3D()

        this.flashes = Array.from({ length: FLASHES }, () =>
        {
            const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: '#ffc27a', blending: THREE.AdditiveBlending, depthWrite: false }))
            sprite.visible = false
            scene.add(sprite)
            return { sprite, life: 0, size: 1 }
        })
        scene.add(points, this.debrisMesh)

        this.spark = 0
        this.chunk = 0
        this.flash = 0
        this.direction = new THREE.Vector3()
        this.update(0)
    }

    sparkBurst(position, count, speed, color, life)
    {
        for(let n = 0; n < count; n++)
        {
            const i = this.spark
            this.spark = (this.spark + 1) % PARTICLES
            const spark = this.sparks[i]
            spark.velocity.randomDirection().multiplyScalar(speed * (0.3 + Math.random()))
            spark.color.set(color)
            spark.max = spark.life = life * (0.5 + Math.random())
            position.toArray(this.positions, i * 3)
        }
    }

    explode(position, radius, color = '#ff9a45', debris = true)
    {
        this.onExplode?.(position, radius)
        const scale = Math.min(radius, 8)
        this.sparkBurst(position, Math.round(30 + scale * 10), 8 + scale * 5, color, 0.8)

        const flash = this.flashes[this.flash]
        this.flash = (this.flash + 1) % FLASHES
        flash.sprite.position.copy(position)
        flash.sprite.visible = true
        flash.life = 1
        flash.size = 6 + scale * 5

        if(!debris) return
        for(let n = 0; n < 8 + scale * 2; n++)
        {
            const chunk = this.debris[this.chunk]
            this.chunk = (this.chunk + 1) % DEBRIS
            this.direction.randomDirection()
            chunk.position.copy(position).addScaledVector(this.direction, radius * 0.5)
            chunk.velocity.copy(this.direction).multiplyScalar(5 + Math.random() * 16)
            chunk.size = radius * (0.08 + Math.random() * 0.18)
            chunk.life = 1.2 + Math.random() * 1.2
        }
    }

    update(delta)
    {
        for(let i = 0; i < PARTICLES; i++)
        {
            const spark = this.sparks[i]
            spark.life = Math.max(spark.life - delta, 0)
            const j = i * 3
            const fade = spark.life / spark.max * 2.2
            this.positions[j] += spark.velocity.x * delta
            this.positions[j + 1] += spark.velocity.y * delta
            this.positions[j + 2] += spark.velocity.z * delta
            spark.velocity.multiplyScalar(Math.exp(-1.5 * delta))
            this.colors[j] = spark.color.r * fade
            this.colors[j + 1] = spark.color.g * fade
            this.colors[j + 2] = spark.color.b * fade
        }
        this.points.geometry.attributes.position.needsUpdate = true
        this.points.geometry.attributes.color.needsUpdate = true

        for(let i = 0; i < DEBRIS; i++)
        {
            const chunk = this.debris[i]
            chunk.life = Math.max(chunk.life - delta, 0)
            chunk.position.addScaledVector(chunk.velocity, delta)
            chunk.rotation.x += delta * 4
            chunk.rotation.y += delta * 3
            this.dummy.position.copy(chunk.position)
            this.dummy.rotation.copy(chunk.rotation)
            this.dummy.scale.setScalar(chunk.size * Math.min(chunk.life, 1))
            this.dummy.updateMatrix()
            this.debrisMesh.setMatrixAt(i, this.dummy.matrix)
        }
        this.debrisMesh.instanceMatrix.needsUpdate = true

        for(const flash of this.flashes)
        {
            if(!flash.sprite.visible) continue
            flash.life -= delta * 3.5
            flash.sprite.visible = flash.life > 0
            flash.sprite.scale.setScalar(flash.size * (1.4 - flash.life * 0.6))
            flash.sprite.material.opacity = Math.max(flash.life, 0)
        }
    }
}
