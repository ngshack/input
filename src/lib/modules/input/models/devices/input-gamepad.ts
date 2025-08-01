import { EventEmitter } from "@angular/core";
import { InputDevice } from "../input-device";

interface GamepadButtonState {
    value: number;
    angle?: number;
    id: number;
}

export class InputGamepad extends InputDevice {

    static listenerInited = false;
    public static DeviceConnected = new EventEmitter<InputGamepad>();
    public static DeviceDisconnected = new EventEmitter<InputGamepad>();
    public static DeviceListChanged = new EventEmitter<InputGamepad[]>();
    private static gamepads: InputGamepad[] = [];
    private stateUpdateAgent?: number;
    private buttonState: GamepadButtonState[] = [];
    public axesState: GamepadButtonState[] = [];

    constructor(
        private gamepad: Gamepad
    ) {
        super(InputGamepad.GetName(gamepad), 'gamepad');
    }

    public static GetName(gamepad: Gamepad) {
        return `${gamepad.id} #${gamepad.index}`;
    }

    public getMapping() {
        return this.gamepad.mapping;
    }

    private static attachEvents() {
        if (InputGamepad.listenerInited) {
            return;
        }

        window.addEventListener('gamepadconnected', e => this.updateGamepadStates(e));
        window.addEventListener('gamepaddisconnected', e => this.updateGamepadStates(e));

        InputGamepad.listenerInited = true;
    }

    public connect() {
        this.gamepad.buttons.forEach((button, index) => {
            this.buttonState.push({
                value: button.value,
                angle: 0,
                id: index,
            });
        });

        let axisIndex = 0;

        for (let i = 0; i < this.gamepad.axes.length; i+=2) {
            const axis = {
                value: 0,
                angle: 0,
                id: axisIndex++,
            };
            this.axesState.push(axis);
        }

        this.stateUpdateAgent = setInterval(() => {
            this.gamepad.buttons.forEach((button, index) => {
                const state = this.buttonState.find(s => s.id === index);
                if (!state) {
                    return;
                }
                const wasPressed = state.value > 0;
                const isPressed = button.value > 0;
                state.value = button.value;
                if (isPressed !== wasPressed) {
                    this.setKey(`gamepad.button.${index}`, button.value);
                }
            });

            axisIndex = 0;
            for (let i = 0; i < this.gamepad.axes.length; i+=2) {
                const state = this.axesState.find(s => s.id === axisIndex);
                if (!state) {
                    return;
                }

                const left = Math.abs(Math.max(0, this.gamepad.axes[i]));
                const right = Math.abs(0 - Math.min(0, this.gamepad.axes[i]));
                const up = Math.abs(Math.max(0, this.gamepad.axes[i + 1]));
                const down = Math.abs(0 - Math.min(0, this.gamepad.axes[i + 1]));

                const x = right - left;
                const y = up - down;

                const value = Math.sqrt(x * x + y * y);
                const angle = Math.atan2(x, y);

                if (value !== state.value || angle !== state.angle) {
                    this.setKey(`gamepad.axis.${state.id}`, value, angle);
                }

                state.value = value;
                state.angle = angle;
                axisIndex++;
            }
        }, 50) as unknown as number;
    }

    public disconnect() {
        this.scheme?.unassignDevice(this);
        this.scheme = undefined;
        clearInterval(this.stateUpdateAgent);
    }

    private static updateGamepadStates(event: GamepadEvent) {

        console.log({event});

        switch (event.type) {
            case 'gamepadconnected':
                const newGamepad = new InputGamepad(event.gamepad);
                this.DeviceConnected.emit(newGamepad);
                this.gamepads.push(newGamepad);
                newGamepad.connect();
                this.DeviceListChanged.emit(this.gamepads);
            break;

            case 'gamepaddisconnected':
                const gamepad = this.gamepads.find(g => g.name === event.gamepad.id);
                if (gamepad) {
                    gamepad.disconnect();
                    this.DeviceDisconnected.emit(gamepad);
                    this.gamepads.splice(this.gamepads.indexOf(gamepad), 1);
                    this.DeviceListChanged.emit(this.gamepads);
                }
            break;
        }
    }

    public static Init() {
        this.attachEvents();
    }
}
