# Stage 04 — backprop by hand. See stages/04-manual-backprop.md
#
# a = 1.5
# b = -4.0
# c = 10.0
# f = -2.0
# e = a * b
# d = e + c
# L = d * f
#
# grads['x'] is dL/dx: how much L changes if you nudge x and keep everything else fixed.
# Fill one in for every node:
grads = {
    'L': None,
    'd': None,
    'f': None,
    'e': None,
    'c': None,
    'a': None,
    'b': None,
}

# L after nudging every leaf (a, b, c, f) by 0.01 * its grad and redoing the forward pass:
L_after_step = None
