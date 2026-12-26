# Stage 12: ReLU and the repo's `nn.py`

**Watch:** 2:14:03 – 2:21:10 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=8043s
(summary, then the walkthrough of the full micrograd code on GitHub)

Read along: https://github.com/karpathy/micrograd/blob/master/micrograd/nn.py

## Task

Bring your code up to the repo version, while staying compatible with stages 10–11:

1. `Value.relu()`: `max(0, x)`; local derivative `1 if out.data > 0 else 0`.
2. `class Module` with `parameters()` (returns `[]`) and `zero_grad()` (sets every
   parameter's grad to 0). `Neuron`, `Layer` and `MLP` inherit from it.
3. `Neuron(nin, nonlin=True, act='tanh')`. If `nonlin=False`, return the raw `sum(w*x) + b`.
   Otherwise apply `tanh` or `relu` depending on `act`.
4. `Layer(nin, nout, **kwargs)` passes kwargs to each Neuron.
5. `MLP(nin, nouts, act='tanh')`:
   - `act='tanh'` (default) is the video's MLP: tanh on every layer (stage 10 still passes)
   - `act='relu'` is the repo's MLP: ReLU on hidden layers, **linear** last layer
     (`nonlin = i != len(nouts) - 1`)

## Checks
- relu value and gradient, and random graphs with relu
- `Module` inheritance and `zero_grad()`
- `Neuron(..., nonlin=False)` is linear
- `MLP(..., act='relu')` with injected weights matches the reference, values and grads

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 2:17:19
reveal: 2:17:27
q: The real micrograd repo doesn't use tanh as its non-linearity. What does it use?
- ReLU (correct)
- Sigmoid
- None
why: Any of them work in an MLP. Karpathy used tanh in the lecture because its derivative is more interesting.
```

```quiz
at: 2:18:14
reveal: 2:18:36
q: Why does the repo add a Module parent class?
- To match PyTorch's nn.Module and share zero_grad() (correct)
- Python requires it for parameters()
- To make the network faster
why: Every layer type gets parameters() and zero_grad() from one place, just like in PyTorch.
```
