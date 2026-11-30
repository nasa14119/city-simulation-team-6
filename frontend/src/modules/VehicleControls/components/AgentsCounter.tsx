import { useVehicleCounter } from "./Body";

export function VehicleCounter() {
  const count = useVehicleCounter();
  return <span>{count}</span>;
}
