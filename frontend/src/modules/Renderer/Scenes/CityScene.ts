import * as twgl from "twgl.js";
import type { ShaderSource } from "@modules/Libs/Types";
import { Object3DProgram, Light3D, Camera3D } from "@modules/Libs/Objects";
import { M4, type Vec3, type Mat4 } from "@modules/Libs/Transformations/3d-lib.js";
import { SmartWs } from "@modules/WebSocket/helper.js";
import { env } from "@modules/config";
import { BaseScene } from "@modules/Renderer/Scenes/BaseScene.js";
import fragmentShader from "@modules/Renderer/Shaders/fs_phong.glsl?raw";
import vertexShader from "@modules/Renderer/Shaders/vs_phong.glsl?raw";
export class CityScene<T> extends BaseScene<T> {
  protected light: Light3D;
  protected camera: Camera3D;
  constructor(gl: WebGL2RenderingContext) {
    const shaders = {
      vs: vertexShader,
      fs: fragmentShader,
    };

    super(gl, shaders);

    this.light = new Light3D(0, [150, 150, 150], [0.3, 0.3, 0.3, 1], [1, 1, 1, 1], [1, 1, 1, 1]);
    this.camera = new Camera3D(0, 10, Math.PI / 4, Math.PI / 4, [], [0, 0, 0]);
    this.camera.setupControls();
  }

  apply(message: T) {
    console.log(message);
  }

  render() {
    this.onFrameRender();
  }
}
