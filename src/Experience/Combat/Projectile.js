import * as THREE from 'three'

const FORWARD = new THREE.Vector3(0, 0, 1)

// A pool of laser bolts drawn with one instanced mesh
export default class ProjectilePool
{
    constructor(scene, size, color)
    {
        const geometry = new THREE.BoxGeometry(0.16, 0.16, 4)
        const material = new THREE.MeshBasicMaterial({ color })
        this.mesh = new THREE.InstancedMesh(geometry, material, size)
        this.mesh.frustumCulled = false
        this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
        scene.add(this.mesh)

        this.items = Array.from({ length: size }, () => ({
            life: 0, position: new THREE.Vector3(), previous: new THREE.Vector3(), velocity: new THREE.Vector3()
        }))
        this.dummy = new THREE.Object3D()
        this.direction = new THREE.Vector3()
        this.cursor = 0
        this.clear()
    }

    fire(origin, velocity, life)
    {
        const item = this.items[this.cursor]
        this.cursor = (this.cursor + 1) % this.items.length
        item.position.copy(origin)
        item.velocity.copy(velocity)
        item.life = life
    }

    // onStep(from, to) returns true when the bolt hit something
    update(delta, onStep)
    {
        const { dummy } = this
        for(let i = 0; i < this.items.length; i++)
        {
            const item = this.items[i]
            if(item.life > 0)
            {
                item.life -= delta
                item.previous.copy(item.position)
                item.position.addScaledVector(item.velocity, delta)
                if(onStep(item.previous, item.position)) item.life = 0
            }
            dummy.position.copy(item.position)
            dummy.quaternion.setFromUnitVectors(FORWARD, this.direction.copy(item.velocity).normalize())
            dummy.scale.setScalar(item.life > 0 ? 1 : 0)
            dummy.updateMatrix()
            this.mesh.setMatrixAt(i, dummy.matrix)
        }
        this.mesh.instanceMatrix.needsUpdate = true
    }

    clear()
    {
        for(const item of this.items) item.life = 0
        this.update(0, () => false)
    }
}
