// fakepar.mjs: make headless SwiftShader Chrome look like a browser with KHR_parallel_shader_compile (it has none), so the parallel path (compileAsync) can run in a test.
// The extension object carries COMPLETION_STATUS_KHR; getProgramParameter(program, COMPLETION_STATUS_KHR) answers true at once (SwiftShader links synchronously anyway).
// Usage: await fakeParallel(page) before page.goto.
export async function fakeParallel(page) {
  await page.addInitScript(() => {
    const C = 0x91B1, ext = { COMPLETION_STATUS_KHR: C };
    for (const P of [WebGL2RenderingContext.prototype, WebGLRenderingContext.prototype]) {
      const ge = P.getExtension, gs = P.getSupportedExtensions, gp = P.getProgramParameter;
      P.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' ? ext : ge.call(this, n); };
      P.getSupportedExtensions = function () { return [...(gs.call(this) || []), 'KHR_parallel_shader_compile']; };
      P.getProgramParameter = function (p, k) { return k === C ? true : gp.call(this, p, k); };
    }
  });
}
