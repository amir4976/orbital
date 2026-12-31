import * as THREE from 'three'
import ProjectilePool from './Projectile.js'
import Missile from './Missile.js'
import Explosions from './Explosion.js'
import EnemyShip, { createEnemyAssets } from './EnemyShip.js'
import { segmentSphere } from './math.js'

// Owns everything that can hit or be hit. Combat is optional and never blocks planets.
export default class CombatManager
{
    constructor(experience)
    {
        this.experience = experience
        const { scene } = experience

        this.playerBolts = new ProjectilePool(scene, 60, new THREE.Color(0.4, 2.6, 3.4))
        this.enemyBolts = new ProjectilePool(scene, 30, new THREE.Color(3.6, 0.5, 0.15))
        this.explosions = new Explosions(scene, (position, radius) =>
            experience.audio.explosion(position.distanceTo(experience.ship.physics.position), radius))

        const missileGeometry = new THREE.ConeGeometry(0.28, 1.6, 8)
        missileGeometry.rotateX(-Math.PI / 2)
        const missileMaterial = new THREE.MeshStandardMaterial({ color: '#dfe8f5', metalness: 0.6, roughness: 0.3 })
        const flameMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.5, 1.6, 0.4) })
        this.missiles = Array.from({ length: 6 }, () => new Missile(scene, missileGeometry, missileMaterial, flameMaterial))

        const assets = createEnemyAssets()
        this.enemies = Array.from({ length: 2 }, () => new EnemyShip(scene, assets))
        this.hostilesEnabled = true
        this.spawnTimer = 30

        this.direction = new THREE.Vector3()
        this.velocity = new THREE.Vector3()
        this.point = new THREE.Vector3()

        this.playerStep = (from, to) => this.hitScan(from, to, 1)
        this.enemyStep = (from, to) => this.hitPlayer(from, to)
    }

    get threats()
    {
        let count = 0
        for(const enemy of this.enemies) if(enemy.alive) count++
        return count
    }

    // Near a planet is neutral space
    inSafeZone(position)
    {
        return this.experience.world.solarSystem.planets.some((planet) => position.distanceTo(planet.position) < planet.radius * 4 + 40)
    }

    // Finds the first thing on the segment and damages it
    hitScan(from, to, damage)
    {
        const { world } = this.experience
        let best = 2, rockHit = null, enemyHit = null

        for(const body of world.bodies)
        {
            const t = segmentSphere(from, to, body.position, body.radius)
            if(t >= 0 && t < best) best = t
        }
        for(const rock of world.asteroids.rocks)
        {
            if(!rock.alive) continue
            const t = segmentSphere(from, to, rock.position, rock.radius)
            if(t >= 0 && t < best) { best = t; rockHit = rock }
        }
        for(const enemy of this.enemies)
        {
            if(!enemy.alive) continue
            const t = segmentSphere(from, to, enemy.position, enemy.radius)
            if(t >= 0 && t < best) { best = t; enemyHit = enemy; rockHit = null }
        }
        if(best > 1) return false

        this.point.lerpVectors(from, to, best)
        this.explosions.sparkBurst(this.point, 8, 12, '#8feaff', 0.3)
        if(enemyHit) this.damageEnemy(enemyHit, damage)
        else if(rockHit) this.damageRock(rockHit, damage)
        return true
    }

    hitPlayer(from, to)
    {
        const { ship, cameraController } = this.experience
        if(ship.dead || segmentSphere(from, to, ship.physics.position, 2.6) < 0) return false
        ship.damage(6)
        cameraController.addShake(0.35)
        this.explosions.sparkBurst(to, 10, 8, '#ff7a3d', 0.3)
        return true
    }

    damageRock(rock, damage)
    {
        rock.health -= damage
        if(rock.health > 0) return
        const { world, ship, cameraController, discovery } = this.experience
        world.asteroids.destroy(rock)
        this.explosions.explode(rock.position, rock.radius)
        discovery.addRock()
        const near = 1 - Math.min(rock.position.distanceTo(ship.physics.position) / 120, 1)
        cameraController.addShake(near * Math.min(rock.radius / 8, 0.5))
    }

    damageEnemy(enemy, damage)
    {
        enemy.health -= damage
        enemy.flash = 1
        if(enemy.health > 0) return
        enemy.despawn()
        this.explosions.explode(enemy.position, 5, '#ff5a2a')
        this.experience.cameraController.addShake(0.3)
        this.experience.discovery.addKill()
    }

    fireLaser(origin, direction, inherited)
    {
        this.velocity.copy(direction).multiplyScalar(320).add(inherited)
        this.playerBolts.fire(origin, this.velocity, 1.3)
    }

    // Returns false when every missile is already in flight
    fireMissile(origin, direction, inherited, target)
    {
        const missile = this.missiles.find((m) => m.life <= 0)
        if(!missile) return false
        this.velocity.copy(direction).multiplyScalar(45).add(inherited)
        missile.launch(origin, this.velocity, target)
        return true
    }

    detonate(missile)
    {
        const position = missile.mesh.position
        this.explosions.explode(position, 4, '#ffb050', false)
        for(const enemy of this.enemies)
            if(enemy.alive && enemy.position.distanceTo(position) < enemy.radius + 8) this.damageEnemy(enemy, 8)
        for(const rock of this.experience.world.asteroids.rocks)
            if(rock.alive && rock.position.distanceTo(position) < rock.radius + 8) this.damageRock(rock, 14)
        missile.stop()
    }

    spawnEnemy()
    {
        const enemy = this.enemies.find((e) => !e.alive)
        if(!enemy) return null
        const { physics } = this.experience.ship
        this.point.randomDirection()
        this.point.y *= 0.3
        this.point.normalize().multiplyScalar(230).add(physics.position)
        if(this.inSafeZone(this.point) || this.point.length() < 160) return null
        enemy.spawn(this.point)
        this.experience.hud.notify('HOSTILE DRONE DETECTED', true)
        return enemy
    }

    setHostiles(enabled)
    {
        this.hostilesEnabled = enabled
        if(!enabled) this.clearThreats()
    }

    clearThreats()
    {
        for(const enemy of this.enemies) enemy.despawn()
        this.enemyBolts.clear()
    }

    update(delta)
    {
        const { ship, world } = this.experience
        const { physics } = ship
        const safe = this.inSafeZone(physics.position)

        if(this.hostilesEnabled && !safe && !ship.dead && (this.spawnTimer -= delta) <= 0)
        {
            this.spawnTimer = this.spawnEnemy() ? 45 + Math.random() * 35 : 5
        }

        for(const enemy of this.enemies)
        {
            if(!enemy.alive) continue
            // They give up in neutral space or when outrun
            if(safe || ship.dead || enemy.position.distanceTo(physics.position) > 480) { enemy.despawn(); continue }
            if(enemy.update(delta, physics, world))
            {
                this.direction.randomDirection().multiplyScalar(0.025).add(enemy.aim).normalize()
                this.velocity.copy(this.direction).multiplyScalar(130)
                this.point.copy(enemy.position).addScaledVector(this.direction, 3)
                this.enemyBolts.fire(this.point, this.velocity, 2)
            }
        }

        this.playerBolts.update(delta, this.playerStep)
        this.enemyBolts.update(delta, this.enemyStep)

        for(const missile of this.missiles)
        {
            if(missile.life <= 0) continue
            missile.update(delta)
            const { position } = missile.mesh
            this.explosions.sparkBurst(position, 1, 1, '#ff9a45', 0.35)

            // Find the first contact along this frame's path and explode exactly there,
            // otherwise a slow frame would carry the blast past the target
            let first = 2
            for(const list of [world.bodies, world.asteroids.rocks, this.enemies])
                for(const body of list)
                {
                    if(body.alive === false) continue
                    const t = segmentSphere(missile.previous, position, body.position, body.radius + 0.6)
                    if(t >= 0 && t < first) first = t
                }
            if(first <= 1) position.lerpVectors(missile.previous, position, first)
            if(first <= 1 || missile.life <= 0) this.detonate(missile)
        }

        this.explosions.update(delta)
    }
}
