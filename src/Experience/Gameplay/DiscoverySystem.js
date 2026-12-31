const KEY = 'orbital.discovery'

// Records which planets were explored and a few flight statistics
export default class DiscoverySystem
{
    constructor()
    {
        this.visited = new Set()
        this.rocks = 0
        this.kills = 0
        try { this.visited = new Set(JSON.parse(localStorage.getItem(KEY)) ?? []) } catch {}
    }

    visit(id)
    {
        const first = !this.visited.has(id)
        this.visited.add(id)
        try { localStorage.setItem(KEY, JSON.stringify([...this.visited])) } catch {}
        return first
    }

    addRock() { this.rocks++ }
    addKill() { this.kills++ }
}
