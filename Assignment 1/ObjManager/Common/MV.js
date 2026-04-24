/*
 * Minimal matrix/vector library (MV.js-like) for introductory WebGL labs.
 * Provides common constructors + helpers used in early assignments:
 *   vec2/vec3/vec4, mat2/mat3/mat4, flatten, radians,
 *   add, subtract, mult, dot, cross, normalize, length, mix,
 *   translate, scalem, rotate, rotateX/Y/Z,
 *   ortho, perspective, lookAt.
 *
 * This is a lightweight educational utility, not a full linear algebra engine.
 */

(function(global){
  'use strict';

  function _isArray(a){ return Array.isArray(a); }

  // --- Vectors ---
  function vec2(x, y){
    if (_isArray(x)) return [x[0] || 0, x[1] || 0];
    return [x || 0, y || 0];
  }
  function vec3(x, y, z){
    if (_isArray(x)) return [x[0] || 0, x[1] || 0, x[2] || 0];
    return [x || 0, y || 0, z || 0];
  }
  function vec4(x, y, z, w){
    if (_isArray(x)) return [x[0] || 0, x[1] || 0, x[2] || 0, (x.length > 3 ? x[3] : 1)];
    // default w = 1 for positions
    return [x || 0, y || 0, z || 0, (w === undefined ? 1 : w)];
  }

  // --- Matrices (column-major, OpenGL style) ---
  function mat2(){
    var m = [
      [1,0],
      [0,1]
    ];
    if (arguments.length === 1 && _isArray(arguments[0])) return arguments[0];
    if (arguments.length === 4) {
      // a b
      // c d
      var a=arguments[0], b=arguments[1], c=arguments[2], d=arguments[3];
      m = [[a,c],[b,d]];
    }
    return m;
  }

  function mat3(){
    var m = [
      [1,0,0],
      [0,1,0],
      [0,0,1]
    ];
    if (arguments.length === 1 && _isArray(arguments[0])) return arguments[0];
    return m;
  }

  function mat4(){
    var m = [
      [1,0,0,0],
      [0,1,0,0],
      [0,0,1,0],
      [0,0,0,1]
    ];
    if (arguments.length === 1 && _isArray(arguments[0])) return arguments[0];
    return m;
  }

  function radians(deg){
    return deg * Math.PI / 180.0;
  }

  // --- Basic ops ---
  function add(u,v){
    if (_isArray(u[0])) {
      // matrix add
      return u.map(function(col, i){
        return col.map(function(val, j){ return val + v[i][j]; });
      });
    }
    return u.map(function(val,i){ return val + v[i]; });
  }

  function subtract(u,v){
    if (_isArray(u[0])) {
      return u.map(function(col, i){
        return col.map(function(val, j){ return val - v[i][j]; });
      });
    }
    return u.map(function(val,i){ return val - v[i]; });
  }

  function dot(u,v){
    var s=0;
    for (var i=0;i<u.length;i++) s += u[i]*v[i];
    return s;
  }

  function cross(u,v){
    // vec3 cross
    return [
      u[1]*v[2]-u[2]*v[1],
      u[2]*v[0]-u[0]*v[2],
      u[0]*v[1]-u[1]*v[0]
    ];
  }

  function length(u){
    return Math.sqrt(dot(u,u));
  }

  function normalize(u, excludeLast){
    var v = u.slice();
    var n = excludeLast ? v.length-1 : v.length;
    var len = 0;
    for (var i=0;i<n;i++) len += v[i]*v[i];
    len = Math.sqrt(len);
    if (len === 0) return v;
    for (var j=0;j<n;j++) v[j] /= len;
    return v;
  }

  function mix(u,v,s){
    return u.map(function(val,i){ return (1-s)*val + s*v[i]; });
  }

  function mult(a,b){
    // component-wise vector * vector OR matrix * matrix OR matrix * vector
    if (!_isArray(a[0])) {
      if (_isArray(b[0])) {
        throw new Error('mult: vector * matrix is not supported');
      }
      if (a.length !== b.length) {
        throw new Error('mult: vectors are not the same dimension');
      }
      return a.map(function(val, i){ return val * b[i]; });
    }

    if (_isArray(a[0])) {
      if (_isArray(b[0])) {
        // mat * mat
        var result = [];
        for (var i=0;i<a.length;i++) {
          result[i] = [];
          for (var j=0;j<a[i].length;j++) {
            var sum = 0;
            for (var k=0;k<a.length;k++) {
              // column-major: a[k][j] is row j, col k
              sum += a[k][j] * b[i][k];
            }
            result[i][j] = sum;
          }
        }
        return result;
      } else {
        // mat * vec
        var out = new Array(b.length).fill(0);
        for (var col=0; col<a.length; col++) {
          for (var row=0; row<a[col].length; row++) {
            out[row] += a[col][row] * b[col];
          }
        }
        return out;
      }
    }
    throw new Error('mult: unsupported operands');
  }

  // --- Transforms ---
  function translate(x,y,z){
    if (_isArray(x)) { y=x[1]; z=x[2]; x=x[0]; }
    var m = mat4();
    m[3][0] = x;
    m[3][1] = y;
    m[3][2] = z;
    return m;
  }

  function scalem(x,y,z){
    if (_isArray(x)) { y=x[1]; z=x[2]; x=x[0]; }
    var m = mat4();
    m[0][0]=x; m[1][1]=y; m[2][2]=z;
    return m;
  }

  function rotate(angle, axis){
    var a = normalize(axis.slice(0,3));
    var x=a[0], y=a[1], z=a[2];
    var c = Math.cos(radians(angle));
    var s = Math.sin(radians(angle));
    var omc = 1.0 - c;

    // column-major 4x4
    var m = mat4();
    m[0][0] = x*x*omc + c;
    m[0][1] = y*x*omc + z*s;
    m[0][2] = z*x*omc - y*s;

    m[1][0] = x*y*omc - z*s;
    m[1][1] = y*y*omc + c;
    m[1][2] = z*y*omc + x*s;

    m[2][0] = x*z*omc + y*s;
    m[2][1] = y*z*omc - x*s;
    m[2][2] = z*z*omc + c;

    return m;
  }

  function rotateX(angle){ return rotate(angle, [1,0,0]); }
  function rotateY(angle){ return rotate(angle, [0,1,0]); }
  function rotateZ(angle){ return rotate(angle, [0,0,1]); }

  // --- Projections / camera ---
  function ortho(left, right, bottom, top, near, far){
    var m = mat4();
    m[0][0] = 2/(right-left);
    m[1][1] = 2/(top-bottom);
    m[2][2] = -2/(far-near);
    m[3][0] = -(right+left)/(right-left);
    m[3][1] = -(top+bottom)/(top-bottom);
    m[3][2] = -(far+near)/(far-near);
    return m;
  }

  function perspective(fovy, aspect, near, far){
    var f = 1.0 / Math.tan(radians(fovy)/2);
    var d = far - near;
    var m = [
      [f/aspect, 0, 0, 0],
      [0, f, 0, 0],
      [0, 0, -(far+near)/d, -1],
      [0, 0, -2*far*near/d, 0]
    ];
    return m;
  }

  function lookAt(eye, at, up){
    var v = normalize(subtract(at, eye));       // forward
    var n = normalize(cross(v, up));            // right
    var u = normalize(cross(n, v));             // true up

    // Build rotation (column-major)
    var m = mat4();
    m[0][0]=n[0]; m[0][1]=u[0]; m[0][2]=-v[0];
    m[1][0]=n[1]; m[1][1]=u[1]; m[1][2]=-v[1];
    m[2][0]=n[2]; m[2][1]=u[2]; m[2][2]=-v[2];

    var t = translate(-eye[0], -eye[1], -eye[2]);
    return mult(t, m);
  }

  // --- Flatten (to Float32Array) ---
  function flatten(v){
    // Accept: vector, array of vectors, matrix (column-major array-of-columns)
    var n = [];

    if (!_isArray(v)) {
      return new Float32Array([]);
    }

    if (_isArray(v[0]) && typeof v[0][0] === 'number') {
      // matrix (array of columns) or array of vectors
      for (var i=0;i<v.length;i++) {
        for (var j=0;j<v[i].length;j++) {
          n.push(v[i][j]);
        }
      }
    } else {
      for (var k=0;k<v.length;k++) n.push(v[k]);
    }

    return new Float32Array(n);
  }

  // Expose to global (Angel-style)
  global.vec2 = global.vec2 || vec2;
  global.vec3 = global.vec3 || vec3;
  global.vec4 = global.vec4 || vec4;
  global.mat2 = global.mat2 || mat2;
  global.mat3 = global.mat3 || mat3;
  global.mat4 = global.mat4 || mat4;
  global.radians = global.radians || radians;
  global.flatten = global.flatten || flatten;
  global.add = global.add || add;
  global.subtract = global.subtract || subtract;
  global.mult = global.mult || mult;
  global.dot = global.dot || dot;
  global.cross = global.cross || cross;
  global.normalize = global.normalize || normalize;
  global.length = global.length || length;
  global.mix = global.mix || mix;
  global.translate = global.translate || translate;
  global.scalem = global.scalem || scalem;
  global.rotate = global.rotate || rotate;
  global.rotateX = global.rotateX || rotateX;
  global.rotateY = global.rotateY || rotateY;
  global.rotateZ = global.rotateZ || rotateZ;
  global.ortho = global.ortho || ortho;
  global.perspective = global.perspective || perspective;
  global.lookAt = global.lookAt || lookAt;

})(typeof window !== 'undefined' ? window : this);
