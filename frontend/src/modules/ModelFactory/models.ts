import buildingObjectString from '@modules/ModelFactory/Models/building-a.obj?raw'
import buildingMaterialString from '@modules/ModelFactory/Models/building-a.mtl?raw'
import roadObjectString from '@modules/ModelFactory/Models/road-straight-half.obj?raw'
import roadMaterialString from '@modules/ModelFactory/Models/road-straight-half.mtl?raw'
import tileObjectString from '@modules/ModelFactory/Models/tile-low.obj?raw'
import tileMaterialString from '@modules/ModelFactory/Models/tile-low.mtl?raw'

//Types to ensure type safety for the object factory
type Model = {
  obj: string,
  mtl?: string | null,
}

export const MODELS: Record<string, Model> = {
  "BUILDING": { obj: buildingObjectString, mtl: buildingMaterialString },
  "STREET": { obj: roadObjectString, mtl: roadMaterialString },
  "SIDEWALK": { obj: tileObjectString, mtl: tileMaterialString },
} satisfies Record<string, Model>;

export type AvailableModels = keyof (typeof MODELS)
