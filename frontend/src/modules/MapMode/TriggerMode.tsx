import type { ComponentProps, PropsWithChildren } from "react";
import { useMapModeMode } from "./context";

type Props = PropsWithChildren & Omit<ComponentProps<"button">, "onClick">;
export function TriggerMode({ children, ...rest }: Props) {
  const [open, change] = useMapModeMode();
  return (
    <button {...rest} onClick={change} data-state={open}>
      {children}
    </button>
  );
}
