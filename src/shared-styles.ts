declare const __webpack_public_path__: string | undefined;

const DATASET_KEY = 'angularChildStyles';
let resolvedHref: string | null = null;
let ensurePromise: Promise<void> | null = null;

function ensureTrailingSlash(value: string): string {
  if (value.endsWith('/')) {
    return value;
  }
  return `${value}/`;
}

function findBaseFromScripts(): string | null {
  const scripts = Array.from(document.getElementsByTagName('script'));
  for (let i = scripts.length - 1; i >= 0; i -= 1) {
    const src = scripts[i].getAttribute('src');
    if (!src) {
      continue;
    }

    if (src.includes('remoteEntry') || src.includes('angular-child') || src.includes('angularChild')) {
      return ensureTrailingSlash(new URL('.', src).toString());
    }
  }
  return null;
}

function resolveStylesHref(): string {
  if (!resolvedHref) {
    const explicit = (globalThis as Record<string, unknown> & { angularChildStylesUrl?: string }).angularChildStylesUrl;
    if (typeof explicit === 'string' && explicit.trim().length > 0) {
      resolvedHref = explicit.trim();
      return resolvedHref;
    }

    const publicPath = typeof __webpack_public_path__ === 'string' && __webpack_public_path__.length > 0
      ? ensureTrailingSlash(__webpack_public_path__)
      : null;

    if (publicPath && !publicPath.startsWith('webpack://')) {
      resolvedHref = new URL('styles.css', publicPath).toString();
      return resolvedHref;
    }

    const scriptBase = findBaseFromScripts();
    if (scriptBase) {
      resolvedHref = new URL('styles.css', scriptBase).toString();
      return resolvedHref;
    }

    resolvedHref = new URL('styles.css', `${window.location.origin}/`).toString();
  }
  return resolvedHref;
}

async function injectInline(css: string): Promise<void> {
  if (document.head.querySelector(`style[data-angular-child="${DATASET_KEY}"]`)) {
    return;
  }

  const style = document.createElement('style');
  style.dataset['angularChild'] = DATASET_KEY;
  style.textContent = css;
  document.head.appendChild(style);
}

async function attachStylesheetLink(href: string): Promise<void> {
  if (document.head.querySelector(`link[data-angular-child="${DATASET_KEY}"]`)) {
    return;
  }

  await new Promise<void>((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset['angularChild'] = DATASET_KEY;
    link.onload = () => resolve();
    link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}

export function ensureAngularChildStyles(): Promise<void> {
  if (document.head.querySelector(`[data-angular-child="${DATASET_KEY}"]`)) {
    return Promise.resolve();
  }

  if (ensurePromise) {
    return ensurePromise;
  }

  const href = resolveStylesHref();

  ensurePromise = (async () => {
    try {
      const response = await fetch(href, {
        credentials: 'omit',
        cache: 'no-store',
        referrerPolicy: 'strict-origin-when-cross-origin',
        mode: href.startsWith('http') ? 'cors' : 'same-origin',
      });
      if (response.ok) {
        const css = await response.text();
        await injectInline(css);
        return;
      }
    } catch (error) {
      console.warn('angular-child: failed to fetch styles.css, falling back to <link>.', error);
    }

    await attachStylesheetLink(href);
  })().finally(() => {
    ensurePromise = null;
  });

  return ensurePromise;
}
