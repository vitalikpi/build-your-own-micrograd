# Stage 02: Derivatives of a function with multiple inputs

**Watch:** 14:12 – 19:09 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=852s
(derivative of a function with multiple inputs)

## Task

In `solution/micrograd/numeric.py` implement:

```python
def partials(f, *xs, h=0.0001):
    """List of partial derivatives of f(*xs), one per input.
    partials(lambda a, b, c: a*b + c, 2.0, -3.0, 10.0) -> approx [-3.0, 2.0, 1.0]"""
```

Here `f` takes **several** inputs: `f(a, b, c)`. A partial derivative answers "if I nudge
*one* input by `h` and keep the others fixed, how much does the output change?" Do that once
per input, using the same forward difference as `derivative`.

For the video's example `d = a*b + c` at `a=2, b=-3, c=10` (so `d = 4`):

| nudge | new d | slope |
|---|---|---|
| `a` → 2.0001 | 3.9997 | -3 |
| `b` → -2.9999 | 4.0002 | 2 |
| `c` → 10.0001 | 4.0001 | 1 |

## Python you'll need
- In `def partials(f, *xs, h=...)`, `xs` collects all the inputs into a **tuple**:
  `partials(f, 2.0, -3.0, 10.0)` gives `xs == (2.0, -3.0, 10.0)`. Because of `*xs`, `h`
  can only be passed by name.
- Tuples can't be changed. To nudge one input, copy into a list first: `bumped = list(xs)`.
- `f(*bumped)` unpacks the list back into separate arguments: `f(2.0001, -3.0, 10.0)`.
- `derivative` from stage 01 calls `f` with **one** argument, so you can't pass this
  multi-input `f` to it directly.

## Checks
- `a*b + c` partials at (2, -3, 10)
- forward-difference formula with a custom `h`
- random two-input polynomials

## Why
This list of slopes is exactly what backprop computes. Later, `d.backward()` fills in
`a.grad = -3`, `b.grad = 2` and `c.grad = 1` without any nudging.
