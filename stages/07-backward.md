# Stage 07: `backward()` for a whole graph

**Watch:** 1:17:32 – 1:22:28 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=4652s
(implementing the backward function for a whole expression graph)

## Task

Add `Value.backward()`:
1. Build a topological ordering of every node the output depends on (via `_prev`).
2. Set `self.grad = 1`.
3. Call `_backward()` on every node in reverse topological order.

## Checks
- the video's neuron, through `o.backward()` alone
- random **tree-shaped** graphs of `+`, `*`, `tanh`. Your grads for every node are compared
  with Karpathy's reference implementation, and a finite-difference estimate is shown on failure.
- a deep chain (~200 nodes)

No node is used twice here; that's next stage's bug.
