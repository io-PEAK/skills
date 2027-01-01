#!/usr/bin/env python3
"""Small fixtures to make sure patch motion diagnostic distinguishes shift,
fixed texture, unrelated texture, and ambiguous uniform regions."""
import random,runpy
from pathlib import Path
f=runpy.run_path(str(Path(__file__).with_name('compare-motion.py')))['compare_pair']
w,h=42,32
rng=random.Random(5)
a=bytes(rng.randrange(256) for _ in range(w*h*3))
b=bytearray(len(a))
for y in range(h):
    for x in range(w):
        j=(y*w+x)*3
        k=(((y-1)%h)*w+(x-2)%w)*3
        b[j:j+3]=a[k:k+3]
r=f(a,b,w,h,3,2)
assert (r['dx'],r['dy'],r['compensated_change'])==(2,1,0)
s=f(a,a,w,h,3,2)
assert (s['dx'],s['dy'],s['compensated_change'])==(0,0,0)
noisy=bytes(rng.randrange(256) for _ in a)
assert f(a,noisy,w,h,3,2)['compensated_change']>.99
flat=bytes([15])*len(a)
assert f(flat,flat,w,h,3,2)['ambiguous']
print('Translated, fixed, noise and ambiguity fixtures passed')
