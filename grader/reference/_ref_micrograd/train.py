# Reference training code: the loop from the video and the moons demo (demo.ipynb).
import random
from .nn import MLP


def squared_error_loss(ypred, ys):
    return sum((yout - ygt)**2 for ygt, yout in zip(ys, ypred))


def train_step(model, xs, ys, lr):
    # forward pass
    ypred = [model(x) for x in xs]
    loss = squared_error_loss(ypred, ys)

    # backward pass
    model.zero_grad()
    loss.backward()

    # update
    for p in model.parameters():
        p.data += -lr * p.grad

    return loss.data


def train_moons(X, y):
    random.seed(1337)
    model = MLP(2, [16, 16, 1], act='relu')
    for k in range(100):
        # svm "max-margin" loss + L2 regularization, as in demo.ipynb
        scores = [model(x) for x in X]
        losses = [(1 + -yi*scorei).relu() for yi, scorei in zip(y, scores)]
        data_loss = sum(losses) * (1.0 / len(losses))
        reg_loss = 1e-4 * sum(p*p for p in model.parameters())
        loss = data_loss + reg_loss

        model.zero_grad()
        loss.backward()

        learning_rate = 1.0 - 0.9*k/100
        for p in model.parameters():
            p.data -= learning_rate * p.grad
    return model
