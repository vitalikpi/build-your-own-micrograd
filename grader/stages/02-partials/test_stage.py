import random

from helpers import check, user


def test_video_partials():
    partials = user('micrograd.numeric', 'partials')
    got = list(partials(lambda a, b, c: a*b + c, 2.0, -3.0, 10.0))
    if len(got) != 3:
        check(len(got), 3, 'number of partials returned for a 3-input function')
    for name, g, e in zip('abc', got, [-3.0, 2.0, 1.0]):
        check(g, e, f'd/d{name} of a*b + c at a=2, b=-3, c=10', abs_=1e-3)


def test_partials_with_h():
    partials = user('micrograd.numeric', 'partials')
    # a*b at (1, 2), h=0.5: d/da = (1.5*2 - 2)/0.5 = 2, d/db = (1*2.5 - 2)/0.5 = 1
    got = list(partials(lambda a, b: a*b, 1.0, 2.0, h=0.5))
    check(got[0], 2.0, 'd/da of a*b at (1, 2) with h=0.5')
    check(got[1], 1.0, 'd/db of a*b at (1, 2) with h=0.5')


def test_random_polynomials():
    partials = user('micrograd.numeric', 'partials')
    rng = random.Random(1)
    for _ in range(10):
        p, q, r = (round(rng.uniform(-5, 5), 2) for _ in range(3))
        x, y = round(rng.uniform(-3, 3), 2), round(rng.uniform(-3, 3), 2)
        dx, dy = partials(lambda x, y: p*x*x + q*x*y + r*y, x, y)
        check(dx, 2*p*x + q*y, f'∂/∂x of {p}x²+{q}xy+{r}y at ({x},{y})', abs_=1e-2)
        check(dy, q*x + r, f'∂/∂y of {p}x²+{q}xy+{r}y at ({x},{y})', abs_=1e-2)
