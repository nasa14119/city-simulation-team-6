import { create } from "zustand";
import styles from "./styles.module.css";
import { MinusCircle, PlusCircle } from "lucide-react";
import { useState } from "react";
type Context = {
  state: boolean;
  open: () => void;
  close: () => void;
  change: () => void;
};
const useContext = create<Context>()((set) => ({
  state: false,
  change: () => set(({ state }) => ({ state: !state })),
  close: () => set({ state: false }),
  open: () => set({ state: true }),
}));

export const triggerVehiclesControls = () => useContext.getState().open();

function Connection() {
  const close = useContext((s) => s.close);
  const [animation, setAnimation] = useState("idle");
  return (
    <div
      onClick={() => setAnimation("fade")}
      className={`select-none ${styles["container"]}`}
      data-animation={animation}
      onAnimationEnd={() => animation === "fade" && close()}
    >
      <span>00</span>
      <PlusCircle
        className="size-5"
        onClick={(e) => {
          e.stopPropagation();
        }}
      />
      <MinusCircle
        className="size-5"
        onClick={(e) => {
          e.stopPropagation();
        }}
      />
    </div>
  );
}

function VehiclesTrigger() {
  const open = useContext((s) => s.open);
  return (
    <button onClick={open} className={`${styles["item"]} font-bold`}>
      Vehicles
    </button>
  );
}

export function VehicleControls() {
  const state = useContext((s) => s.state);
  return (
    <>
      {state && <Connection />}
      {!state && <VehiclesTrigger />}
    </>
  );
}
