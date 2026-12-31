const KEY = 'orbital.sfx'
const clamp01 = (value) => Math.min(Math.max(value, 0), 1)

// All sound effects are synthesised with the Web Audio API, so no audio files are needed.
// Browsers only allow sound after a key press or click, so everything is built at that moment.
export default class AudioManager
{
    constructor(experience)
    {
        this.experience = experience
        this.context = null
        this.volume = 0.7
        try
        {
            const saved = localStorage.getItem(KEY)
            if(saved !== null) this.volume = clamp01(Number(saved) || 0)
        }
        catch {}

        this.abort = new AbortController()
        const options = { signal: this.abort.signal, capture: true }
        const unlock = () => this.unlock()
        window.addEventListener('keydown', unlock, options)
        window.addEventListener('pointerdown', unlock, options)
        document.addEventListener('visibilitychange', () =>
        {
            if(document.hidden) this.context?.suspend()
            else this.context?.resume()
        }, options)
    }

    unlock()
    {
        if(!this.context) this.build()
        if(this.context.state === 'suspended') this.context.resume()
    }

    build()
    {
        const context = this.context = new AudioContext()
        this.master = context.createGain()
        this.master.gain.value = this.volume
        const limiter = context.createDynamicsCompressor()
        this.master.connect(limiter).connect(context.destination)

        // Two seconds of noise, shared by the thrust roar and the one-shot effects
        this.noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
        const data = this.noise.getChannelData(0)
        for(let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

        // Engine hum: two slightly detuned saws plus a low sine, softened by a filter
        this.engineGain = context.createGain()
        this.engineGain.gain.value = 0
        this.engineFilter = context.createBiquadFilter()
        this.engineFilter.type = 'lowpass'
        this.engineFilter.frequency.value = 220
        this.engineFilter.connect(this.engineGain).connect(this.master)
        this.oscillators = [['sawtooth', 1], ['sawtooth', 1.011], ['sine', 0.5]].map(([type, ratio]) =>
        {
            const oscillator = context.createOscillator()
            oscillator.type = type
            oscillator.frequency.value = 55 * ratio
            oscillator.connect(this.engineFilter)
            oscillator.start()
            return { oscillator, ratio }
        })

        // Thrust and boost roar: looping noise
        const roar = context.createBufferSource()
        roar.buffer = this.noise
        roar.loop = true
        this.roarFilter = context.createBiquadFilter()
        this.roarFilter.type = 'bandpass'
        this.roarFilter.Q.value = 0.6
        this.roarGain = context.createGain()
        this.roarGain.gain.value = 0
        roar.connect(this.roarFilter).connect(this.roarGain).connect(this.master)
        roar.start()

        this.wasBoosting = false
        this.samples = new Map() // decoded engine files, by ship id
        this.sample = null
        for(const [id, data] of this.experience.assets.sounds)
        {
            context.decodeAudioData(data.slice(0))
                .then((buffer) => this.samples.set(id, buffer))
                .catch((error) => console.warn(`Engine sound for "${id}" could not be decoded`, error))
        }
    }

    // A ship with its own sound file loops it; the others use the synthesiser
    useSample(id)
    {
        const buffer = this.samples.get(id) ?? null
        if((this.sample?.source.buffer ?? null) === buffer) return
        this.sample?.source.stop()
        this.sample = null
        if(!buffer) return
        const source = this.context.createBufferSource()
        source.buffer = buffer
        source.loop = true
        const gain = this.context.createGain()
        gain.gain.value = 0
        source.connect(gain).connect(this.master)
        source.start()
        this.sample = { source, gain }
    }

    // Runs every frame: the engine follows speed, thrust and boost
    update()
    {
        if(!this.context) return
        const { ship, state } = this.experience
        const { physics } = ship
        const { engine, id } = ship.def
        const on = (state === 'flight' || state === 'hangar') && !ship.dead
        const speed = clamp01(physics.speed / 140)
        const thrust = physics.thrusting
        const boost = on && physics.boosting
        const now = this.context.currentTime
        const glide = (parameter, value) => parameter.setTargetAtTime(value, now, 0.12)

        this.useSample(id)
        if(this.sample)
        {
            glide(this.sample.source.playbackRate, engine.pitch * (0.85 + speed * 0.5 + thrust * 0.1 + (boost ? 0.2 : 0)))
            glide(this.sample.gain.gain, on ? engine.volume * (0.35 + thrust * 0.2 + speed * 0.2 + (boost ? 0.2 : 0)) : 0)
        }

        const pitch = (52 + speed * 75 + thrust * 14 + (boost ? 22 : 0)) * engine.pitch
        for(const { oscillator, ratio } of this.oscillators)
        {
            if(ratio !== 0.5 && oscillator.type !== engine.wave) oscillator.type = engine.wave
            glide(oscillator.frequency, pitch * ratio)
        }
        glide(this.engineFilter.frequency, 200 + speed * 500 + thrust * 300)
        glide(this.engineGain.gain, on && !this.sample ? (0.11 + thrust * 0.07 + speed * 0.04) * engine.volume * (engine.wave === 'square' ? 0.6 : 1) : 0)
        glide(this.roarFilter.frequency, boost ? 900 : 260 + speed * 400)
        glide(this.roarGain.gain, on && !this.sample ? thrust * 0.12 + speed * 0.05 + (boost ? 0.25 : 0) : 0)

        if(boost && !this.wasBoosting) this.burst(0.7, 200, 2400, 0.35)
        this.wasBoosting = boost
    }

    // A short filtered noise sweep
    burst(duration, from, to, level)
    {
        if(this.context?.state !== 'running') return
        const now = this.context.currentTime
        const source = this.context.createBufferSource()
        source.buffer = this.noise
        const filter = this.context.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(from, now)
        filter.frequency.exponentialRampToValueAtTime(to, now + duration)
        const gain = this.context.createGain()
        gain.gain.setValueAtTime(level, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
        source.connect(filter).connect(gain).connect(this.master)
        source.start(now, Math.random(), duration)
    }

    laser()
    {
        if(this.context?.state !== 'running') return
        const now = this.context.currentTime
        const oscillator = this.context.createOscillator()
        oscillator.type = 'square'
        oscillator.frequency.setValueAtTime(1300, now)
        oscillator.frequency.exponentialRampToValueAtTime(220, now + 0.12)
        const gain = this.context.createGain()
        gain.gain.setValueAtTime(0.07, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
        oscillator.connect(gain).connect(this.master)
        oscillator.start(now)
        oscillator.stop(now + 0.13)
    }

    missile()
    {
        this.burst(0.9, 2600, 250, 0.35)
    }

    // Farther explosions are quieter
    explosion(distance, size)
    {
        const near = 1 - clamp01(distance / 400)
        if(near > 0) this.burst(0.5 + Math.min(size, 8) * 0.12, 1400, 60, 0.7 * near * near + 0.05)
    }

    setVolume(value)
    {
        this.volume = clamp01(value)
        this.master?.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.05)
        try { localStorage.setItem(KEY, this.volume) } catch {}
    }

    destroy()
    {
        this.abort.abort()
        this.context?.close()
    }
}
