type Street = {
  type: "street";
  weight: number;
};

type StopLight = {
  type: "stopLight";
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
