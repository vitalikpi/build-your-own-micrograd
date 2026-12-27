# Stages 03-09, 12 — the Value class. Start at stages/03-value-forward.md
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
        self._backward = lambda: None

    def __add__(self, other):
        if not isinstance(other, Value):
            other = Value(other)

        res = Value(self.data + other.data, (self, other), "+")

        def backward():
            other.grad += 1.0 * res.grad
            self.grad += 1.0 * res.grad

        res._backward = backward
        return res

    def __radd__(self, other):
        return self + other

    def __sub__(self, other):
        return self + (-other)

    def __rsub__(self, other):
        return (-self) + other

    def __mul__(self, other):
        if not isinstance(other, Value):
            other = Value(other)
        res = Value(self.data * other.data, (self, other), "*")

        def backward():
            other.grad += self.data * res.grad
            self.grad += other.data * res.grad

        res._backward = backward

        return res

    def __rmul__(self, other):
        return self * other

    def __truediv__(self, other):
        return self * (other ** -1)

    def __rtruediv__(self, other):
        return other * (self ** -1)

    def __neg__(self):
        return self * -1

    def __pow__(self, power, modulo=None):
        if not isinstance(power, (int, float)):
            raise RuntimeError("only int or float power allowed")

        res = Value(self.data ** power, (self,), "pow")

        def backward():
            self.grad += power * (self.data ** (power - 1))  * res.grad

        res._backward = backward

        return res


    def tanh(self):
        data = (math.exp(2*self.data) - 1) / (math.exp(2*self.data) + 1)
        res = Value(data, (self,), "tanh")

        def backward():
            self.grad += (1 - data**2) * res.grad

        res._backward = backward
        return res

    def relu(self):
        data = max(0, self.data)
        res = Value(data, (self,), "relu")

        def backwards():
            self.grad += (1 if data > 0 else 0) * res.grad

        res._backward = backwards
        return res

    def exp(self):
        data = math.exp(self.data)
        res = Value(data, (self,), "exp")

        def backward():
            self.grad += data * res.grad

        res._backward = backward
        return res

    def __repr__(self):
        return f"Value(data={self.data})"

    def backward(self):
        topo_sorted = []
        visited = set()

        def topo_sort(node):
            if node in visited:
                return

            for child in node._prev:
                topo_sort(child)

            topo_sorted.append(node)
            visited.add(node)

        topo_sort(self)

        self.grad = 1.0

        for node in reversed(topo_sorted):
            node._backward()