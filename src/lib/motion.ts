/** Media queries shared by every animation hook. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP_POINTER = "(min-width: 1024px) and (pointer: fine)";

export const clamp01 = (value: number): number =>
  Math.min(1, Math.max(0, value));

export const lerp = (from: number, to: number, t: number): number =>
  from + (to - from) * t;

/** Symmetric ease-in-out (quadratic). */
export const easeInOut = (t: number): number =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

/** Hermite ease of `t`, clamped to 0..1; flat at both ends. */
export const smoothstep = (t: number): number => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
