"""Anthropometric soft constraints in a shared equipment frame (metres).
Rows of links are signed linear combinations of landmark positions.
A hard contact always wins over a soft anatomical target.
"""
import numpy as np
from scipy.optimize import least_squares

def solve(points, links, lengths, tolerance, mobility, pins):
    ref=np.array(points,float)
    ref[list(pins)]=list(pins.values())
    active=np.array([i for i in range(len(ref)) if i not in pins])
    L=np.array(links,float)
    def expand(x):
        out=ref.copy()
        out[active]=x.reshape(-1,3)
        return out
    def cost(x):
        out=expand(x)
        err=(np.linalg.norm(L@out,axis=1)-lengths)/tolerance
        tether=(out-ref)/np.array(mobility)[:,None]
        return np.r_[err,tether.ravel()]
    result=least_squares(cost,ref[active].ravel(),loss='soft_l1',max_nfev=80)
    if not result.success: raise ValueError(result.message)
    return expand(result.x)

def fall(x,inner,outer):
    u=np.clip((x-inner)/(outer-inner),0,1)
    return 1-u*u*(3-2*u)

def diffuse(delta,graph,remap,iters):
    """Average UV duplicates before diffusing the FIELD, never the mesh."""
    n=np.bincount(remap)
    d=np.stack([np.bincount(remap,s)/n for s in delta.T],axis=1)
    for _ in range(iters): d=.35*d+.65*(graph@d)
    return d[remap]
