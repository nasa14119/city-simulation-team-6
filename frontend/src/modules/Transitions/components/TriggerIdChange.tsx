import type { ComponentProps } from "react";
import { useIdentificationHandler, type Context } from "../context";
import { Road, UsersRound, type LucideProps } from "lucide-react";

function Icon({ id, ...rest }: LucideProps & { id: Context["state"] }) {
  if (id == "id") return <UsersRound {...rest} />;
  return <Road {...rest} />;
}
export function ChangeBtn({
  ...rest
}: Omit<ComponentProps<"button">, "onClick">) {
  const [id, change] = useIdentificationHandler();
  return (
    <button {...rest} onClick={change}>
      <Icon id={id} className="size-8" />
    </button>
  );
}
