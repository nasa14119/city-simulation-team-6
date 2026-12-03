import { ArrowIcon } from "./ArrowIcon";
import {
  useIsActive,
  useIdentificationType,
  useActiveChange,
} from "../context";
import { IDNode } from "./Identification";
import type { Street } from "../types";
import { ActiveComponentStreet } from "./ActiveComponent";

type Props = {
  node: Street;
};

export function StreetNode({ node }: Props) {
  const id = useIdentificationType();
  const setActive = useActiveChange(node.id);
  const isActive = useIsActive(node.id);
  return (
    <span
      className={`p-0.5 size-full relative ${!isActive ? "z-0" : "z-10"}`}
      onClick={setActive}
    >
      <ActiveComponentStreet node={node} />
      {isActive ? (
        <>
          {id == "id" ? (
            <IDNode number={node.id} />
          ) : (
            <ArrowIcon direction={node.direction} className="size-full" />
          )}
        </>
      ) : (
        <>
          {id != "id" ? (
            <IDNode number={node.id} />
          ) : (
            <ArrowIcon direction={node.direction} className="size-full" />
          )}
        </>
      )}
    </span>
  );
}
