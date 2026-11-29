import { Body } from "./components/Body.tsx";
import { VehiclesTrigger } from "./components/Trigger.tsx";
import { useContext } from "./context.ts";

export function VehicleControls({ className = "" }: { className?: string }) {
  const state = useContext((s) => s.state);
  return (
    <>
      {state && <Body />}
      {!state && <VehiclesTrigger className={className} />}
    </>
  );
}
