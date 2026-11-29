import { PlusCircle, type LucideProps } from "lucide-react";

export function AddVehicle({ ...rest }: Omit<LucideProps, "onClick">) {
  return <PlusCircle {...rest} />;
}
