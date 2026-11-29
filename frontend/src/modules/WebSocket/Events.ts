export const EVENTS = {
  MAP_UPDATE: "MAP_UPDATE",
} as const;

export type CarEvents = { event: "AGENT_MOVE"; payload: { id: string, position: [number, number] } } | { event: "AGENT_DESTINATION"; payload: { id: string } }

export type Events = typeof EVENTS;
