# Stage 13: Final boss — classify the moons

**Watch:** 2:21:10 – 2:25:20 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=8470s
(real stuff: diving into PyTorch, finding their backward pass for tanh; conclusion)

Read along: https://github.com/karpathy/micrograd/blob/master/demo.ipynb

## Task

In `solution/micrograd/train.py`:

```python
def train_moons(X, y):
    """X: list of [x0, x1] points (two interleaving half-moons), y: list of labels -1 / +1.
    Train a classifier with your micrograd and return it.
    The returned model is called as model([x0, x1]) -> Value; score > 0 means class +1."""
```

How you train it is up to you: architecture, loss, learning rate, number of steps.
`demo.ipynb` uses `MLP(2, [16, 16, 1], act='relu')`, an SVM "max-margin" loss
`relu(1 - y*score)` averaged over the data, L2 regularisation `1e-4 * sum(p*p)`, and 100
steps of SGD with the learning rate decaying from 1.0 to 0.1.

## Checks
- trained on 100 noisy moon points, the model must reach **≥ 95% accuracy on 200 new points**
  from the same distribution
- time limit 300 s (pure-Python autograd is slow; the demo setup takes about a minute)

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 2:22:50
reveal: 2:23:05
q: Deep inside PyTorch's tanh backward kernel, what formula should you expect to find?
- grad · (1 − t²), where t is tanh's output (correct)
- grad · t
- grad · eᵗ
why: It's the same local derivative you wrote in stage 6. Production code just has more types and devices.
```
