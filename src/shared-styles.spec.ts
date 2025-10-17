import { ensureAngularChildStyles } from './shared-styles';

describe('ensureAngularChildStyles', () => {
  const DATA_SELECTOR = '[data-angular-child="angularChildStyles"]';
  const GLOBAL_KEY = 'angularChildStylesUrl';
  let fetchSpy: jasmine.Spy | undefined;

  function cleanupDom(): void {
    document.head.querySelectorAll(DATA_SELECTOR).forEach((node) => node.remove());
  }

  afterEach(() => {
    cleanupDom();
    delete (globalThis as Record<string, unknown>)[GLOBAL_KEY];
    fetchSpy = undefined;
  });

  it('inlines fetched css when the request succeeds', async () => {
    const css = '.foo { color: red; }';
    const stylesUrl = 'https://example.com/styles.css';
    (globalThis as Record<string, unknown>)[GLOBAL_KEY] = stylesUrl;

    fetchSpy = spyOn(globalThis as any, 'fetch').and.returnValue(
      Promise.resolve({
        ok: true,
        text: () => Promise.resolve(css),
      } as Response),
    );

    await ensureAngularChildStyles();

    expect(fetchSpy).toHaveBeenCalledWith(stylesUrl, jasmine.any(Object));
    const styleEl = document.head.querySelector(DATA_SELECTOR) as HTMLStyleElement | null;
    expect(styleEl).not.toBeNull();
    expect(styleEl?.tagName).toBe('STYLE');
    expect(styleEl?.textContent).toContain(css);
  });

  it('falls back to a link element when fetching fails', async () => {
    const stylesUrl = 'https://example.com/styles.css';
    (globalThis as Record<string, unknown>)[GLOBAL_KEY] = stylesUrl;

    fetchSpy = spyOn(globalThis as any, 'fetch').and.returnValue(Promise.reject(new Error('network error')));

    const originalAppend = document.head.appendChild;
    spyOn(document.head, 'appendChild').and.callFake(<T extends Node>(node: T): T => {
      const result = originalAppend.call(document.head, node) as T;
      if (node instanceof HTMLLinkElement && typeof node.onload === 'function') {
        node.onload.call(node, new Event('load'));
      }
      return result;
    });

    await ensureAngularChildStyles();

    const linkEl = document.head.querySelector(DATA_SELECTOR) as HTMLLinkElement | null;
    expect(linkEl).not.toBeNull();
    expect(linkEl?.tagName).toBe('LINK');
    expect(linkEl?.getAttribute('href')).toBe(stylesUrl);
  });

  it('does not refetch when styles are already present', async () => {
    const stylesUrl = 'https://example.com/styles.css';
    (globalThis as Record<string, unknown>)[GLOBAL_KEY] = stylesUrl;

    fetchSpy = spyOn(globalThis as any, 'fetch').and.returnValue(
      Promise.resolve({
        ok: true,
        text: () => Promise.resolve('body { color: blue; }'),
      } as Response),
    );

    await ensureAngularChildStyles();
    expect(fetchSpy.calls.count()).toBe(1);

    fetchSpy.calls.reset();
    await ensureAngularChildStyles();

    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
