import { Injectable, signal } from '@angular/core';

import { AngularChildProps } from './mfe.tokens';

@Injectable({ providedIn: 'root' })
export class PropsStore {
  private readonly customerIdSignal = signal<string | null>(null);
  private hasCustomerId = false;

  readonly customerId = this.customerIdSignal.asReadonly();

  update(props: AngularChildProps = {}): void {
    if (this.hasCustomerId) {
      return;
    }

    if (props.customerId !== undefined) {
      this.customerIdSignal.set(props.customerId ?? null);
      this.hasCustomerId = true;
    }
  }
}
