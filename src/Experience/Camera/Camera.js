import * as THREE from 'three'

// The single real camera. Only CameraController moves it.
export default class Camera
{
    constructor(experience)
    {
        this.experience = experience
        const { width, height } = experience.sizes
        this.instance = new THREE.PerspectiveCamera(60, width / height, 0.5, 14000)
        experience.scene.add(this.instance)
    }

    resize()
    {
        const { width, height } = this.experience.sizes
        this.instance.aspect = width / height
        this.instance.updateProjectionMatrix()
    }
}
