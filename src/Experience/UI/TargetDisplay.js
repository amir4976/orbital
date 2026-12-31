import * as THREE from 'three'

// Target panel, on-screen bracket (or edge arrow) and aiming reticle
export default class TargetDisplay
{
    constructor(experience, root)
    {
        this.experience = experience
        const get = (name) => root.querySelector(`[data-${name}]`)
        this.panel = get('target')
        this.name = get('tname')
        this.range = get('trange')
        this.health = get('thealth')
        this.healthRow = get('thealthrow')
        this.bracket = get('bracket')
        this.reticle = get('reticle')
        this.point = new THREE.Vector3()
    }

    // Runs every frame so the markers stay attached to moving objects
    update()
    {
        const { camera, sizes, ship, targeting, weapons } = this.experience
        const view = camera.instance

        this.point.copy(weapons.aimPoint).project(view)
        this.reticle.hidden = this.point.z > 1
        this.reticle.style.transform = `translate(${(this.point.x + 1) / 2 * sizes.width}px, ${(1 - this.point.y) / 2 * sizes.height}px)`

        const target = targeting.current
        this.panel.hidden = this.bracket.hidden = !target
        if(!target) return

        const { ref } = target
        this.name.textContent = target.name
        this.range.textContent = `${Math.max(Math.round(ref.position.distanceTo(ship.physics.position) - ref.radius), 0)} m`
        this.healthRow.hidden = target.kind === 'planet'
        if(target.kind !== 'planet') this.health.style.transform = `scaleX(${Math.max(ref.health / ref.maxHealth, 0)})`

        this.point.copy(ref.position).applyMatrix4(view.matrixWorldInverse)
        const behind = this.point.z > 0
        this.point.applyMatrix4(view.projectionMatrix)
        let { x, y } = this.point
        if(behind) { x = -x; y = -y }
        const outside = behind || Math.abs(x) > 0.92 || Math.abs(y) > 0.88
        if(outside)
        {
            const scale = 1 / Math.max(Math.abs(x) / 0.92, Math.abs(y) / 0.88, 1e-4)
            x *= scale
            y *= scale
        }
        this.bracket.classList.toggle('offscreen', outside)
        this.bracket.classList.toggle('hostile', target.kind === 'enemy')
        this.bracket.style.transform = `translate(${(x + 1) / 2 * sizes.width}px, ${(1 - y) / 2 * sizes.height}px)`
    }
}
