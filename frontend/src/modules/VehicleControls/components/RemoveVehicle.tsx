import { MinusCircle } from "lucide-react";
import type { LucideProps } from "lucide-react/dist/lucide-react.suffixed.js";
import { useRemoveVehicleFn } from "./Body";

export function RemoveVehicle({ ...rest }: Omit<LucideProps, "onClick">) {
  const remove = useRemoveVehicleFn();
  return (
    <MinusCircle
      {...rest}
      onClick={(e) => {
        e.stopPropagation();
        remove();
      }}
    />
  );
}
