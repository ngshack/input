import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActionBindingDirective } from './directives/action-binding.directive';
import { KeyItemDirective } from './directives/key-item.directive';
import { KeyItemGroupDirective } from './directives/key-item-group.directive';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ActionBindingDirective,
    KeyItemDirective,
    KeyItemGroupDirective,
  ],
  exports: [
    ActionBindingDirective,
    KeyItemDirective,
    KeyItemGroupDirective,
  ],
})
export class NavigationModule { }
