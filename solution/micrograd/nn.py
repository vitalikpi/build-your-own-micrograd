# Stages 10, 12 — Neuron, Layer, MLP (and later Module). See stages/10-mlp.md
import random

from .engine import Value

class Module:
    def parameters(self):
        return []

    def zero_grad(self):
        for p in self.parameters():
            p.grad = 0

class Neuron(Module):
    def __init__(self, nin, nonlin=True, act='tanh'):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(nin)]
        self.b = Value(random.uniform(-1, 1))
        self.nonlin = nonlin
        self.act = act

    def __call__(self, x):
        activation = self.b

        for w_val, x_val in zip(self.w, x):
            activation += w_val*x_val

        if self.nonlin:
            if self.act == "tanh":
                return activation.tanh()
            elif self.act == "relu":
                return activation.relu()
            else:
                raise RuntimeError("unknown nonlinearity")
        else:
            return activation


    def parameters(self):
        return self.w + [self.b]

class Layer(Module):
    def __init__(self, nin, nout, **kwargs):
        self.neurons = [Neuron(nin, **kwargs) for _ in range(nout)]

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

class MLP(Module):
    def __init__(self, nin, nouts, **kwargs):
        self.layers = []
        sizes = [nin] + nouts
        for i in range(len(sizes)-1):
            if i == len(sizes)-2:
                self.layers.append(Layer(sizes[i], sizes[i + 1], nonlin=kwargs.get("act", "tanh") != "relu", **kwargs))
            else:
                self.layers.append(Layer(sizes[i], sizes[i+1], nonlin=True, act=kwargs.get("act", "tanh")))

    def __call__(self, xs):
        for layer in self.layers:
            xs = layer(xs)
        return xs

    def parameters(self):
        res = []
        for layer in self.layers:
            res.extend(layer.parameters())
        return res