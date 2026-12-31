import EventEmitter from './EventEmitter.js'

const BLOCKED = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])

// Raw keyboard and mouse state. Game systems read it; it knows nothing about the game.
export default class Input extends EventEmitter
{
    constructor(canvas)
    {
        super()
        this.keys = new Set()
        this.look = { x: 0, y: 0, dragging: false }
        this.pointer = { x: 0, y: 0, active: 0 } // position in -1..1, plus seconds left as "in use"
        this.firing = false
        this.wheel = 0
        this.gameActive = true // false while a menu is open, so keys work normally in it
        this.abort = new AbortController()
        const options = { signal: this.abort.signal }

        window.addEventListener('keydown', (event) =>
        {
            if(event.code !== 'KeyM' && event.target.closest?.('#music')) return
            if(this.gameActive && BLOCKED.has(event.code)) event.preventDefault()
            if(event.ctrlKey || event.metaKey || event.altKey) return
            this.keys.add(event.code)
            if(!event.repeat) this.trigger('press', event.code)
        }, options)
        window.addEventListener('keyup', (event) => this.keys.delete(event.code), options)
        window.addEventListener('blur', () => this.release(), options)

        // event.buttons covers both mouse buttons being held at once
        const buttons = (event) =>
        {
            this.firing = (event.buttons & 1) !== 0
            this.look.dragging = (event.buttons & 2) !== 0
        }
        const track = (event) =>
        {
            this.pointer.x = event.clientX / window.innerWidth * 2 - 1
            this.pointer.y = 1 - event.clientY / window.innerHeight * 2
            this.pointer.active = 3
        }
        canvas.addEventListener('contextmenu', (event) => event.preventDefault(), options)
        canvas.addEventListener('pointerdown', (event) =>
        {
            track(event)
            buttons(event)
            canvas.setPointerCapture(event.pointerId)
        }, options)
        canvas.addEventListener('pointermove', (event) =>
        {
            track(event)
            buttons(event)
            if(!this.look.dragging) return
            this.look.x += event.movementX
            this.look.y += event.movementY
        }, options)
        canvas.addEventListener('pointerup', buttons, options)
        canvas.addEventListener('pointercancel', () => this.release(), options)
        canvas.addEventListener('wheel', (event) =>
        {
            event.preventDefault()
            this.wheel += Math.sign(event.deltaY)
        }, { ...options, passive: false })
    }

    release()
    {
        this.keys.clear()
        this.firing = false
        this.look.dragging = false
    }

    pressed(code)
    {
        return this.keys.has(code)
    }

    // Returns +1, -1 or 0 from two keys
    axis(positive, negative)
    {
        return (this.pressed(positive) ? 1 : 0) - (this.pressed(negative) ? 1 : 0)
    }

    // Mouse movement is consumed once per frame
    endFrame(delta)
    {
        this.look.x = 0
        this.look.y = 0
        this.wheel = 0
        this.pointer.active = Math.max(this.pointer.active - delta, 0)
    }

    destroy()
    {
        this.abort.abort()
    }
}
