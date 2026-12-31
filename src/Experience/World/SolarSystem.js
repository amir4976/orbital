import * as THREE from 'three'
import Sun from './Sun.js'
import Planet from './Planet.js'
import { PLANETS } from './solarSystemConfig.js'
import planetData from '../Portfolio/PlanetData.js'

export default class SolarSystem
{
    constructor(experience)
    {
        this.sun = new Sun(experience)
        this.planets = PLANETS.map((config) => new Planet(experience, config, planetData[config.id]))

        // Glowing orbit paths
        for(const { orbit, height, atmosphere } of PLANETS)
        {
            const points = []
            for(let i = 0; i < 256; i++)
            {
                const a = i / 256 * Math.PI * 2
                points.push(new THREE.Vector3(Math.cos(a) * orbit, height, Math.sin(a) * orbit))
            }
            experience.scene.add(new THREE.LineLoop(
                new THREE.BufferGeometry().setFromPoints(points),
                new THREE.LineBasicMaterial({ color: atmosphere, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })
            ))
        }
    }

    update(delta)
    {
        this.sun.update(delta)
        for(const planet of this.planets) planet.update(delta)
    }
}
