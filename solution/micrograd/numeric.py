# Stages 01-02 — see stages/01-derivative.md and stages/02-partials.md


def derivative(f, x, h=0.0001):
    return (f(x + h) - f(x)) / h


def partials(f, *xs, h=0.0001):
    orig = f(*xs)

    result = []
    for i in range(len(xs)):
        changed = list(xs)
        changed[i] += h
        delta = f(*changed) - orig
        gradient = delta / h
        result.append(gradient)

    return result
