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