import * as THREE from 'three'
import ShipPhysics from './ShipPhysics.js'
import ShipController from './ShipController.js'
import ShipEffects from './ShipEffects.js'
import Cockpit from './Cockpit.js'
import { createShipVisual } from './ShipVisual.js'
import ships from './ships.js'

export default class Spaceship
{
    constructor(experience)
    {
        this.experience = experience
        this.group = new THREE.Group() // follows the physics body
        this.model = new THREE.Group() // banks visually, without affecting flight
        this.group.add(this.model)
        experience.scene.add(this.group)
        this.def = null
        this.visual = null
        this.effects = null

        this.controller = new ShipController(experience.input)
        this.controls = this.controller.state
        this.physics = new ShipPhysics(experience.world, experience.world.getSpawn())
        this.cockpit = new Cockpit(experience)
        this.boostAmount = 0
        this.hull = 100
        this.sinceDamage = 0
        this.dead = false
        this.respawnTimer = 0
        this.setShip(ships[0])
        this.sync()
    }

    // Swaps the model, exhaust, guns and cockpit position. Flight state is untouched.
    setShip(def)
    {
        if(this.def === def) return
        this.def = def
        if(this.visual)
        {
            this.model.remove(this.visual)
            this.effects.destroy()
        }
        this.visual = createShipVisual(this.experience, def)
        this.model.add(this.visual)
        this.effects = new ShipEffects(this.experience, this.model, def)
    }

    // Engines ticking over while a menu is open
    idle(delta)
    {
        this.effects.update(delta, this.physics, 0)
    }

    sync()
    {
        this.group.position.copy(this.physics.renderPosition)
        this.group.quaternion.copy(this.physics.renderQuaternion)
    }

    damage(amount)
    {
        if(this.dead) return
        this.hull = Math.max(this.hull - amount, 0)
        this.sinceDamage = 0
        if(this.hull > 0) return

        this.dead = true
        this.respawnTimer = 2.5
        this.experience.combat.explosions.explode(this.physics.position, 7, '#7fdcff')
        this.experience.cameraController.addShake(1)
        this.experience.hud.notify('HULL LOST · RETURNING TO NEXUS', true, 2.5)
    }

    respawn()
    {
        this.dead = false
        this.hull = 100
        this.physics.reset(this.experience.world.getSpawn())
        this.experience.combat.clearThreats()
        this.sync()
    }

    setCockpitBlend(t, look)
    {
        this.group.visible = t < 0.75 && !this.dead
        this.effects.particles.visible = t < 0.75
        this.cockpit.setBlend(t, look)
    }

    update(delta)
    {
        if(this.dead)
        {
            if((this.respawnTimer -= delta) <= 0) this.respawn()
            return
        }
        this.controller.update()
        this.physics.update(delta, this.controls)
        this.sync()
        this.boostAmount = THREE.MathUtils.damp(this.boostAmount, this.physics.boosting ? 1 : 0, 5, delta)
        this.model.rotation.z = this.physics.bank
        this.model.rotation.x = THREE.MathUtils.damp(this.model.rotation.x, this.physics.thrusting * 0.035, 3, delta)
        this.effects.update(delta, this.physics, this.boostAmount)

        // Hard collisions hurt; the hull repairs itself after a quiet spell
        if(this.physics.impact > 25) this.damage((this.physics.impact - 25) * 0.3)
        if(this.physics.impact > 6) this.experience.cameraController.addShake(Math.min(this.physics.impact / 120, 0.6))
        this.physics.impact = 0
        this.sinceDamage += delta
        if(this.sinceDamage > 7 && !this.dead) this.hull = Math.min(this.hull + 4 * delta, 100)
    }
}
