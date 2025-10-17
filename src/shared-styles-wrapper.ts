import { ensureAngularChildStyles as ensure } from './shared-styles';

type EnsureFn = () => Promise<void>;

export const SharedStyles: { ensureAngularChildStyles: EnsureFn } = {
  ensureAngularChildStyles: ensure,
};
