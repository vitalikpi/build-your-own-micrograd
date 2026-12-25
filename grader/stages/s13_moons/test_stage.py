import math
import random

import pytest

from helpers import fail, user


def make_moons(n, noise, seed):
    """Two interleaving half circles (like sklearn.datasets.make_moons), labels -1 / +1."""
    rng = random.Random(seed)
    X, y = [], []
    for i in range(n):
        t = rng.uniform(0, math.pi)
        if i % 2 == 0:
            p, label = [math.cos(t), math.sin(t)], -1
        else:
            p, label = [1 - math.cos(t), 1 - math.sin(t) - 0.5], 1
        X.append([p[0] + rng.gauss(0, noise), p[1] + rng.gauss(0, noise)])
        y.append(label)
    return X, y


@pytest.mark.timeout(300)
def test_moons_accuracy():
    train_moons = user('micrograd.train', 'train_moons')
    X, y = make_moons(100, 0.1, seed=2024)
    model = train_moons(X, y)
    Xt, yt = make_moons(200, 0.1, seed=7)
    correct = sum((model(x).data > 0) == (label > 0) for x, label in zip(Xt, yt))
    acc = correct / len(yt)
    if acc < 0.95:
        fail(f'held-out accuracy {acc:.1%} (needs ≥ 95%)')
