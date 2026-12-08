/**
 * Renders a can turning about its own axis, from a single front-view render.
 *
 * A can is a surface of revolution, so the front view already holds the
 * front half of its label, foreshortened by the curve. For every pixel of
 * the can, the shader works out which point of the surface faces the viewer
 * at the current angle, and samples that point from the front view. Each
 * image row is treated as its own circle, with the radius read from the
 * render's silhouette, so the shoulder and base turn correctly too.
 *
 * Only the front of the label exists, so the can is printed twice round,
 * as many real cans are: each half turn shows the front of the render,
 * widened slightly so the artwork faces the viewer for most of the turn. The baked lighting is divided
 * out and re-applied for each pixel's own angle, so the highlight stays put
 * while the label turns underneath it, as it would on a real can.
 *
 * Plain WebGL 1, so it runs everywhere a browser has a GPU, with no
 * three.js-sized dependency. Returns null when WebGL is unavailable; the
 * caller then simply shows the static can.
 */

/** Rows the roll covers, as fractions of the image height. */
export interface RollRegion {
  /** Just below the lid's rim. */
  top: number;
  /** Just above the base. */
  bottom: number;
  /** Height of the soft blend into the static can at each end. */
  feather: number;
}

export interface CanRoll {
  /** Match the canvas to its CSS box. */
  resize(cssWidth: number, cssHeight: number): void;
  /**
   * Draw the can turned by `angle` radians. `widen` (0..1) blends from the
   * true front view, which matches the still image, to the widened label.
   */
  draw(angle: number, widen: number): void;
  dispose(): void;
}

/** Rows sampled for the silhouette; plenty for a smooth outline. */
const SHAPE_ROWS = 1024;
/** Alpha above which a pixel counts as part of the can. */
const SOLID_ALPHA = 250;
const MAX_PIXEL_RATIO = 2;

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = vec2(aPosition.x + 1.0, 1.0 - aPosition.y) * 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D uImage;
uniform sampler2D uShape;
uniform float uAngle;
uniform float uWiden;
uniform vec3 uRegion;
varying vec2 vUv;

const float PI = 3.14159265;
const float HALF_PI = 1.57079633;
/*
 * Angle of the front view each half turn is taken from. The artwork spans
 * about +-0.8 rad of the render, so this ends inside the plain black body
 * and the two prints meet without a visible seam.
 */
const float ARC = 0.9;

float decode(vec2 hiLo) {
  return (hiLo.x * 65280.0 + hiLo.y * 255.0) / 65535.0;
}

/* Brightness of the surface at a given angle from the viewer. */
float shade(float angle) {
  return 0.3 + 0.7 * sqrt(max(cos(angle), 0.0));
}


void main() {
  float y = vUv.y;
  if (y < uRegion.x || y > uRegion.y) discard;

  vec4 shape = texture2D(uShape, vec2(y, 0.5));
  float left = decode(shape.rg);
  float right = decode(shape.ba);
  float radius = (right - left) * 0.5;
  if (radius <= 0.0) discard;

  float offset = (vUv.x - (left + radius)) / radius;
  if (abs(offset) >= 1.0) discard;

  /* Angle of this pixel from the viewer, and of the surface point now there. */
  float facing = asin(offset);
  float around = mod(facing + uAngle + HALF_PI, PI) - HALF_PI;
  /* At rest the mapping is the true one, so the roll matches the still can. */
  float source = around * mix(HALF_PI, ARC, uWiden) / HALF_PI;

  vec3 colour = texture2D(uImage, vec2(left + radius + radius * sin(source), y)).rgb;
  /* Swap the render's baked lighting for this pixel's own. */
  colour *= shade(facing) / shade(source);

  float alpha = texture2D(uImage, vUv).a
    * smoothstep(uRegion.x, uRegion.x + uRegion.z, y)
    * smoothstep(uRegion.y, uRegion.y - uRegion.z, y);
  gl_FragColor = vec4(min(colour, 1.0) * alpha, alpha);
}`;

/** Left and right edge of the solid can on each sampled row, 0..1. */
function readSilhouette(image: HTMLImageElement): Uint8Array {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const scratch = document.createElement("canvas");
  scratch.width = width;
  scratch.height = height;
  const context = scratch.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("2D canvas unavailable");
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, width, height).data;

  const shape = new Uint8Array(SHAPE_ROWS * 4);
  const write = (offset: number, value: number) => {
    const encoded = Math.round(value * 65535);
    shape[offset] = encoded >> 8;
    shape[offset + 1] = encoded & 255;
  };

  for (let index = 0; index < SHAPE_ROWS; index++) {
    const row = Math.min(
      height - 1,
      Math.floor(((index + 0.5) / SHAPE_ROWS) * height),
    );
    let left = -1;
    let right = -1;
    for (let x = 0; x < width; x++) {
      if (pixels[(row * width + x) * 4 + 3]! >= SOLID_ALPHA) {
        if (left < 0) left = x;
        right = x;
      }
    }
    if (left < 0) continue; // leaves zeros: an empty row
    write(index * 4, left / width);
    write(index * 4 + 2, (right + 1) / width);
  }
  return shape;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed to compile");
  }
  return shader;
}

function texture(
  gl: WebGLRenderingContext,
  unit: number,
  filter: number,
  upload: () => void,
) {
  const handle = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, handle);
  // Non-power-of-two textures need clamping and no mipmaps in WebGL 1.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  upload();
  return handle;
}

export async function createCanRoll(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  region: RollRegion,
): Promise<CanRoll | null> {
  try {
    await image.decode();
  } catch {
    return null;
  }

  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    preserveDrawingBuffer: false,
  });
  // A canvas keeps one context for life, so a remount (React Strict Mode in
  // development) gets this same context back: it must never be thrown away.
  if (!gl || gl.isContextLost()) return null;

  try {
    const program = gl.createProgram();
    if (!program) return null;
    const vertexShader = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "Shader failed to link");
    }
    gl.useProgram(program);

    // One triangle strip covering the whole canvas.
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const shape = readSilhouette(image);
    const imageTexture = texture(gl, 0, gl.LINEAR, () =>
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image,
      ),
    );
    // Nearest filtering: the edges are packed into two bytes each, and
    // blending those bytes separately would corrupt the values.
    const shapeTexture = texture(gl, 1, gl.NEAREST, () =>
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        SHAPE_ROWS,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        shape,
      ),
    );

    gl.uniform1i(gl.getUniformLocation(program, "uImage"), 0);
    gl.uniform1i(gl.getUniformLocation(program, "uShape"), 1);
    gl.uniform3f(
      gl.getUniformLocation(program, "uRegion"),
      region.top,
      region.bottom,
      region.feather,
    );
    const angleLocation = gl.getUniformLocation(program, "uAngle");
    const widenLocation = gl.getUniformLocation(program, "uWiden");
    gl.clearColor(0, 0, 0, 0);

    let lost = false;
    const onLost = (event: Event) => {
      event.preventDefault();
      lost = true;
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return {
      resize(cssWidth, cssHeight) {
        const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
        const width = Math.max(1, Math.round(cssWidth * ratio));
        const height = Math.max(1, Math.round(cssHeight * ratio));
        if (canvas.width === width && canvas.height === height) return;
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      },
      draw(angle, widen) {
        if (lost) return;
        gl.useProgram(program);
        gl.uniform1f(angleLocation, angle);
        gl.uniform1f(widenLocation, widen);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
      dispose() {
        canvas.removeEventListener("webglcontextlost", onLost);
        // Free this instance's resources but keep the context usable.
        gl.deleteTexture(imageTexture);
        gl.deleteTexture(shapeTexture);
        gl.deleteBuffer(quad);
        gl.deleteProgram(program);
        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
      },
    };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.warn(error);
    return null;
  }
}
