type Street = {
  type: "street";
  weight: number;
};

type StopLight = {
type: "stopLight",
weight: number,
state: boolean,
time: number
};

type Building = {
  type: "building";
  height: number;
  skin: string;
};

type Empty = {
  type: "empty";
};

export type Node = Street | Building | Empty | StopLight;
export type NodeNames = Node["type"];
export type Map = Node[][] | null;
