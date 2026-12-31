import EventEmitter from '../Core/EventEmitter.js'

// Every audio file in the project's /music folder is picked up automatically
const FILES = import.meta.glob('/music/*.{mp3,ogg,wav,m4a,flac,MP3,OGG,WAV,M4A,FLAC}', { eager: true, query: '?url', import: 'default' })
const KEY = 'orbital.volume'

// Playback logic only. It knows nothing about buttons; MusicPanel listens for 'change'.
export default class MusicPlayer extends EventEmitter
{
    constructor()
    {
        super()
        this.tracks = Object.entries(FILES)
            .map(([path, url]) => ({ url, title: path.split('/').pop().replace(/\.[^.]+$/, '').replaceAll('_', ' ') }))
            .sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }))
        this.index = 0
        this.repeat = false
        this.failed = new Set()
        this.audio = new Audio() // nothing loads or plays until the visitor asks
        this.audio.preload = 'none'

        let volume = 0.6
        try
        {
            const saved = localStorage.getItem(KEY)
            if(saved !== null) volume = Math.min(Math.max(Number(saved) || 0, 0), 1)
        }
        catch {}
        this.audio.volume = volume

        for(const name of ['play', 'pause', 'timeupdate', 'durationchange'])
            this.audio.addEventListener(name, () => this.trigger('change'))
        this.audio.addEventListener('ended', () => this.repeat ? this.replay() : this.next())
        // Skip a file the browser cannot decode, and stop if none of them work
        this.audio.addEventListener('error', () =>
        {
            if(!this.audio.getAttribute('src')) return
            this.failed.add(this.index)
            if(this.failed.size < this.tracks.length) this.next()
            else this.trigger('change')
        })
    }

    get current() { return this.tracks[this.index] }
    get playing() { return !this.audio.paused }

    select(index)
    {
        if(!this.tracks.length) return
        this.index = (index + this.tracks.length) % this.tracks.length
        this.audio.src = this.current.url
        this.play()
        this.trigger('change')
    }

    play()
    {
        if(!this.tracks.length) return
        if(!this.audio.getAttribute('src')) this.audio.src = this.current.url
        this.audio.play().catch(() => {}) // interrupted or blocked playback is not an error for us
    }

    toggle() { this.playing ? this.audio.pause() : this.play() }
    next() { this.select(this.index + 1) }
    previous() { this.select(this.index - 1) }

    replay()
    {
        this.audio.currentTime = 0
        this.play()
    }

    toggleRepeat()
    {
        this.repeat = !this.repeat
        this.trigger('change')
    }

    seek(fraction)
    {
        if(Number.isFinite(this.audio.duration)) this.audio.currentTime = fraction * this.audio.duration
    }

    setVolume(value)
    {
        this.audio.volume = value
        try { localStorage.setItem(KEY, value) } catch {}
    }

    destroy()
    {
        this.audio.pause()
        this.audio.removeAttribute('src')
    }
}
