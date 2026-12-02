import {
  createContext,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";

export type Context = {
  state: "id" | "direction";
  active: number | null;
  change: () => void;
  setActive: (node: number) => void;
};

const idenContext = createContext<Context>({
  state: "id",
  change: () => {},
  active: null,
  setActive: () => {},
});

export function IdentificationProvider({ children }: PropsWithChildren) {
  const [id, setState] = useState<Context["state"]>("direction");
  const [active, setActive] = useState<Context["active"]>(null);
  const handleChange = () =>
    setState((prev) => (prev === "id" ? "direction" : "id"));
  const handleActivation = (node: number) => {
    setActive((curr) => {
      if (curr == node) return null;
      return node;
    });
  };
  return (
    <idenContext.Provider
      value={{
        state: id,
        active,
        change: handleChange,
        setActive: handleActivation,
      }}
    >
      {children}
    </idenContext.Provider>
  );
}

const useThisContext = () => {
  const context = useContext(idenContext);
  if (!context) throw new Error("Element without access to context");
  return context;
};

export const useIdentificationHandler = (): [
  Context["state"],
  Context["change"],
] => {
  const context = useThisContext();
  return [context.state, context.change];
};

export const useIdentificationType = () => {
  return useThisContext().state;
};

export const useIsActive = (id: number) => {
  const { active } = useThisContext();
  return active !== null && active === id;
};

export const useActiveChange = (id: number) => {
  const { setActive } = useThisContext();
  return () => setActive(id);
};
