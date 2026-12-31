import * as THREE from 'three'

export const ENEMY_HEALTH = 8
const SPEED = 52
const FORWARD = new THREE.Vector3(0, 0, -1)

export function createEnemyAssets()
{
    const body = new THREE.ConeGeometry(0.9, 4.6, 4)
    body.rotateX(-Math.PI / 2)
    body.scale(1, 0.5, 1)
    return {
        body,
        wing: new THREE.BoxGeometry(5.4, 0.14, 0.9),
        blade: new THREE.BoxGeometry(0.14, 1.9, 1.2),
        eye: new THREE.SphereGeometry(0.34, 10, 8),
        eyeMaterial: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.25, 0.12) })
    }
}

// Hostile drone fighter: pursue, line up, fire, break away
export default class EnemyShip
{
    constructor(scene, assets)
    {
        this.material = new THREE.MeshStandardMaterial({ color: '#4a1c24', metalness: 0.7, roughness: 0.4, flatShading: true })
        this.group = new THREE.Group()
        const add = (geometry, material, x, y, z) =>
        {
            const mesh = new THREE.Mesh(geometry, material)
            mesh.position.set(x, y, z)
            this.group.add(mesh)
        }
        add(assets.body, this.material, 0, 0, 0)
        add(assets.wing, this.material, 0, 0, 0.9)
        add(assets.blade, this.material, -2.7, 0, 0.9)
        add(assets.blade, this.material, 2.7, 0, 0.9)
        add(assets.eye, assets.eyeMaterial, 0, 0.3, -0.6)
        add(assets.eye, assets.eyeMaterial, 0, 0, 2.2)
        this.group.visible = false
        scene.add(this.group)

        this.position = this.group.position
        this.velocity = new THREE.Vector3()
        this.radius = 3
        this.alive = false
        this.health = 0
        this.maxHealth = ENEMY_HEALTH
        this.flash = 0
        this.cooldown = 0
        this.evade = 0
        this.side = new THREE.Vector3()
        this.wanted = new THREE.Vector3()
        this.aim = new THREE.Vector3()
        this.heading = new THREE.Quaternion()
    }

    spawn(position)
    {
        this.position.copy(position)
        this.velocity.set(0, 0, 0)
        this.alive = true
        this.group.visible = true
        this.health = ENEMY_HEALTH
        this.cooldown = 2.5 // gives the player time to notice
        this.evade = 0
    }

    despawn()
    {
        this.alive = false
        this.group.visible = false
    }

    // Returns true when it wants to shoot; this.aim then holds the direction
    update(delta, player, world)
    {
        this.flash = Math.max(this.flash - delta * 5, 0)
        this.material.emissive.setRGB(this.flash, this.flash * 0.6, this.flash * 0.4)

        this.wanted.subVectors(player.position, this.position)
        const distance = this.wanted.length()
        this.wanted.normalize()
        this.aim.copy(player.position).addScaledVector(player.velocity, distance / 130).sub(this.position).normalize()

        this.evade -= delta
        if(distance < 32 && this.evade <= 0)
        {
            this.evade = 1.8
            this.side.randomDirection().addScaledVector(this.wanted, -0.6).normalize()
        }
        if(this.evade > 0) this.wanted.copy(this.side)

        const speed = distance > 120 ? SPEED : SPEED * 0.6
        this.velocity.lerp(this.wanted.multiplyScalar(speed), 1 - Math.exp(-1.6 * delta))
        this.position.addScaledVector(this.velocity, delta)
        world.resolveCollision(this.position, this.velocity, this.radius)

        this.wanted.copy(this.evade > 0 ? this.velocity : this.aim).normalize()
        this.heading.setFromUnitVectors(FORWARD, this.wanted)
        this.group.quaternion.slerp(this.heading, 1 - Math.exp(-5 * delta))

        this.cooldown -= delta
        if(this.cooldown > 0 || this.evade > 0 || distance > 150) return false
        this.cooldown = 1.1 + Math.random() * 0.6
        return true
    }
}
