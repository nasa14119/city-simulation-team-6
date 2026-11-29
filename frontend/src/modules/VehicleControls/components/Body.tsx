import { useState } from "react";
import { useContext } from "../context";
import styles from "../styles.module.css";
import { RemoveVehicle } from "./RemoveVehicle";
import { AddVehicle } from "./AddVehicle";
import { VehicleCounter } from "./AgentsCounter";

export function Body() {
  const close = useContext((s) => s.close);
  const [animation, setAnimation] = useState("idle");
  return (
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
  );
}
