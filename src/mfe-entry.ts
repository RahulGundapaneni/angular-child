import 'zone.js';
import { ApplicationRef, ComponentRef } from '@angular/core';
import { BootstrapWrapper } from './bootstrap-wrapper';
import { SharedStyles } from './shared-styles-wrapper';
import { AppComponent } from './app/app.component';
import { AngularChildProps } from './app/mfe.tokens';
import { appConfig } from './app/app.config';

let appRef: ApplicationRef | null = null;
let componentRef: ComponentRef<AppComponent> | null = null;
let hostElement: HTMLElement | null = null;

async function ensureMountedContainer(target: HTMLElement): Promise<HTMLElement> {
  if (!target) {
    throw new Error('Angular child mount target was not provided.');
  }

  const element = document.createElement('angular-child-root');
  target.appendChild(element);
  return element;
}

const assignProps = (instance: AppComponent, props: AngularChildProps): void => {
  if (typeof instance.applyProps === 'function') {
    instance.applyProps(props);
  }
};

export async function mountAngularChild(target: HTMLElement, props: AngularChildProps = {}): Promise<HTMLElement> {
  if (appRef) {
    await unmountAngularChild();
  }

  hostElement = await ensureMountedContainer(target);

  await SharedStyles.ensureAngularChildStyles();

  appRef = await BootstrapWrapper.bootstrapApplication(AppComponent, appConfig);

  componentRef = appRef.components[0] ?? null;

  if (!componentRef) {
    throw new Error('Angular child failed to bootstrap.');
  }

  assignProps(componentRef.instance, props);
  componentRef.changeDetectorRef.detectChanges();

  return hostElement;
}

export function updateAngularChild(props: AngularChildProps): void {
  if (!componentRef) {
    throw new Error('Angular child is not mounted.');
  }

  assignProps(componentRef.instance, props);
  componentRef.changeDetectorRef.detectChanges();
}

export async function unmountAngularChild(): Promise<void> {
  if (appRef) {
    appRef.destroy();
    appRef = null;
  }
  componentRef = null;

  if (hostElement?.parentNode) {
    hostElement.parentNode.removeChild(hostElement);
  }
  hostElement = null;
}

export type { AngularChildProps };
