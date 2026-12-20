import random

from helpers import check, user


def numeric():
    return user('micrograd.numeric', 'derivative', 'partials')


def f(x):
    return 3*x**2 - 4*x + 5


def test_video_function():
    derivative, _ = numeric()
    check(derivative(f, 3.0), 14.0, 'derivative(f, 3.0)', abs_=1e-3)
    check(derivative(f, -3.0), -22.0, 'derivative(f, -3.0)', abs_=1e-3)
    check(derivative(f, 2/3), 0.0, 'derivative(f, 2/3)', abs_=1e-3)


def test_forward_difference_with_h():
    derivative, _ = numeric()
    # (f(1.5) - f(1)) / 0.5 for f = x^2 is exactly 2.5 (the true slope is 2)
    check(derivative(lambda x: x*x, 1.0, h=0.5), 2.5, 'derivative(x*x, 1.0, h=0.5)')
    check(derivative(lambda x: x*x, 1.0, 0.5), 2.5, 'derivative(x*x, 1.0, 0.5) (h positional)')


def test_video_partials():
    _, partials = numeric()
    got = list(partials(lambda a, b, c: a*b + c, 2.0, -3.0, 10.0))
    if len(got) != 3:
        check(len(got), 3, 'number of partials')
    for name, g, e in zip('abc', got, [-3.0, 2.0, 1.0]):
        check(g, e, f'd/d{name} of a*b + c', abs_=1e-3)


def test_partials_with_h():
    _, partials = numeric()
    # a*b at (1, 2), h=0.5: d/da = (1.5*2 - 2)/0.5 = 2, d/db = (1*2.5 - 2)/0.5 = 1
    got = list(partials(lambda a, b: a*b + 0*a, 1.0, 2.0, h=0.5))
    check(got[0], 2.0, 'd/da of a*b with h=0.5')
    check(got[1], 1.0, 'd/db of a*b with h=0.5')


def test_random_polynomials():
    derivative, partials = numeric()
    rng = random.Random(1)
    for _ in range(10):
        p, q, r = (round(rng.uniform(-5, 5), 2) for _ in range(3))
        x, y = round(rng.uniform(-3, 3), 2), round(rng.uniform(-3, 3), 2)
        fn = lambda x, y: p*x*x + q*x*y + r*y
        check(derivative(lambda t: fn(t, y), x), 2*p*x + q*y, f'derivative of {p}x²+{q}xy+{r}y in x at ({x},{y})', abs_=1e-2)
        dx, dy = partials(fn, x, y)
        check(dx, 2*p*x + q*y, f'∂/∂x of {p}x²+{q}xy+{r}y at ({x},{y})', abs_=1e-2)
        check(dy, q*x + r, f'∂/∂y of {p}x²+{q}xy+{r}y at ({x},{y})', abs_=1e-2)
