import { Routes } from '@angular/router';
import { StepsComponent } from './features/steps/steps.component';

export const appRoutes: Routes = [
  { path: '', component: StepsComponent },
  { path: '**', redirectTo: '' },
];
