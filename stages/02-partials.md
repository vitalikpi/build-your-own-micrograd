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

Here `f` takes **several** inputs: `f(a, b, c)`. A **partial derivative** answers "if I nudge
*one* input by `h` and keep the others fixed, how much does the output change?" It's
"partial" because it looks at one direction of change at a time, and it's written `∂d/∂a`.
`partials` returns one per input, using the same forward difference as `derivative`.

## What `xs` is: one point, not many

`xs` is **one set of arguments for a single call** of `f`, the point you're asking about.
It is not a grid of points for drawing the surface.

```python
derivative(f, 3.0)               # f has 1 input  → the point is 1 number:  x = 3.0
partials(f, 2.0, -3.0, 10.0)     # f has 3 inputs → the point is 3 numbers: a=2.0, b=-3.0, c=10.0
```

```
xs = (2.0, -3.0, 10.0)
       ↑     ↑     ↑
       a     b     c        ← f(*xs) is f(2.0, -3.0, 10.0)
```

So each item of `xs` is a single number (you can't loop *inside* it). What you loop over is
**which position to nudge**, `i = 0, 1, 2`:

```
f(*xs)                 = f(2.0,    -3.0,    10.0)    = 4         ← the un-nudged value
i = 0, nudge a:          f(2.0001, -3.0,    10.0)    = 3.9997    → slope (3.9997 - 4) / h = -3
i = 1, nudge b:          f(2.0,    -2.9999, 10.0)    = 4.0002    → slope  2
i = 2, nudge c:          f(2.0,    -3.0,    10.0001) = 4.0001    → slope  1
```

## The result is a vector: the gradient

The slopes together, `[-3, 2, 1]`, form a vector with one entry per input: the slope of `f`
along each input's direction at that point. This vector is called the **gradient**. Here it
says:

- move along `a` and the output drops 3× as fast as you move
- move along `b` and it rises 2×
- move along `c` and it rises 1×

## Python you'll need
- In `def partials(f, *xs, h=...)`, `*xs` collects all the inputs into a **tuple**:
  `partials(f, 2.0, -3.0, 10.0)` gives `xs == (2.0, -3.0, 10.0)`. Because of `*xs`, `h`
  can only be passed by name.
- Tuples can't be changed. To nudge one input, copy into a list first: `bumped = list(xs)`,
  then `bumped[i] += h`. Make a fresh copy for each `i`, so every nudge starts from the
  same point.
- `f(*bumped)` unpacks the list back into separate arguments: `f(2.0001, -3.0, 10.0)`.
- `derivative` from stage 01 calls `f` with **one** argument, so you can't pass this
  multi-input `f` to it directly.

## Checks
- `a*b + c` partials at (2, -3, 10)
- forward-difference formula with a custom `h`
- random two-input polynomials

## Why
The gradient tells you, for each input, which way to move it to make the output go up or
down, and how strongly that input matters. If you wanted `d` smaller here, you'd increase `a`
(slope -3, and it matters most) and decrease `b` and `c`.

That's the whole idea the course builds on. A neural network is a function with many inputs
you can adjust, and learning means nudging each one in the direction that makes the error
smaller. Nudging every input one at a time, as you do here, works but gets slow when there
are thousands of them. The rest of the video builds a faster way to get the same numbers, and
`partials` is how you can check that it's right.

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 16:33
reveal: 16:51
q: d = a·b + c with a = 2, b = −3, c = 10. Bump a up a little. Does d go up or down?
- Down (correct)
- Up
- It doesn't change
why: a is multiplied by b = −3, so a bigger a adds a more negative number. ∂d/∂a = b = −3.
```

```quiz
at: 18:13
reveal: 18:22
q: Same d = a·b + c. What's ∂d/∂b?
- 2, the value of a (correct)
- −3, the value of b
- 1
why: For a product, the derivative with respect to one factor is the other factor.
```

```quiz
at: 18:38
reveal: 18:53
q: And ∂d/∂c?
- 1 (correct)
- 10, the value of c
- 0
why: c is simply added, so d changes by exactly as much as c does.
```
