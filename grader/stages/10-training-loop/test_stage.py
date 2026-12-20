from _ref_micrograd import train as ref_train
from _ref_micrograd.engine import Value as RefValue
from _ref_micrograd.nn import MLP as RefMLP
from helpers import check, random_weights, set_params, user

XS = [[2.0, 3.0, -1.0], [3.0, -1.0, 0.5], [0.5, 1.0, 1.0], [1.0, 1.0, -1.0]]
YS = [1.0, -1.0, -1.0, 1.0]


def test_squared_error_loss():
    Value = user('micrograd.engine', 'Value')
    loss_fn = user('micrograd.train', 'squared_error_loss')
    preds = [0.3, -0.9, 0.1, 0.75]
    mine = [Value(p) for p in preds]
    ref = [RefValue(p) for p in preds]
    lm, lr = loss_fn(mine, YS), ref_train.squared_error_loss(ref, YS)
    check(lm.data, lr.data, f'squared_error_loss({preds}, {YS})')
    lm.backward()
    lr.backward()
    for i, (m, r) in enumerate(zip(mine, ref)):
        check(m.grad, r.grad, f'grad of ypred[{i}] after loss.backward()')


def _train(model, step_fn, weights, steps, lr):
    set_params(model, weights)
    return [step_fn(model, XS, YS, lr) for _ in range(steps)]


def test_training_matches_reference():
    MLP = user('micrograd.nn', 'MLP')
    train_step = user('micrograd.train', 'train_step')
    for seed, lr in ((0, 0.05), (1, 0.1)):
        weights = random_weights(seed, 41)
        mine, ref = MLP(3, [4, 4, 1]), RefMLP(3, [4, 4, 1])
        trace_m = _train(mine, train_step, weights, 20, lr)
        trace_r = _train(ref, ref_train.train_step, weights, 20, lr)
        for k, (m, r) in enumerate(zip(trace_m, trace_r)):
            check(m, r, f'seed {seed}, lr {lr}: loss returned by train_step #{k + 1}'
                        + (' (forgot to zero the grads?)' if k else ''))
        for i, (m, r) in enumerate(zip(mine.parameters(), ref.parameters())):
            check(m.data, r.data, f'seed {seed}, lr {lr}: parameters()[{i}].data after 20 steps')
