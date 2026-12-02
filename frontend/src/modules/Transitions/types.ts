interface Base {
  id: number;
}
interface Empty extends Base {
  type: "empty";
}
type Pos = null | number;
export type Direction = "up" | "left" | "right" | "down";
export interface Street extends Base {
  type: "street" | "streetLight";
  conections: Record<Direction, Pos>;
  direction: Direction;
}
export interface Building extends Base {
  type: "building";
}
export type Node = Empty | Building | Street;
