import * as THREE from 'three'

const STEP = 1 / 120
export const MAX_SPEED = 60
export const BOOST_SPEED = 140
const REVERSE_SPEED = 20
export const SHIP_RADIUS = 2.4
const damp = THREE.MathUtils.damp

// Velocity-based flight model running at a fixed 120 Hz, so it behaves the same on any screen
export default class ShipPhysics
{
    constructor(world, spawn)
    {
        this.world = world
        this.position = spawn.position.clone()
        this.quaternion = spawn.quaternion.clone()
        this.previousPosition = spawn.position.clone()
        this.previousQuaternion = spawn.quaternion.clone()
        this.renderPosition = spawn.position.clone()
        this.renderQuaternion = spawn.quaternion.clone()
        this.velocity = new THREE.Vector3()
        this.rates = new THREE.Vector3() // pitch, yaw, roll in radians per second
        this.accumulator = 0

        this.boostEnergy = 100
        this.boostDelay = 0
        this.boostLocked = false
        this.boosting = false
        this.thrusting = 0
        this.forwardSpeed = 0
        this.speed = 0
        this.bank = 0

        this.forward = new THREE.Vector3()
        this.lateral = new THREE.Vector3()
        this.turn = new THREE.Quaternion()
        this.euler = new THREE.Euler()
        this.impact = 0 // hardest hit since the ship last read it
    }

    halt()
    {
        this.velocity.set(0, 0, 0)
        this.rates.set(0, 0, 0)
        this.speed = this.forwardSpeed = this.thrusting = this.accumulator = 0
        this.boosting = false
        this.previousPosition.copy(this.position)
        this.previousQuaternion.copy(this.quaternion)
    }

    reset(spawn)
    {
        this.position.copy(spawn.position)
        this.quaternion.copy(spawn.quaternion)
        this.renderPosition.copy(spawn.position)
        this.renderQuaternion.copy(spawn.quaternion)
        this.boostEnergy = 100
        this.halt()
    }

    update(delta, controls)
    {
        this.accumulator += delta
        while(this.accumulator >= STEP)
        {
            this.previousPosition.copy(this.position)
            this.previousQuaternion.copy(this.quaternion)
            this.step(STEP, controls)
            this.accumulator -= STEP
        }

        // Interpolate between the last two physics states for smooth rendering
        const alpha = this.accumulator / STEP
        this.renderPosition.lerpVectors(this.previousPosition, this.position, alpha)
        this.renderQuaternion.slerpQuaternions(this.previousQuaternion, this.quaternion, alpha)
    }

    step(dt, controls)
    {
        // Rotation
        this.rates.x = damp(this.rates.x, controls.pitch * 1.3, 6, dt)
        this.rates.y = damp(this.rates.y, controls.yaw * 1.35, 6, dt)
        this.rates.z = damp(this.rates.z, controls.roll * 2.0, 6, dt)
        this.euler.set(this.rates.x * dt, this.rates.y * dt, this.rates.z * dt)
        this.quaternion.multiply(this.turn.setFromEuler(this.euler)).normalize()
        this.bank = damp(this.bank, this.rates.y * 0.5, 5, dt)

        // Boost energy
        if(this.boostEnergy <= 0) this.boostLocked = true
        if(this.boostEnergy >= 20) this.boostLocked = false
        this.boosting = controls.boost && !controls.brake && !this.boostLocked
        if(this.boosting)
        {
            this.boostEnergy = Math.max(this.boostEnergy - 24 * dt, 0)
            this.boostDelay = 0.7
        }
        else if((this.boostDelay -= dt) <= 0)
        {
            this.boostEnergy = Math.min(this.boostEnergy + 14 * dt, 100)
        }

        // Split velocity into "along the nose" and "sideways drift"
        this.forward.set(0, 0, -1).applyQuaternion(this.quaternion)
        let along = this.velocity.dot(this.forward)
        this.lateral.copy(this.velocity).addScaledVector(this.forward, -along)

        this.thrusting = 0
        if(this.boosting)
        {
            along = Math.min(along + 75 * dt, BOOST_SPEED)
            this.thrusting = 1
        }
        else if(controls.throttle > 0 && along < MAX_SPEED)
        {
            along = Math.min(along + 28 * dt, MAX_SPEED)
            this.thrusting = 1
        }
        else if(controls.throttle < 0)
        {
            along = Math.max(along - 34 * dt, -REVERSE_SPEED)
        }
        else if(along > MAX_SPEED)
        {
            along = damp(along, MAX_SPEED, 1.2, dt) // bleed off boost speed
        }
        else if(controls.throttle === 0)
        {
            along *= Math.exp(-0.18 * dt) // light drag keeps momentum
        }

        // Flight assist removes drift gradually, which gives weight without feeling slippery
        this.lateral.multiplyScalar(Math.exp(-1.8 * dt))
        this.velocity.copy(this.forward).multiplyScalar(along).add(this.lateral)
        if(controls.brake) this.velocity.multiplyScalar(Math.exp(-2.6 * dt))

        this.position.addScaledVector(this.velocity, dt)
        const impact = this.world.resolveCollision(this.position, this.velocity, SHIP_RADIUS)
        this.impact = Math.max(this.impact, impact)

        this.speed = this.velocity.length()
        this.forwardSpeed = this.velocity.dot(this.forward)
    }
}
