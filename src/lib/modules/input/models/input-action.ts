import { InputScheme } from "./input-scheme";

export type ActionCallback = (value: number, data: unknown, angle?:number, timePressed?: number) => void;

export class InputAction {

    private currentValue: number = 0;
    private downActions: ActionCallback[] = [];
    private upActions: ActionCallback[] = [];
    private changeActions: ActionCallback[] = [];

    constructor(
        public readonly name: string,
    ) {

    }

    public mapKeysToScheme(scheme: InputScheme, keys: (string | number)[]): this {
        scheme.mapKey(this, keys);
        return this;
    }

    public fire(value: number, data: unknown = undefined, angle?: number, timePressed?: number) {
        const isPressed = value > 0;
        const wasPressed = this.currentValue > 0;
        if (isPressed !== wasPressed) {
            if (isPressed) {
                this.downActions.forEach(action => action(value, data, angle, timePressed));
            } else {
                this.upActions.forEach(action => action(value, data, angle, timePressed));
            }
        } else {
            this.changeActions.forEach(action => action(value, data, angle, timePressed));
        }

        this.currentValue = value;
    }

    public onDown(action: ActionCallback) {
        this.downActions.push(action);
    }

    public onUp(action: ActionCallback) {
        this.upActions.push(action);
    }

    public onChange(action: ActionCallback) {
        this.changeActions.push(action);
    }
}
