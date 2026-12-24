# Stage 04: Backpropagation by hand

**Watch:** 32:10 – 52:52 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=1930s
(manual backpropagation example #1, then a preview of a single optimization step)

## Task

This one is pen and paper. Take this expression (it has the
same shape as the video's, with different numbers):

```graph
a = 1.5
b = -4.0
c = 10.0
f = -2.0
e = a * b
d = e + c
L = d * f
```

1. Backpropagate by hand, using the chain rule, to get `dL/dx` for every node.
   `grads['x']` is dL/dx: how much `L` changes if you nudge `x` and keep everything else
   fixed. It's the `.grad` Karpathy writes on each node in the video.
2. Then do one optimization step as in the video: nudge every **leaf** (`a`, `b`, `c`,
   `f`) by `0.01 * its grad`, recompute the forward pass, and write down the new `L`.

Put your answers in `solution/answers/manual_backprop.py`. You may type arithmetic expressions
(`-2.0 * 1.5`), but don't run your engine or a numerical derivative to get them. The
point is to do the chain rule yourself.

If a check fails, the grader says which answer is wrong but not what the right value is.

## The order of work

1. **Forward pass:** compute `e`, `d` and `L` from the leaves. The backward pass needs these
   values, not just `L`.
2. **Backward pass:** start from `grads['L']` and work back towards the leaves, filling in
   `grads`.
3. **Step:** nudge each leaf by `0.01 * its grad`.
4. **Forward pass again** with the nudged leaves. The new `L` is `L_after_step`.

## How gradients pass through `+` and `*`

For `out = x + y`, a `+` passes the gradient through unchanged:
`dL/dx = dL/dout` and `dL/dy = dL/dout`.

For `out = x * y`, a `*` multiplies it by the *other* input:
`dL/dx = dL/dout * y` and `dL/dy = dL/dout * x`.

Always use the gradient of the node directly above, the one this node feeds into.

## Checking your step

Moving every leaf in the direction of its gradient should push `L` up, so `L_after_step`
should come out a little higher than `L` before the step. If it went down, look for a wrong
sign in `grads`.
