import { ApplicationRef, ComponentRef } from '@angular/core';
import { BootstrapWrapper } from './bootstrap-wrapper';
import { SharedStyles } from './shared-styles-wrapper';
import { mountAngularChild, unmountAngularChild, updateAngularChild } from './mfe-entry';

describe('mfe-entry integration helpers', () => {
  let host: HTMLElement;
  let changeDetectorSpy: jasmine.Spy;
  let applyPropsSpy: jasmine.Spy;
  let componentRef: ComponentRef<unknown>;
  let appRef: ApplicationRef;
  let bootstrapSpy: jasmine.Spy;
  let ensureStylesSpy: jasmine.Spy<() => Promise<void>>;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);

    changeDetectorSpy = jasmine.createSpy('detectChanges');
    applyPropsSpy = jasmine.createSpy('applyProps');
    componentRef = {
      instance: { applyProps: applyPropsSpy },
      changeDetectorRef: { detectChanges: changeDetectorSpy },
    } as unknown as ComponentRef<unknown>;

    appRef = {
      components: [componentRef],
      destroy: jasmine.createSpy('destroy'),
    } as unknown as ApplicationRef;

    bootstrapSpy = spyOn(BootstrapWrapper, 'bootstrapApplication').and.returnValue(Promise.resolve(appRef));
    ensureStylesSpy = spyOn(SharedStyles, 'ensureAngularChildStyles').and.returnValue(Promise.resolve());
  });

  afterEach(async () => {
    await unmountAngularChild();
    host.remove();
    bootstrapSpy.calls.reset();
    ensureStylesSpy.calls.reset();
  });

  it('waits for shared styles before bootstrapping and mounts the root element', async () => {
    let resolveStyles!: () => void;
    ensureStylesSpy.and.returnValue(new Promise<void>((resolve) => {
      resolveStyles = resolve;
    }));

    const props = { customerId: 'ignored' };
    const mountPromise = mountAngularChild(host, props);
    await Promise.resolve();

    expect(ensureStylesSpy).toHaveBeenCalled();
    expect(bootstrapSpy).not.toHaveBeenCalled();

    resolveStyles();
    const element = await mountPromise;

    expect(bootstrapSpy).toHaveBeenCalled();
    expect(applyPropsSpy).toHaveBeenCalledWith(jasmine.objectContaining(props));
    expect(changeDetectorSpy).toHaveBeenCalled();
    expect(element.tagName).toBe('ANGULAR-CHILD-ROOT');
    expect(host.contains(element)).toBeTrue();
  });

  it('throws when update is called before a mount', () => {
    expect(() => updateAngularChild({ customerId: 'test' })).toThrowError('Angular child is not mounted.');
  });

  it('triggers change detection on update', async () => {
    await mountAngularChild(host, { customerId: 'initial' });
    changeDetectorSpy.calls.reset();
    applyPropsSpy.calls.reset();

    updateAngularChild({ customerId: 'still ignored' });

    expect(applyPropsSpy).toHaveBeenCalledWith(jasmine.objectContaining({ customerId: 'still ignored' }));
    expect(changeDetectorSpy).toHaveBeenCalled();
  });

  it('destroys the app and removes the host element on unmount', async () => {
    const element = await mountAngularChild(host, {});
    expect(host.contains(element)).toBeTrue();

    await unmountAngularChild();

    expect(appRef.destroy).toHaveBeenCalled();
    expect(host.contains(element)).toBeFalse();
    expect(() => updateAngularChild({})).toThrowError('Angular child is not mounted.');
  });
});
