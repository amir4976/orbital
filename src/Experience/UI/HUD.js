import Speedometer from './Speedometer.js'
import Radar from './Radar.js'
import Compass from './Compass.js'
import TargetDisplay from './TargetDisplay.js'
import { MISSILE_COOLDOWN } from '../Ship/ShipWeapons.js'

// Composes the flight interface. In cockpit view, CSS hides what the dashboard already shows.
export default class HUD
{
    constructor(experience)
    {
        this.experience = experience
        this.root = document.querySelector('#hud')
        const get = (name) => this.root.querySelector(`[data-${name}]`)

        this.speedometer = new Speedometer(experience, this.root)
        this.radar = new Radar(experience, get('radar'))
        this.compass = new Compass(experience, get('compass'))
        this.target = new TargetDisplay(experience, this.root)

        this.nearPanel = get('near')
        this.nearName = get('nname')
        this.nearText = get('ntext')
        this.nearRange = get('nrange')
        this.prompt = get('prompt')
        this.promptName = get('pname')
        this.weaponName = get('wname')
        this.energy = get('energy')
        this.missile = get('missile')
        this.laserRow = get('laserrow')
        this.missileRow = get('missilerow')
        this.mission = get('mission')
        this.stats = get('stats')
        this.message = get('message')
        this.messageTime = 0
        this.timer = 0
    }

    notify(text, warning = false, seconds = 3.5)
    {
        this.message.textContent = text
        this.message.classList.toggle('warning', warning)
        this.messageTime = seconds
    }

    setVisible(visible)
    {
        this.root.hidden = !visible
    }

    update(delta)
    {
        const { cameraController, interaction, weapons, discovery, combat, world } = this.experience
        this.root.classList.toggle('cockpit', cameraController.mode === 'cockpit')
        this.target.update()

        this.messageTime = Math.max(this.messageTime - delta, 0)
        this.message.hidden = this.messageTime <= 0

        this.timer -= delta
        if(this.timer > 0) return
        this.timer = 0.066

        this.speedometer.update()
        this.radar.update()
        this.compass.update()

        const { nearest, distance, available } = interaction
        this.nearPanel.hidden = !nearest
        this.nearName.textContent = nearest.data.name
        this.nearText.textContent = nearest.data.description
        this.nearRange.textContent = `${Math.max(Math.round(distance), 0)} m`
        this.prompt.hidden = !available
        if(available) this.promptName.textContent = available.data.name

        const laser = weapons.selected === 'laser'
        this.weaponName.textContent = laser ? 'LASER CANNONS' : 'GUIDED MISSILES'
        this.laserRow.classList.toggle('selected', laser)
        this.missileRow.classList.toggle('selected', !laser)
        this.energy.style.transform = `scaleX(${weapons.energy / 100})`
        this.energy.classList.toggle('warn', weapons.locked)
        this.missile.style.transform = `scaleX(${1 - weapons.missileTimer / MISSILE_COOLDOWN})`

        const total = world.solarSystem.planets.length
        const count = discovery.visited.size
        this.mission.textContent = count >= total ? 'SYSTEM FULLY CHARTED' : `CHART THE SYSTEM  ${count} / ${total}`
        this.stats.textContent = combat.threats
            ? `⚠ ${combat.threats} HOSTILE${combat.threats > 1 ? 'S' : ''}`
            : `ROCKS ${discovery.rocks} · DRONES ${discovery.kills}`
        this.stats.classList.toggle('warning', combat.threats > 0)
    }
}
