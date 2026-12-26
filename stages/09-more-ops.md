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

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 1:29:15
reveal: 1:29:22
q: a * 2 works now. Does 2 * a?
- No, not until Value has __rmul__ (correct)
- Yes, multiplication is commutative
- Only if a.data is an int
why: Python first tries int.__mul__(2, a), which fails. Then it falls back to a.__rmul__(2).
```

```quiz
at: 1:31:00
reveal: 1:31:25
q: out = a.exp(). What's the local derivative in its _backward?
- out.data, since d/dx eˣ = eˣ (correct)
- a.data
- 1
why: eˣ is its own derivative, and the forward pass already computed it.
```

```quiz
at: 1:34:17
reveal: 1:35:31
q: out = a ** n, with n a plain number. What does _backward add to a.grad?
- n · a.data**(n−1) · out.grad (correct)
- n · out.data**(n−1) · out.grad
- a.data**n · out.grad
why: The power rule uses the input x, not the output xⁿ. Mixing them up is an easy bug.
```

```quiz
at: 1:37:24
reveal: 1:37:41
q: You rebuild tanh out of exp, −, + and /. Do the gradients on w1, x1, w2 and x2 change?
- No, they're identical (correct)
- Yes, because the graph is longer
- Only the output value changes
why: The two graphs compute the same function, so the derivatives must match.
```
