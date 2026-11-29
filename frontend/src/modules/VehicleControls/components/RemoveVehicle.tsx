import { MinusCircle } from "lucide-react";
import type { LucideProps } from "lucide-react/dist/lucide-react.suffixed.js";

export function RemoveVehicle({ ...rest }: Omit<LucideProps, "onClick">) {
  return <MinusCircle {...rest} />;
}
