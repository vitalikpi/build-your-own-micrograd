# Stage 11: Loss and the training loop

**Watch:** 2:01:12 – 2:14:03 — https://www.youtube.com/watch?v=VMj-3S1tku0&t=7272s
(doing gradient descent optimization manually, training the network)

## Task

The dataset and the loss come from the end of stage 10's video. To recap, rewatch
[1:51:04 – 1:57:56](https://www.youtube.com/watch?v=VMj-3S1tku0&t=6664s). In `solution/micrograd/train.py`:

```python
def squared_error_loss(ypred, ys):
    """sum((yout - ygt)**2 for each pair) as a Value. (The video calls it MSE but uses a sum.)"""

def train_step(model, xs, ys, lr):
    """One step of gradient descent, in the video's order:
       forward pass over all xs -> loss -> zero the grads -> loss.backward()
       -> p.data += -lr * p.grad for every parameter.
       Return the loss as a float, computed *before* the update."""
```

The video's dataset:
```python
xs = [[2.0, 3.0, -1.0], [3.0, -1.0, 0.5], [0.5, 1.0, 1.0], [1.0, 1.0, -1.0]]
ys = [1.0, -1.0, -1.0, 1.0]
```

Watch for the bug Karpathy hits at [2:10:21](https://www.youtube.com/watch?v=VMj-3S1tku0&t=7821s): if you forget to reset the grads to zero before
`backward()`, they accumulate across steps. Training still seems to work, but the losses
come out wrong. The tests compare your loss after each step with the reference, so they catch it.

## Checks
- `squared_error_loss` value and gradients
- 20 training steps of `MLP(3, [4, 4, 1])` from fixed weights: loss trace and final weights
  match the reference

<!-- Quiz: the video pauses at each `at:` and asks; `reveal:` is where Karpathy answers. -->

```quiz
at: 2:02:32
reveal: 2:03:21
q: The update is p.data += 0.01 * p.grad. Does this lower the loss?
- No, it needs a minus sign (correct)
- Yes
- Only if the gradient is positive
why: The gradient points toward increasing loss. To minimize it, step the opposite way.
```

```quiz
at: 2:06:39
reveal: 2:07:03
q: What can happen if the learning rate is too large?
- Training overshoots and the loss can blow up (correct)
- Training always just converges faster
- The gradients become zero
why: The gradient only describes the loss very locally. A huge step can land somewhere completely different.
```

```quiz
at: 2:10:20
reveal: 2:11:04
q: The loss went down nicely. Is anything wrong with this training loop?
- Yes: the grads are never reset to zero (correct)
- No, it's correct
- Yes: the learning rate is too small
why: Every backward() uses +=, so gradients pile up across steps unless you zero them before backward().
```

```quiz
at: 2:12:50
reveal: 2:13:05
q: Why did the buggy version converge *faster*?
- Accumulated gradients acted like a huge step size (correct)
- Zeroing the grads slows the network down
- It was just luck
why: The problem is so easy that big steps still worked. On a harder problem the bug would hurt.
```
