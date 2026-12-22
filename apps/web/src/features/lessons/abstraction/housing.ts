import { create } from 'zustand';

interface Housing {
  /** Whether both machines show their insides through a window. */
  readonly isTransparent: boolean;
  readonly toggle: () => void;
}

/**
 * A choice of the view, like the language of the code. It is not recorded, changes no state and
 * completes no task, so the timeline and the progress know nothing about it.
 */
export const useHousing = create<Housing>()((set) => ({
  isTransparent: false,
  toggle: () => set(({ isTransparent }) => ({ isTransparent: !isTransparent })),
}));
