# Stage 07: The bug when a node is used more than once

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
