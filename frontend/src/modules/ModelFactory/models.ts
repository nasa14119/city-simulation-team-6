import buildingObjectString from '@modules/ModelFactory/Models/building-a.obj?raw'
import buildingBObjectString from '@modules/ModelFactory/Models/building-b.obj?raw'
import roadSquareObjectString from '@modules/ModelFactory/Models/road-square.obj?raw'
import roadSquareMaterialString from '@modules/ModelFactory/Models/road-square.mtl?raw'
import buildingBMaterialString from '@modules/ModelFactory/Models/building-b.mtl?raw'
import buildingCObjectString from '@modules/ModelFactory/Models/building-c.obj?raw'
import buildingCMaterialString from '@modules/ModelFactory/Models/building-c.mtl?raw'
import buildingMaterialString from '@modules/ModelFactory/Models/building-a.mtl?raw'
import carObjectString from '@modules/ModelFactory/Models/sedan.obj?raw'
import carMaterialString from '@modules/ModelFactory/Models/sedan.mtl?raw'
import trafficLightObjectString from '@modules/ModelFactory/Models/traffic-light-hanging.obj?raw'
import trafficLightMaterialString from '@modules/ModelFactory/Models/traffic-light-hanging.obj?raw'
import buildingTexture from '@modules/ModelFactory/Models/Textures/commercial-colormap.png'
import carTexture from '@modules/ModelFactory/Models/Textures/colormap.png'
import { type NodeNames } from '@modules/MapContext/Nodes.types'
import type { Object3DProgram } from '@modules/Libs/Objects'
import type { Color } from '@modules/Libs/Types'
import type { possible_directions } from '@modules/WebSocket/Events'
import streetTexture from '@modules/ModelFactory/Models/Textures/road-colormap.png'
import roadCrossingObjectString from '@modules/ModelFactory/Models/road-crossing.obj?raw'
import roadCrossingMaterialString from '@modules/ModelFactory/Models/road-crossing.mtl?raw'
import openObjectString from '@modules/ModelFactory/Models/open.obj?raw'
import openMaterialString from '@modules/ModelFactory/Models/open.mtl?raw'
import openTexture from '@modules/ModelFactory/Models/Textures/open-colormap.png'
//Types to ensure type safety for the object factory
type Model = {
  obj: string,
  mtl?: string | null,
  texture?: string | Color,
}

type buildingSkins = "A" | "B" | "C";
type buildingNames = "building-b" | "building-c";
type ModelTypes = NodeNames | "car" | "stopLightObj" | buildingNames;

export const MODELS: Record<ModelTypes, Model> = {
  "street": { obj: roadSquareObjectString, mtl: roadSquareMaterialString, texture: streetTexture.src },
  "empty": { obj: openObjectString, mtl: openMaterialString, texture: openTexture.src },
  "car": { obj: carObjectString, mtl: carMaterialString, texture: carTexture.src },
  "stopLight": { obj: roadCrossingObjectString, mtl: roadCrossingMaterialString, texture: streetTexture.src },
  "stopLightObj": { obj: trafficLightObjectString, mtl: trafficLightMaterialString, texture: buildingTexture.src },
  "building-b": { obj: buildingBObjectString, mtl: buildingBMaterialString, texture: buildingTexture.src },
  "building-c": { obj: buildingCObjectString, mtl: buildingCMaterialString, texture: buildingTexture.src },
  "building": { obj: buildingObjectString, mtl: buildingMaterialString, texture: buildingTexture.src }
} satisfies Record<string, Model>;

export type Car = {
  object: Object3DProgram,
  from: [number, number],
  to: [number, number],
  angleFrom: number,
  angleTo: number,
  progress: number,
}

export const BuildingSkins: Record<buildingSkins, "building" | buildingNames> = {
  "A": "building",
  "B": "building-b",
  "C": "building-c",
}
export const CarDirections: Record<possible_directions, number> = {
  "down": 0,
  "left": -Math.PI / 2,
  "right": Math.PI / 2,
  "up": Math.PI,
  "idle": 0
}
export type AvailableModels = keyof (typeof MODELS)
