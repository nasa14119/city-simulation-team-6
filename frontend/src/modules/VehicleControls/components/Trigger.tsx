import { useContext } from "../context";
import styles from "../styles.module.css";

export function VehiclesTrigger() {
  const open = useContext((s) => s.open);
  return (
    <button onClick={open} className={`${styles["item"]} font-bold`}>
      Vehicles
    </button>
  );
}
