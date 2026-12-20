# Stage 05 — backprop through a neuron by hand. See stages/05-neuron-tanh.md
import math

# do/d<node> for every node:
grads = {
    'o': None,
    'n': None,
    'b': None,
    'x1w1x2w2': None,
    'x1w1': None,
    'x2w2': None,
    'x1': None,
    'w1': None,
    'x2': None,
    'w2': None,
}
