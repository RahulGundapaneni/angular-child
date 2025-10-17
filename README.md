# Angular Child Micro Frontend

This Angular 17 application is packaged as a Webpack Module Federation **remote** so it can be loaded at runtime by a React host. It exposes lifecycle helpers that let the host mount, update, and unmount the Angular experience on demand.

```
remote entry: http://localhost:4201/remoteEntry.js
exposed module: angular-child/AngularChild
exports: mountAngularChild, updateAngularChild, unmountAngularChild
```

## Prerequisites

- Node.js 18+ (24.x used during scaffolding)
- npm 9+

Install dependencies once:

```bash
npm install
```

## Local Development

```bash
npm start
```
- Serves the remote at `http://localhost:4201`.
- Hot reload is enabled for the Angular code.
- Visiting the URL directly renders the Angular component standalone for quick iteration.

Unit tests (require Chrome/Chromium):

```bash
npm test
```

Build the production bundle (writes to `dist/angular-child`):

```bash
npm run build
```

## Contract Exposed to the Host

```ts
import type { AngularChildProps } from 'angular-child/AngularChild';
import {
  mountAngularChild,
  updateAngularChild,
  unmountAngularChild,
} from 'angular-child/AngularChild';
```

- `mountAngularChild(target: HTMLElement, props?: AngularChildProps)` → Promise<HTMLElement>
  - Bootstraps Angular into a fresh `<angular-child-root>` appended to `target`.
  - Resolves with the created DOM element so the host can attach event listeners (e.g. for the `action` event emitted by the Angular component).
- `updateAngularChild(props: AngularChildProps)`
  - Updates headline, description, or theme after the remote is mounted.
- `unmountAngularChild()`
  - Tears down Angular and removes the inserted DOM node.

`AngularChildProps`:

```ts
interface AngularChildProps {
  headline?: string;
  description?: string;
  theme?: 'light' | 'dark';
}
```

## React Host Example

1. Configure Module Federation in the React host (webpack):

```js
// webpack.config.js
new ModuleFederationPlugin({
  remotes: {
    angularChild: 'angular-child@http://localhost:4201/remoteEntry.js',
  },
});
```

2. Dynamically load the remote from a React component:

```tsx
import { useEffect, useRef } from 'react';

const AngularWidget = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cleanup: (() => void) | undefined;

    const mount = async () => {
      const remote = await import('angular-child/AngularChild');
      const root = await remote.mountAngularChild(containerRef.current!, {
        headline: 'Angular inside React',
        description: 'Powered by Module Federation',
        theme: 'dark',
      });

      const handler = (event: CustomEvent<string>) => {
        console.log('Angular action:', event.detail);
      };

      root.addEventListener('action', handler as EventListener); // Angular @Output() → DOM event

      cleanup = () => {
        root.removeEventListener('action', handler as EventListener);
        remote.unmountAngularChild();
      };
    };

    mount();
    return () => cleanup?.();
  }, []);

  return <div ref={containerRef} />;
};
```

3. (Optional) call `remote.updateAngularChild({...})` to push new props whenever React state changes.

## Directory Structure Highlights

- `src/app/app.component.*` – Standalone Angular component rendered both locally and inside the host.
- `src/mfe-entry.ts` – Exposed lifecycle helpers consumed by the host.
- `webpack.config.js` – Module Federation configuration exposing `./AngularChild`.

Feel free to extend the component, add more exposed modules, or mirror the lifecycle helpers to match the conventions used in your React host.
