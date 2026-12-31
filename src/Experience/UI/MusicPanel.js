const time = (seconds) => Number.isFinite(seconds)
    ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
    : '0:00'

// The expandable player. Opens with the button or M, in flight, on a planet or while paused.
export default class MusicPanel
{
    constructor(experience)
    {
        this.player = experience.music
        this.root = document.querySelector('#music')
        const get = (name) => this.root.querySelector(`[data-${name}]`)
        this.panel = get('panel')
        this.openButton = get('open')
        this.title = get('title')
        this.seek = get('seek')
        this.elapsed = get('elapsed')
        this.duration = get('duration')
        this.playButton = get('play')
        this.repeatButton = get('repeat')
        this.volume = get('volume')
        this.list = get('list')
        this.empty = get('empty')
        this.controls = get('controls')
        this.abort = new AbortController()
        const options = { signal: this.abort.signal }
        const { player } = this

        this.items = player.tracks.map((track, index) =>
        {
            const item = document.createElement('li')
            const button = document.createElement('button')
            button.type = 'button'
            button.textContent = track.title
            button.addEventListener('click', () => player.select(index), options)
            item.append(button)
            this.list.append(item)
            return button
        })
        this.empty.hidden = player.tracks.length > 0
        this.controls.hidden = player.tracks.length === 0

        this.openButton.addEventListener('click', () => this.toggle(), options)
        get('close').addEventListener('click', () => this.toggle(), options)
        get('previous').addEventListener('click', () => player.previous(), options)
        get('next').addEventListener('click', () => player.next(), options)
        get('replay').addEventListener('click', () => player.replay(), options)
        this.playButton.addEventListener('click', () => player.toggle(), options)
        this.repeatButton.addEventListener('click', () => player.toggleRepeat(), options)
        this.seek.addEventListener('input', () => player.seek(this.seek.value / 1000), options)
        this.volume.value = player.audio.volume
        this.volume.addEventListener('input', () => player.setVolume(Number(this.volume.value)), options)

        // After a mouse click, give the keyboard back to the ship (keyboard users keep focus)
        this.root.addEventListener('pointerup', (event) =>
        {
            const control = event.target.closest('button, input')
            if(control) setTimeout(() => control.blur(), 0)
        }, options)

        const sfx = get('sfx')
        sfx.value = experience.audio.volume
        sfx.addEventListener('input', () => experience.audio.setVolume(Number(sfx.value)), options)

        experience.input.on('press', (code) => { if(code === 'KeyM') this.toggle() })
        this.onChange = () => this.render()
        player.on('change', this.onChange)
        this.render()
    }

    toggle()
    {
        this.panel.hidden = !this.panel.hidden
        this.openButton.setAttribute('aria-expanded', String(!this.panel.hidden))
    }

    render()
    {
        const { player } = this
        const { audio, current } = player
        this.title.textContent = current ? current.title : 'No tracks'
        this.openButton.textContent = player.playing ? `♪ ${current.title}` : '♪ MUSIC · M'
        this.playButton.textContent = player.playing ? 'PAUSE' : 'PLAY'
        this.repeatButton.setAttribute('aria-pressed', String(player.repeat))
        this.elapsed.textContent = time(audio.currentTime)
        this.duration.textContent = time(audio.duration)
        this.seek.value = audio.duration ? Math.round(audio.currentTime / audio.duration * 1000) : 0
        this.items.forEach((button, index) =>
        {
            button.classList.toggle('active', index === player.index)
            button.classList.toggle('broken', player.failed.has(index))
        })
    }

    destroy()
    {
        this.player.off('change', this.onChange)
        this.abort.abort()
        this.list.replaceChildren()
    }
}
