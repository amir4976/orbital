import ships from '../Ship/ships.js'

const KEY = 'orbital.ship'

// Title screen and hangar. 'screen' is 'title', 'hangar' or null while playing.
export default class Intro
{
    constructor(experience)
    {
        this.experience = experience
        this.root = document.querySelector('#intro')
        const get = (name) => this.root.querySelector(`[data-${name}]`)
        this.titleScreen = get('title-screen')
        this.hangar = get('hangar')
        this.list = get('ships')
        this.description = get('description')
        this.warning = get('warning')
        this.startButton = get('start')
        this.launchButton = get('launch')
        this.abort = new AbortController()
        const options = { signal: this.abort.signal }

        let saved = null
        try { saved = localStorage.getItem(KEY) } catch {}
        this.index = Math.max(ships.findIndex((ship) => ship.id === saved), 0)

        this.cards = ships.map((ship, index) =>
        {
            const button = document.createElement('button')
            button.type = 'button'
            button.textContent = ship.name
            button.addEventListener('click', () => this.select(index), options)
            this.list.append(button)
            return button
        })

        this.startButton.addEventListener('click', () => this.openHangar(), options)
        this.launchButton.addEventListener('click', () => this.launch(), options)
        experience.input.on('press', (code) =>
        {
            if(this.screen !== 'hangar') return
            if(code === 'ArrowLeft' || code === 'KeyA') this.select(this.index - 1)
            if(code === 'ArrowRight' || code === 'KeyD') this.select(this.index + 1)
        })

        this.screen = 'title'
        this.enter()
        this.select(this.index)
        this.startButton.focus()
    }

    // Common setup whenever a menu takes over from flight
    enter()
    {
        const { experience } = this
        experience.input.gameActive = false
        experience.input.release()
        experience.hud.setVisible(false)
        experience.markers.setVisible(false)
        experience.cameraController.setShowcase(true)
        this.root.hidden = false
        this.titleScreen.hidden = this.screen !== 'title'
        this.hangar.hidden = this.screen !== 'hangar'
    }

    openHangar()
    {
        const { ship, combat } = this.experience
        if(ship.dead) ship.respawn()
        ship.physics.halt()
        combat.clearThreats()
        this.screen = 'hangar'
        this.enter()
        this.launchButton.focus()
    }

    select(index)
    {
        this.index = (index + ships.length) % ships.length
        const def = ships[this.index]
        this.experience.ship.setShip(def)
        this.description.textContent = def.description
        const missing = this.experience.assets.missing.get(def.id)
        this.warning.hidden = !missing
        if(missing) this.warning.textContent = `Could not load ${missing.join(', ')}. Using the built-in version.`
        this.cards.forEach((card, i) => card.setAttribute('aria-pressed', String(i === this.index)))
        try { localStorage.setItem(KEY, def.id) } catch {}
    }

    launch()
    {
        const { experience } = this
        this.screen = null
        this.root.hidden = true
        document.activeElement?.blur()
        experience.input.gameActive = true
        experience.hud.setVisible(true)
        experience.markers.setVisible(true)
        experience.cameraController.setShowcase(false)
        experience.audio.burst(1.6, 120, 1800, 0.4) // engines igniting
        experience.hud.notify(`${ships[this.index].name} READY`)
    }

    destroy()
    {
        this.abort.abort()
        this.list.replaceChildren()
    }
}
