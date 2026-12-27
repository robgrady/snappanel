"""Check whole angle intervals of each rigid E3 stage using separating axes.

This is a floating point calculation on the published boxes. Touching faces
are allowed within 1e-6 mm, the same numerical threshold as the sample test.
"""
import numpy as np
from model import model, hinge, yaw
from sweep import envelopes, parked, unpack

EPS = 1e-6

def bernstein(a, b, c):
    # a*cos(angle) + b*sin(angle) + c, 0 to 90 degrees.
    # With t = tan(angle/2), multiply by positive 1+t^2 to get the
    # quadratic (a+c) + 2*b*t + (c-a)*t*t. Return its three control values.
    return np.stack([a+c, a+c+b, 2*(b+c)], axis=-1)

def check_bounds(coeff, context):
    # Each row is a box pair. A nonpositive upper bound on any projected
    # overlap separates that pair throughout the current time interval.
    for depth in range(26):
        coeff = coeff[(coeff.max(axis=-1) > -1e-10).all(axis=1)]
        if not len(coeff):
            return depth
        if np.any((coeff.min(axis=-1) > 0).all(axis=1)):
            raise ValueError(f'{context} has overlapping envelopes')
        lo, mid, hi = np.moveaxis(coeff, -1, 0)
        left = (lo+mid)/2
        right = (hi+mid)/2
        center = (left+right)/2
        coeff = np.concatenate([np.stack([lo,left,center],axis=-1),
                                np.stack([center,right,hi],axis=-1)])
    raise ArithmeticError(f'{context} has an unresolved angle interval')

def stage(moving, stationary, sign, lifting):
    axis = 0 if lifting else 2
    direction = 1 if lifting else -sign
    pivot = np.array(hinge if lifting else yaw)*[sign,1,1]
    f, g = (axis+1)%3, (axis+2)%3
    m, c, h = unpack(moving)
    s, o, k = unpack(stationary)
    # First rule out pairs separated on the invariant axis.
    i, j = np.nonzero(np.abs(c[:,axis,None]-o[None,:,axis]) <
                      h[:,axis,None]+k[None,:,axis]-EPS)
    if lifting:
        keep = np.array([s[b]['n']!='Pivot_axle' or m[a]['n'] not in
                         ('Pivot_hub','Main_beam') for a,b in zip(i,j)])
        i,j=i[keep],j[keep]
    x,y = (c[i]-pivot)[:,[f,g]].T
    dx,dy = h[i][:,[f,g]].T
    X,Y = (o[j]-pivot)[:,[f,g]].T
    U,V = k[j][:,[f,g]].T
    # Both directions of each stationary and moving rectangle axis.
    tests=[]
    for q in (-1,1):
        tests.extend([bernstein(dx+q*x,dy-q*direction*y,U-q*X-EPS),
                      bernstein(dy+q*y,dx+q*direction*x,V-q*Y-EPS),
                      bernstein(U-q*X,V-q*direction*Y,dx+q*x-EPS),
                      bernstein(V-q*Y,U+q*direction*X,dy+q*y-EPS)])
    if lifting:
        assert np.min(sign*c[:,0]-h[:,0]) > 0
    else:
        # Both sides can move independently if each stays on its own side.
        distance = bernstein(h[:,0]-sign*(c[:,0]-pivot[0]),
                             h[:,1]+sign*direction*(c[:,1]-pivot[1]),
                             -sign*pivot[0]+EPS)
        check_bounds(distance[:,None,:], 'center plane')
    return check_bounds(np.stack(tests,axis=1), 'lift' if lifting else 'swing')

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Use Python without optimization')
    # Regression check. A narrow positive interval invisible at 0, 45 and 90 degrees.
    try:
        check_bounds(np.array([[[-.062499, .187501, -.562499]]]), 'synthetic')
    except ValueError:pass
    else:raise AssertionError('Missed a narrow overlap')
    scene=[(d,c,h) for d in model for c,h in envelopes(d)]
    for desk in ('small','large','sf'):
        rig='sf' if desk=='sf' else 'mts'
        active=[a for a in scene if a[0]['r'] in ('all',desk,rig)]
        fixed=[a for a in active if a[0]['g'] not in ('lift','hot')]
        for side,sign in [('L',-1),('R',1)]:
            lift=[a for a in active if a[0]['s']==side and a[0]['g']=='lift']
            hot=[a for a in active if a[0]['s']==side and a[0]['g']=='hot']
            first=stage(lift,fixed+hot,sign,True)
            second=stage(hot,fixed+parked(lift,True),sign,False)
            try:stage(hot,lift,sign,False)
            except ValueError:pass
            else:raise AssertionError('Missed wrong order')
            print(desk,side,'both continuous stages separated, reverse order rejected, depths',first,second)
