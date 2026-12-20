import random

from helpers import check, user


def f(x):
    return 3*x**2 - 4*x + 5


def test_video_function():
    derivative = user('micrograd.numeric', 'derivative')
    check(derivative(f, 3.0), 14.0, 'derivative(f, 3.0)', abs_=1e-3)
    check(derivative(f, -3.0), -22.0, 'derivative(f, -3.0)', abs_=1e-3)
    check(derivative(f, 2/3), 0.0, 'derivative(f, 2/3)', abs_=1e-3)


def test_forward_difference_with_h():
    derivative = user('micrograd.numeric', 'derivative')
    # (f(1.5) - f(1)) / 0.5 for f = x^2 is exactly 2.5 (the true slope is 2)
    check(derivative(lambda x: x*x, 1.0, h=0.5), 2.5, 'derivative(x*x, 1.0, h=0.5)')
    check(derivative(lambda x: x*x, 1.0, 0.5), 2.5, 'derivative(x*x, 1.0, 0.5) (h positional)')


def test_random_quadratics():
    derivative = user('micrograd.numeric', 'derivative')
    rng = random.Random(1)
    for _ in range(10):
        p, q, r = (round(rng.uniform(-5, 5), 2) for _ in range(3))
        x = round(rng.uniform(-3, 3), 2)
        check(derivative(lambda t: p*t*t + q*t + r, x), 2*p*x + q,
              f'derivative of {p}x² + {q}x + {r} at x={x}', abs_=1e-2)
