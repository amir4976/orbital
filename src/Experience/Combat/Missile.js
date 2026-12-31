import * as THREE from 'three'

const FORWARD = new THREE.Vector3(0, 0, -1)

export default class Missile
{
    constructor(scene, geometry, material, flameMaterial)
    {
        this.mesh = new THREE.Group()
        const body = new THREE.Mesh(geometry, material)
        const flame = new THREE.Mesh(geometry, flameMaterial)
        flame.scale.set(0.8, 0.8, 0.5)
        flame.position.z = 0.9
        this.mesh.add(body, flame)
        this.mesh.visible = false
        scene.add(this.mesh)

        this.velocity = new THREE.Vector3()
        this.previous = new THREE.Vector3()
        this.wanted = new THREE.Vector3()
        this.target = null
        this.life = 0
        this.age = 0
    }

    launch(origin, velocity, target)
    {
        this.mesh.position.copy(origin)
        this.velocity.copy(velocity)
        this.target = target
        this.life = 7
        this.age = 0
        this.mesh.visible = true
    }

    update(delta)
    {
        this.life -= delta
        this.age += delta
        if(this.target && !this.target.alive) this.target = null

        const speed = Math.min(this.velocity.length() + 130 * delta, 190)
        // A short drop from the rail before the seeker starts steering
        if(this.target && this.age > 0.25)
        {
            this.wanted.subVectors(this.target.position, this.mesh.position).normalize().multiplyScalar(speed)
            this.velocity.lerp(this.wanted, 1 - Math.exp(-(2.5 + this.age * 3) * delta))
        }
        this.velocity.setLength(speed)

        this.previous.copy(this.mesh.position)
        this.mesh.position.addScaledVector(this.velocity, delta)
        this.mesh.quaternion.setFromUnitVectors(FORWARD, this.wanted.copy(this.velocity).normalize())
    }

    stop()
    {
        this.life = 0
        this.target = null
        this.mesh.visible = false
    }
}
