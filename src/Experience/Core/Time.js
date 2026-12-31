import EventEmitter from './EventEmitter.js'

export default class Time extends EventEmitter
{
    constructor()
    {
        super()
        this.previous = performance.now()
        this.elapsed = 0
        this.delta = 0
        this.tick = this.tick.bind(this)
        this.frame = requestAnimationFrame(this.tick)
    }

    tick(now)
    {
        // Delta is in seconds and capped, so a hidden tab never causes a huge jump
        this.delta = Math.min(Math.max(now - this.previous, 0) / 1000, 0.1)
        this.previous = now
        this.elapsed += this.delta
        this.trigger('tick')
        this.frame = requestAnimationFrame(this.tick)
    }

    destroy()
    {
        cancelAnimationFrame(this.frame)
    }
}
