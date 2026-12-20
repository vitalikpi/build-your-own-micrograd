from helpers import check, compare_program, fail, random_program, user


def V():
    return user('micrograd.engine', 'Value')


def test_leaf():
    Value = V()
    a = Value(2.0)
    check(a.data, 2.0, 'Value(2.0).data')
    check(a.grad, 0.0, 'Value(2.0).grad')
    if set(a._prev) != set():
        fail(f'a leaf should have no children, got _prev={a._prev!r}')
    if a._op != '':
        fail(f"a leaf's _op should be '', got {a._op!r}")
    if Value(1.0, label='x').label != 'x':
        fail("Value(1.0, label='x').label should be 'x'")


def test_add_mul_bookkeeping():
    Value = V()
    a, b = Value(2.0), Value(-3.0)
    c = a + b
    check(c.data, -1.0, '(2.0 + -3.0).data')
    if set(c._prev) != {a, b}:
        fail(f'c = a + b: c._prev should be {{a, b}}, got {c._prev!r}')
    if c._op != '+':
        fail(f"c = a + b: c._op should be '+', got {c._op!r}")
    d = a * b
    check(d.data, -6.0, '(2.0 * -3.0).data')
    if set(d._prev) != {a, b}:
        fail(f'd = a * b: d._prev should be {{a, b}}, got {d._prev!r}')
    if d._op != '*':
        fail(f"d = a * b: d._op should be '*', got {d._op!r}")
    check(d.grad, 0.0, 'd.grad before any backprop')


def test_repr():
    Value = V()
    r = repr(Value(-6.0))
    if 'Value' not in r or '-6.0' not in r:
        fail(f'repr(Value(-6.0)) should look like Value(data=-6.0), got {r!r}')


def test_video_expression():
    Value = V()
    a = Value(2.0, label='a')
    b = Value(-3.0, label='b')
    c = Value(10.0, label='c')
    e = a*b; e.label = 'e'
    d = e + c; d.label = 'd'
    f = Value(-2.0, label='f')
    L = d * f; L.label = 'L'
    check(L.data, -8.0, 'L = (a*b + c) * f')


def test_random_graphs():
    Value = V()
    for seed in range(20):
        compare_program(Value, random_program(seed, ['add', 'mul'], reuse=True), backward=False)
