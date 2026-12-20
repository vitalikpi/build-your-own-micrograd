# Stage 04: Backpropagation by hand

**Watch:** 32:10 – 52:52 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=1930s
(manual backpropagation example #1, then a preview of a single optimization step)

## Task

This one is pen and paper, in the Project Euler spirit. Take this expression (it has the
same shape as the video's, with different numbers):

```
a = 1.5
b = -4.0
c = 10.0
f = -2.0
e = a * b
d = e + c
L = d * f
```

1. Backpropagate by hand, using the chain rule, to get `dL/dx` for every node.
2. Then do one optimization step as in the video: nudge every **leaf** (`a`, `b`, `c`,
   `f`) by `0.01 * its grad`, recompute the forward pass, and write down the new `L`.

Put your answers in `solution/answers/manual_backprop.py`. You may type arithmetic expressions
(`-2.0 * 1.5`), but don't run your engine or a numerical derivative to get them. The
point is to do the chain rule yourself.

If a check fails, the grader says which answer is wrong but not what the right value is.
