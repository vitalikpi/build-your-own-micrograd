# Stage 03: The Value object (forward pass)

**Watch:** 19:09 – 32:10 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=1149s
(starting the core Value object of micrograd and its visualization)

## Task

In `solution/micrograd/engine.py` create `class Value`:

```python
a = Value(2.0, label='a')
b = Value(-3.0, label='b')
c = a * b          # c.data == -6.0
d = c + Value(10.0)
```

Required API (the rest of the course and the tests rely on these names):

| attribute / method | meaning |
|---|---|
| `Value(data, _children=(), _op='', label='')` | constructor |
| `.data` | the scalar |
| `.grad` | gradient, starts at `0`. Stays 0 in this stage: you fill it by hand in stage 4, and it's computed automatically from stage 6 |
| `._prev` | the input nodes (`set(_children)`); empty for a leaf |
| `._op` | `'+'` or `'*'` for results of add / mul, `''` for a leaf |
| `.label` | name, for printing/visualising |
| `__add__`, `__mul__` | Value with Value → new Value |
| `__repr__` | something like `Value(data=-6.0)` |

`__add__` and `__mul__` must not modify `self` or `other`. Each returns a **new** `Value`
whose `_children` are the two operands. That's how the graph gets built: `c = a * b` makes a
node `c` that remembers it came from `a` and `b`, and backprop walks these links later.

The leading `_` in `_children`, `_op` and `_prev` is Python's convention for "internal". You
create leaves with just `Value(2.0, label='a')`. Only the operators pass `_children` and `_op`.

Optional: the graphviz `draw_dot` from the video (not graded). It helps a lot in the next stages.

## Checks
- the video's expression `L = (a*b + c) * f` gives -8.0
- `_prev`, `_op`, `label`, initial `grad`
- random add/mul graphs match the reference values
