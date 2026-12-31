// Translates keys into flight intentions. Touch controls can later fill the same object.
export default class ShipController
{
    constructor(input)
    {
        this.input = input
        this.state = { throttle: 0, yaw: 0, pitch: 0, roll: 0, boost: false, brake: false }
    }

    update()
    {
        const { input, state } = this
        state.throttle = input.axis('KeyW', 'KeyS')
        state.yaw = input.axis('KeyA', 'KeyD')
        state.pitch = input.axis('ArrowUp', 'ArrowDown')
        state.roll = input.axis('ArrowLeft', 'ArrowRight')
        state.boost = input.pressed('Space')
        state.brake = input.pressed('ShiftLeft') || input.pressed('ShiftRight')
        return state
    }
}
