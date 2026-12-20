import math

from _ref_micrograd.nn import MLP as RefMLP
from helpers import check, fail, random_weights, set_params, user


def nn():
    return user('micrograd.nn', 'Neuron', 'Layer', 'MLP')


def test_parameter_counts():
    Neuron, Layer, MLP = nn()
    for desc, model, n in (('Neuron(3)', Neuron(3), 4), ('Layer(3, 4)', Layer(3, 4), 16),
                           ('MLP(3, [4, 4, 1])', MLP(3, [4, 4, 1]), 41), ('MLP(2, [8, 3])', MLP(2, [8, 3]), 51)):
        ps = model.parameters()
        if len(ps) != n:
            fail(f'{desc}.parameters() has {len(ps)} entries, expected {n}')
        if len({id(p) for p in ps}) != n:
            fail(f'{desc}.parameters() contains the same Value more than once')


def test_initial_weights_in_range():
    _, _, MLP = nn()
    ps = MLP(3, [4, 4, 1]).parameters()
    bad = [p.data for p in ps if not -1 <= p.data <= 1]
    if bad:
        fail(f'initial parameters should be in [-1, 1], found {bad[:3]}')
    if len({p.data for p in ps}) < 10:
        fail('initial parameters should be random, not all the same')


def test_neuron_parameter_order():
    Neuron, _, _ = nn()
    n = Neuron(3)
    set_params(n, [1.0, 2.0, 3.0, 0.5])
    out = n([0.1, 0.2, 0.3])
    check(out.data, math.tanh(0.1 + 0.4 + 0.9 + 0.5),
          'Neuron(3) with parameters [w1=1, w2=2, w3=3, b=0.5] on x=[0.1, 0.2, 0.3]')


def test_layer_output_shape():
    _, Layer, _ = nn()
    out = Layer(3, 4)([1.0, -1.0, 0.5])
    if not isinstance(out, list) or len(out) != 4:
        fail(f'Layer(3, 4)(x) should return a list of 4 Values, got {out!r}')
    out = Layer(3, 1)([1.0, -1.0, 0.5])
    if not hasattr(out, 'data'):
        fail(f'Layer(3, 1)(x) should return a single Value (not a list), got {out!r}')


def test_mlp_matches_reference():
    Value = user('micrograd.engine', 'Value')
    _, _, MLP = nn()
    for seed, (nin, nouts) in enumerate([(3, [4, 4, 1]), (2, [3, 1]), (4, [5, 2])]):
        weights = random_weights(seed, len(RefMLP(nin, nouts).parameters()))
        mine, ref = MLP(nin, nouts), RefMLP(nin, nouts)
        set_params(mine, weights)
        set_params(ref, weights)
        x = random_weights(100 + seed, nin)
        out_m = mine([Value(v) for v in x])
        out_r = ref(x)
        outs_m = out_m if isinstance(out_m, list) else [out_m]
        outs_r = out_r if isinstance(out_r, list) else [out_r]
        desc = f'MLP({nin}, {nouts}) on x={x}'
        for i, (m, r) in enumerate(zip(outs_m, outs_r)):
            check(m.data, r.data, f'{desc}: output[{i}]')
        sum(outs_m[1:], outs_m[0]).backward()
        sum(outs_r[1:], outs_r[0]).backward()
        for i, (m, r) in enumerate(zip(mine.parameters(), ref.parameters())):
            check(m.grad, r.grad, f'{desc}: parameters()[{i}].grad after backward of sum(outputs)')
