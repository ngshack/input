import { Directive, ElementRef, HostListener, Input, OnDestroy, OnInit, Optional, Host } from '@angular/core';
import { KeyItemGroupDirective } from './key-item-group.directive';

export interface ActionBindings {
    [action: string]: () => undefined | boolean;
}

export interface KeyItemEntry {
    element: HTMLKeyItemEntryElement;
    top: number;
    left: number;
}

interface HTMLKeyItemEntryElement extends HTMLElement {
    keyId: number;
    active: string;
    actionBindings: ActionBindings;
    activate: () => void;
    deactivate: () => void;
    focus: () => void;
    blur: () => void;
}

@Directive({
  selector: '[inputKeyItem]',
  standalone: true
})
export class KeyItemDirective implements OnInit, OnDestroy {

    @Input() active = 'active';
    @Input() activate: () => any = () => {};
    @Input() deactivate: () => any = () => {};
    @Input() focus: () => any = () => {};
    @Input() blur: () => any = () => {};
    @Input() actionBindings: ActionBindings = {};
    private static allItems: KeyItemEntry[] = [];
    private static current?: KeyItemEntry;
    private element: HTMLKeyItemEntryElement;
    private static NextId = 0;
    private id = KeyItemDirective.NextId++;

    constructor(
        @Optional() private group: KeyItemGroupDirective,
        elementRef: ElementRef,
    ) {
        this.element = elementRef.nativeElement as HTMLKeyItemEntryElement;
    }

    public static FireAction(action: string): boolean {
        const item = KeyItemDirective.current;
        if (item) {
            return item.element.actionBindings?.[action]?.() ?? true;
        }

        return true;
    }

    ngOnInit() {
        this.element.active = this.active;
        this.element.activate = this.activate;
        this.element.deactivate = this.deactivate;
        this.element.keyId = this.id;
        this.element.actionBindings = this.actionBindings;
        this.element.focus = this.focus;
        this.element.blur = this.blur;
        const position = this.element.getBoundingClientRect();
        const item = {
            element: this.element,
            top: position.top + position.height / 2,
            left: position.left + position.width / 2,
        };
        KeyItemDirective.allItems.push(item);
        this.group?.items.push(item);
        if (this.group) {
            this.group.items = this.group.items.sort((a, b) => {
                const tabIndexA = a.element.tabIndex;
                const tabIndexB = b.element.tabIndex;
                return tabIndexA - tabIndexB;
            });
        }
    }

    ngOnDestroy() {
        const index = KeyItemDirective.allItems.findIndex(item => item.element.keyId === this.id);
        if (index > -1) {
            KeyItemDirective.allItems.splice(index, 1);
        }

        if (this.group) {
            const index = this.group.items.findIndex(item => item.element.keyId === this.id);
            if (index > -1) {
                this.group.items.splice(index, 1);
            }
        }
    }

    @HostListener('mouseenter')
    onHover() {
        if (this.active && !this.element.classList.contains(this.active)) {
            this.element.classList.add(this.active);
        }

        this.focus();

        const item = KeyItemDirective.allItems.find(item => item.element.keyId === this.id);
        KeyItemDirective.SetCurrentItem(item);
    }

    @HostListener('mouseleave')
    onLeave() {
        if (this.active && this.element.classList.contains(this.active)) {
            this.element.classList.remove(this.active);
        }

        this.blur();
    }

    static ActivateCurrentItem() {
        this.current?.element.activate.bind(this.current?.element)();
    }

    static getCurrentGroup() {
        if (KeyItemGroupDirective.groups.length === 0) {
            return null;
        }
        return KeyItemGroupDirective.groups[KeyItemGroupDirective.groups.length - 1];
    }

    static SelectNexItem(fromAngleDeg: number, toAngleDeg: number) {
        this.updateItems();
        let current = this.current;
        let allItems = this.allItems;
        const currentGroup = this.getCurrentGroup();
        if (currentGroup) {
            const isCurrentInCurrentGroup = this.current && currentGroup.items.some(i => i.element.keyId === this.current!.element.keyId);
            allItems = currentGroup.items;
            if (!isCurrentInCurrentGroup) {
                current = undefined;
            }
        }
        if (current) {
            const list = allItems.map(item => {
                const distance = Math.sqrt(Math.pow(item.top - this.current!.top, 2) + Math.pow(item.left - this.current!.left, 2));
                const angle = 90 + Math.atan2(item.top - this.current!.top, item.left - this.current!.left) * 180 / Math.PI;
                return {
                    item,
                    distance,
                    angle,
                };
            })
            .filter(item => {
                const angle = item.angle;
                const normalizedAngle = angle < 0 ? angle + 360 : angle;
                return normalizedAngle >= fromAngleDeg && normalizedAngle <= toAngleDeg && item.distance > 0;
            })
            .sort((a, b) => a.distance - b.distance);

            if (list.length > 0) {
                this.SetCurrentItem(list[0].item);
            } else {
                let index = allItems.findIndex(i => i.element.keyId === this.current!.element.keyId);
                index = (index + 1) % allItems.length;
                this.SetCurrentItem(allItems[index]);
            }
        } else {
            this.SetCurrentItem(allItems[0]);
        }
    }

    static SetCurrentItem(item?: KeyItemEntry) {
        if (this.current?.element.active && this.current.element.classList.contains(this.current.element.active)) {
            this.current.element.classList.remove(this.current.element.active);
        }
        this.current?.element.blur();
        this.current = item;
        this.current?.element.focus();
        if (this.current?.element.active && !this.current.element.classList.contains(this.current.element.active)) {
            this.current.element.classList.add(this.current.element.active);
        }
    }

    static updateItems() {
        this.allItems.forEach(item => {
            const position = item.element.getBoundingClientRect();
            item.top = position.top + position.height / 2;
            item.left = position.left + position.width / 2;
        });
    }
}
