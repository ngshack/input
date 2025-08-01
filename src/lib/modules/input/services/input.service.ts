import { Injectable } from "@angular/core";
import { InputScheme } from "../models/input-scheme";
import { InputAction } from "../models/input-action";
import { InputDevice } from "../models/input-device";
import { InputKeyboard } from "../models/devices/input-keyboard";
import { InputGamepad } from "../models/devices/input-gamepad";
import { BehaviorSubject } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class InputService {

    public actions: InputAction[] = [];
    public schemes: InputScheme[] = [];
    public devices: InputDevice[] = [];

    public deviceListChanged = new BehaviorSubject<InputDevice[]>([]);

    constructor() {
        this.defineKeyboard();
        this.defineGamepad();
    }

    private defineKeyboard() {
        const keyboard = new InputKeyboard('Keyboard');
        this.devices.push(keyboard);
        this.deviceListChanged.next(this.devices);
    }

    private defineGamepad() {
        InputGamepad.DeviceConnected.subscribe(gamepad => {
            this.devices.push(gamepad);
            this.deviceListChanged.next(this.devices);
        });
        InputGamepad.DeviceDisconnected.subscribe(gamepad => {
            this.devices = this.devices.filter(d => d.name !== gamepad.name);
            this.deviceListChanged.next(this.devices);
        });
        InputGamepad.Init();
    }

    public defineAction(name: string): InputAction {
        const action = new InputAction(name);
        this.actions.push(action);
        return action;
    }

    public defineScheme(name: string): InputScheme {
        const scheme = new InputScheme(name);
        this.schemes.push(scheme);
        return scheme;
    }

    public getDevices(): InputDevice[] {
        return this.devices;
    }
}

