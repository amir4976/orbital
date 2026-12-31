import * as THREE from 'three'

// Keeps track of the selected object. F steps through what is in front of the ship.
export default class Targeting
{
    constructor(experience)
    {
        this.experience = experience
        this.current = null
        this.forward = new THREE.Vector3()
        this.offset = new THREE.Vector3()

        experience.input.on('press', (code) =>
        {
            if(code === 'KeyF' && experience.state === 'flight') this.cycle()
        })
    }

    angleTo(position)
    {
        const { physics } = this.experience.ship
        this.forward.set(0, 0, -1).applyQuaternion(physics.quaternion)
        return this.forward.angleTo(this.offset.subVectors(position, physics.position))
    }

    candidates(includePlanets)
    {
        const { world, combat, ship } = this.experience
        const list = []
        const consider = (kind, ref, name, range, priority) =>
        {
            const distance = ship.physics.position.distanceTo(ref.position)
            if(distance > range) return
            const angle = this.angleTo(ref.position)
            if(angle < 0.6) list.push({ kind, ref, name, score: priority + angle + distance / 4000 })
        }
        for(const enemy of combat.enemies) if(enemy.alive) consider('enemy', enemy, 'HOSTILE DRONE', 500, 0)
        for(const rock of world.asteroids.rocks) if(rock.alive) consider('asteroid', rock, 'ASTEROID', 260, 1)
        if(includePlanets)
            for(const planet of world.solarSystem.planets) consider('planet', planet, planet.data.name, 6000, 0.5)
        return list.sort((a, b) => a.score - b.score).slice(0, 8)
    }

    cycle()
    {
        const list = this.candidates(true)
        if(!list.length) { this.current = null; return }
        const index = list.findIndex((item) => item.ref === this.current?.ref)
        this.current = list[(index + 1) % list.length]
    }

    // Missiles use the selection if it can be destroyed, otherwise the best thing ahead
    lockForMissile()
    {
        if(!this.current || this.current.kind === 'planet') this.current = this.candidates(false)[0] ?? this.current
        return this.current && this.current.kind !== 'planet' ? this.current.ref : null
    }

    update()
    {
        const { current } = this
        if(!current) return
        if(current.ref.alive === false) this.current = null
        else if(current.kind !== 'planet' && current.ref.position.distanceTo(this.experience.ship.physics.position) > 600) this.current = null
    }
}
