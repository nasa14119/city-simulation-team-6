import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleChevronsDown,
  CircleChevronsLeft,
  CircleChevronsRight,
  CircleChevronsUp,
  type LucideProps,
} from "lucide-react";
import type { Direction } from "../types";

interface Props extends LucideProps {
  direction: Direction;
}
export function ArrowIcon({ direction, ...rest }: Props) {
  if (direction === "up") return <CircleChevronsUp {...rest} />;
  if (direction === "down") return <CircleChevronsDown {...rest} />;
  if (direction === "left") return <CircleChevronsLeft {...rest} />;
  if (direction === "right") return <CircleChevronsRight {...rest} />;
  throw new Error("Invalid direaction pass");
}

export function ChevronIcon({ direction, ...rest }: Props) {
  if (direction === "up") return <ChevronUp {...rest} />;
  if (direction === "down") return <ChevronDown {...rest} />;
  if (direction === "left") return <ChevronLeft {...rest} />;
  if (direction === "right") return <ChevronRight {...rest} />;
  throw new Error("Invalid direaction pass");
}
