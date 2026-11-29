import buildingObjectString from "@modules/ModelFactory/Models/building-a.obj?raw";
import buildingMaterialString from "@modules/ModelFactory/Models/building-a.mtl?raw";
import roadObjectString from "@modules/ModelFactory/Models/road-straight-half.obj?raw";
import roadMaterialString from "@modules/ModelFactory/Models/road-straight-half.mtl?raw";
import tileObjectString from "@modules/ModelFactory/Models/tile-low.obj?raw";
import tileMaterialString from "@modules/ModelFactory/Models/tile-low.mtl?raw";
import carObjectString from "@modules/ModelFactory/Models/sedan.obj?raw";
import carMaterialString from "@modules/ModelFactory/Models/sedan.mtl?raw";
import buildingTexture from "@modules/ModelFactory/Models/Textures/commercial-colormap.png";
import streetTexture from "@modules/ModelFactory/Models/Textures/road-colormap.png";
import carTexture from "@modules/ModelFactory/Models/Textures/colormap.png";
import { type NodeNames } from "@modules/MapContext/Nodes.types";
import type { Object3DProgram } from "@modules/Libs/Objects";
import type { VecXYZ } from "@modules/Libs/Types";

//Types to ensure type safety for the object factory
type Model = {
  obj: string;
  mtl?: string | null;
  texture?: string;
};

type ModelTypes = NodeNames | "car";
const streetModel = { obj: roadObjectString, mtl: roadMaterialString, texture: streetTexture.src };
export const MODELS: Record<ModelTypes, Model> = {
  building: {
    obj: buildingObjectString,
    mtl: buildingMaterialString,
    texture: buildingTexture.src,
  },
  street: streetModel,
  empty: { obj: tileObjectString, mtl: tileMaterialString, texture: buildingTexture.src },
  car: { obj: carObjectString, mtl: carMaterialString, texture: carTexture.src },
  stopLight: streetModel,
} satisfies Record<string, Model>;

export type Car = {
  object: Object3DProgram;
  from: [number, number];
  to: [number, number];
  progress: number;
};

export type AvailableModels = keyof typeof MODELS;
