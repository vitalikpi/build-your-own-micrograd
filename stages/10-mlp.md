# Stage 10: Neuron, Layer, MLP

**Watch:** 1:43:55 – 1:51:04 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=6235s
(building out a neural net library (multi-layer perceptron) in micrograd)
and 1:57:56 – 2:01:12 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=7076s
(collecting all of the parameters of the neural net)

## Task

In `solution/micrograd/nn.py`:

```python
class Neuron:
    def __init__(self, nin): ...       # nin weights + 1 bias, each Value(random.uniform(-1, 1))
    def __call__(self, x): ...         # tanh(sum(wi*xi) + b); x is a list of floats or Values
    def parameters(self): ...          # self.w + [self.b]     <- order matters

class Layer:
    def __init__(self, nin, nout): ...
    def __call__(self, x): ...         # list of outputs; a single Value if nout == 1
    def parameters(self): ...          # neuron by neuron, in order

class MLP:
    def __init__(self, nin, nouts): ...   # MLP(3, [4, 4, 1])
    def __call__(self, x): ...
    def parameters(self): ...             # layer by layer, in order
```

The tests overwrite your random weights through `parameters()` so that your network and the
reference network compute exactly the same thing. That only works if the order is
**weights then bias, per neuron → neurons in order → layers in order**, as in the video.

## Checks
- parameter counts (`MLP(3, [4, 4, 1])` has 41)
- initial weights in [-1, 1]
- with injected weights: forward values and gradients of every parameter match the reference
