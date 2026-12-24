export interface Program {
  handle: WebGLProgram;
  at: Record<string, WebGLUniformLocation | null>;
}

export function link(gl: WebGL2RenderingContext, { vertex, fragment }: { vertex: string; fragment: string }) {
  const handle = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
  }
  gl.linkProgram(handle);
  return handle;
}

/** Look up a linked program's uniforms. */
export function describe(gl: WebGL2RenderingContext, handle: WebGLProgram): Program {
  if (import.meta.env.DEV && !gl.getProgramParameter(handle, gl.LINK_STATUS))
    console.error('Galaxy shader failed:', gl.getProgramInfoLog(handle), gl.getAttachedShaders(handle)?.map((shader) => gl.getShaderInfoLog(shader)));
  const at: Program['at'] = {};
  const total: number = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS) ?? 0;
  for (let i = 0; i < total; i++) {
    const name = gl.getActiveUniform(handle, i)!.name;
    at[name.replace('[0]', '')] = gl.getUniformLocation(handle, name);
  }
  return { handle, at };
}

/** Vertex array over one interleaved float buffer. `layout` lists each attribute's size, in order. */
export function layout(gl: WebGL2RenderingContext, program: Program, buffer: WebGLBuffer, attributes: Record<string, number>, instanced = false) {
  const array = gl.createVertexArray();
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const stride = Object.values(attributes).reduce((sum, size) => sum + size, 0) * 4;
  let offset = 0;
  for (const [name, size] of Object.entries(attributes)) {
    const location = gl.getAttribLocation(program.handle, name);
    if (location >= 0) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
      gl.vertexAttribDivisor(location, instanced ? 1 : 0);
    }
    offset += size * 4;
  }
  return array;
}
