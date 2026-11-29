import { useStore } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { createStore } from "zustand/vanilla";

type Store = {
  state: boolean;
  change: () => void;
};

export const store = createStore<Store>()(
  persist(
    (set, get) => ({
      state: get()?.state ?? false,
      change: () => set(({ state }) => ({ state: !state })),
    }),
    {
      name: "mode",
      storage: createJSONStorage(() => window.localStorage),
      partialize: ({ state }) => ({ state }),
    },
  ),
);

export const useMapModeMode: () => [boolean, () => void] = () => [
  useStore(store, (s) => s.state),
  useStore(store, (s) => s.change),
];
