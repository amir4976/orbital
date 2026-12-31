export default class PauseMenu
{
    constructor(experience)
    {
        this.experience = experience
        this.paused = false
        this.root = document.querySelector('#pause')
        this.button = this.root.querySelector('[data-resume]')
        this.hostiles = this.root.querySelector('[data-hostiles]')
        this.index = this.root.querySelector('[data-index]')
        this.abort = new AbortController()
        const options = { signal: this.abort.signal }

        this.button.addEventListener('click', () => this.set(false), options)
        this.hostiles.addEventListener('click', () =>
        {
            const enabled = !experience.combat.hostilesEnabled
            experience.combat.setHostiles(enabled)
            this.hostiles.textContent = `HOSTILE DRONES: ${enabled ? 'ON' : 'OFF'}`
        }, options)

        this.root.querySelector('[data-change-ship]').addEventListener('click', () =>
        {
            this.set(false)
            experience.intro.openHangar()
        }, options)

        // Read any section without flying there
        for(const planet of experience.world.solarSystem.planets)
        {
            const button = document.createElement('button')
            button.type = 'button'
            button.textContent = planet.data.name
            button.addEventListener('click', () => { this.set(false); experience.portfolio.open(planet) }, options)
            this.index.append(button)
        }

        experience.input.on('press', (code) =>
        {
            if(experience.portfolio.active || experience.intro.screen) return
            if(code === 'KeyP' || code === 'Escape') this.set(!this.paused)
        })
    }

    set(paused)
    {
        this.paused = paused
        this.root.hidden = !paused
        this.experience.input.release()
        this.experience.input.gameActive = !paused
        if(!paused) document.activeElement?.blur() // so SPACE boosts instead of pressing a button
    }

    destroy()
    {
        this.abort.abort()
        this.index.replaceChildren()
        this.set(false)
    }
}
