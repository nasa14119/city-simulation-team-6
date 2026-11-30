import { PlusCircle, type LucideProps } from "lucide-react";
import { useAddVehicleFn, useVehicleStoreUpdate } from "./Body";
import { useRef } from "react";

export function AddVehicle({ ...rest }: Omit<LucideProps, "onClick">) {
  const count = useRef(0);
  const timerRef = useRef<null | number>(null);
  const add = useAddVehicleFn();
  const preliminar = useVehicleStoreUpdate();
  const handleUpdate = () => {
    count.current += 1;
    preliminar(1);
    timerRef.current = setTimeout(() => {
      const times = count.current;
      count.current = 0;
      add(times);
    }, 200);
  };
  return (
    <PlusCircle
      {...rest}
      onClick={(e) => {
        e.stopPropagation();
        if (timerRef.current !== null) clearTimeout(timerRef.current);
        handleUpdate();
      }}
    />
  );
}
