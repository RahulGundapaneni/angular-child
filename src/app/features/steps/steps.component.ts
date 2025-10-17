import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';

import { PropsStore } from '../../props.store';

@Component({
  selector: 'app-steps',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './steps.component.html',
  styleUrls: ['./steps.component.scss'],
})
export class StepsComponent {
  private readonly propsStore = inject(PropsStore);

  readonly customerId = computed(() => this.propsStore.customerId());
}
