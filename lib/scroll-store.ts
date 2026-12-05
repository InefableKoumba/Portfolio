import type Lenis from "lenis";

// Tiny shared handle to the Lenis instance created by the shell.
let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;

/** Current scroll velocity in px/frame (0 when Lenis is off). */
export const getVelocity = () => instance?.velocity ?? 0;
