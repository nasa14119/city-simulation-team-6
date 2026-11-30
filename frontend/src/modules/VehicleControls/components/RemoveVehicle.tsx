import { MinusCircle } from "lucide-react";
import type { LucideProps } from "lucide-react/dist/lucide-react.suffixed.js";
import { useRemoveVehicleFn } from "./Body";
import { useRef } from "react";

export function RemoveVehicle({ ...rest }: Omit<LucideProps, "onClick">) {
  const count = useRef(0);
  const timerRef = useRef<null | number>(null);
  const remove = useRemoveVehicleFn();
  const handleUpdate = () => {
    count.current += 1;
    timerRef.current = setTimeout(() => {
      const times = count.current;
      count.current = 0;
      remove(times);
    }, 200);
  };
  return (
    <MinusCircle
      {...rest}
      onClick={(e) => {
        e.stopPropagation();
        if (timerRef.current !== null) clearTimeout(timerRef.current);
        handleUpdate();
      }}
    />
  );
}
