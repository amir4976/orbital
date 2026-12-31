import * as THREE from 'three'
import Time from './Core/Time.js'
import Sizes from './Core/Sizes.js'
import Input from './Core/Input.js'
import { detectQuality } from './Core/Quality.js'
import Renderer from './Renderer/Renderer.js'
import Camera from './Camera/Camera.js'
import CameraController from './Camera/CameraController.js'
import World from './World/World.js'
import Spaceship from './Ship/Spaceship.js'
import HUD from './UI/HUD.js'
import ShipWeapons from './Ship/ShipWeapons.js'
import CombatManager from './Combat/CombatManager.js'
import Targeting from './Gameplay/Targeting.js'
import InteractionSystem from './Gameplay/InteractionSystem.js'
import DiscoverySystem from './Gameplay/DiscoverySystem.js'
import PortfolioManager from './Portfolio/PortfolioManager.js'
import MusicPlayer from './Audio/MusicPlayer.js'
import MusicPanel from './UI/MusicPanel.js'
import AudioManager from './Audio/AudioManager.js'
import Intro from './UI/Intro.js'
import PlanetMarkers from './UI/PlanetMarkers.js'
import PauseMenu from './UI/PauseMenu.js'

// The central object: creates every system and runs them in a fixed order each frame
export default class Experience
{
    constructor(canvas, assets)
    {
        this.assets = assets
        this.canvas = canvas
        this.quality = detectQuality()
        this.sizes = new Sizes(this.quality.pixelRatio)
        this.input = new Input(canvas)
        this.scene = new THREE.Scene()
        this.camera = new Camera(this)
        this.renderer = new Renderer(this)
        this.world = new World(this)
        this.ship = new Spaceship(this)
        this.cameraController = new CameraController(this)
        this.discovery = new DiscoverySystem()
        this.weapons = new ShipWeapons(this)
        this.combat = new CombatManager(this)
        this.targeting = new Targeting(this)
        this.interaction = new InteractionSystem(this)
        this.hud = new HUD(this)
        this.markers = new PlanetMarkers(this)
        this.pauseMenu = new PauseMenu(this) // must come before PortfolioManager (both listen for ESC)
        this.portfolio = new PortfolioManager(this)
        this.audio = new AudioManager(this)
        this.music = new MusicPlayer()
        this.musicPanel = new MusicPanel(this)
        this.intro = new Intro(this)

        this.sizes.on('resize', () => this.resize())
        this.time = new Time()
        this.time.on('tick', () => this.update())
    }

    resize()
    {
        this.camera.resize()
        this.ship.cockpit.resize()
        this.renderer.resize()
    }

    // 'title', 'hangar', 'flight', 'explore' or 'paused'
    get state()
    {
        if(this.intro?.screen) return this.intro.screen
        if(this.pauseMenu.paused) return 'paused'
        return this.portfolio.active ? 'explore' : 'flight'
    }

    update()
    {
        const state = this.state
        const delta = state === 'paused' ? 0 : this.time.delta

        if(delta > 0)
        {
            const flying = state === 'flight'
            this.world.update(delta)          // planets and asteroids move
            if(flying)
            {
                this.ship.update(delta)       // input -> physics -> model and effects
                this.interaction.update()
                this.targeting.update()
            }
            else if(state !== 'explore') this.ship.idle(delta)
            this.cameraController.update(delta)
            this.world.follow(delta)          // sky and dust stay around the camera
            this.camera.instance.updateMatrixWorld()
            if(flying)
            {
                if(!this.ship.dead) this.weapons.update(delta)
                this.combat.update(delta)
                this.hud.update(delta)
                this.markers.update()
            }
            this.ship.cockpit.update(delta)
        }

        this.audio.update() // also while paused, so the engine fades out
        this.renderer.render()
        this.input.endFrame(this.time.delta)
    }

    destroy()
    {
        this.time.destroy()
        this.sizes.destroy()
        this.input.destroy()
        this.pauseMenu.destroy()
        this.markers.destroy()
        this.portfolio.destroy()
        this.musicPanel.destroy()
        this.intro.destroy()
        this.music.destroy()
        this.audio.destroy()

        for(const scene of [this.scene, this.ship.cockpit.scene])
        {
            scene.traverse((object) =>
            {
                object.geometry?.dispose()
                for(const material of [object.material].flat())
                {
                    if(!material) continue
                    material.map?.dispose()
                    material.dispose()
                }
            })
        }

        this.world.destroy()
        this.renderer.destroy()
    }
}
