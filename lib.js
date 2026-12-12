(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Implicit = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function readCoefs(A, B, C, D, E, F) {
    num(A, 'A'); num(B, 'B'); num(C, 'C'); num(D, 'D'); num(E, 'E'); num(F, 'F');
    if (A === 0 && B === 0 && C === 0) {
      throw new Error('لازم يكون فيه حد من الدرجة التانية على الأقل، وإلا المنحنى يبقى خط مستقيم');
    }
  }

  // F(x, y) = A x^2 + B x y + C y^2 + D x + E y + F
  function value(A, B, C, D, E, F, x, y) {
    return A * x * x + B * x * y + C * y * y + D * x + E * y + F;
  }

  function onCurve(A, B, C, D, E, F, x, y) {
    var scale = 1 + Math.abs(A) * x * x + Math.abs(B) * Math.abs(x * y) + Math.abs(C) * y * y +
      Math.abs(D * x) + Math.abs(E * y) + Math.abs(F);
    var v = value(A, B, C, D, E, F, x, y);
    if (Math.abs(v) > 1e-7 * scale) {
      throw new Error('النقطة مش على المنحنى: قيمة المعادلة عندها ' + Number(v.toPrecision(4)) + ' مش صفر');
    }
    return v;
  }

  // the y on the same branch of the curve at a nearby x, for the numerical check
  function branchY(A, B, C, D, E, F, x, nearY) {
    var b = B * x + E, c = A * x * x + D * x + F;
    var y;
    if (C === 0) {
      if (b === 0) return null;
      y = -c / b;
    } else {
      var disc = b * b - 4 * C * c;
      if (disc < 0) return null;
      var s = Math.sqrt(disc);
      var y1 = (-b + s) / (2 * C), y2 = (-b - s) / (2 * C);
      y = Math.abs(y1 - nearY) <= Math.abs(y2 - nearY) ? y1 : y2;
    }
    return isFinite(y) ? y : null;
  }

  function analysis(A, B, C, D, E, F, x, y) {
    readCoefs(A, B, C, D, E, F);
    num(x, 'x'); num(y, 'y');
    var f = onCurve(A, B, C, D, E, F, x, y);
    var fx = 2 * A * x + B * y + D;
    var fy = B * x + 2 * C * y + E;
    if (fx === 0 && fy === 0) {
      throw new Error('عند النقطة دي المشتقتين الاتنين صفر، فالميل مش معرّف');
    }
    var out = { x: x, y: y, fx: fx, fy: fy, curveValue: f, vertical: fy === 0 };
    if (out.vertical) {
      out.slope = null;
      out.tangent = 'x = ' + x;
      out.normalSlope = 0;
      out.normal = 'y = ' + y;
    } else {
      out.slope = -fx / fy;
      out.tangentIntercept = y - out.slope * x;
      if (out.slope === 0) {
        out.normalSlope = null;
        out.normal = 'x = ' + x;
      } else {
        out.normalSlope = -1 / out.slope;
        out.normalIntercept = y - out.normalSlope * x;
        out.normal = 'y = ' + Number(out.normalSlope.toPrecision(8)) + ' x + ' + Number(out.normalIntercept.toPrecision(8));
      }
    }
    var h = Math.max(1e-6, Math.abs(x) * 1e-5);
    var ym = branchY(A, B, C, D, E, F, x - h, y);
    var yp = branchY(A, B, C, D, E, F, x + h, y);
    if (ym !== null && yp !== null && !out.vertical) {
      out.numericSlope = (yp - ym) / (2 * h);
      out.diff = Math.abs(out.numericSlope - out.slope);
    } else {
      out.numericSlope = null;
      out.diff = null;
    }
    return out;
  }

  return { value: value, analysis: analysis, branchY: branchY };
}));
