import * as THREE from 'three'

const SPAN = 90 // degrees shown to each side

export default class Compass
{
    constructor(experience, canvas)
    {
        this.experience = experience
        canvas.width = 420
        canvas.height = 40
        this.context = canvas.getContext('2d')
        this.forward = new THREE.Vector3()
    }

    bearing(x, z)
    {
        return (Math.atan2(x, -z) * 180 / Math.PI + 360) % 360
    }

    // Shortest signed angle from the heading
    relative(degrees, heading)
    {
        return ((degrees - heading + 540) % 360) - 180
    }

    update()
    {
        const { ship, world } = this.experience
        const { physics } = ship
        const g = this.context
        this.forward.set(0, 0, -1).applyQuaternion(physics.quaternion)
        const heading = this.bearing(this.forward.x, this.forward.z)

        g.clearRect(0, 0, 420, 40)
        g.fillStyle = 'rgba(191, 239, 255, 0.8)'
        g.textAlign = 'center'
        g.font = '11px system-ui, sans-serif'
        for(let degrees = 0; degrees < 360; degrees += 15)
        {
            const offset = this.relative(degrees, heading)
            if(Math.abs(offset) > SPAN) continue
            const x = 210 + offset / SPAN * 200
            const major = degrees % 45 === 0
            g.fillRect(x, 18, 1, major ? 8 : 4)
            if(major) g.fillText(degrees % 90 === 0 ? 'NESW'[degrees / 90] : degrees, x, 38)
        }
        for(const planet of world.solarSystem.planets)
        {
            const offset = this.relative(this.bearing(planet.position.x - physics.position.x, planet.position.z - physics.position.z), heading)
            if(Math.abs(offset) > SPAN) continue
            g.fillStyle = planet.config.atmosphere
            g.fillText(planet.data.name.slice(0, 3), 210 + offset / SPAN * 200, 12)
        }
        g.fillStyle = '#ff9b3d'
        g.fillRect(209, 14, 3, 14)
    }
}
