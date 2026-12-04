import { Object3DProgram, Light3D, Camera3D } from "@modules/Libs/Objects";
import { BaseScene } from "@modules/Renderer/Scenes/BaseScene.js";
import fragmentShader from "@modules/Renderer/Shaders/fs_phong.glsl?raw";
import vertexShader from "@modules/Renderer/Shaders/vs_phong.glsl?raw";
import { Map as MapStorage } from "@modules/MapContext";
import { type Map as MapType } from "@modules/MapContext/Nodes.types";
import { factory } from "@modules/ModelFactory";
import { type CarEvents, type CarMoveEvent } from "@modules/WebSocket/Events";
import { events_store } from "@modules/WebSocket";
import { BuildingTextures, CarDirections, type BuildingTypes, type Car } from "@modules/ModelFactory/models";
import { BUILDING_SCALE, CAR_SCALE, CONCUR_ENDPOINT, CONCUR_URL, SIMULATION_TIME, TICK_MS } from "../Constants";
import { env } from "@modules/config";
import { isHeatmapModeStore } from "@modules/MapMode";
import type { Color } from "@modules/Libs/Types";
import type { ConcurPayload } from "../Types";

async function sendResultsToServer(payload: ConcurPayload) {
  try {
    const success = await fetch(`${CONCUR_URL}/${CONCUR_ENDPOINT}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    })

    if (success.status === 200) {
      console.log(success);
    }
    else {
      console.log("There has been an error sending concur results")
    }
  }
  catch (e: any) {
    console.log(e);
  }
}

export class CityScene extends BaseScene<CarEvents> {
  protected light: Light3D;
  protected camera: Camera3D;
  protected mapObjects: Object3DProgram[] = [];
  protected heatMapObjects: Object3DProgram[] = []
  protected lightObjects: Object3DProgram[] = [];
  protected isHeatMapOn: boolean = false;
  protected carObjects: Map<string, Car> = new Map();
  private timeDay = 60000;
  private timePassed = 0;
  private simulTime = SIMULATION_TIME;
  private sentSimul = false;
  private concPayload: ConcurPayload = { "year": 2026, "classroom": 432, "name": "Equipo 6", "current_cars": 0, "total_arrived": 0, "total_spawned": 0 };
  constructor(gl: WebGL2RenderingContext) {
    const shaders = {
      vs: vertexShader,
      fs: fragmentShader,
    };

    super(gl, shaders);
    this.light = new Light3D(0, [30, 50, 60], [0.3, 0.3, 0.3, 1], [0.8, 0.8, 0.8, 1], [0.2, 0.2, 0.2, 1]);
    this.camera = new Camera3D(0, 40, Math.PI / 4, Math.PI / 4, [], [0, 0, 0]);
    this.camera.setupControls();
    factory.init(gl, this.program);
    this.initMap();
    this.initAgents();
    this.setHeatMap();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        this.initAgents();
      }
    });
    events_store.subscribe((state, prev) => {
      if (state.message === prev.message) return;
      const msg = state.message;
      if (msg?.event === "AGENT_MOVE" || msg?.event === "AGENT_DESPAWN")
        this.queue.push(msg as CarEvents);
    });
  }

  async initAgents() {
    try {
      const res = await fetch(`${env.BASE_BACKEND}/agents`);
      const json: CarMoveEvent[] = await res.json();
      this.carObjects.clear();
      json.forEach(({ direction, id, position }) => {
        const car = {
          object: factory.create("car"),
          from: position,
          to: position,
          angleFrom: CarDirections[direction],
          angleTo: CarDirections[direction],
          progress: 1,
        };
        car.object.transforms.s = { x: CAR_SCALE, y: CAR_SCALE, z: CAR_SCALE };
        this.carObjects.set(id, car);
      });
    } catch {
      console.log("You don't have latest agents, check your env");
    }
  }

  setHeatMap() {
    const heatMap = isHeatmapModeStore.getState().state;
    this.isHeatMapOn = heatMap;
    isHeatmapModeStore.subscribe(({ state }) => {
      this.isHeatMapOn = state
    })
  }

  addHeatMapTile(position: [number, number], weight: number = 1, maxWeight: number, minWeight: number): Object3DProgram {
    const newHeat = factory.create("empty");
    let t = (weight - minWeight) / (maxWeight - minWeight);
    if (t <= 0.5) {
      t = t * 2;
      newHeat.color = [0, t, 1 - t, 1];
    }
    else {
      t = (t - 0.5) * 2
      newHeat.color = [t, 1 - t, 0, 1];
    };

    newHeat.setPosition(position[1], 0, position[0])
    return newHeat
  }

  updateLightColor(deltaTime: number) {
    const t = this.timePassed / this.timeDay
    let color: Color;
    if (t <= 0.3) {
      color = [t, 0, 1 - t, 1];
    } else if (t <= 0.6) {
      color = [t, t, 0.6 - t, 1];
    }
    else {
      color = [1 - t, 1 - t, t, 1];
    }
    this.light.diffuse = color;
    this.light.specular = color;
    this.timePassed = (this.timePassed + deltaTime) % this.timeDay;
  }

  initMap() {
    const map = MapStorage.getState().map;
    if (map) this.makeMap(map);
    MapStorage.subscribe(({ map }) => {
      if (map) this.makeMap(map);
    });
  }
  makeMap(map: NonNullable<MapType>): void {
    const new_map: Object3DProgram[] = [];
    this.heatMapObjects = []
    this.lightObjects = [];
    const heatMapMax = Math.max(...map.map((mapRow) => {
      return Math.max(...mapRow.map((node) => {
        if (node.type === "street") { return node.weight }
        else { return 0 }
      })
      )
    }))

    const heatMapMin = Math.min(...map.map((mapRow) => {
      return Math.min(...mapRow.map((node) => {
        if (node.type === "street") { return node.weight }
        else { return 0 }
      })
      )
    }))
    map.forEach((row, z) =>
      row.forEach((node, x) => {
        let tile = factory.create(node.type === "building" ? BuildingTextures[node.skin as BuildingTypes] : node.type);
        tile.setPosition(x, 0, z);
        switch (node.type) {
          case "empty": {
            tile.transforms.s.y = 2;
            break;
          }
          case "building": {
            tile.transforms.s.y = node.height / 3;
            tile.transforms.s.x = BUILDING_SCALE;
            tile.transforms.s.z = BUILDING_SCALE;
            break;
          }

          case "stopLight": {
            const isStop = (r: number, col: number) => { return map[r]?.[col]?.type === "stopLight" }
            if (isStop(z, x - 1) || isStop(z, x + 1)) {
              tile.transforms.rr.y = Math.PI / 2
            }
            const newLight = factory.create("stopLightObj");
            this.lightObjects.push(newLight);
            this.setTraffic(map, z, x, newLight, node.state);
          }
        }
        this.heatMapObjects.push(this.addHeatMapTile([z, x], node.type === "street" ? node.weight : 0, heatMapMax, heatMapMin));
        new_map.push(tile);
      }),
    );
    this.mapObjects = new_map;
  }
  setTraffic(map: MapType, z: number, x: number, newLight: Object3DProgram, lightGreen: boolean) {
    if (!map) return;
    let spot: [number, number] | null = null;
    let outside: [number, number] | null = null;
    const rows = map.length;
    const cols = map[0].length;
    const isBounds = (r: number, c: number) => r >= 0 && r < rows && c >= 0 && c < cols;
    const possibleMoves = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ];
    for (let [dz, dx] of possibleMoves) {
      const nz = z + dz;
      const nx = x + dx;

      if (!isBounds(nz, nx)) {
        outside ??= [nz, nx];
        continue;
      }
      const cellType = map[nz][nx].type;
      if (cellType === "empty" || cellType === "building") {
        spot = [nz, nx];
        break;
      }
    }

    const target = spot ?? outside;
    if (!target) return;
    const [pz, px] = target;
    newLight.setPosition(px, 0, pz);
    const lightColor = factory.create("empty");
    if (!lightGreen) {
      lightColor.color = [0, 255, 0, 1];
    } else {
      lightColor.color = [255, 0, 0, 1];
    }
    lightColor.setPosition(px + (x - px) * 0.2, 0.38, pz + (z - pz) * 0.2);
    lightColor.transforms.s = { x: 0.2, y: 5, z: 0.2 };
    this.lightObjects.push(lightColor);
    newLight.transforms.rr.y = Math.atan2(x - px, z - pz) - Math.PI;
  }

  apply(message: CarEvents) {
    switch (message.event) {
      case "AGENT_MOVE": {
        this.concPayload.current_cars = this.carObjects.size;
        const { id, position } = message.payload;
        let car: Car | undefined = this.carObjects.get(id);
        const direction = CarDirections[message.payload.direction];
        if (!car) {
          this.concPayload.total_spawned += 1;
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
        this.concPayload.total_arrived += 1;
        this.carObjects.delete(message.payload.id);
        break;
    }
  }

  render(deltaTime: number) {
    this.simulTime -= deltaTime;
    if (this.simulTime <= 0 && !this.sentSimul) {
      sendResultsToServer(this.concPayload);
      this.sentSimul = true;
    }
    const viewProjectionMatrix = this.onFrameRender();
    this.updateLightColor(deltaTime);
    if (this.isHeatMapOn) {
      for (let cell of this.heatMapObjects) {
        this.prepareObject(cell, viewProjectionMatrix);
      }
      return;
    }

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
