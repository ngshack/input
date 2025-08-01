import { Directive } from '@angular/core';
import { KeyItemDirective, KeyItemEntry } from './key-item.directive';

@Directive({
  selector: '[inputKeyItemGroup]',
  standalone: true
})
export class KeyItemGroupDirective {

    static groups: KeyItemGroupDirective[] = [];
    public items: KeyItemEntry[] = [];

    constructor() {
    }

    ngOnInit() {
        KeyItemDirective.SetCurrentItem();
        KeyItemGroupDirective.groups.push(this);
    }

    ngOnDestroy() {
        const index = KeyItemGroupDirective.groups.findIndex(g => g === this);
        if (index > -1) {
            KeyItemGroupDirective.groups.splice(index, 1);
        }
    }

}
