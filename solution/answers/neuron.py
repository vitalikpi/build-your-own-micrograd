# Stage 05 — backprop through a neuron by hand. See stages/05-neuron-tanh.md
import math

# do/d<node> for every node:
grads = {
    'o': 1.0,
    'n': 0.48691431, # 1 - o**2
    'b': 0.48691431,
    'x1w1x2w2': 0.48691431,
    'x1w1': 0.48691431,
    'x2w2': 0.48691431,
    'x1': -0.8*0.48691431,
    'w1': 1.5*0.48691431,
    'x2': 0.6*0.48691431,
    'w2': (-1)*0.48691431,
}
