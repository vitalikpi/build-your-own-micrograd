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

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 32:20
reveal: 32:35
q: What's dL/dL?
- 1 (correct)
- 0
- −8, the value of L
why: Nudge L by h and L changes by exactly h. This is the starting point of every backward pass.
```

```quiz
at: 34:54
reveal: 35:01
q: L = d · f with d = 4 and f = −2. What's dL/dd?
- −2, the value of f (correct)
- 4, the value of d
- 1
why: A product's derivative with respect to one input is the other input.
```

```quiz
at: 44:21
reveal: 45:22
q: d = c + e, and dL/dd = −2. What's dL/dc?
- −2 (correct)
- 1
- 10, the value of c
why: The chain rule: dL/dc = dL/dd · dd/dc = −2 · 1. A + node passes the gradient through unchanged.
```

```quiz
at: 47:56
reveal: 49:28
q: e = a · b with a = 2, b = −3, and dL/de = −2. What's dL/da?
- 6 (correct)
- −2
- −3
why: dL/de · de/da = −2 · b = −2 · −3 = 6.
```

```quiz
at: 51:52
reveal: 52:32
q: Nudge every leaf a small step in the direction of its gradient and redo the forward pass. What happens to L = −8?
- It goes up, becoming less negative (correct)
- It goes down
- It stays −8
why: The gradient points in the direction that increases L. This is one optimization step, in reverse.
```
