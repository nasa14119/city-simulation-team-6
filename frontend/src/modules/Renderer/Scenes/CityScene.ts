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
import { type CarEvents } from "@modules/WebSocket/Events";
import { events_store } from "@modules/WebSocket";

export class CityScene extends BaseScene<CarEvents> {
  protected light: Light3D;
  protected camera: Camera3D;
  protected map: MapType;
  protected mapObjects: Object3DProgram[] = [];
  protected carObjects: Map<string, Object3DProgram> = new Map();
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

    events_store.subscribe((state, prev) => {
      if (state.message === prev.message) return;
      const msg = state.message;

      if (msg?.event === "AGENT_MOVE" || msg?.event === "AGENT_DESTINATION") this.queue.push(msg as CarEvents)
    })
  }

  makeMap(map: MapType): void {
    if (!map) return
    this.mapObjects = []
    map.forEach((row, z) =>
      row.forEach((node, x) => {
        const tile = factory.create(node.type);
        tile.setPosition(x, 0, z);
        if (node.type === "building") {
          tile.transforms.s.y = node.height;
        }
        this.mapObjects.push(tile);
      })
    )
  }

  apply(message: CarEvents) {
    switch (message.event) {
      case "AGENT_MOVE": {
        const { id, position } = message.payload;
        let car = this.carObjects.get(id);
        if (!car) {
          car = factory.create("car");
          this.carObjects.set(id, car);
        }

        car.setPosition(position[1], 0.05, position[0])
        car.transforms.s = { x: 0.3, y: 0.3, z: 0.3 };
        return;
      }

      case "AGENT_DESTINATION":
        this.carObjects.delete(message.payload.id);
        break;

    }
  }

  render() {
    const viewProjectionMatrix = this.onFrameRender();

    for (let tile of this.mapObjects) {
      this.prepareObject(tile, viewProjectionMatrix);
    }

    this.carObjects.forEach((car) => {
      this.prepareObject(car, viewProjectionMatrix);
    })
  }
}
