import EventEmitter from './EventEmitter.js'

export default class Sizes extends EventEmitter
{
    constructor(maxPixelRatio)
    {
        super()
        this.maxPixelRatio = maxPixelRatio
        this.measure = this.measure.bind(this)
        this.onResize = () => { this.measure(); this.trigger('resize') }
        this.measure()
        window.addEventListener('resize', this.onResize)
    }

    measure()
    {
        this.width = Math.max(window.innerWidth, 1)
        this.height = Math.max(window.innerHeight, 1)
        this.pixelRatio = Math.min(window.devicePixelRatio, this.maxPixelRatio)
    }

    destroy()
    {
        window.removeEventListener('resize', this.onResize)
    }
}
