import math

from helpers import check, compare_program, label, random_program, user

OPS = ['add', 'mul', 'tanh', 'sub', 'div', 'neg', 'exp', 'pow',
       'add_c', 'radd_c', 'mul_c', 'rmul_c', 'sub_c', 'rsub_c', 'div_c', 'rdiv_c']


def V():
    return user('micrograd.engine', 'Value')


CASES = [
    # (description, fn, x, expected data, expected d/dx)
    ('a + 2', lambda a: a + 2, 1.5, 3.5, 1.0),
    ('2 + a', lambda a: 2 + a, 1.5, 3.5, 1.0),
    ('a * 2', lambda a: a * 2, 1.5, 3.0, 2.0),
    ('2 * a', lambda a: 2 * a, 1.5, 3.0, 2.0),
    ('a - 1', lambda a: a - 1, 1.5, 0.5, 1.0),
    ('1 - a', lambda a: 1 - a, 1.5, -0.5, -1.0),
    ('-a', lambda a: -a, 1.5, -1.5, -1.0),
    ('a / 2', lambda a: a / 2, 1.5, 0.75, 0.5),
    ('2 / a', lambda a: 2 / a, 1.5, 2 / 1.5, -2 / 1.5**2),
    ('a ** 3', lambda a: a ** 3, 1.5, 3.375, 3 * 1.5**2),
    ('a ** -1', lambda a: a ** -1, 1.5, 1 / 1.5, -1 / 1.5**2),
    ('a ** 0.5', lambda a: a ** 0.5, 1.5, 1.5**0.5, 0.5 * 1.5**-0.5),
    ('a.exp()', lambda a: a.exp(), 1.5, math.exp(1.5), math.exp(1.5)),
]


def test_each_op():
    Value = V()
    for desc, fn, x, data, grad in CASES:
        a = Value(x)
        out = fn(a)
        label(locals())
        check(out.data, data, f'a = Value({x}); ({desc}).data')
        out.backward()
        check(a.grad, grad, f'a = Value({x}); ({desc}).backward(); a.grad')


def test_binary_div_sub():
    Value = V()
    a, b = Value(3.0), Value(-2.0)
    c = a / b - a
    label(locals())
    c.backward()
    check(c.data, -4.5, 'a / b - a with a=3, b=-2')
    check(a.grad, 1 / -2.0 - 1, 'd/da of a / b - a')
    check(b.grad, -3.0 / 4.0, 'd/db of a / b - a')


def test_tanh_from_exp():
    Value = V()
    for x in (-1.7, -0.2, 0.0, 0.8813735870195432, 2.1):
        a1 = Value(x)
        o1 = a1.tanh()
        label(locals())
        o1.backward()
        a2 = Value(x)
        e = (2 * a2).exp()
        o2 = (e - 1) / (e + 1)
        label(locals())
        o2.backward()
        check(o2.data, o1.data, f'tanh via exp at x={x}: data')
        check(a2.grad, a1.grad, f'tanh via exp at x={x}: grad')


def test_random_graphs_all_ops():
    Value = V()
    for seed in range(60):
        compare_program(Value, random_program(seed, OPS, reuse=True))
