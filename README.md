# Amer Karim · Implicit Differentiation

The slope of a curve given by an equation in `x` and `y` together, its tangent and normal at a point, and a numerical slope along the same curve to check the answer. In Arabic.

**Live:** https://amerkarimhamdy.github.io/Amer-Karim-Implicit-Differentiation/

## What it does

1. **Any conic, at a point on it.** `A x² + B x y + C y² + D x + E y + F = 0` at a point the page first checks really lies on the curve. The slope comes from `dy/dx = -(∂F/∂x)/(∂F/∂y)`, and the tangent and the normal come with it. The circle `x² + y² = 25` at (3, 4) has slope -3/4, tangent `y = -0.75x + 6.25` and normal slope 4/3.
2. **The steps.** The two partial derivatives are printed separately, so the division is visible rather than asserted.
3. **A vertical tangent.** Where `∂F/∂y` is zero the page says the tangent is vertical and gives `x = x₀` instead of a huge slope. The end of the horizontal axis of an ellipse is exactly that case.
4. **Three presets.** A circle, a parabola and a rectangular hyperbola, each one button.

The slope is checked against a numerical slope taken from two nearby points on the same branch of the curve, and the difference is printed.

Refused in Arabic: a point that is not on the curve (with the value the equation takes there), a point where both partial derivatives vanish, an equation with no second degree term, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Implicit.analysis(1, 0, 1, 0, 0, -25, 3, 4).slope   // -0.75
Implicit.analysis(0, 1, 0, 0, 0, -6, 2, 3).slope    // -1.5
Implicit.value(1, 0, 1, 0, 0, -25, 3, 4)            // 0
```

## Tests

```bash
npm test
```

The 14 tests cover the circle at (3, 4) with its tangent and normal, the numerical slope agreeing on a circle and on a parabola, the vertical tangent at the end of an ellipse axis, the horizontal tangent with its vertical normal, the hyperbola from the `xy` term, a point off the curve, a singular point, an equation with no second degree term, non-numeric input, the curve value being exactly zero on the curve, the branch solve where the curve has no point, the library in a bare `vm` context, no duplicate id, and the page loading that same library without differentiating anything itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
