import * as THREE from 'three'

// The three built-in hulls, made from code. Noses point to -z.
export function createShipModel(def)
{
    const group = new THREE.Group()
    const material = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness: 0.65, roughness: 0.38, flatShading: true, ...extra })
    const palette = {
        vanguard: ['#aab8cc', '#1b2433', '#ff8a2a'],
        raptor: ['#c2453a', '#20181c', '#f3e4c4'],
        atlas: ['#6f8a78', '#1d2824', '#e8c547']
    }[def.style] ?? ['#aab8cc', '#1b2433', '#ff8a2a']
    const [hull, dark, accent] = palette.map((color) => material(color))
    const glass = material('#0b3550', { metalness: 0.9, roughness: 0.08, emissive: '#0a4a66', emissiveIntensity: 0.6 })
    const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.2, 3.2) })

    const add = (geometry, mat, x = 0, y = 0, z = 0) =>
    {
        const mesh = new THREE.Mesh(geometry, mat)
        mesh.position.set(x, y, z)
        group.add(mesh)
        return mesh
    }
    // A faceted fuselage from [radius, z] pairs
    const fuselage = (profile, flatten, sides = 8) =>
    {
        const geometry = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), sides)
        geometry.rotateX(Math.PI / 2)
        geometry.scale(1, flatten, 1)
        return add(geometry, hull)
    }
    // Flat plates drawn from above (x, z)
    const plate = (points, depth, mat, y = 0) =>
    {
        const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, z)))
        const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 })
        geometry.rotateX(Math.PI / 2)
        geometry.translate(0, depth / 2, 0)
        return add(geometry, mat, 0, y, 0)
    }
    const mirrored = (callback) =>
    {
        for(const side of [-1, 1]) callback(side, (points) => points.map(([x, z]) => [x * side, z]))
    }
    const canopy = (y, z, length) => add(new THREE.SphereGeometry(0.5, 16, 10), glass, 0, y, z).scale.set(0.85, 0.6, length)

    if(def.style === 'raptor')
    {
        fuselage([[0, -5], [0.18, -3.8], [0.5, -1.8], [0.7, 0.5], [0.75, 2.2], [0.55, 3], [0, 3.05]], 0.6, 6)
        mirrored((side, mirror) =>
        {
            plate(mirror([[0.5, -0.6], [2.4, -0.9], [2.3, -0.3], [0.7, 2.2]]), 0.1, hull, -0.08)
            plate(mirror([[0.3, -3.2], [1.3, -2.3], [0.45, -1.9]]), 0.06, accent)
            plate(mirror([[0.6, 1.9], [1.7, 3], [0.6, 2.9]]), 0.08, dark)
            add(new THREE.BoxGeometry(0.14, 0.14, 1.9), dark, side * 2.3, -0.1, 0.25)
        })
        add(new THREE.BoxGeometry(0.1, 1.3, 1.2), accent, 0, 0.75, 2.2).rotation.x = -0.5
        canopy(0.4, -1.4, 2.2)
    }
    else if(def.style === 'atlas')
    {
        fuselage([[0, -3.6], [0.7, -3.2], [1.1, -1.8], [1.2, 1.2], [0.9, 2.4], [0, 2.5]], 0.62)
        mirrored((side, mirror) =>
        {
            plate(mirror([[0.9, -0.6], [2.2, -0.2], [2.2, 1.6], [0.9, 1.8]]), 0.18, dark)
            add(new THREE.BoxGeometry(0.9, 1.3, 4.2), hull, side * 2.2, -0.05, 0.4)
            add(new THREE.BoxGeometry(0.92, 0.14, 3), accent, side * 2.2, 0.66, 0.2)
            add(new THREE.BoxGeometry(0.22, 0.22, 1.2), dark, side * 2.2, -0.05, -2.2)
        })
        add(new THREE.BoxGeometry(1, 0.4, 2), dark, 0, 0.75, 0.9)
        canopy(0.7, -1.8, 1.4)
    }
    else
    {
        fuselage([[0, -4.2], [0.22, -3.4], [0.55, -2], [0.82, -0.4], [0.88, 0.9], [0.62, 2.1], [0, 2.2]], 0.55)
        mirrored((side, mirror) =>
        {
            plate(mirror([[0.6, -0.9], [3.6, 1.4], [3.7, 2.1], [2.2, 1.7], [0.7, 1.8]]), 0.12, hull, -0.08)
            plate(mirror([[1.7, 0.3], [3.3, 1.45], [3.2, 1.6], [1.6, 0.6]]), 0.04, accent, 0.06)
            plate(mirror([[0.3, -2.9], [1.25, -1.5], [0.55, -1.2]]), 0.08, dark, -0.05)
            add(new THREE.BoxGeometry(0.1, 1.05, 0.9), dark, side * 1.3, 0.62, 1.75).rotation.set(-0.45, 0, -side * 0.35)
            add(new THREE.BoxGeometry(0.16, 0.16, 1.8), dark, side * 3.62, -0.08, 1.2)
        })
        add(new THREE.BoxGeometry(0.12, 0.05, 2.2), glow, 0, 0.5, 0.95)
        canopy(0.42, -1.1, 2)
    }

    // An engine housing in front of every exhaust point
    const size = def.exhaustSize
    for(const [x, y, z] of def.nozzles)
    {
        const nacelle = new THREE.CylinderGeometry(0.4 * size, 0.48 * size, 1.8, 10)
        nacelle.rotateX(Math.PI / 2)
        add(nacelle, dark, x, y, z - 0.95)
        add(new THREE.TorusGeometry(0.37 * size, 0.07, 8, 20), hull, x, y, z - 0.04)
    }
    return group
}
