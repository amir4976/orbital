import * as THREE from 'three'
import vertexShader from '../../Shaders/surface.vert.glsl?raw'
import noise from '../../Shaders/noise.glsl?raw'
import planetShader from '../../Shaders/planet.frag.glsl?raw'
import atmosphereShader from '../../Shaders/atmosphere.frag.glsl?raw'

// One planet: surface, atmosphere, optional ring and moons
export default class Planet
{
    constructor(experience, config, data)
    {
        this.config = config
        this.data = data
        this.angle = config.angle
        this.position = new THREE.Vector3()
        this.radius = config.radius
        this.group = new THREE.Group()
        experience.scene.add(this.group)
        const segments = experience.quality.segments

        this.material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader: noise + planetShader,
            uniforms: {
                uTime: { value: 0 },
                uType: { value: config.type },
                uColorA: { value: new THREE.Color(config.colors[0]) },
                uColorB: { value: new THREE.Color(config.colors[1]) },
                uColorC: { value: new THREE.Color(config.colors[2]) },
                uAtmosphere: { value: new THREE.Color(config.atmosphere) }
            }
        })
        this.mesh = new THREE.Mesh(new THREE.SphereGeometry(config.radius, segments, segments / 2), this.material)

        const outer = config.radius * 1.28
        this.atmosphere = new THREE.ShaderMaterial({
            vertexShader, fragmentShader: atmosphereShader,
            uniforms: {
                uColor: { value: new THREE.Color(config.atmosphere) },
                uCenter: { value: this.position },
                uRadius: { value: config.radius },
                uOuter: { value: outer }
            },
            side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
        })
        this.group.add(this.mesh, new THREE.Mesh(new THREE.SphereGeometry(outer, segments, segments / 2), this.atmosphere))

        if(config.ring) this.addRing(config)
        this.addMoons(config, segments)
        this.update(0)
    }

    addRing({ radius, ring })
    {
        const inner = radius * 1.45
        const outer = radius * 2.3
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 512
        const context = canvas.getContext('2d')
        context.strokeStyle = ring
        for(let r = 256 * inner / outer; r < 255; r += 2)
        {
            context.globalAlpha = 0.12 + Math.abs(Math.sin(r * 0.37) * Math.sin(r * 0.11)) * 0.75
            context.lineWidth = 2.2
            context.beginPath()
            context.arc(256, 256, r, 0, Math.PI * 2)
            context.stroke()
        }
        const texture = new THREE.CanvasTexture(canvas)
        texture.colorSpace = THREE.SRGBColorSpace
        const mesh = new THREE.Mesh(
            new THREE.RingGeometry(inner, outer, 128),
            new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide, depthWrite: false })
        )
        mesh.rotation.x = -Math.PI / 2 + 0.28
        this.group.add(mesh)
    }

    addMoons({ radius, moons }, segments)
    {
        const material = new THREE.MeshStandardMaterial({ color: '#8b90a0', roughness: 0.95, flatShading: true })
        this.moons = []
        for(let i = 0; i < moons; i++)
        {
            const size = radius * (0.11 + i * 0.04)
            const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 3), material)
            this.group.add(mesh)
            this.moons.push({ mesh, radius: size, orbit: radius * (2.6 + i * 0.8), angle: i * 2.4 + 1, position: new THREE.Vector3() })
        }
    }

    update(delta)
    {
        const { orbit, height, speed } = this.config
        this.angle += speed * delta
        this.position.set(Math.cos(this.angle) * orbit, height, Math.sin(this.angle) * orbit)
        this.group.position.copy(this.position)
        this.mesh.rotation.y += delta * 0.025
        this.material.uniforms.uTime.value += delta

        for(const moon of this.moons)
        {
            moon.angle += delta * 0.04
            moon.mesh.position.set(Math.cos(moon.angle) * moon.orbit, Math.sin(moon.angle) * moon.orbit * 0.2, Math.sin(moon.angle) * moon.orbit)
            moon.position.copy(this.position).add(moon.mesh.position)
        }
    }
}
