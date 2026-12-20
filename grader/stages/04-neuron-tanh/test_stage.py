import math

from helpers import check, close, fail, user

NODES = ['o', 'n', 'b', 'x1w1x2w2', 'x1w1', 'x2w2', 'x1', 'w1', 'x2', 'w2']


def test_tanh_forward():
    Value = user('micrograd.engine', 'Value')
    for x in (-2.0, -0.3, 0.0, 0.8813735870195432, 3.0):
        a = Value(x)
        o = a.tanh()
        check(o.data, math.tanh(x), f'Value({x}).tanh().data')
        if set(o._prev) != {a}:
            fail(f'o = a.tanh(): o._prev should be {{a}}, got {o._prev!r}')
        if o._op != 'tanh':
            fail(f"o = a.tanh(): o._op should be 'tanh', got {o._op!r}")


def expected():
    x1, x2, w1, w2, b = 1.5, -1.0, -0.8, 0.6, 0.9
    n = x1*w1 + x2*w2 + b
    dn = 1 - math.tanh(n)**2
    return {'o': 1.0, 'n': dn, 'b': dn, 'x1w1x2w2': dn, 'x1w1': dn, 'x2w2': dn,
            'x1': w1*dn, 'w1': x1*dn, 'x2': w2*dn, 'w2': x2*dn}


def test_neuron_by_hand():
    grads = user('answers.stage04', 'grads')
    exp = expected()
    for k in NODES:
        if grads.get(k) is None:
            fail(f"grads['{k}'] is not filled in yet")
        if not close(grads[k], exp[k], rel=1e-4, abs_=1e-6):
            fail(f"grads['{k}'] = {grads[k]!r} is wrong — redo the chain rule for {k}")
