import { create } from "zustand";

type Context = {
  state: boolean;
  open: () => void;
  close: () => void;
  change: () => void;
};

export const useContext = create<Context>()((set) => ({
  state: false,
  change: () => set(({ state }) => ({ state: !state })),
  close: () => set({ state: false }),
  open: () => set({ state: true }),
}));
