import { BehaviorSubject } from "rxjs";
import { InputAction } from "./input-action";
import { InputDevice } from "./input-device";

interface InputActionBind {
    action: InputAction;
    keys: (string | number)[];
}

export class InputScheme {

    private data: unknown;
    private actions: InputActionBind[] = [];
    private devices: InputDevice[] = [];
    public deviceListChanged = new BehaviorSubject<InputDevice[]>([]);

    constructor(
        public readonly name: string,
    ) {
        this.devices = [];
    }

    public clearKeyBindings() {
        this.actions = [];

    }

    public clearDeviceAssignments() {
        this.devices = [];
        this.deviceListChanged.next(this.devices);
    }

    public unassignDevice(device: InputDevice) {
        this.devices.splice(this.devices.indexOf(device), 1);
        this.deviceListChanged.next(this.devices);
    }

    public getDevices() {
        return this.devices;
    }

    public getKeyForAction(action: string): (string | number)[] {
        return this.actions.find(a => a.action.name === action)?.keys || [];
    }

    public setData(data: unknown) {
        this.data = data;
    }

    public mapKey(action: InputAction, keys: (string | number)[]) {
        this.actions.push({ action, keys });
    }

    public setKeyState(key: string | number, value: number, angle: number = 0) {
        const binds = this.actions.filter(a => a.keys.includes(key));
        if (binds.length) {
            binds.forEach(bind => bind.action.fire(value, this.data, angle));
        }
    }

    public assignDevice(device: InputDevice): void {
        device.assignScheme(this);
        this.devices.push(device);
        this.deviceListChanged.next(this.devices);
    }
}
