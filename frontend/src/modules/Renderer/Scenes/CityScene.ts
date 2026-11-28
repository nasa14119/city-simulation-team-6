import * as twgl from "twgl.js";
import { Object3DProgram, Light3D, Camera3D } from '@modules/Libs/Objects';
import { M4, type Vec3, type Mat4 } from '@modules/Libs/Transformations/3d-lib.js'
import { BaseScene } from '@modules/Renderer/Scenes/BaseScene.js';
import fragmentShader from '@modules/Renderer/Shaders/fs_phong.glsl?raw'
import vertexShader from '@modules/Renderer/Shaders/vs_phong.glsl?raw'
import { cubeTextured } from '@modules/Libs/Objects';

export class CityScene<T> extends BaseScene<T> {
  protected light: Light3D;
  protected camera: Camera3D;
  protected testCubeProgram: Object3DProgram;
  constructor(gl: WebGL2RenderingContext) {
    const shaders = {
      vs: vertexShader,
      fs: fragmentShader,
    };

    super(gl, shaders);

    this.light = new Light3D(0, [30, 50, 10], [0.3, 0.3, 0.3, 1], [1, 1, 1, 1], [1, 1, 1, 1]);
    this.camera = new Camera3D(0, 40, Math.PI / 4, Math.PI / 4, [], [0, 0, 0]);
    this.camera.setupControls();

    const testCube = cubeTextured(10);
    this.testCubeProgram = new Object3DProgram(gl, this.program, testCube, [0.5, 0.2, 0.3, 1])
  }

  apply(message: T) {
    console.log(message);
  }

  render() {
    const viewProjectionMatrix = this.onFrameRender();
    this.prepareObject(this.testCubeProgram, viewProjectionMatrix);
  }
}
