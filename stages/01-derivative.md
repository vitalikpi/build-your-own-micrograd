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

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 11:44
reveal: 11:54
q: f(x) = 3x² − 4x + 5, and f(3) = 20. Nudge x from 3.0 to 3.001. What happens to f?
- It goes slightly above 20 (correct)
- It goes slightly below 20
- It stays exactly 20
why: Around x = 3 the parabola is rising, so a small step right moves f up. The slope there is 14.
```

```quiz
at: 12:30
reveal: 12:35
q: Why not make h as small as possible, like 1e-20, for a "more exact" derivative?
- Floating-point numbers run out of precision and the answer gets wrong (correct)
- Python rejects numbers that small
- A smaller h always gives a better answer
why: f(x+h) − f(x) becomes a difference of two almost-equal floats, and rounding error dominates.
```

```quiz
at: 13:17
reveal: 13:26
q: What's the sign of the slope at x = −3?
- Negative (correct)
- Positive
- Zero
why: On the left side of the parabola, moving right goes downhill. The slope is −22.
```
