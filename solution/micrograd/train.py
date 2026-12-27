from .nn import MLP

# Stages 11, 13 — squared_error_loss, train_step, train_moons. See stages/11-training-loop.md
def squared_error_loss(ypred, ys):
    """sum((yout - ygt)**2 for each pair) as a Value. (The video calls it MSE but uses a sum.)"""
    loss = 0.0
    for pred, y in zip(ys, ypred):
        loss += (y - pred) ** 2
    return loss

def train_step(model, xs, ys, lr):
    """One step of gradient descent, in the video's order:
       forward pass over all xs -> loss -> zero the grads -> loss.backward()
       -> p.data += -lr * p.grad for every parameter.
       Return the loss as a float, computed *before* the update."""

    ypred = []
    for x in xs:
        ypred.append(model(x))

    loss = squared_error_loss(ypred, ys)

    for param in model.parameters():
        param.grad = 0

    loss.backward()

    for param in model.parameters():
        param.data += -lr * param.grad

    return loss.data


def train_moons(X, y):
    """X: list of [x0, x1] points (two interleaving half-moons), y: list of labels -1 / +1.
    Train a classifier with your micrograd and return it.
    The returned model is called as model([x0, x1]) -> Value; score > 0 means class +1."""
    model = MLP(2, [16, 16, 1])

    for epoch in range(100): # believe it or not but this trivial solution works
        loss = train_step(model, X, y, 0.01)
        print(f"Epoch {epoch}. Loss: {loss}")

    return model