# Reference implementation: Andrej Karpathy's micrograd nn.py (MIT, see LICENSE).
# Extended with an `act` switch so one class covers both the video's MLP (tanh everywhere)
# and the repo's MLP (ReLU hidden layers, linear output).
import random
from .engine import Value

class Module:

    def zero_grad(self):
        for p in self.parameters():
            p.grad = 0

    def parameters(self):
        return []

class Neuron(Module):

    def __init__(self, nin, nonlin=True, act='tanh'):
        self.w = [Value(random.uniform(-1,1)) for _ in range(nin)]
        self.b = Value(random.uniform(-1,1))
        self.nonlin = nonlin
        self.act = act

    def __call__(self, x):
        act = sum((wi*xi for wi,xi in zip(self.w, x)), self.b)
        if not self.nonlin:
            return act
        return act.tanh() if self.act == 'tanh' else act.relu()

    def parameters(self):
        return self.w + [self.b]

class Layer(Module):

    def __init__(self, nin, nout, **kwargs):
        self.neurons = [Neuron(nin, **kwargs) for _ in range(nout)]

    def __call__(self, x):
        out = [n(x) for n in self.neurons]
        return out[0] if len(out) == 1 else out

    def parameters(self):
        return [p for n in self.neurons for p in n.parameters()]

class MLP(Module):

    def __init__(self, nin, nouts, act='tanh'):
        sz = [nin] + nouts
        # act='tanh': the video's MLP, tanh on every layer.
        # act='relu': the repo's MLP, ReLU hidden layers and a linear output layer.
        self.layers = [Layer(sz[i], sz[i+1], nonlin=act == 'tanh' or i != len(nouts)-1, act=act)
                       for i in range(len(nouts))]

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x

    def parameters(self):
        return [p for layer in self.layers for p in layer.parameters()]
