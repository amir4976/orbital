import * as THREE from 'three'

// Name and distance tags so each planet can be found
export default class PlanetMarkers
{
    constructor(experience)
    {
        this.experience = experience
        this.container = document.querySelector('#markers')
        this.point = new THREE.Vector3()
        this.items = experience.world.solarSystem.planets.map((planet) =>
        {
            const element = document.createElement('div')
            element.className = 'marker'
            const name = document.createElement('strong')
            const distance = document.createElement('span')
            name.textContent = planet.data.name
            element.append(name, distance)
            this.container.append(element)
            return { planet, element, distance }
        })
    }

    update()
    {
        const { camera, sizes, ship } = this.experience
        camera.instance.updateMatrixWorld()

        for(const { planet, element, distance } of this.items)
        {
            this.point.copy(planet.position)
            this.point.y += planet.radius * 1.35
            this.point.project(camera.instance)
            const visible = this.point.z < 1 && Math.abs(this.point.x) < 1 && Math.abs(this.point.y) < 1
            element.style.display = visible ? '' : 'none'
            if(!visible) continue

            const x = (this.point.x * 0.5 + 0.5) * sizes.width
            const y = (-this.point.y * 0.5 + 0.5) * sizes.height
            element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
            const range = Math.max(ship.physics.position.distanceTo(planet.position) - planet.radius, 0)
            distance.textContent = `${Math.round(range)} m`
        }
    }

    setVisible(visible)
    {
        this.container.hidden = !visible
    }

    destroy()
    {
        this.container.replaceChildren()
    }
}
