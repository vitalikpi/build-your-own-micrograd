# Stage 05: A neuron, tanh, and backprop through it by hand

**Watch:** 52:52 – 1:09:02 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=3172s
(manual backpropagation example #2: a neuron)

## Task

### Part 1: `tanh` in the engine
Add `Value.tanh()` to `solution/micrograd/engine.py`. For now it's forward only: the result's
`.data` is `tanh(self.data)`, `_prev` is `{self}`, and `_op` is `'tanh'`.

### Part 2: backprop through a neuron by hand
```graph
x1 = 1.5      # inputs
x2 = -1.0
w1 = -0.8     # weights
w2 = 0.6
b  = 0.9      # bias
x1w1 = x1 * w1
x2w2 = x2 * w2
x1w1x2w2 = x1w1 + x2w2
n = x1w1x2w2 + b
o = n.tanh()
```
Fill `solution/answers/neuron.py` with `do/dnode` for every node. You may use `math.tanh` and
arithmetic, but not your engine. The key step is the local derivative of tanh:
`d/dn tanh(n) = 1 - tanh(n)**2`.

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 57:05
reveal: 57:20
q: Why can't Value compute tanh yet, using only + and *?
- tanh needs exponentiation (correct)
- tanh needs division by zero
- tanh only works on numpy arrays
why: tanh(x) = (e²ˣ − 1)/(e²ˣ + 1). Karpathy implements tanh as one operation instead of adding exp now.
```

```quiz
at: 1:03:12
reveal: 1:03:51
q: o = tanh(n). What's do/dn, written using o?
- 1 − o² (correct)
- o
- 1 − o
why: d/dx tanh(x) = 1 − tanh²(x), and tanh(n) is just o, which you already computed.
```

```quiz
at: 1:06:28
reveal: 1:07:09
q: x2 = 0 and w2 = 1 feed a * node whose gradient is 0.5. What's w2.grad?
- 0 (correct)
- 0.5
- 1
why: w2's gradient is x2 · 0.5, and x2 is 0. Wiggling w2 can't change anything while it's multiplied by 0.
```
