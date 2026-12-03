import { useActiveChange, useIsActive } from "../context";
import type { Building, Conections } from "../types";
import { ActiveComponent } from "./ActiveComponent";

type Props = {
  node: Building;
};
export function BuildingComponent({ node }: Props) {
  const isActive = useIsActive(node.id);
  const change = useActiveChange(node.id);
  const door = Object.entries(node.door) as Conections;
  return (
    <span onClick={change} className={`relative ${!isActive ? "z-0" : "z-10"}`}>
      <span>{isActive ? node.id : "B"}</span>
      <ActiveComponent node={node} directions={door} />
    </span>
  );
}
