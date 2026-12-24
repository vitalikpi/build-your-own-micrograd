# Stage 04 — backprop by hand. See stages/04-manual-backprop.md
# dL/d<node> for every node:
# a = 1.5
# b = -4.0
# c = 10.0
# f = -2.0
# e = a * b = -6
# d = e + c = 4
# L = d * f = -8

grads = {
    'L': 1.0,
    'd': -2.0,
    'f': 4.0,
    'e': -2.0,
    'c': -2.0,
    'a': 8.0,
    'b': -3.0,
}

# L after nudging every leaf by 0.01 * its grad and redoing the forward pass:
a = 1.5 + 0.01 * grads['a']
b = -4.0 + 0.01 * grads['b']
c = 10.0 + 0.01 * grads['c']
f = -2.0 + 0.01 * grads['f']
e = a * b
d = e + c
L = d * f

L_after_step = L
