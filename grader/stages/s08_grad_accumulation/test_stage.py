from helpers import BASIC_OPS, check, compare_program, label, random_program, user


def V():
    return user('micrograd.engine', 'Value')


def test_a_plus_a():
    Value = V()
    a = Value(3.0)
    b = a + a
    label(locals())
    b.backward()
    check(a.grad, 2.0, 'b = a + a; b.backward(); a.grad')


def test_a_times_a():
    Value = V()
    a = Value(-1.5)
    b = a * a
    label(locals())
    b.backward()
    check(a.grad, -3.0, 'b = a * a; b.backward(); a.grad')


def test_video_example():
    Value = V()
    a, b = Value(-2.0), Value(3.0)
    d = a * b
    e = a + b
    f = d * e
    label(locals())
    f.backward()
    check(a.grad, -3.0, 'video example (d=a*b, e=a+b, f=d*e): a.grad')
    check(b.grad, -8.0, 'video example (d=a*b, e=a+b, f=d*e): b.grad')


def test_random_dags():
    Value = V()
    for seed in range(40):
        compare_program(Value, random_program(seed, BASIC_OPS, reuse=True))
