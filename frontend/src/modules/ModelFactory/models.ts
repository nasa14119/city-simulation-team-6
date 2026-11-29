import buildingObjectString from '@modules/ModelFactory/Models/building-a.obj?raw'
import buildingMaterialString from '@modules/ModelFactory/Models/building-a.mtl?raw'
import roadObjectString from '@modules/ModelFactory/Models/road-straight-half.obj?raw'
import roadMaterialString from '@modules/ModelFactory/Models/road-straight-half.mtl?raw'
import tileObjectString from '@modules/ModelFactory/Models/tile-low.obj?raw'
import tileMaterialString from '@modules/ModelFactory/Models/tile-low.mtl?raw'
import buildingTexture from '@modules/ModelFactory/Models/Textures/commercial-colormap.png'
import streetTexture from '@modules/ModelFactory/Models/Textures/road-colormap.png'
import { type NodeNames } from '@modules/MapContext/Nodes.types'
//Types to ensure type safety for the object factory
type Model = {
  obj: string,
  mtl?: string | null,
  texture?: string,
}

export const MODELS: Record<NodeNames, Model> = {
  "building": { obj: buildingObjectString, mtl: buildingMaterialString, texture: buildingTexture.src },
  "street": { obj: roadObjectString, mtl: roadMaterialString, texture: streetTexture.src },
  "empty": { obj: tileObjectString, mtl: tileMaterialString, texture: buildingTexture.src },
} satisfies Record<string, Model>;

export type AvailableModels = keyof (typeof MODELS)
