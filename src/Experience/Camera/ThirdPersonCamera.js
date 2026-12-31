import * as THREE from 'three'

const UP = new THREE.Vector3(0, 1, 0)
const clamp = THREE.MathUtils.clamp
const damp = THREE.MathUtils.damp

// Chase view. Computes a pose (position, quaternion, fov); it never touches the real camera.
export default class ThirdPersonCamera
{
    constructor(experience)
    {
        this.experience = experience
        this.pose = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 60 }
        this.rig = new THREE.Quaternion().copy(experience.ship.physics.renderQuaternion)
        this.distance = 13
        this.userDistance = 13
        this.clip = 1
        this.orbit = { yaw: 0, pitch: 0, idle: 0 }

        this.orbitQuaternion = new THREE.Quaternion()
        this.lookQuaternion = new THREE.Quaternion()
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ')
        this.offset = new THREE.Vector3()
        this.target = new THREE.Vector3()
        this.up = new THREE.Vector3()
        this.matrix = new THREE.Matrix4()
    }

    update(delta, active)
    {
        const { ship, input, world } = this.experience
        const { physics } = ship

        if(active)
        {
            this.userDistance = clamp(this.userDistance + input.wheel * 1.5, 8, 28)

            if(input.look.dragging)
            {
                this.orbit.yaw -= input.look.x * 0.006
                this.orbit.pitch = clamp(this.orbit.pitch - input.look.y * 0.005, -1.2, 1.2)
                this.orbit.idle = 0
            }
        }

        // Drift back behind the ship after a moment without mouse input
        this.orbit.idle += delta
        if(this.orbit.idle > 2.5)
        {
            this.orbit.yaw = damp(this.orbit.yaw, 0, 2, delta)
            this.orbit.pitch = damp(this.orbit.pitch, 0, 2, delta)
        }

        // Only the rotation lags behind the ship, so the camera never falls behind at high speed
        this.rig.slerp(physics.renderQuaternion, 1 - Math.exp(-6 * delta))
        this.distance = damp(this.distance, this.userDistance + Math.max(physics.forwardSpeed, 0) * 0.035, 4, delta)

        this.euler.set(this.orbit.pitch, this.orbit.yaw, 0)
        this.orbitQuaternion.copy(this.rig).multiply(this.lookQuaternion.setFromEuler(this.euler))

        this.offset.set(0, this.distance * 0.24, this.distance).applyQuaternion(this.orbitQuaternion)

        // Collision avoidance: pull in quickly, ease back out slowly
        this.target.copy(physics.renderPosition).add(this.offset)
        const hit = world.sweep(physics.renderPosition, this.target, 1)
        this.clip = hit < this.clip ? hit : damp(this.clip, hit, 3, delta)
        const length = this.offset.length()
        this.offset.setLength(Math.max(length * this.clip, 4.5))
        this.pose.position.copy(physics.renderPosition).add(this.offset)

        this.up.copy(UP).applyQuaternion(this.orbitQuaternion)
        this.target.set(0, 1.6, -9).applyQuaternion(this.orbitQuaternion).add(physics.renderPosition)
        this.matrix.lookAt(this.pose.position, this.target, this.up)
        this.pose.quaternion.setFromRotationMatrix(this.matrix)
        this.pose.fov = 60 + ship.boostAmount * 12
    }
}
