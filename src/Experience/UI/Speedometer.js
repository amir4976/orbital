import { BOOST_SPEED } from '../Ship/ShipPhysics.js'

// Speed, boost energy and hull integrity
export default class Speedometer
{
    constructor(experience, root)
    {
        this.experience = experience
        const get = (name) => root.querySelector(`[data-${name}]`)
        this.speed = get('speed')
        this.speedBar = get('speedbar')
        this.boost = get('boost')
        this.boostText = get('boosttext')
        this.hull = get('hull')
        this.hullText = get('hulltext')
    }

    update()
    {
        const { physics, hull } = this.experience.ship
        this.speed.textContent = Math.round(physics.speed)
        this.speedBar.style.transform = `scaleX(${Math.min(physics.speed / BOOST_SPEED, 1)})`
        this.boost.style.transform = `scaleX(${physics.boostEnergy / 100})`
        this.boost.classList.toggle('warn', physics.boostLocked || physics.boostEnergy < 20)
        this.boostText.textContent = `${Math.round(physics.boostEnergy)}%`
        this.hull.style.transform = `scaleX(${hull / 100})`
        this.hull.classList.toggle('warn', hull < 35)
        this.hullText.textContent = `${Math.ceil(hull)}%`
    }
}
