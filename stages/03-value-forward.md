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

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 20:29
reveal: 20:39
q: You write a + b where a and b are Value objects. What does Python actually run?
- a.__add__(b) (correct)
- b.__add__(a)
- Value.add(a, b)
why: Operators are syntax for "dunder" methods. + on the left operand calls its __add__.
```

```quiz
at: 23:24
reveal: 23:31
q: You create a = Value(2.0) directly. What is a._prev?
- An empty set (correct)
- {a}
- None
why: A leaf wasn't produced by any operation, so it has no children. Only + and * pass _children.
```

```quiz
at: 31:05
reveal: 31:18
q: Every .grad starts at 0. What does a gradient of 0 say about a node?
- Changing it doesn't change the output L (correct)
- The node's value is 0
- The node hasn't been created yet
why: The gradient is dL/dnode. Zero means "no effect", the safe assumption before backprop runs.
```
