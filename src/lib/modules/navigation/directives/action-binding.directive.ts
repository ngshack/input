import { Directive, ElementRef, Input } from '@angular/core';

@Directive({
  selector: '[inputActionBinding]',
  standalone: true
})
export class ActionBindingDirective {

    @Input() inputActionBinding: string = '';

    private element: HTMLElement;

    constructor(
        elementRef: ElementRef,
    ) {
        this.element = elementRef.nativeElement as HTMLElement;
    }

    ngOnInit(): void {
        this.element.setAttribute('action', this.inputActionBinding);
    }

}
