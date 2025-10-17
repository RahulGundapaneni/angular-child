import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AngularChildProps } from './mfe.tokens';
import { PropsStore } from './props.store';

@Component({
  selector: 'angular-child-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private readonly propsStore = inject(PropsStore);

  applyProps(props: AngularChildProps): void {
    this.propsStore.update(props);
  }
}
