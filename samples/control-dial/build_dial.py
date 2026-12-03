from pathlib import Path
import math, struct
from collections import Counter
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection

out = Path(__file__).parent
n = 192
angles = np.arange(n) * (2 * math.pi / n)
# Each entry is radius, height, scallop depth, shaft flat, index depth.
profile = [(3,8,0,True,0),(3,0.4,0,True,0),(3.35,0,0,True,0),
           (13.4,0,0,False,0),(14,0.6,0,False,0),(14,1.4,0,False,0),
           (13.55,1.85,0,False,0),(13.55,2.2,0,False,0),(15,3.4,0.8,False,0),
           (15.5,4.2,1.25,False,0),(15.5,10.8,1.25,False,0),
           (14.8,11.7,0.65,False,0),(13.5,12.5,0,False,0),
           (12.8,12.95,0,False,0),(12,13.15,0,False,0),(11.7,13.15,0,False,0.65),
           (5.6,13.15,0,False,0.65),(5.1,13.15,0,False,0),(2,13.15,0,False,0)]
vertices = []
for r,z,d,shaft,mark in profile:
    for a in angles:
        radius = r-d*(0.5+0.5*math.cos(16*a))**1.5
        if shaft and math.cos(a)>0:
            radius = min(radius, (r-0.65)/math.cos(a))
        theta = math.atan2(math.sin(a),math.cos(a))
        depth=mark*max(0,1-abs(theta)/0.073)
        vertices.append((radius*math.cos(a),radius*math.sin(a),z-depth))
faces=[]
for k in range(len(profile)-1):
    for i in range(n):
        j=(i+1)%n
        a,b=k*n+i,k*n+j
        faces.extend([(a,b,a+n),(b,b+n,a+n)])
for k, reverse in [(0,True),(len(profile)-1,False)]:
    c=len(vertices)
    vertices.append((0,0,profile[k][1]))
    for i in range(n):
        a,b=k*n+i,k*n+(i+1)%n
        faces.append((c,b,a) if reverse else (c,a,b))
vertices=np.array(vertices)
tri=vertices[np.array(faces)]
cross=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
assert np.all(np.linalg.norm(cross,axis=1)>1e-8)
vol=np.einsum("ij,ij->i",tri[:,0],cross).sum()/6
assert vol>0
edges=Counter((a,b) for f in faces for a,b in zip(f,(f[1],f[2],f[0])))
assert all(v==1 and edges[(b,a)]==1 for (a,b),v in edges.items())
norm=cross/np.linalg.norm(cross,axis=1)[:,None]
path=out/"control-dial.stl"
with path.open("wb") as fp:
    fp.write(b"Original control dial, dimensions in millimetres".ljust(80,b" "))
    fp.write(struct.pack("<I",len(tri)))
    for normal,t in zip(norm,tri):
        fp.write(struct.pack("<12fH",*normal,*t.flatten(),0))
assert path.stat().st_size==84+50*len(tri)
fig=plt.figure(figsize=(8,4),facecolor="#f7f7f5")
for idx,(el,az) in enumerate([(33,-54),(-32,-50)],1):
    ax=fig.add_subplot(1,2,idx,projection="3d",computed_zorder=False)
    light=np.array([0.45,-0.43,0.77 if el>0 else -0.77])
    shade=0.48+0.42*np.maximum(0,norm@light)
    colors=np.stack((shade*.50,shade*.69,shade*.76),axis=1)
    ax.add_collection3d(Poly3DCollection(tri,facecolors=colors,linewidth=0,antialiased=False))
    ax.set(xlim=(-17,17),ylim=(-17,17),zlim=(-1,17))
    ax.set_box_aspect((34,34,18)); ax.set_proj_type("ortho")
    ax.view_init(el,az); ax.set_axis_off(); ax.set_facecolor("#f7f7f5")
fig.subplots_adjust(0,0,1,1,wspace=-0.06)
fig.savefig(out/"control-dial.png",dpi=115)
print(f"{len(tri)} triangles, closed oriented edges, {vol:.1f} cubic mm")
