import { CircleX } from "lucide-react";
import { useIsActive } from "../context";
import type { Building, Conections, Direction, Street } from "../types";
import { ChevronIcon } from "./ArrowIcon";
import styles from "../styles.module.css";

const positions: Record<Direction, string> = {
  right: "left-full flex-row-reverse",
  left: "right-full",
  up: "bottom-full flex-col inset-x-0",
  down: "top-full flex-col flex-col-reverse inset-x-0",
};
type Props = {
  node: Street | Building;
  directions: Conections;
};
export function ActiveComponent({ node, directions }: Props) {
  const isActive = useIsActive(node.id);
  if (!isActive) return null;
  return (
    <span className={`absolute inset-0 ${styles["active-parent"]}`}>
      {directions.map(([key, value]) => {
        const direction = key as Direction;
        return (
          <span
            className={`flex absolute justify-center items-center ${positions[direction]}`}
          >
            <span className={`text-xs ${styles["content-active"]}`}>
              {value ? value : <CircleX className="size-5" />}
            </span>
            <ChevronIcon
              direction={direction}
              className={styles["icon"]}
              data-direction={direction}
            />
          </span>
        );
      })}
      <span
        className={`absolute -inset-y-12 -inset-x-12 pointer-events-none rounded-full -z-10 ${styles["bg"]}`}
      />
    </span>
  );
}

type ActiveComponentProps = {
  node: Street;
};
export function ActiveComponentStreet({ node }: ActiveComponentProps) {
  const directions = Object.entries(node.conections) as Conections;
  return <ActiveComponent node={node} directions={directions} />;
}
