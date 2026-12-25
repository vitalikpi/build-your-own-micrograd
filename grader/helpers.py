"""Shared test helpers: importing the user's code, float checks, and random expression graphs
that are built twice (user's Value and the reference Value) and compared node by node."""
import importlib
import math
import random

import pytest

from _ref_micrograd.engine import Value as RefValue

REL, ABS = 1e-6, 1e-9


def fail(msg):
    pytest.fail(msg, pytrace=False)


def user(modname, *names):
    """Import names from the user's solution, failing the test with a readable message."""
    try:
        mod = importlib.import_module(modname)
    except ImportError as e:
        fail(f'could not import {modname} from solution/: {e}')
    missing = [n for n in names if not hasattr(mod, n)]
    if missing:
        fail(f'{modname} has no {", ".join(missing)} yet (solution/{modname.replace(".", "/")}.py)')
    vals = [getattr(mod, n) for n in names]
    return vals[0] if len(vals) == 1 else vals


def label(ns):
    """Name every unlabelled Value in ns (pass locals()) after its variable, so a debugger shows
    `x1w1` instead of an anonymous Value."""
    for name, v in ns.items():
        if not isinstance(v, type) and hasattr(v, 'label') and not v.label:
            v.label = name


def close(got, expected, rel=REL, abs_=ABS):
    try:
        got = float(got)
    except (TypeError, ValueError):
        return False
    return math.isclose(got, expected, rel_tol=rel, abs_tol=abs_)


def check(got, expected, what, numerical=None, context='', rel=REL, abs_=ABS):
    if close(got, expected, rel, abs_):
        return
    msg = f'{what}: got {got!r}, expected {expected!r}'
    if numerical is not None:
        msg += f' (finite-difference estimate {numerical:.6g})'
    fail(msg + (f'\n\n{context}' if context else ''))


# ---------------------------------------------------------------------------------------------
# Expression programs. A program is a list of steps (op, args, const); args index earlier steps.
# The same program runs on any Value class, so the user's graph and the reference graph match.

OPS = {
    'add':    (2, lambda a, b, c: a + b),
    'mul':    (2, lambda a, b, c: a * b),
    'sub':    (2, lambda a, b, c: a - b),
    'div':    (2, lambda a, b, c: a / b),
    'tanh':   (1, lambda a, c: a.tanh()),
    'exp':    (1, lambda a, c: a.exp()),
    'relu':   (1, lambda a, c: a.relu()),
    'neg':    (1, lambda a, c: -a),
    'pow':    (1, lambda a, c: a ** c),
    'add_c':  (1, lambda a, c: a + c),
    'radd_c': (1, lambda a, c: c + a),
    'mul_c':  (1, lambda a, c: a * c),
    'rmul_c': (1, lambda a, c: c * a),
    'sub_c':  (1, lambda a, c: a - c),
    'rsub_c': (1, lambda a, c: c - a),
    'div_c':  (1, lambda a, c: a / c),
    'rdiv_c': (1, lambda a, c: c / a),
}
FORMAT = {
    'add': '{0} + {1}', 'mul': '{0} * {1}', 'sub': '{0} - {1}', 'div': '{0} / {1}',
    'tanh': '{0}.tanh()', 'exp': '{0}.exp()', 'relu': '{0}.relu()', 'neg': '-{0}',
    'pow': '{0} ** {c}', 'add_c': '{0} + {c}', 'radd_c': '{c} + {0}', 'mul_c': '{0} * {c}',
    'rmul_c': '{c} * {0}', 'sub_c': '{0} - {c}', 'rsub_c': '{c} - {0}', 'div_c': '{0} / {c}',
    'rdiv_c': '{c} / {0}',
}
BASIC_OPS = ['add', 'mul', 'tanh']
ALL_OPS = list(OPS)


def apply(step, nodes, Value):
    op, args, c = step
    if op == 'leaf':
        return Value(c)
    arity, fn = OPS[op]
    return fn(*(nodes[i] for i in args), c)


def run(Value, prog, leaf_override=None):
    nodes = []
    for i, (name, step) in enumerate(zip(names(prog), prog)):
        if leaf_override and i in leaf_override:
            step = ('leaf', (), leaf_override[i])
        node = apply(step, nodes, Value)
        if hasattr(node, 'label') and not node.label:
            node.label = name  # the same names as the "graph under test" listing
        nodes.append(node)
    return nodes


def names(prog):
    n_leaves = sum(1 for s in prog if s[0] == 'leaf')
    leaf_names = 'abcdefghijklm'
    return [leaf_names[i] if i < n_leaves else f'n{i - n_leaves + 1}' for i in range(len(prog))]


def listing(prog):
    nm = names(prog)
    lines = []
    for i, (op, args, c) in enumerate(prog):
        rhs = f'Value({c})' if op == 'leaf' else FORMAT[op].format(*(nm[a] for a in args), c=c)
        lines.append(f'    {nm[i]} = {rhs}')
    lines.append(f'    {nm[-1]}.backward()')
    return 'graph under test:\n' + '\n'.join(lines)


def _const(rng, op):
    if op == 'pow':
        return rng.choice([2, 3, -1])
    c = round(rng.uniform(-3, 3), 2)
    return c if abs(c) > 0.2 else 1.5


def _valid(op, operands, c, result):
    if not math.isfinite(result) or abs(result) > 30:
        return False
    if op == 'div' and abs(operands[1]) < 0.3:
        return False
    if op in ('rdiv_c',) or (op == 'pow' and c < 0):
        if abs(operands[0]) < 0.3:
            return False
    if op == 'exp' and operands[0] > 3:
        return False
    if op == 'relu' and abs(operands[0]) < 1e-3:  # stay away from the kink
        return False
    return True


def random_program(seed, ops, reuse, n_leaves=None, n_ops=None):
    """A random expression graph. reuse=False gives a tree (every node feeds at most one op);
    reuse=True lets nodes feed several ops, including both inputs of the same op (a*a)."""
    rng = random.Random(seed)
    n_leaves = n_leaves or rng.randint(2, 5)
    n_ops = n_ops or rng.randint(4, 12)
    prog, vals = [], []
    for _ in range(n_leaves):
        v = round(rng.uniform(-2, 2), 3)
        prog.append(('leaf', (), v))
        vals.append(v)
    unused = list(range(n_leaves))
    attempts = 0
    while len(prog) < n_leaves + n_ops and attempts < 1000:
        attempts += 1
        op = rng.choice(ops)
        arity = OPS[op][0]
        if reuse:
            # bias towards recent nodes so graphs get deep, not just wide
            pool = list(range(len(prog)))
            args = tuple(rng.choice(pool[-4:] if rng.random() < 0.6 else pool) for _ in range(arity))
        else:
            if len(unused) < arity:
                continue
            args = tuple(rng.sample(unused, arity))
        c = _const(rng, op) if arity == 1 and op not in ('tanh', 'exp', 'relu', 'neg') else None
        operands = [vals[a] for a in args]
        try:
            result = apply((op, args, c), [RefValue(v) for v in vals], RefValue).data
        except (ZeroDivisionError, OverflowError, ValueError):
            continue
        if not _valid(op, operands, c, result):
            continue
        prog.append((op, args, c))
        vals.append(result)
        unused = [u for u in unused if u not in args] + [len(prog) - 1]
    # join whatever is left into a single output
    while len(unused) > 1:
        a, b = unused.pop(), unused.pop()
        prog.append(('add', (a, b), None))
        vals.append(vals[a] + vals[b])
        unused.append(len(prog) - 1)
    return prog


def numerical_grad(prog, leaf, h=1e-6):
    v = prog[leaf][2]
    hi = run(RefValue, prog, {leaf: v + h})[-1].data
    lo = run(RefValue, prog, {leaf: v - h})[-1].data
    return (hi - lo) / (2 * h)


def compare_program(Value, prog, backward=True):
    """Build prog with the user's Value and the reference; compare every node's data (and grad)."""
    nm = names(prog)
    ctx = listing(prog)
    ref = run(RefValue, prog)
    try:
        mine = run(Value, prog)
    except NotImplementedError:
        raise
    except Exception as e:
        fail(f'building the graph raised {type(e).__name__}: {e}\n\n{ctx}')
    for i, (m, r) in enumerate(zip(mine, ref)):
        check(getattr(m, 'data', m), r.data, f'{nm[i]}.data', context=ctx)
    if not backward:
        return
    ref[-1].backward()
    mine[-1].backward()
    for i, (m, r) in enumerate(zip(mine, ref)):
        num = numerical_grad(prog, i) if prog[i][0] == 'leaf' else None
        check(m.grad, r.grad, f'{nm[i]}.grad', numerical=num, context=ctx)


def set_params(model, values):
    ps = model.parameters()
    if len(ps) != len(values):
        fail(f'model.parameters() has {len(ps)} entries, expected {len(values)}')
    for p, v in zip(ps, values):
        p.data = v


def random_weights(seed, n):
    rng = random.Random(seed)
    return [round(rng.uniform(-1, 1), 4) for _ in range(n)]
