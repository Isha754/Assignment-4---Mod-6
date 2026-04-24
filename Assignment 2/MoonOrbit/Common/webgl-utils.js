/*
 * Minimal WebGL utilities for course labs (WebGL 1.0 compatible).
 * Provides: WebGLUtils.setupWebGL(canvas, opt_attribs), requestAnimFrame.
 */

(function(global){
  'use strict';

  var WebGLUtils = {};

  // Request animation frame (vendor-prefixed fallback)
  var requestAnimFrame = (function(){
    return global.requestAnimationFrame       ||
           global.webkitRequestAnimationFrame ||
           global.mozRequestAnimationFrame    ||
           global.oRequestAnimationFrame      ||
           global.msRequestAnimationFrame     ||
           function(callback){
             return global.setTimeout(callback, 1000/60);
           };
  })();

  /**
   * Create a WebGL context from a canvas.
   * @param {HTMLCanvasElement|string} canvas - canvas element or its id
   * @param {Object=} opt_attribs - context attributes
   * @returns {WebGLRenderingContext|null}
   */
  WebGLUtils.setupWebGL = function(canvas, opt_attribs){
    if (typeof canvas === 'string') {
      canvas = document.getElementById(canvas);
    }
    if (!canvas) return null;

    var names = ['webgl', 'experimental-webgl'];
    var gl = null;
    for (var i = 0; i < names.length; ++i) {
      try {
        gl = canvas.getContext(names[i], opt_attribs);
      } catch (e) {
        gl = null;
      }
      if (gl) break;
    }
    return gl;
  };

  // Expose
  global.WebGLUtils = global.WebGLUtils || WebGLUtils;
  global.requestAnimFrame = global.requestAnimFrame || requestAnimFrame;

})(typeof window !== 'undefined' ? window : this);
