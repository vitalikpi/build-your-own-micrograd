# Stage 08: The bug when a node is used more than once

**Watch:** 1:22:28 – 1:27:05 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=4948s
(fixing a backprop bug when one node is used multiple times)

## Task

`b = a + a; b.backward()` should give `a.grad == 2`. If you wrote `self.grad = ...` in your
`_backward` closures, the second contribution overwrites the first. Gradients from every
path must **accumulate** (multivariable chain rule).

## Checks
- `a + a`, `a * a`
- the video's `d = a*b; e = a+b; f = d*e`
- random graphs where nodes feed several ops (including both inputs of the same op),
  compared node by node with the reference

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 1:23:15
reveal: 1:23:24
q: b = a + a, with a = 3. What should db/da be?
- 2 (correct)
- 1
- 6
why: b = 2a, so the derivative is 2: one for each use of a.
```

```quiz
at: 1:23:32
reveal: 1:24:06
q: With the current code, b.backward() leaves a.grad at 1. Why?
- self and other are the same object, and the second assignment overwrites the first (correct)
- + nodes don't support backward yet
- The topological sort skips a
why: self.grad = … then other.grad = … sets the same attribute twice. It should add.
```

```quiz
at: 1:25:19
reveal: 1:25:37
q: What's the fix?
- Accumulate with += in every _backward (correct)
- Call backward() twice
- Copy a before using it twice
why: The multivariable chain rule says contributions from different paths add up. Grads start at 0, so += is safe.
```
