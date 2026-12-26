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
