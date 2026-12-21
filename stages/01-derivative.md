# Stage 01: Derivative of a function with one input

**Watch:** 0:00 – 14:12 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=0s
(intro, micrograd overview, derivative of a simple function with one input)

## Task

In `solution/micrograd/numeric.py` implement:

```python
def derivative(f, x, h=0.0001):
    """Slope of f at x, estimated as in the video: (f(x + h) - f(x)) / h"""
```

`f` takes a single number. Use the forward difference exactly as Karpathy does (not the
central difference). The tests call it with a large `h` and check the exact result, so they
can tell.

## Checks
- `f(x) = 3x² - 4x + 5`: slope ≈ 14 at x=3, ≈ -22 at x=-3, ≈ 0 at x=2/3
- forward-difference formula with a custom `h`
- random quadratics

## Why
The slope tells you which way to move `x` to make `f(x)` go up or down, and how fast it
changes. Everything later in the course is about getting these slopes, for much bigger
functions. Nudging the input and measuring is the simplest way to get one, and you'll use it
to check the faster method you build later.
