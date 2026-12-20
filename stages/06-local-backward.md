# Stage 06: A `_backward` for each operation

**Watch:** 1:09:02 – 1:17:32 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=4142s
(implementing the backward function for each operation)

## Task

Each `Value` gets a `._backward` closure. Calling it pushes `out.grad` into the children's
`.grad` using the local derivative of the op (chain rule):

- leaf: `_backward` does nothing (default `lambda: None`)
- `out = a + b`: `a.grad`, `b.grad` ← `1.0 * out.grad`
- `out = a * b`: `a.grad` ← `b.data * out.grad`, `b.grad` ← `a.data * out.grad`
- `out = a.tanh()`: `a.grad` ← `(1 - out.data**2) * out.grad`

Don't write `backward()` for the whole graph yet. The tests set `out.grad` themselves and
call `out._backward()` one node at a time, in the order Karpathy uses in the video.

## Checks
- each op's `_backward` with a few random `out.grad` values
- the neuron from the video, backpropagated by calling `_backward` node by node
