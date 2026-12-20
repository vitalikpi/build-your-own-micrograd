from _ref_micrograd.nn import MLP as RefMLP
from helpers import check, compare_program, fail, random_program, random_weights, set_params, user


def V():
    return user('micrograd.engine', 'Value')


def test_relu():
    Value = V()
    for x, data, grad in ((-1.5, 0.0, 0.0), (2.0, 2.0, 1.0), (0.3, 0.3, 1.0), (-0.01, 0.0, 0.0)):
        a = Value(x)
        out = a.relu()
        check(out.data, data, f'Value({x}).relu().data')
        out.backward()
        check(a.grad, grad, f'Value({x}).relu(); backward; a.grad')


def test_random_graphs_with_relu():
    Value = V()
    for seed in range(30):
        compare_program(Value, random_program(seed, ['add', 'mul', 'relu', 'sub', 'mul_c', 'tanh'], reuse=True))


def test_module():
    Module, Neuron, Layer, MLP = user('micrograd.nn', 'Module', 'Neuron', 'Layer', 'MLP')
    for cls in (Neuron, Layer, MLP):
        if not issubclass(cls, Module):
            fail(f'{cls.__name__} should inherit from Module')
    if list(Module().parameters()) != []:
        fail('Module().parameters() should be []')
    model = MLP(3, [4, 1])
    out = model([1.0, -2.0, 0.5])
    out.backward()
    if all(p.grad == 0 for p in model.parameters()):
        fail('expected non-zero grads after backward()')
    model.zero_grad()
    nonzero = [p.grad for p in model.parameters() if p.grad != 0]
    if nonzero:
        fail(f'after model.zero_grad() every parameter grad should be 0, found {nonzero[:3]}')


def test_linear_neuron():
    Neuron = user('micrograd.nn', 'Neuron')
    n = Neuron(2, nonlin=False)
    set_params(n, [2.0, 3.0, 1.0])
    check(n([1.0, 1.0]).data, 6.0, 'Neuron(2, nonlin=False) with w=[2, 3], b=1 on x=[1, 1]')
    n = Neuron(2, act='relu')
    set_params(n, [2.0, 3.0, -10.0])
    check(n([1.0, 1.0]).data, 0.0, "Neuron(2, act='relu') with w=[2, 3], b=-10 on x=[1, 1]")


def test_relu_mlp_matches_reference():
    MLP = user('micrograd.nn', 'MLP')
    for seed, (nin, nouts) in enumerate([(2, [16, 16, 1]), (3, [4, 4, 1]), (2, [5, 3])]):
        weights = random_weights(10 + seed, len(RefMLP(nin, nouts, act='relu').parameters()))
        mine, ref = MLP(nin, nouts, act='relu'), RefMLP(nin, nouts, act='relu')
        set_params(mine, weights)
        set_params(ref, weights)
        for j in range(3):
            x = [3 * w for w in random_weights(200 + 10 * seed + j, nin)]
            out_m, out_r = mine(x), ref(x)
            outs_m = out_m if isinstance(out_m, list) else [out_m]
            outs_r = out_r if isinstance(out_r, list) else [out_r]
            desc = f"MLP({nin}, {nouts}, act='relu') on x={x}"
            for i, (m, r) in enumerate(zip(outs_m, outs_r)):
                check(m.data, r.data, f'{desc}: output[{i}] (is the last layer linear?)')
            mine.zero_grad()
            ref.zero_grad()
            sum(outs_m[1:], outs_m[0]).backward()
            sum(outs_r[1:], outs_r[0]).backward()
            for i, (m, r) in enumerate(zip(mine.parameters(), ref.parameters())):
                check(m.grad, r.grad, f'{desc}: parameters()[{i}].grad')
