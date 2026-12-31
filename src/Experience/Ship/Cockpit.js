import * as THREE from 'three'
import { MAX_SPEED, BOOST_SPEED } from './ShipPhysics.js'

// Cockpit interior, built around the pilot's eye at (0,0,0). Rendered as its own pass.
export default class Cockpit
{
    constructor(experience)
    {
        this.experience = experience
        this.scene = new THREE.Scene()
        this.camera = new THREE.PerspectiveCamera(72, 1, 0.05, 20)
        this.group = new THREE.Group()
        this.scene.add(this.group)

        this.sunLight = new THREE.DirectionalLight('#ffd9a8', 1.6)
        this.boostLight = new THREE.PointLight('#8a5cff', 0, 4)
        this.boostLight.position.set(0, 0.3, 0.2)
        this.scene.add(new THREE.HemisphereLight('#6f94c4', '#161a26', 2.4), this.sunLight, this.boostLight)

        this.screens = []
        this.redraw = 0
        this.sunDirection = new THREE.Vector3()
        this.inverse = new THREE.Quaternion()

        this.build()
        this.resize()
        this.pass = experience.renderer.addOverlay(this.scene, this.camera)
        this.pass.enabled = false
    }

    build()
    {
        const frame = new THREE.MeshStandardMaterial({ color: '#222c3d', metalness: 0.7, roughness: 0.45 })
        const panel = new THREE.MeshStandardMaterial({ color: '#111826', metalness: 0.5, roughness: 0.6 })
        this.trim = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.15, 0.9, 1.3) })

        const box = (w, h, d, material, x, y, z, parent = this.group) =>
        {
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
            mesh.position.set(x, y, z)
            parent.add(mesh)
            return mesh
        }
        // A beam between two points, used for the canopy frame
        const beam = (from, to, radius, material = frame) =>
        {
            const a = new THREE.Vector3(...from)
            const b = new THREE.Vector3(...to)
            const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), 8), material)
            mesh.position.lerpVectors(a, b, 0.5)
            mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize())
            this.group.add(mesh)
        }

        for(const s of [-1, 1])
        {
            beam([s * 1.3, -0.45, -1.15], [s * 0.82, 0.78, -1.3], 0.045)
            beam([s * 0.82, 0.78, -1.3], [s * 0.85, 1.0, 0.2], 0.045)
            beam([s * 1.3, -0.45, -1.15], [s * 1.25, -0.5, 0.4], 0.07)
            beam([s * 1.27, -0.42, -1.12], [s * 0.82, 0.73, -1.27], 0.006, this.trim)

            // Side consoles with indicator strips
            const console_ = box(0.36, 0.16, 1.2, panel, s * 0.98, -0.72, -0.55)
            console_.rotation.z = s * 0.18
            for(let i = 0; i < 5; i++) box(0.07, 0.012, 0.035, this.trim, s * 0.9, -0.63, -0.9 + i * 0.13)
        }
        beam([-0.82, 0.78, -1.3], [0.82, 0.78, -1.3], 0.04)

        // Side walls, rear bulkhead and overhead panel, seen when looking around
        for(const s of [-1, 1])
        {
            box(0.1, 0.62, 2, panel, s * 1.33, -0.83, -0.2)
            box(0.012, 0.012, 1.3, this.trim, s * 1.27, -0.6, -0.35)
            beam([s * 0.85, 1.0, 0.2], [s * 1.25, -0.5, 0.4], 0.06)
        }
        box(2.8, 1.5, 0.12, panel, 0, -0.45, 0.85)
        box(1.7, 0.1, 0.7, panel, 0, 1.07, -0.25)
        for(let i = -3; i <= 3; i++) box(0.09, 0.012, 0.05, this.trim, i * 0.17, 1.015, -0.3)

        // Dashboard
        box(2.7, 0.34, 0.4, panel, 0, -0.77, -1.2)
        box(2.62, 0.035, 0.07, frame, 0, -0.59, -1.02)
        box(1.9, 0.006, 0.01, this.trim, 0, -0.575, -0.98)
        box(2.8, 0.1, 1.2, panel, 0, -1.02, -0.6)

        this.addScreen('speed', -0.55, -0.51, 0.42)
        this.addScreen('attitude', 0, -0.53, 0.36)
        this.addScreen('boost', 0.55, -0.51, 0.42)
        this.addScreen('radar', -0.78, -0.2, 0.34, true)
        this.addScreen('systems', 0.78, -0.2, 0.34, true)

        // Flight stick and throttle follow the player's input
        this.stick = new THREE.Group()
        this.stick.position.set(0.215, -0.71, -0.78)
        const metal = new THREE.MeshStandardMaterial({ color: '#8fa3bd', metalness: 0.6, roughness: 0.35 })
        const grip = new THREE.MeshStandardMaterial({ color: '#d9742b', metalness: 0.3, roughness: 0.5 })
        box(0.03, 0.26, 0.03, metal, 0, 0.13, 0, this.stick)
        box(0.065, 0.1, 0.065, grip, 0, 0.29, 0, this.stick)
        box(0.02, 0.02, 0.01, this.trim, 0, 0.31, 0.045, this.stick)

        this.throttle = new THREE.Group()
        this.throttle.position.set(-0.215, -0.69, -0.78)
        box(0.03, 0.22, 0.03, metal, 0, 0.11, 0, this.throttle)
        box(0.12, 0.055, 0.07, grip, 0, 0.245, 0, this.throttle)
        this.group.add(this.stick, this.throttle)
    }

    addScreen(type, x, y, width, hologram = false)
    {
        const canvas = document.createElement('canvas')
        canvas.width = 256
        canvas.height = hologram ? 256 : 160
        const texture = new THREE.CanvasTexture(canvas)
        texture.colorSpace = THREE.SRGBColorSpace
        const mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(width, width * canvas.height / 256),
            new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: hologram ? 0.85 : 1, depthWrite: !hologram })
        )
        mesh.position.set(x, y, -0.95)
        mesh.rotation.x = hologram ? 0 : -0.3
        mesh.rotation.y = hologram ? -Math.sign(x) * 0.45 : 0
        this.group.add(mesh)
        this.screens.push({ type, context: canvas.getContext('2d'), texture })
    }

    resize()
    {
        const { width, height } = this.experience.sizes
        this.camera.aspect = width / height
        this.camera.updateProjectionMatrix()
        // Narrow screens squeeze the interior so the frame stays visible
        this.group.scale.x = THREE.MathUtils.clamp(width / height / 1.7, 0.5, 1.2)
    }

    setBlend(t, look)
    {
        const amount = THREE.MathUtils.smoothstep(t, 0.72, 1)
        this.pass.enabled = t > 0.72
        this.group.position.z = (1 - amount) * -0.5
        this.group.position.y = (1 - amount) * -0.9
        this.camera.quaternion.copy(look)
    }

    update(delta)
    {
        if(!this.pass.enabled) return
        const { ship, camera, time } = this.experience
        const { physics, controls } = ship

        if(Math.abs(this.camera.fov - camera.instance.fov) > 0.01)
        {
            this.camera.fov = camera.instance.fov
            this.camera.updateProjectionMatrix()
        }

        // Light the interior from the true direction of the sun
        this.inverse.copy(physics.renderQuaternion).invert()
        this.sunDirection.copy(physics.renderPosition).negate().normalize().applyQuaternion(this.inverse)
        this.sunLight.position.copy(this.sunDirection)
        this.boostLight.intensity = ship.boostAmount * (2.5 + Math.sin(time.elapsed * 30) * 0.4)

        // Small inertial sway and vibration of the airframe
        const shake = physics.thrusting * 0.0012 + ship.boostAmount * 0.004
        this.group.position.x = physics.rates.y * 0.018 + Math.sin(time.elapsed * 67) * shake
        this.group.position.y += -physics.rates.x * 0.012 + Math.sin(time.elapsed * 83) * shake

        const ease = 1 - Math.exp(-10 * delta)
        this.stick.rotation.z += (controls.yaw * 0.3 - this.stick.rotation.z) * ease
        this.stick.rotation.x += (controls.pitch * 0.3 - this.stick.rotation.x) * ease
        const lever = physics.boosting ? -0.8 : -controls.throttle * 0.45
        this.throttle.rotation.x += (lever - this.throttle.rotation.x) * ease

        this.redraw -= delta
        if(this.redraw > 0) return
        this.redraw = 0.08
        for(const screen of this.screens) this.draw(screen, physics)
    }

    drawSystems(g)
    {
        const { ship, weapons } = this.experience
        const laser = weapons.selected === 'laser'
        g.fillStyle = 'rgba(6, 30, 48, 0.65)'
        g.fillRect(0, 0, 256, 256)
        g.font = '20px system-ui, sans-serif'
        g.textAlign = 'left'
        const row = (label, value, y, color) =>
        {
            g.fillStyle = color
            g.fillText(label, 20, y)
            g.fillRect(20, y + 12, 216 * value, 10)
        }
        row(`HULL ${Math.ceil(ship.hull)}%`, ship.hull / 100, 45, ship.hull < 35 ? '#ff9b3d' : '#bff4ff')
        row(`${laser ? '▶ ' : ''}LASERS`, weapons.energy / 100, 125, weapons.locked ? '#ff9b3d' : '#3fd8ff')
        row(`${laser ? '' : '▶ '}MISSILE`, 1 - weapons.missileTimer / 3, 205, '#3fd8ff')
    }

    draw({ type, context: g, texture }, physics)
    {
        g.clearRect(0, 0, 256, 256)
        if(type === 'radar')
        {
            g.drawImage(this.experience.hud.radar.canvas, 0, 0, 256, 256)
            texture.needsUpdate = true
            return
        }
        if(type === 'systems')
        {
            this.drawSystems(g)
            texture.needsUpdate = true
            return
        }
        g.fillStyle = 'rgba(6, 30, 48, 0.82)'
        g.fillRect(0, 0, 256, 160)
        g.strokeStyle = '#3fd8ff'
        g.lineWidth = 2
        g.strokeRect(4, 4, 248, 152)
        g.fillStyle = '#bff4ff'
        g.textAlign = 'center'
        g.font = '18px system-ui, sans-serif'

        if(type === 'speed')
        {
            g.fillText('VELOCITY  m/s', 128, 32)
            g.font = '64px system-ui, sans-serif'
            g.fillText(Math.round(physics.speed), 128, 100)
            g.fillStyle = physics.speed > MAX_SPEED + 1 ? '#b98cff' : '#3fd8ff'
            g.fillRect(24, 124, 208 * Math.min(physics.speed / BOOST_SPEED, 1), 12)
        }
        else if(type === 'boost')
        {
            g.fillText('BOOST CELL', 128, 32)
            g.font = '64px system-ui, sans-serif'
            g.fillText(`${Math.round(physics.boostEnergy)}%`, 128, 100)
            g.fillStyle = physics.boostLocked ? '#ff9b3d' : '#3fd8ff'
            g.fillRect(24, 124, 208 * physics.boostEnergy / 100, 12)
        }
        else
        {
            // Artificial horizon relative to the orbital plane
            const euler = this.euler ??= new THREE.Euler()
            euler.setFromQuaternion(physics.renderQuaternion, 'YXZ')
            g.save()
            g.beginPath()
            g.rect(8, 8, 240, 144)
            g.clip()
            g.translate(128, 80)
            g.rotate(-euler.z)
            g.beginPath()
            g.moveTo(-150, euler.x * 70)
            g.lineTo(150, euler.x * 70)
            g.stroke()
            g.restore()
            g.strokeStyle = '#ff9b3d'
            g.beginPath()
            g.moveTo(96, 80); g.lineTo(116, 80); g.lineTo(128, 92); g.lineTo(140, 80); g.lineTo(160, 80)
            g.stroke()
            const heading = (Math.round(-euler.y * 180 / Math.PI) + 360) % 360
            g.fillText(`HDG ${String(heading).padStart(3, '0')}`, 128, 144)
        }
        texture.needsUpdate = true
    }
}
