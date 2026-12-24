from helpers import close, fail, user

NODES = ['L', 'd', 'f', 'e', 'c', 'a', 'b']

# What to look at when a node's gradient is wrong: the rule at that node, never the value.
HINTS = {
    'L': 'how much does L change when you nudge L itself?',
    'd': 'L = d * f, and a * multiplies the gradient from above by the other input',
    'f': 'L = d * f, and a * multiplies the gradient from above by the other input',
    'e': "d = e + c, and a + passes d's gradient through unchanged",
    'c': "d = e + c, and a + passes d's gradient through unchanged",
    'a': "e = a * b, so dL/da = dL/de * b",
    'b': "e = a * b, so dL/db = dL/de * a",
}


def expected():
    a, b, c, f = 1.5, -4.0, 10.0, -2.0
    e = a * b
    d = e + c
    grads = {'L': 1.0, 'd': f, 'f': d, 'e': f, 'c': f, 'a': b * f, 'b': a * f}
    a, b, c, f = (v + 0.01 * grads[k] for k, v in zip('abcf', (a, b, c, f)))
    return grads, (a * b + c) * f


def test_gradients_by_hand():
    grads = user('answers.manual_backprop', 'grads')
    exp, _ = expected()
    for k in NODES:
        if grads.get(k) is None:
            fail(f"grads['{k}'] is not filled in yet")
        if not close(grads[k], exp[k], abs_=1e-6):
            fail(f"grads['{k}'] = {grads[k]!r} is wrong. Hint: {HINTS[k]}")


def test_one_step():
    got = user('answers.manual_backprop', 'L_after_step')
    _, exp = expected()
    if got is None:
        fail('L_after_step is not filled in yet')
    if not close(got, exp, abs_=1e-6):
        hint = (' It should be a little higher than -8.0, the L before the step.'
                if isinstance(got, (int, float)) and got <= -8.0 else '')
        fail(f'L_after_step = {got!r} is wrong. Nudge each leaf by 0.01 * grad, then redo the forward pass.{hint}')
