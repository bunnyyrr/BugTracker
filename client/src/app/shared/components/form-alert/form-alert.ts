import { Component, input } from '@angular/core';

@Component({
  selector: 'app-form-alert',
  templateUrl: './form-alert.html',
})
export class FormAlert {
  message = input.required<string | null>();
}
