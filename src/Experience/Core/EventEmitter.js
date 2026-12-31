export default class EventEmitter
{
    constructor()
    {
        this.listeners = new Map()
    }

    on(name, callback)
    {
        if(!this.listeners.has(name)) this.listeners.set(name, new Set())
        this.listeners.get(name).add(callback)
    }

    off(name, callback)
    {
        this.listeners.get(name)?.delete(callback)
    }

    trigger(name, payload)
    {
        this.listeners.get(name)?.forEach((callback) => callback(payload))
    }
}
