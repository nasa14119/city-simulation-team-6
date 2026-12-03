export const TICK_MS = 500;
export const CAR_SCALE = 0.3;
export const BUILDING_SCALE = 1.25;
export const checkLimit = (current: number, limit: number) => {
  return current < limit - 1;
};
