export const EVENTS = {
  MAP_UPDATE: "MAP_UPDATE",
  AGENT_ADD: "add",
  AGENT_REMOVE: "remove",
} as const;

export type possible_directions = "up" | "left" | "down" | "right" | "idle";
export type CarMoveEvent = {
  id: string;
  position: [number, number];
  direction: possible_directions;
};
export type CarEvents =
  | {
      event: "AGENT_MOVE";
      payload: CarMoveEvent;
    }
  | { event: "AGENT_DESPAWN"; payload: { id: string } };

export type Events = typeof EVENTS;
