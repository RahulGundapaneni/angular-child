import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { AppComponent } from './app.component';
import { StepsComponent } from './features/steps/steps.component';
import { AngularChildProps } from './mfe.tokens';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent, StepsComponent],
      providers: [provideRouter([{ path: '', component: StepsComponent }])],
    }).compileComponents();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    fixture.ngZone?.run(() => router.initialNavigation());
    fixture.detectChanges();
    return fixture;
  }

  it('creates the component', () => {
    const fixture = createComponent();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders fallback when no customerId provided', async () => {
    const fixture = createComponent();
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('No customer selected');
  });

  it('forwards props to the routed component', async () => {
    const fixture = createComponent();
    const props: AngularChildProps = { customerId: '12345' };
    fixture.componentInstance.applyProps(props);

    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Customer ID: 12345');
  });
});
