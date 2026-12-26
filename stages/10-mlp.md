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

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 1:48:02
reveal: 1:48:09
q: In a layer, what does each neuron receive?
- All of the layer's inputs (correct)
- One input each
- The previous neuron's output
why: Each neuron is fully connected to the input. That's why Neuron(nin) has nin weights.
```

```quiz
at: 1:53:45
reveal: 1:53:55
q: Why square (prediction − target) in the loss?
- To discard the sign, so misses in either direction count as error (correct)
- To make the loss smaller
- Because tanh needs it
why: Positive and negative errors would otherwise cancel out. The absolute value would also work.
```

```quiz
at: 1:57:30
reveal: 1:57:46
q: After loss.backward(), the input data has gradients too. Will training change the inputs?
- No, the data is fixed; only weights and biases get updated (correct)
- Yes, every node with a gradient is updated
- Only the targets ys
why: That's exactly why parameters() exists: it lists the values we're allowed to change.
```

```quiz
at: 2:00:55
reveal: 2:01:02
q: How many parameters does MLP(3, [4, 4, 1]) have?
- 41 (correct)
- 9
- 36
why: (3+1)·4 + (4+1)·4 + (4+1)·1 = 16 + 20 + 5.
```
