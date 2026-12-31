import * as THREE from 'three'
import { BELT } from './solarSystemConfig.js'

const VARIANTS = 3

// Instanced rocks: one draw call per shape, with orbital drift, spin and collision data
export default class AsteroidField
{
    // clusterCenters: small rock groups placed away from the main belt
    constructor(experience, clusterCenters)
    {
        const count = experience.quality.asteroids
        this.rocks = []
        this.dummy = new THREE.Object3D()

        const material = new THREE.MeshStandardMaterial({ color: '#8d8079', roughness: 0.92, metalness: 0.1, flatShading: true })
        this.meshes = []
        for(let v = 0; v < VARIANTS; v++)
        {
            const mesh = new THREE.InstancedMesh(this.createRockGeometry(v), material, Math.ceil(count / VARIANTS))
            mesh.count = 0
            mesh.frustumCulled = false
            mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
            experience.scene.add(mesh)
            this.meshes.push(mesh)
        }

        const clustered = Math.min(clusterCenters.length * 45, Math.floor(count / 3))
        for(let i = 0; i < count; i++)
        {
            const big = Math.random() > 0.975
            const radius = big ? 5 + Math.random() * 6 : 0.5 + Math.random() ** 2 * 2.8
            let orbit, angle, height, speed

            if(i < clustered)
            {
                const center = clusterCenters[i % clusterCenters.length]
                const spread = () => (Math.random() - Math.random()) * 55
                const x = center.x + spread(), z = center.z + spread()
                orbit = Math.hypot(x, z)
                angle = Math.atan2(z, x)
                height = center.y + spread() * 0.6
                speed = 0.001
            }
            else
            {
                orbit = BELT.inner + Math.random() * (BELT.outer - BELT.inner)
                angle = Math.random() * Math.PI * 2
                height = (Math.random() - Math.random()) * BELT.height
                speed = 0.0015 + Math.random() * 0.002
            }

            const mesh = this.meshes[i % VARIANTS]
            this.rocks.push({
                mesh, index: mesh.count++, radius, orbit, angle, height, speed,
                alive: true, health: Math.ceil(radius * 1.5), maxHealth: Math.ceil(radius * 1.5), respawn: 0,
                position: new THREE.Vector3(),
                rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
                spin: new THREE.Vector3().randomDirection().multiplyScalar(0.05 + Math.random() * 0.5 / radius)
            })
        }
        this.update(0)
    }

    createRockGeometry(seed)
    {
        const geometry = new THREE.IcosahedronGeometry(1, 2)
        const position = geometry.attributes.position
        const point = new THREE.Vector3()
        for(let i = 0; i < position.count; i++)
        {
            point.fromBufferAttribute(position, i)
            // Depends only on the direction, so shared corners move together and no cracks appear
            const bump = Math.sin(point.x * 3.1 + seed * 2) * Math.sin(point.y * 4.3 + seed) * Math.sin(point.z * 3.7 - seed)
                + 0.5 * Math.sin(point.x * 7 + point.y * 5 + seed * 3) * Math.sin(point.z * 6)
            point.multiplyScalar(0.95 + bump * 0.3)
            position.setXYZ(i, point.x, point.y, point.z)
        }
        geometry.computeVertexNormals()
        return geometry
    }

    destroy(rock)
    {
        rock.alive = false
        rock.respawn = 60 + Math.random() * 60
    }

    update(delta, player)
    {
        const { dummy } = this
        for(const rock of this.rocks)
        {
            rock.angle += rock.speed * delta
            rock.position.set(Math.cos(rock.angle) * rock.orbit, rock.height, Math.sin(rock.angle) * rock.orbit)
            rock.rotation.x += rock.spin.x * delta
            rock.rotation.y += rock.spin.y * delta
            rock.rotation.z += rock.spin.z * delta

            dummy.position.copy(rock.position)
            dummy.rotation.copy(rock.rotation)
            // Destroyed rocks return later, but never right next to the player
            if(!rock.alive && (rock.respawn -= delta) <= 0 && (!player || rock.position.distanceTo(player) > 250))
            {
                rock.alive = true
                rock.health = rock.maxHealth
            }
            dummy.scale.setScalar(rock.alive ? rock.radius : 0)
            dummy.updateMatrix()
            rock.mesh.setMatrixAt(rock.index, dummy.matrix)
        }
        for(const mesh of this.meshes) mesh.instanceMatrix.needsUpdate = true
    }
}
