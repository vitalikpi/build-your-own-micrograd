# Stages 10, 12 — Neuron, Layer, MLP (and later Module). See stages/10-mlp.md
import random

from .engine import Value

class Neuron:
    def __init__(self, nin):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(nin)]
        self.b = Value(random.uniform(-1, 1))

    def __call__(self, x):
        activation = self.b

        for w_val, x_val in zip(self.w, x):
            activation += w_val*x_val

        res = activation.tanh()
        return res

    def parameters(self):
        return self.w + [self.b]

class Layer:
    def __init__(self, nin, nout):
        self.neurons = [Neuron(nin) for _ in range(nout)]

    def __call__(self, xs):
        res = []
        for n in self.neurons:
            res.append(n(xs))
        return res[0] if len(res) == 1 else res

    def parameters(self):
        res = []
        for p in self.neurons:
            res.extend(p.parameters())
        return res

class MLP:
    def __init__(self, nin, nouts):
        self.layers = []
        sizes = [nin] + nouts
        for i in range(len(sizes)-1):
            self.layers.append(Layer(sizes[i], sizes[i+1]))

    def __call__(self, xs):
        for layer in self.layers:
            xs = layer(xs)
        return xs

    def parameters(self):
        res = []
        for layer in self.layers:
            res.extend(layer.parameters())
        return res