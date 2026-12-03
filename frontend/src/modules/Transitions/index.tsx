import { IdentificationProvider } from "./context";
import type { Node } from "./types";
import { StreetNode } from "./components/Street";
import { BuildingComponent } from "./components/Building";
import { ChangeBtn } from "./components/TriggerIdChange";
function NodeFactory(node: Node) {
  const type = node.type;
  if (type === "empty") return <span className="opacity-15">#</span>;
  if (type === "building") return <BuildingComponent node={node} />;
  return <StreetNode node={node} />;
}
type Props = {
  data: Node[][];
};

export function Transitions({ data }: Props) {
  if (!data) return null;
  return (
    <IdentificationProvider>
      <>
        <div className="size-full flex justify-end items-center flex-col pt-5 pb-12 select-none">
          {data.map((row) => (
            <div className="flex gap-2 *:flex *:justify-center *:items-center *:size-6">
              {row.map((col) => (
                <NodeFactory {...col} />
              ))}
            </div>
          ))}
        </div>
        <ChangeBtn className="fixed bottom-5 right-10 focus:outline-none active:outline-none bg-forground/10 p-3 rounded-full" />
      </>
    </IdentificationProvider>
  );
}
