# Stage 10: Neuron, Layer, MLP

**Watch:** 1:43:55 – 2:01:12 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=6235s
(building out a neural net library (multi-layer perceptron) in micrograd, creating a tiny dataset and its loss, collecting all of the parameters of the neural net)

## Task

⚠️ This stage doesn't require the loss function implementation. You'll do it in the next stage.

In `solution/micrograd/nn.py`:

```python
class Neuron:
    def __init__(self, nin):
        pass # nin weights + 1 bias, each Value(random.uniform(-1, 1))
    def __call__(self, x):
        pass # tanh(sum(wi*xi) + b); x is a list of floats or Values
    def parameters(self):
        pass # self.w + [self.b]     <- order matters

class Layer:
    def __init__(self, nin, nout):
        pass
    def __call__(self, x):
        pass # list of outputs; a single Value if nout == 1
    def parameters(self):
        pass # neuron by neuron, in order

class MLP:
    def __init__(self, nin, nouts):
        pass # MLP(3, [4, 4, 1])
    def __call__(self, x):
        pass
    def parameters(self):
        pass # Flat list of all parameters. Layer by layer, in order
```

## Checks
- parameter counts (`MLP(3, [4, 4, 1])` has 41)
- initial weights in [-1, 1]
- with injected weights: forward values and gradients of every parameter match the reference
