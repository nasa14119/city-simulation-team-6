import { Object3DProgram, Light3D, Camera3D } from "@modules/Libs/Objects";
import { BaseScene } from "@modules/Renderer/Scenes/BaseScene.js";
import fragmentShader from "@modules/Renderer/Shaders/fs_phong.glsl?raw";
import vertexShader from "@modules/Renderer/Shaders/vs_phong.glsl?raw";
import { Map as MapStorage } from "@modules/MapContext";
import { type Map as MapType } from "@modules/MapContext/Nodes.types";
import { factory } from "@modules/ModelFactory";
import { type CarEvents } from "@modules/WebSocket/Events";
import { events_store } from "@modules/WebSocket";
import { CarDirections, type Car } from "@modules/ModelFactory/models";
import { BUILDING_SCALE, CAR_SCALE, checkLimit, TICK_MS } from "../Constants";

export class CityScene extends BaseScene<CarEvents> {
  protected light: Light3D;
  protected camera: Camera3D;
  protected map: MapType;
  protected mapObjects: Object3DProgram[] = [];
  protected lightObjects: Object3DProgram[] = [];
  protected carObjects: Map<string, Car> = new Map();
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
      if (msg?.event === "AGENT_MOVE" || msg?.event === "AGENT_DESPAWN")
        this.queue.push(msg as CarEvents);
    });
  }
  setTraffic(map: MapType, z: number, x: number, newLight: Object3DProgram){
    if(!map) return 

    if(checkLimit(z, map.length)){
      newLight.setPosition(x, 0, z - 1); 
      return; 
    }
    if(checkLimit(x, map[0].length)){
      newLight.setPosition(x + 1, 0, z);
      return; 
    } 
    if(map[z+1][x].type === "stopLight"){
      newLight.setPosition(x, 0, z - 1); 
      return; 
    }
    else if(map[z+1][x].type === "building" || map[z+1][x].type === "empty"){
      newLight.setPosition(x, 0, z + 1); 
      return; 
    }

    if(map[z][x+1].type === "stopLight"){
      newLight.setPosition(x - 1, 0, z); 
      return; 
    }
    else if(map[z][x+1].type === "building" || map[z+1][x].type === "empty"){
      newLight.setPosition(x + 1, 0, z); 
      return; 
    }
  }
  makeMap(map: MapType): void {
    if (!map) return;
    this.mapObjects = [];
    map.forEach((row, z) =>
      row.forEach((node, x) => {
        let tile = factory.create(node.type);
        tile.setPosition(x, 0, z);
        switch (node.type) {
          case "empty": {
            tile.transforms.s.y = 6;
            break;
          }
          case "building": {
            tile.transforms.s.y = node.height;
            tile.transforms.s.x = BUILDING_SCALE;
            tile.transforms.s.z = BUILDING_SCALE;
            break;
          }

          case "stopLight": {
            const newLight = factory.create("stopLightObj");
            this.lightObjects.push(newLight);
            this.setTraffic(map, z, x, newLight); 
          }
        }
        this.mapObjects.push(tile);
      }),
    );
  }

  apply(message: CarEvents) {
    switch (message.event) {
      case "AGENT_MOVE": {
        const { id, position } = message.payload;
        let car: Car | undefined = this.carObjects.get(id);
        const direction = CarDirections[message.payload.direction];
        if (!car) {
          car = {
            object: factory.create("car"),
            from: position,
            to: position,
            angleFrom: direction,
            angleTo: direction,
            progress: 1,
          };
          this.carObjects.set(id, car);
        } else {
          car.angleFrom = car.angleTo;
          if (message.payload.direction == "idle") {
            car.angleTo = car.angleFrom;
          } else {
            car.angleTo = direction;
          }
          car.from = car.to;
          car.to = position;
          car.progress = 1;
        }

        car.object.transforms.s = { x: CAR_SCALE, y: CAR_SCALE, z: CAR_SCALE };
        return;
      }

      case "AGENT_DESPAWN":
        this.carObjects.delete(message.payload.id);
        break;
    }
  }

  render(deltaTime: number) {
    const viewProjectionMatrix = this.onFrameRender();

    for (let tile of this.mapObjects) {
      this.prepareObject(tile, viewProjectionMatrix);
    }

    for (let light of this.lightObjects) {
      this.prepareObject(light, viewProjectionMatrix);
    }
    this.carObjects.forEach((car) => {
      //Interpolation for position
      car.progress = Math.max(car.progress - deltaTime / TICK_MS, 0);
      const x = car.to[1] - (car.to[1] - car.from[1]) * car.progress;
      const z = car.to[0] - (car.to[0] - car.from[0]) * car.progress;

      //Interpolation for rotation
      const dx = car.to[1] - car.from[1];
      const dz = car.to[0] - car.from[0];
      if (dx === 0 && dz === 0) {
      } else {
        car.angleTo = Math.atan2(dx, dz);
      }
      let rotationDiff = car.angleFrom - car.angleTo;
      if (rotationDiff < -Math.PI) rotationDiff += 2 * Math.PI;
      else if (rotationDiff > Math.PI) rotationDiff -= 2 * Math.PI;
      const rotationAngle = car.angleTo + rotationDiff * car.progress;

      //Position and rotation defs
      car.object.setPosition(x, 0, z);
      car.object.transforms.rr.y = rotationAngle;
      this.prepareObject(car.object, viewProjectionMatrix);
    });
  }
}
