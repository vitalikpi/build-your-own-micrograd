from helpers import BASIC_OPS, check, compare_program, random_program, user


def V():
    return user('micrograd.engine', 'Value')


def test_video_neuron():
    Value = V()
    x1, x2 = Value(2.0), Value(0.0)
    w1, w2 = Value(-3.0), Value(1.0)
    b = Value(6.8813735870195432)
    o = ((x1*w1 + x2*w2) + b).tanh()
    o.backward()
    check(o.grad, 1.0, 'o.grad after o.backward()')
    for name, node, e in (('x1', x1, -1.5), ('w1', w1, 1.0), ('x2', x2, 0.5), ('w2', w2, 0.0), ('b', b, 0.5)):
        check(node.grad, e, f'{name}.grad', abs_=1e-6)


def test_random_trees():
    Value = V()
    for seed in range(30):
        compare_program(Value, random_program(seed, BASIC_OPS, reuse=False))


def test_deep_chain():
    Value = V()
    x = Value(0.3)
    y = x
    for _ in range(200):
        y = (y * Value(1.01)).tanh() + Value(0.001)
    y.backward()
    # same chain on plain floats with the chain rule, as an independent oracle
    import math
    v, d = 0.3, 1.0
    for _ in range(200):
        t = math.tanh(v * 1.01)
        d *= (1 - t*t) * 1.01
        v = t + 0.001
    check(y.data, v, 'output of the 200-step chain')
    check(x.grad, d, 'x.grad at the bottom of the 200-step chain')
