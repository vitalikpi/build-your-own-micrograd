# Stages 03-09, 12 — the Value class. Start at stages/03-value-forward.md
import math


class Value:
    """
    Value(data, _children=(), _op='', label='')	constructor
    .data	the scalar
    .grad	gradient, starts at 0
    ._prev	the input nodes (set(_children)); empty for a leaf
    ._op	'+' or '*' for results of add / mul, '' for a leaf
    .label	name, for printing/visualising
    __add__, __mul__	Value with Value → new Value
    __repr__	something like Value(data=-6.0)
    """
    def __init__(self, data, _children=(), _op='', label=''):
        self.data = data
        self.grad = 0.0
        self._prev = set(_children)
        self._op = _op
        self.label = label

    def __add__(self, other):
        res = Value(self.data + other.data, (self, other), "+")
        return res

    def __mul__(self, other):
        res = Value(self.data * other.data, (self, other), "*")
        return res

    def __repr__(self):
        return f"Value(data={self.data})"

    def tanh(self):
        data = (math.exp(2*self.data) - 1) / (math.exp(2*self.data) + 1)
        return Value(data, (self,), "tanh")