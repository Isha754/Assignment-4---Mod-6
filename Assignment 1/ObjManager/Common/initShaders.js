/*
 * Minimal shader init helper (WebGL 1.0 compatible).
 * Typical usage (Angel-style):
 *   var program = initShaders(gl, "vertex-shader", "fragment-shader");
 *   gl.useProgram(program);
 */

(function(global){
  'use strict';

  function getTextFromScript(id){
  var el = document.getElementById(id);
  if (!el) {
    throw new Error('Shader script element not found: ' + id);
  }
  // For <script type="x-shader/x-vertex"> ... </script>
  var src = el.textContent || el.innerText || '';
  src = src.replace(/^\s+/, '');   // remove leading whitespace for #version
  return src;
}

  function compileShader(gl, source, type){
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      var info = gl.getShaderInfoLog(shader) || 'Unknown error';
      gl.deleteShader(shader);
      throw new Error('Shader compile failed: ' + info);
    }
    return shader;
  }

  /**
   * Initialize shaders from <script> tags by id.
   * @param {WebGLRenderingContext} gl
   * @param {string} vertexShaderId
   * @param {string} fragmentShaderId
   * @returns {WebGLProgram}
   */
  function initShaders(gl, vertexShaderId, fragmentShaderId){
    var vsrc = getTextFromScript(vertexShaderId);
    var fsrc = getTextFromScript(fragmentShaderId);

    var vsh = compileShader(gl, vsrc, gl.VERTEX_SHADER);
    var fsh = compileShader(gl, fsrc, gl.FRAGMENT_SHADER);

    var program = gl.createProgram();
    gl.attachShader(program, vsh);
    gl.attachShader(program, fsh);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      var info = gl.getProgramInfoLog(program) || 'Unknown error';
      gl.deleteProgram(program);
      throw new Error('Program link failed: ' + info);
    }

    // shaders can be deleted after linking
    gl.deleteShader(vsh);
    gl.deleteShader(fsh);

    return program;
  }

  global.initShaders = global.initShaders || initShaders;

})(typeof window !== 'undefined' ? window : this);
