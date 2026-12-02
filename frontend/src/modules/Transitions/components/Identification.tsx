import type { ComponentProps } from "react";
import { useIsActive } from "../context";

type Props = {
  number: number;
} & ComponentProps<"span">;
export function IDNode({ number, className }: Props) {
  const isActive = useIsActive(number);
  return (
    <span
      className={`border-current/20 border-2 group rounded-full grid place-content-center size-full relative tabular-nums ${className}`}
    >
      <span
        className={`text-xs group-hover:opacity-100 transition-all duration-150 ease-out font-medium ${isActive ? "opacity-100" : "opacity-10"}`}
      >
        {number}
      </span>
    </span>
  );
}
