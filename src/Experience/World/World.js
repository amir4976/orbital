import * as THREE from 'three'
import SolarSystem from './SolarSystem.js'
import StarField from './StarField.js'
import Nebula from './Nebula.js'
import SpaceDust from './SpaceDust.js'
import AsteroidField from './AsteroidField.js'
import { SUN } from './solarSystemConfig.js'

const BOUNDARY = 2400

export default class World
{
    constructor(experience)
    {
        this.experience = experience
        this.nebula = new Nebula(experience)
        this.stars = new StarField(experience)
        this.solarSystem = new SolarSystem(experience)
        this.dust = new SpaceDust(experience)

        const spawn = this.getSpawn()
        const ahead = new THREE.Vector3(0, 0, -1).applyQuaternion(spawn.quaternion)
        const side = new THREE.Vector3(1, 0, 0).applyQuaternion(spawn.quaternion)
        this.asteroids = new AsteroidField(experience, [
            // One cluster within sight of the start, two further out
            spawn.position.clone().addScaledVector(ahead, 140).addScaledVector(side, 110),
            new THREE.Vector3(-420, 20, -260),
            new THREE.Vector3(200, -30, 980)
        ])

        // Every solid sphere in the world; positions are live references
        this.bodies = [{ position: new THREE.Vector3(), radius: SUN.radius }]
        for(const planet of this.solarSystem.planets) this.bodies.push(planet, ...planet.moons)

        this.normal = new THREE.Vector3()
        this.segment = new THREE.Vector3()
        this.toBody = new THREE.Vector3()
    }

    // Start near NEXUS on its sunlit side
    getSpawn()
    {
        const nexus = this.solarSystem.planets[0]
        const away = nexus.position.clone().negate().normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.9)
        const position = nexus.position.clone().addScaledVector(away, 105)
        position.y += 14
        const aim = nexus.position.clone()
        aim.x += away.z * 28
        aim.z -= away.x * 28
        const matrix = new THREE.Matrix4().lookAt(position, aim, new THREE.Vector3(0, 1, 0))
        return { position, quaternion: new THREE.Quaternion().setFromRotationMatrix(matrix) }
    }

    // Keeps a moving sphere outside every body and removes the inward part of its velocity
    resolveCollision(position, velocity, radius)
    {
        let impact = 0
        for(const body of this.bodies) impact = Math.max(impact, this.collide(body, position, velocity, radius))
        for(const rock of this.asteroids.rocks)
            if(rock.alive) impact = Math.max(impact, this.collide(rock, position, velocity, radius))

        const distance = position.length()
        if(distance > BOUNDARY) // soft edge of the system
        {
            this.normal.copy(position).divideScalar(distance)
            velocity.addScaledVector(this.normal, -(distance - BOUNDARY) * 0.01)
        }
        return impact
    }

    collide(body, position, velocity, radius)
    {
        const reach = body.radius + radius
        const distanceSquared = position.distanceToSquared(body.position)
        if(distanceSquared >= reach * reach) return 0

        this.normal.subVectors(position, body.position).normalize()
        position.copy(body.position).addScaledVector(this.normal, reach)
        const inward = velocity.dot(this.normal)
        if(inward >= 0) return 0
        velocity.addScaledVector(this.normal, -inward * 1.3)
        return -inward
    }

    // Fraction (0..1) of the segment that is free of obstacles, used by the chase camera
    sweep(from, to, padding)
    {
        this.segment.subVectors(to, from)
        const length = this.segment.length()
        this.segment.divideScalar(length || 1)
        let free = length
        for(const list of [this.bodies, this.asteroids.rocks])
        {
            for(const body of list)
            {
                if(body.alive === false) continue
                this.toBody.subVectors(body.position, from)
                const along = this.toBody.dot(this.segment)
                const reach = body.radius + padding
                const missSquared = this.toBody.lengthSq() - along * along
                if(along < 0 || missSquared > reach * reach) continue
                const entry = along - Math.sqrt(reach * reach - missSquared)
                if(entry >= 0 && entry < free) free = entry
            }
        }
        return length ? free / length : 1
    }

    update(delta)
    {
        this.solarSystem.update(delta)
        this.asteroids.update(delta, this.experience.ship?.physics.position)
    }

    follow(delta)
    {
        const { position } = this.experience.camera.instance
        this.stars.follow(delta, position)
        this.dust.follow(position)
    }

    destroy()
    {
        this.nebula.destroy()
    }
}
