import buildingObjectString from '@modules/ModelFactory/Models/building-a.obj?raw'
import buildingMaterialString from '@modules/ModelFactory/Models/building-a.mtl?raw'
import tileObjectString from '@modules/ModelFactory/Models/tile-low.obj?raw'
import tileMaterialString from '@modules/ModelFactory/Models/tile-low.mtl?raw'
import carObjectString from '@modules/ModelFactory/Models/sedan.obj?raw'
import carMaterialString from '@modules/ModelFactory/Models/sedan.mtl?raw'
import trafficLightObjectString from '@modules/ModelFactory/Models/traffic-light-hanging.obj?raw'
import trafficLightMaterialString from '@modules/ModelFactory/Models/traffic-light-hanging.obj?raw'
import buildingTexture from '@modules/ModelFactory/Models/Textures/commercial-colormap.png'
import carTexture from '@modules/ModelFactory/Models/Textures/colormap.png'
import { type NodeNames } from '@modules/MapContext/Nodes.types'
import type { Object3DProgram } from '@modules/Libs/Objects'
import type { Color} from '@modules/Libs/Types'
import type { possible_directions } from '@modules/WebSocket/Events'
//Types to ensure type safety for the object factory
type Model = {
  obj: string,
  mtl?: string | null,
  texture?: string | Color,
}

type ModelTypes = NodeNames | "car" | "stopLightObj"
export const MODELS: Record<ModelTypes, Model> = {
  "building": { obj: buildingObjectString, mtl: buildingMaterialString, texture: buildingTexture.src },
  "street": { obj: tileObjectString, mtl: tileMaterialString, texture: [78, 84, 102, 255] },
  "empty": { obj: tileObjectString, mtl: tileMaterialString, texture: buildingTexture.src },
  "car": { obj: carObjectString, mtl: carMaterialString, texture: carTexture.src },
  "stopLight": { obj: tileObjectString, mtl: tileMaterialString, texture: [78, 84, 102, 255] },
  "stopLightObj": {obj: trafficLightObjectString, mtl: trafficLightMaterialString, texture: buildingTexture.src}
} satisfies Record<string, Model>;

export type Car = {
  object: Object3DProgram,
  from: [number, number],
  to: [number, number],
  angleFrom: number,
  angleTo: number,
  progress: number,
}

export const CarDirections: Record<possible_directions, number> = {
  "down": 0,
  "left": -Math.PI / 2,
  "right": Math.PI / 2,
  "up": Math.PI,
  "idle": 0
}
export type AvailableModels = keyof (typeof MODELS)
