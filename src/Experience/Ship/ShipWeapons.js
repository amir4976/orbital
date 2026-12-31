import * as THREE from 'three'

export const MISSILE_COOLDOWN = 3
const CONE = THREE.MathUtils.degToRad(25)

// Weapon selection, energy, cooldowns and aiming
export default class ShipWeapons
{
    constructor(experience)
    {
        this.experience = experience
        this.selected = 'laser'
        this.energy = 100
        this.locked = false // true after running the lasers dry
        this.recharge = 0
        this.laserTimer = 0
        this.missileTimer = 0

        this.forward = new THREE.Vector3()
        this.direction = new THREE.Vector3()
        this.origin = new THREE.Vector3()
        this.aimPoint = new THREE.Vector3()
        this.rayEnd = new THREE.Vector3()

        experience.input.on('press', (code) =>
        {
            if(code === 'KeyQ' && experience.state === 'flight') this.selected = this.selected === 'laser' ? 'missile' : 'laser'
        })
    }

    // Aim follows the mouse while it is in use, otherwise the nose. Limited to a cone.
    updateAim()
    {
        const { input, camera, ship } = this.experience
        const { physics } = ship
        this.forward.set(0, 0, -1).applyQuaternion(physics.renderQuaternion)
        this.aimPoint.copy(physics.renderPosition).addScaledVector(this.forward, 220)

        if(input.pointer.active <= 0) return
        this.rayEnd.set(input.pointer.x, input.pointer.y, 0.5).unproject(camera.instance)
            .sub(camera.instance.position).normalize().multiplyScalar(240).add(camera.instance.position)
        this.direction.subVectors(this.rayEnd, physics.renderPosition).normalize()
        const angle = this.forward.angleTo(this.direction)
        if(angle > CONE) this.direction.lerp(this.forward, 1 - CONE / angle).normalize()
        this.aimPoint.copy(physics.renderPosition).addScaledVector(this.direction, 220)
    }

    update(delta)
    {
        const { input, ship, combat, targeting, cameraController } = this.experience
        const { physics } = ship
        this.updateAim()
        this.laserTimer -= delta
        this.missileTimer = Math.max(this.missileTimer - delta, 0)
        if((this.recharge -= delta) <= 0) this.energy = Math.min(this.energy + 28 * delta, 100)
        if(this.energy >= 30) this.locked = false

        if(!input.firing && !input.pressed('KeyJ')) return

        if(this.selected === 'laser')
        {
            if(this.laserTimer > 0 || this.locked) return
            this.laserTimer = 0.14
            this.recharge = 0.6
            this.energy = Math.max(this.energy - 4, 0)
            if(this.energy === 0) this.locked = true
            for(const muzzle of ship.def.muzzles)
            {
                this.origin.set(...muzzle).applyQuaternion(ship.model.quaternion).applyQuaternion(physics.renderQuaternion).add(physics.renderPosition)
                this.direction.subVectors(this.aimPoint, this.origin).normalize()
                combat.fireLaser(this.origin, this.direction, physics.velocity)
            }
            this.experience.audio.laser()
            cameraController.addShake(0.02)
        }
        else if(this.missileTimer <= 0)
        {
            const target = targeting.lockForMissile()
            this.origin.set(...ship.def.missileLaunch).applyQuaternion(ship.model.quaternion).applyQuaternion(physics.renderQuaternion).add(physics.renderPosition)
            this.direction.subVectors(this.aimPoint, this.origin).normalize()
            if(!combat.fireMissile(this.origin, this.direction, physics.velocity, target)) return
            this.missileTimer = MISSILE_COOLDOWN
            this.experience.audio.missile()
            cameraController.addShake(0.2)
        }
    }
}
