import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createShipModel } from './ShipModel.js'

let environment = null

// Metallic materials look black without something to reflect
function getEnvironment(renderer)
{
    if(environment) return environment
    const generator = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    environment = generator.fromScene(room, 0.04).texture
    room.dispose()
    generator.dispose()
    return environment
}

// Your .glb if it loaded, otherwise the built-in shape
function createHull(experience, def)
{
    const source = experience.assets.models.get(def.id)
    if(!source) return createShipModel(def)

    const model = source.clone(true)
    model.rotation.set(...def.rotation.map(THREE.MathUtils.degToRad))
    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3())
    model.position.sub(box.getCenter(new THREE.Vector3()))
    const scaled = new THREE.Group()
    scaled.add(model)
    scaled.scale.setScalar(def.size / Math.max(size.x, size.y, size.z))
    const holder = new THREE.Group()
    holder.position.set(...def.offset)
    holder.add(scaled)

    model.traverse((child) =>
    {
        for(const material of [child.material].flat())
        {
            if(!material?.isMeshStandardMaterial) continue
            material.envMap = getEnvironment(experience.renderer.instance)
            material.envMapIntensity = 0.2
        }
    })
    return holder
}

// Dots showing where exhaust and shots start (showMarkers: true)
function createMarkers(def)
{
    const group = new THREE.Group()
    const geometry = new THREE.SphereGeometry(0.15, 10, 8)
    const add = (position, color) =>
    {
        const marker = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, depthTest: false }))
        marker.position.set(...position)
        marker.renderOrder = 10
        group.add(marker)
    }
    for(const position of def.nozzles) add(position, '#2e8bff')
    for(const position of def.muzzles) add(position, '#ff2e2e')
    add(def.missileLaunch, '#ffd52e')
    add(def.cockpitEye, '#3dff6e')
    return group
}

export function createShipVisual(experience, def)
{
    const visual = createHull(experience, def)
    if(!def.showMarkers) return visual
    const group = new THREE.Group()
    group.add(visual, createMarkers(def))
    return group
}
