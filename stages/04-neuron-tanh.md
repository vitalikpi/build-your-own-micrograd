# Stage 04: A neuron, tanh, and backprop through it by hand

**Watch:** 52:52 – 1:09:02 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=3172s
(manual backpropagation example #2: a neuron)

## Task

### Part 1: `tanh` in the engine
Add `Value.tanh()` to `solution/micrograd/engine.py`. For now it's forward only: the result's
`.data` is `tanh(self.data)`, `_prev` is `{self}`, and `_op` is `'tanh'`.

### Part 2: backprop through a neuron by hand
```
x1 = 1.5     x2 = -1.0        # inputs
w1 = -0.8    w2 = 0.6         # weights
b  = 0.9                      # bias
x1w1 = x1 * w1
x2w2 = x2 * w2
x1w1x2w2 = x1w1 + x2w2
n = x1w1x2w2 + b
o = n.tanh()
```
Fill `solution/answers/stage04.py` with `do/dnode` for every node. You may use `math.tanh` and
arithmetic, but not your engine. The key step is the local derivative of tanh:
`d/dn tanh(n) = 1 - tanh(n)**2`.
