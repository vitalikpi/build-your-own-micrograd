import math
import random

from helpers import check, fail, label, user


def V():
    return user('micrograd.engine', 'Value')


def test_leaf_backward_is_noop():
    Value = V()
    a = Value(3.0)
    if not callable(getattr(a, '_backward', None)):
        fail('a leaf Value should have a callable _backward (default: lambda: None)')
    a.grad = 0.5
    a._backward()
    check(a.grad, 0.5, "a leaf's _backward() must not change its grad")


def test_ops():
    Value = V()
    rng = random.Random(5)
    for _ in range(10):
        x, y, g = (round(rng.uniform(-2, 2), 3) for _ in range(3))
        a, b = Value(x), Value(y)
        out = a + b
        label(locals())
        out.grad = g
        out._backward()
        check(a.grad, g, f'add: a.grad after out._backward() (a={x}, b={y}, out.grad={g})')
        check(b.grad, g, f'add: b.grad after out._backward() (a={x}, b={y}, out.grad={g})')

        a, b = Value(x), Value(y)
        out = a * b
        label(locals())
        out.grad = g
        out._backward()
        check(a.grad, y * g, f'mul: a.grad after out._backward() (a={x}, b={y}, out.grad={g})')
        check(b.grad, x * g, f'mul: b.grad after out._backward() (a={x}, b={y}, out.grad={g})')

        a = Value(x)
        out = a.tanh()
        label(locals())
        out.grad = g
        out._backward()
        check(a.grad, (1 - math.tanh(x)**2) * g, f'tanh: a.grad after out._backward() (a={x}, out.grad={g})')


def test_video_neuron_step_by_step():
    Value = V()
    x1, x2 = Value(2.0), Value(0.0)
    w1, w2 = Value(-3.0), Value(1.0)
    b = Value(6.8813735870195432)
    x1w1 = x1*w1
    x2w2 = x2*w2
    x1w1x2w2 = x1w1 + x2w2
    n = x1w1x2w2 + b
    o = n.tanh()
    label(locals())
    o.grad = 1.0
    for node in (o, n, b, x1w1x2w2, x2w2, x1w1):
        node._backward()
    check(o.data, 0.7071067811865476, 'o.data')
    exp = {'n': 0.5, 'b': 0.5, 'x1w1x2w2': 0.5, 'x1w1': 0.5, 'x2w2': 0.5,
           'x1': -1.5, 'w1': 1.0, 'x2': 0.5, 'w2': 0.0}
    got = {'n': n, 'b': b, 'x1w1x2w2': x1w1x2w2, 'x1w1': x1w1, 'x2w2': x2w2,
           'x1': x1, 'w1': w1, 'x2': x2, 'w2': w2}
    for k, e in exp.items():
        check(got[k].grad, e, f'{k}.grad', rel=1e-6, abs_=1e-6)
