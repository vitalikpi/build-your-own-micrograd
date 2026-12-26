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

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 1:17:43
reveal: 1:18:06
q: When is it safe to call a node's _backward()?
- After every node that uses it has called its own _backward() (correct)
- As soon as the node is created
- After all leaves are processed
why: A node's gradient is complete only when every path from the output has deposited into it.
```

```quiz
at: 1:20:33
reveal: 1:20:49
q: The topological sort lists the output o last. In what order do you call _backward()?
- In reverse: from o back to the leaves (correct)
- In list order: from the leaves to o
- Any order, as long as every node is called
why: Gradients flow from the output backwards, so start at the end of the list.
```
