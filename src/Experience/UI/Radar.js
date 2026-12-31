import * as THREE from 'three'

const RANGE = 420
const SIZE = 200

// Top-down scope relative to the ship's heading: up on the scope is straight ahead
export default class Radar
{
    constructor(experience, canvas)
    {
        this.experience = experience
        this.canvas = canvas
        canvas.width = canvas.height = SIZE
        this.context = canvas.getContext('2d')
        this.local = new THREE.Vector3()
        this.inverse = new THREE.Quaternion()
    }

    blip(position, color, size, clamp)
    {
        const { physics } = this.experience.ship
        this.local.subVectors(position, physics.position).applyQuaternion(this.inverse)
        let x = this.local.x / RANGE
        let y = this.local.z / RANGE
        const length = Math.hypot(x, y)
        if(length > 1)
        {
            if(!clamp) return
            x /= length
            y /= length
        }
        const g = this.context
        g.fillStyle = color
        g.fillRect(100 + x * 90 - size / 2, 100 + y * 90 - size / 2, size, size)
        // A short stem shows whether the contact is above or below you
        if(size > 3) g.fillRect(100 + x * 90 - 0.5, 100 + y * 90, 1, -THREE.MathUtils.clamp(this.local.y / 8, -14, 14))
    }

    update()
    {
        const { world, combat, ship, time, targeting } = this.experience
        const g = this.context
        this.inverse.copy(ship.physics.quaternion).invert()
        g.clearRect(0, 0, SIZE, SIZE)
        g.fillStyle = 'rgba(4, 20, 34, 0.7)'
        g.beginPath()
        g.arc(100, 100, 96, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = 'rgba(95, 230, 255, 0.35)'
        g.lineWidth = 1
        for(const radius of [32, 64, 96])
        {
            g.beginPath()
            g.arc(100, 100, radius, 0, Math.PI * 2)
            g.stroke()
        }
        const sweep = time.elapsed * 1.8
        g.strokeStyle = 'rgba(95, 230, 255, 0.7)'
        g.beginPath()
        g.moveTo(100, 100)
        g.lineTo(100 + Math.cos(sweep) * 96, 100 + Math.sin(sweep) * 96)
        g.stroke()

        for(const rock of world.asteroids.rocks) if(rock.alive) this.blip(rock.position, '#a99a8c', 2, false)
        for(const planet of world.solarSystem.planets) this.blip(planet.position, planet.config.atmosphere, 8, true)
        for(const enemy of combat.enemies) if(enemy.alive) this.blip(enemy.position, '#ff4b32', 7, true)
        if(targeting.current)
        {
            this.blip(targeting.current.ref.position, '#ffffff', 4, true)
        }

        g.fillStyle = '#ffffff'
        g.beginPath()
        g.moveTo(100, 93); g.lineTo(105, 106); g.lineTo(95, 106)
        g.fill()
    }
}
