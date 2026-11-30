import { PlusCircle, type LucideProps } from "lucide-react";
import { useAddVehicleFn } from "./Body";

export function AddVehicle({ ...rest }: Omit<LucideProps, "onClick">) {
  const add = useAddVehicleFn();
  return (
    <PlusCircle
      {...rest}
      onClick={(e) => {
        e.stopPropagation();
        add();
      }}
    />
  );
}
