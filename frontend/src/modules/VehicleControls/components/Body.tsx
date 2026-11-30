import {
  createContext,
  useState,
  useContext as useContextReact,
  useRef,
} from "react";
import { useContext } from "../context";
import styles from "../styles.module.css";
import { RemoveVehicle } from "./RemoveVehicle";
import { AddVehicle } from "./AddVehicle";
import { VehicleCounter } from "./AgentsCounter";
import { createWsConnection } from "@modules/WebSocket/helper";
import { env } from "@modules/config";
import { useStore } from "zustand";
import { EVENTS } from "@modules/WebSocket/Events";

type Payload = { vehicles: number };

type Context = {
  store: ReturnType<typeof createWsConnection<Payload>>;
};

const contextWs = createContext<null | Context>(null);
export function Body() {
  const close = useContext((s) => s.close);
  const [animation, setAnimation] = useState("idle");
  const storeRef = useRef<any>(null);

  if (storeRef.current === null)
    storeRef.current = createWsConnection<Payload>({
      key: "agents",
      url: `${env.BASE_WS}/ws/vehicles`,
    });

  return (
    <contextWs.Provider value={{ store: storeRef.current }}>
      <div
        onClick={() => setAnimation("fade")}
        className={`select-none ${styles["container"]}`}
        data-animation={animation}
        onAnimationEnd={() => animation === "fade" && close()}
      >
        <VehicleCounter />
        <AddVehicle className="size-5" />
        <RemoveVehicle className="size-5" />
      </div>
    </contextWs.Provider>
  );
}

const useWsContext = () => {
  const context = useContextReact(contextWs);
  if (!context) throw new Error("No access to context");
  return context;
};
export const useVehicleCounter = () => {
  const { store } = useWsContext();
  return useStore(store, (v) => v.message?.vehicles ?? 0);
};

export const useAddVehicleFn = () => {
  const { store } = useWsContext();
  const sender = useStore(store, (s) => s.send);
  return (count = 1) => {
    if (sender === null) return;
    sender(EVENTS.AGENT_ADD, { count });
  };
};

export const useRemoveVehicleFn = () => {
  const { store } = useWsContext();
  const sender = useStore(store, (s) => s.send);
  return (count = 1) => {
    if (sender === null) return;
    sender(EVENTS.AGENT_REMOVE, { count });
  };
};

export const useVehicleStoreUpdate = () => {
  const { store } = useWsContext();
  return (count = 1) =>
    store.setState(({ message }) => {
      if (!message) return { message: { vehicles: count } };
      return { message: { vehicles: message.vehicles + count } };
    });
};
