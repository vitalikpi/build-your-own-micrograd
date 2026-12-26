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

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 1:11:18
reveal: 1:11:35
q: In __add__'s _backward, what goes into self.grad?
- 1.0 · out.grad (correct)
- out.data
- other.data · out.grad
why: The local derivative of + is 1, times the gradient flowing in from above.
```

```quiz
at: 1:12:21
reveal: 1:12:39
q: In __mul__'s _backward, what goes into self.grad?
- other.data · out.grad (correct)
- self.data · out.grad
- 1.0 · out.grad
why: For a product, the local derivative with respect to one input is the other input.
```

```quiz
at: 1:14:22
reveal: 1:14:46
q: You build the neuron and call o._backward() first. Nothing changes. Why?
- o.grad is still 0, so it pushes 0 downward (correct)
- tanh has no _backward
- _backward must be called on the leaves first
why: Every chain-rule step multiplies by out.grad. The output needs o.grad = 1.0 as the base case.
```
