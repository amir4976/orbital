import * as THREE from 'three'

const clamp = THREE.MathUtils.clamp
const damp = THREE.MathUtils.damp

// Pilot's eye view. Computes a pose; the cockpit interior is drawn separately around it.
export default class FirstPersonCamera
{
    constructor(experience)
    {
        this.experience = experience
        this.pose = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 72 }
        this.head = new THREE.Quaternion().copy(experience.ship.physics.renderQuaternion)
        this.look = { yaw: 0, pitch: 0 }
        this.lookQuaternion = new THREE.Quaternion()
        this.shake = new THREE.Vector3()
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ')
        this.eye = new THREE.Vector3()
    }

    update(delta, active)
    {
        const { ship, input, time } = this.experience
        const { physics } = ship

        // Right-drag turns the pilot's head; releasing it looks forward again
        if(active && input.look.dragging)
        {
            this.look.yaw = clamp(this.look.yaw - input.look.x * 0.004, -1.4, 1.4)
            this.look.pitch = clamp(this.look.pitch - input.look.y * 0.004, -0.8, 0.8)
        }
        else
        {
            this.look.yaw = damp(this.look.yaw, 0, 5, delta)
            this.look.pitch = damp(this.look.pitch, 0, 5, delta)
        }

        // Vibration grows with acceleration and boost
        const strength = physics.thrusting * 0.004 + ship.boostAmount * 0.016
        const t = time.elapsed
        this.shake.set(Math.sin(t * 61) + Math.sin(t * 97) * 0.5, Math.sin(t * 73) + Math.sin(t * 43) * 0.5, 0).multiplyScalar(strength)

        this.head.slerp(physics.renderQuaternion, 1 - Math.exp(-22 * delta))
        this.euler.set(this.look.pitch, this.look.yaw, physics.bank * 0.18)
        this.lookQuaternion.setFromEuler(this.euler)

        this.eye.set(...ship.def.cockpitEye).add(this.shake).applyQuaternion(physics.renderQuaternion)
        this.pose.position.copy(physics.renderPosition).add(this.eye)
        this.pose.quaternion.copy(this.head).multiply(this.lookQuaternion)
        this.pose.fov = 72 + ship.boostAmount * 11
    }
}
