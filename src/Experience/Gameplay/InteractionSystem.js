// Decides which planet is nearest and whether it is close enough to explore
export default class InteractionSystem
{
    constructor(experience)
    {
        this.experience = experience
        this.nearest = null
        this.distance = Infinity // to the surface
        this.available = null
    }

    update()
    {
        const { world, ship } = this.experience
        this.nearest = null
        this.distance = Infinity
        for(const planet of world.solarSystem.planets)
        {
            const distance = ship.physics.position.distanceTo(planet.position) - planet.radius
            if(distance < this.distance)
            {
                this.distance = distance
                this.nearest = planet
            }
        }
        this.available = this.distance < this.nearest.radius * 2.5 + 30 ? this.nearest : null
    }
}
