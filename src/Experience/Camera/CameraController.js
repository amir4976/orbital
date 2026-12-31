import * as THREE from 'three'
import ThirdPersonCamera from './ThirdPersonCamera.js'
import FirstPersonCamera from './FirstPersonCamera.js'

const STORAGE_KEY = 'orbital.camera'
const DURATION = 0.9

// Owns both views and blends between them. It only reads the ship, so switching never affects physics.
export default class CameraController
{
    constructor(experience)
    {
        this.experience = experience
        this.third = new ThirdPersonCamera(experience)
        this.first = new FirstPersonCamera(experience)

        let saved = null
        try { saved = sessionStorage.getItem(STORAGE_KEY) } catch {}
        this.mode = saved === 'cockpit' ? 'cockpit' : 'chase'
        this.blend = this.mode === 'cockpit' ? 1 : 0

        this.showcase = false // title screen and hangar shot
        this.showcaseBlend = 0
        this.showcaseAngle = 0.7
        this.showcasePose = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion() }
        this.arc = new THREE.Vector3()
        this.trauma = 0 // combat and impact shake, decays quickly
        this.planet = null
        this.lastPlanet = null
        this.exploreBlend = 0
        this.orbitAngle = 0
        this.explorePose = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion() }
        this.toSun = new THREE.Vector3()
        this.side = new THREE.Vector3()
        this.look = new THREE.Vector3()
        this.matrix = new THREE.Matrix4()
        this.up = new THREE.Vector3(0, 1, 0)
        this.shake = new THREE.Vector3()

        experience.input.on('press', (code) =>
        {
            if(code === 'KeyV' && experience.state === 'flight') this.toggle()
        })
    }

    toggle()
    {
        this.mode = this.mode === 'chase' ? 'cockpit' : 'chase'
        try { sessionStorage.setItem(STORAGE_KEY, this.mode) } catch {}
    }

    addShake(amount)
    {
        this.trauma = Math.min(this.trauma + amount, 1)
    }

    setShowcase(active)
    {
        // Menus cut straight to the ship; launching glides back to the flight camera
        if(active) { this.showcase = true; this.showcaseBlend = 1; this.exploreBlend = 0; this.planet = null }
        else this.showcase = false
    }

    updateShowcasePose(delta)
    {
        const { ship, sizes } = this.experience
        const { renderPosition, renderQuaternion } = ship.physics
        this.showcaseAngle += delta * 0.25
        const distance = sizes.width > sizes.height ? 13 : 24
        this.showcasePose.position
            .set(Math.sin(this.showcaseAngle) * distance, distance * 0.3, Math.cos(this.showcaseAngle) * distance)
            .applyQuaternion(renderQuaternion).add(renderPosition)
        this.look.set(0, -0.8, 0).applyQuaternion(renderQuaternion).add(renderPosition)
        this.side.set(0, 1, 0).applyQuaternion(renderQuaternion)
        this.matrix.lookAt(this.showcasePose.position, this.look, this.side)
        this.showcasePose.quaternion.setFromRotationMatrix(this.matrix)
    }

    // Pass a planet to orbit it, or null to return to the ship
    explore(planet)
    {
        this.planet = planet
        if(planet) { this.lastPlanet = planet; this.orbitAngle = 0.75 }
    }

    updateExplorePose(delta)
    {
        const planet = this.lastPlanet
        const { width, height } = this.experience.sizes
        const wide = width / height > 1
        this.orbitAngle += delta * 0.035

        this.toSun.copy(planet.position).negate().normalize().applyAxisAngle(this.up, this.orbitAngle)
        const distance = planet.radius * (wide ? 3.9 : 6.5)
        this.explorePose.position.copy(planet.position).addScaledVector(this.toSun, distance)
        this.explorePose.position.y += planet.radius * 0.7

        // Aim beside the planet so it sits clear of the text panel: left on wide screens, top on tall ones
        this.look.copy(planet.position)
        this.side.crossVectors(this.up, this.toSun).normalize()
        if(wide) this.look.addScaledVector(this.side, planet.radius * 1.3)
        else this.look.y -= planet.radius * 1.7
        this.matrix.lookAt(this.explorePose.position, this.look, this.up)
        this.explorePose.quaternion.setFromRotationMatrix(this.matrix)
    }

    update(delta)
    {
        const { camera, ship, time } = this.experience
        const goal = this.mode === 'cockpit' ? 1 : 0

        // Moving a linear value toward the goal lets V reverse a transition halfway through
        const step = delta / DURATION
        this.blend += THREE.MathUtils.clamp(goal - this.blend, -step, step)
        const t = THREE.MathUtils.smoothstep(this.blend, 0, 1)

        this.third.update(delta, this.mode === 'chase')
        this.first.update(delta, this.mode === 'cockpit')

        const a = this.third.pose
        const b = this.first.pose
        const view = camera.instance

        view.position.lerpVectors(a.position, b.position, t)
        // Lift the path so the camera passes over the hull instead of through it
        this.arc.set(0, Math.sin(Math.PI * t) * 2.6, 0).applyQuaternion(ship.physics.renderQuaternion)
        view.position.add(this.arc)
        view.quaternion.slerpQuaternions(a.quaternion, b.quaternion, t)

        // Chase view shake while boosting (the cockpit has its own)
        const amount = ship.boostAmount * 0.07 * (1 - t)
        this.shake.set(Math.sin(time.elapsed * 47), Math.sin(time.elapsed * 59), 0).multiplyScalar(amount).applyQuaternion(view.quaternion)
        view.position.add(this.shake)

        this.trauma = Math.max(this.trauma - delta * 1.8, 0)
        const jolt = this.trauma * this.trauma * THREE.MathUtils.lerp(1.1, 0.12, t)
        this.shake.set(Math.sin(time.elapsed * 71), Math.sin(time.elapsed * 89), 0).multiplyScalar(jolt).applyQuaternion(view.quaternion)
        view.position.add(this.shake)

        // Exploration shot, blended on top of whichever view was active
        this.exploreBlend = THREE.MathUtils.clamp(this.exploreBlend + (this.planet ? delta : -delta) / 1.4, 0, 1)
        const e = THREE.MathUtils.smoothstep(this.exploreBlend, 0, 1)
        if(e > 0)
        {
            this.updateExplorePose(delta)
            view.position.lerp(this.explorePose.position, e)
            view.quaternion.slerp(this.explorePose.quaternion, e)
        }

        this.showcaseBlend = THREE.MathUtils.clamp(this.showcaseBlend + (this.showcase ? delta : -delta) / 2, 0, 1)
        const s = THREE.MathUtils.smoothstep(this.showcaseBlend, 0, 1)
        if(s > 0)
        {
            this.updateShowcasePose(delta)
            view.position.lerp(this.showcasePose.position, s)
            view.quaternion.slerp(this.showcasePose.quaternion, s)
        }

        const fov = THREE.MathUtils.lerp(THREE.MathUtils.lerp(a.fov, b.fov, t), 50, Math.max(e, s))
        if(Math.abs(view.fov - fov) > 0.01)
        {
            view.fov = fov
            view.updateProjectionMatrix()
        }

        // Swap the exterior model for the interior near the end of the move
        ship.setCockpitBlend(t * (1 - e) * (1 - s), this.first.lookQuaternion)
    }
}
