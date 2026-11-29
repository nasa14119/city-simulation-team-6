import { persist } from "zustand/middleware";
import type { Map as MapType } from "./Nodes.types";
import { createStore } from "zustand/vanilla";
import { createJSONStorage } from "zustand/middleware";
import { events_store } from "@modules/WebSocket";
import { EVENTS } from "@modules/WebSocket/Events";

export type MapUpdateFn = (prev: MapType) => MapType;

type Store = {
  map: MapType;
  updateMap: (update: MapUpdateFn) => void;
};

export const Map = (() => {
  const store = createStore<Store>()(
    persist(
      (set, get) => ({
        map: get()?.map || null,
        updateMap: (fn) => set(({ map: prevMap }) => ({ map: fn(prevMap) })),
      }),
      {
        name: "map",
        storage: createJSONStorage(() => window.localStorage),
      },
    ),
  );
  events_store.subscribe(({ message }) => {
    if (!message || message.event != EVENTS.MAP_UPDATE) return;
    const updateMap = store.getState().updateMap;
    updateMap(() => message.payload);
  });
  if (store.getState().map === null) events_store.getState().send?.(EVENTS.MAP_UPDATE);
  return store;
})();
