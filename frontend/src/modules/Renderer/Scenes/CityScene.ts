import * as twgl from "twgl.js";
import { type Color } from "@modules/Libs/Types";
import { Object3DProgram, Light3D, Camera3D } from "@modules/Libs/Objects";
import { M4, type Vec3, type Mat4 } from "@modules/Libs/Transformations/3d-lib.js";
import { BaseScene } from "@modules/Renderer/Scenes/BaseScene.js";
import fragmentShader from "@modules/Renderer/Shaders/fs_phong.glsl?raw";
import vertexShader from "@modules/Renderer/Shaders/vs_phong.glsl?raw";
import { Map as MapStorage } from "@modules/MapContext";
import { type Map as MapType, type NodeNames } from "@modules/MapContext/Nodes.types";
import { factory } from "@modules/ModelFactory";

export class CityScene<T> extends BaseScene<T> {
  protected light: Light3D;
  protected camera: Camera3D;
  protected map: MapType;
  protected mapObjects: Object3DProgram[] = [];
  constructor(gl: WebGL2RenderingContext) {
    const shaders = {
      vs: vertexShader,
      fs: fragmentShader,
    };

    super(gl, shaders);

    this.light = new Light3D(0, [30, 50, 10], [0.3, 0.3, 0.3, 1], [1, 1, 1, 1], [1, 1, 1, 1]);
    this.camera = new Camera3D(0, 40, Math.PI / 4, Math.PI / 4, [], [0, 0, 0]);
    this.camera.setupControls();
    factory.init(gl, this.program);
    this.map = MapStorage.getState().map;

    if (this.map) this.makeMap(this.map);

    MapStorage.subscribe(({ map }) => {
      this.map = map;
      if (map) this.makeMap(map);
    });
  }

  makeMap(map: MapType): void {
    if (!map) return
    const COLOR_FOR = { street: [0.3, 0.3, 0.3, 1], building: [0.4, 0.5, 0.8, 1], empty: [0.8, 0.75, 0.6, 1] } satisfies Record<NodeNames, Color>;
    this.mapObjects = []
    map.forEach((row, z) =>
      row.forEach((node, x) => {
        const tile = factory.create(node.type, COLOR_FOR[node.type]);
        tile.setPosition(x, 0, z);
        if (node.type === "building") {
          tile.transforms.s.y = node.height;
        }
        this.mapObjects.push(tile);
      })
    )
  }

  apply(message: T) {

  }

  render() {
    const viewProjectionMatrix = this.onFrameRender();

    for (let tile of this.mapObjects) {
      this.prepareObject(tile, viewProjectionMatrix);
    }
  }
}
