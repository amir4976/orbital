import PortfolioInterface from '../UI/PortfolioInterface.js'
import planetData from './PlanetData.js'

// Enters and leaves planet exploration
export default class PortfolioManager
{
    constructor(experience)
    {
        this.experience = experience
        this.active = null
        this.view = new PortfolioInterface(() => this.close())

        experience.input.on('press', (code) =>
        {
            // One handler for both directions, so a single key press can never open and close at once
            if(this.active)
            {
                if(code === 'Escape' || code === 'KeyE') this.close()
            }
            else if(code === 'KeyE' && experience.state === 'flight' && !experience.ship.dead && experience.interaction.available)
            {
                this.open(experience.interaction.available)
            }
        })
    }

    open(planet)
    {
        const { experience } = this
        const { id, atmosphere } = planet.config
        this.active = planet
        experience.input.gameActive = false
        experience.input.release()
        experience.combat.clearThreats()
        experience.hud.setVisible(false)
        experience.markers.setVisible(false)
        experience.cameraController.explore(planet)
        this.view.open(id, { ...planetData[id], accent: atmosphere })
        if(experience.discovery.visit(id)) experience.hud.notify(`${planetData[id].name} ADDED TO YOUR CHART`)
    }

    close()
    {
        const { experience } = this
        this.active = null
        this.view.hide()
        experience.ship.physics.halt()
        experience.input.release()
        experience.input.gameActive = true
        experience.hud.setVisible(true)
        experience.markers.setVisible(true)
        experience.cameraController.explore(null)
    }

    destroy()
    {
        this.view.destroy()
    }
}
