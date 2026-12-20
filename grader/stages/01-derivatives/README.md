# Stage 01: Numerical derivatives

**Watch:** 0:00 – 19:09 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=0s
(intro, micrograd overview, derivative of a function with one input, then with multiple inputs)

## Task

In `solution/micrograd/numeric.py` implement:

```python
def derivative(f, x, h=0.0001):
    """Slope of f at x, estimated as in the video: (f(x + h) - f(x)) / h"""

def partials(f, *xs, h=0.0001):
    """List of partial derivatives of f(*xs), one per argument, same forward-difference rule.
    partials(lambda a, b, c: a*b + c, 2.0, -3.0, 10.0) -> approx [-3.0, 2.0, 1.0]"""
```

Use the forward difference exactly as Karpathy does (not the central difference). The
tests call it with large `h` values and check the exact result, so they can tell.

## Checks
- `f(x) = 3x² - 4x + 5`: slope ≈ 14 at x=3, ≈ -22 at x=-3, ≈ 0 at x=2/3
- forward-difference formula with a custom `h`
- `d = a*b + c` partials at (2, -3, 10), plus random polynomials

## Why
You'll use these later as a sanity check: a gradient computed by backprop should match a
slope computed by nudging the input.
