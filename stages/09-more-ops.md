# Stage 09: More operations

**Watch:** 1:27:05 – 1:43:55 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=5225s
(breaking up a tanh, exercising with more operations; then the same thing in PyTorch)

## Task

Extend `Value` so all of these work, with correct gradients:

| expression | how (one option) |
|---|---|
| `a + 2`, `2 + a`, `a * 2`, `2 * a` | wrap non-Values in `Value(...)`; `__radd__`, `__rmul__` |
| `a.exp()` | new op, local derivative `out.data` |
| `a ** 3`, `a ** -1` (int/float exponent only) | new op, local derivative `k * a**(k-1)` |
| `a / b`, `a / 2`, `2 / a` | `a * b**-1`; `__truediv__`, `__rtruediv__` |
| `-a`, `a - b`, `a - 1`, `1 - a` | `a * -1`; `__neg__`, `__sub__`, `__rsub__` |

After this, `tanh` built from pieces, `(e - 1) / (e + 1)` with `e = (2*x).exp()`, must give the
same gradients as your `x.tanh()`.

PyTorch isn't required. The grader compares you against the reference implementation, which plays the role PyTorch plays in the video.

## Checks
- each operator and reflected operator, value and gradient
- tanh-from-exp vs `tanh()`
- random graphs using every op, with node reuse, compared against the reference
