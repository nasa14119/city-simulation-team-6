import { Object3DProgram } from "@modules/Libs/Objects";
import type { Color } from "@modules/Libs/Types";
import * as twgl from "twgl.js";
import { ObjLoader } from "./obj_loader_full";
import { MODELS, type AvailableModels } from "./models";
class modelFactory {
  private gl: WebGL2RenderingContext | null = null;
  private program: twgl.ProgramInfo | null = null;
  private templates: Map<AvailableModels, Object3DProgram> = new Map<
    AvailableModels,
    Object3DProgram
  >();
  private white: WebGLTexture | null = null;
  init(gl: WebGL2RenderingContext, program: twgl.ProgramInfo) {
    if (gl == this.gl) return;
    this.gl = gl;
    this.program = program;
    this.templates?.clear();
    this.white = twgl.createTexture(gl, { src: [255, 255, 255, 255] });
  }

  create(model: AvailableModels, color: Color = [1, 1, 1, 1]): Object3DProgram {
    if (!this.gl || !this.program) throw new Error("Model Factory wasn't initialized");

    let base = this.templates?.get(model);
    if (!base) {
      if (model == "stopLight") model = "street";
      const { obj, mtl, texture } = MODELS[model];
      const loader = new ObjLoader();
      if (mtl) loader.loadMtl(mtl);
      const arrays = loader.loadObj(obj);
      base = new Object3DProgram(this.gl, this.program, arrays, color);
      base.texture = texture
        ? twgl.createTexture(this.gl, {
            src: texture,
            flipY: 1,
            min: this.gl.NEAREST,
            mag: this.gl.NEAREST,
          })
        : this.white;
      this.templates.set(model, base);
    }

    return base.clone(color);
  }
}

export const factory = new modelFactory();
