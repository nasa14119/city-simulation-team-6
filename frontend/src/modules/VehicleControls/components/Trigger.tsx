import { useContext } from "../context";

export function VehiclesTrigger({ className = "" }: { className?: string }) {
  const open = useContext((s) => s.open);
  return (
    <button onClick={open} className={`${className} font-bold`}>
      Vehicles
    </button>
  );
}
