import json,sys,math
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
tag=sys.argv[1]; t0=float(sys.argv[2]) if len(sys.argv)>2 else 0; t1=float(sys.argv[3]) if len(sys.argv)>3 else 1e9
R=[r for r in json.load(open(f'{tag}-trace.json')) if t0<=r[0]<=t1]
T=[r[0] for r in R]
segs=[];
for r in R:
    if not segs or segs[-1][0]!=r[1]: segs.append([r[1],r[0],r[0]])
    segs[-1][2]=r[0]
print(' '.join(f"{n}:{b-a+1/30:.1f}" for n,a,b in segs))
d=lambda i:[0]+[(R[k][i]-R[k-1][i])*30 for k in range(1,len(R))]
fig,ax=plt.subplots(4,1,figsize=(15,11),sharex=True)
col={'reach':'#cfe','lower':'#fec','drag':'#fc9','curl':'#f99','hold':'#ddd','swing':'#9cf','spot':'#ccf','dump':'#c9f','back':'#9f9','idle':'#eee','cast':'#fcf'}
for a in ax:
    for n,s,e in segs: a.axvspan(s,e+1/30,color=col.get(n,'#fff'),alpha=.5)
for n,s,e in segs: ax[0].text(s,1.02,n,transform=ax[0].get_xaxis_transform(),fontsize=7,rotation=45)
deg=180/math.pi
ax[0].plot(T,[r[3]*deg for r in R],label='boom a1'); ax[0].plot(T,[r[4]*deg for r in R],label='stick a2'); ax[0].plot(T,[r[5]*deg for r in R],label='bucket a3'); ax[0].plot(T,[r[2]*deg for r in R],'k--',label='swing'); ax[0].set_ylabel('deg'); ax[0].legend(loc='upper right',ncol=4,fontsize=8)
ax[1].plot(T,[v*deg for v in d(3)],label='boom'); ax[1].plot(T,[v*deg for v in d(4)],label='stick'); ax[1].plot(T,[v*deg for v in d(5)],label='bucket'); sw=[]; 
for k in range(len(R)): 
    e=(R[k][2]-R[k-1][2]) if k else 0; e=math.atan2(math.sin(e),math.cos(e)); sw.append(e*30*deg)
ax[1].plot(T,sw,'k--',label='swing'); ax[1].set_ylabel('deg/s'); ax[1].set_ylim(-80,80); ax[1].legend(loc='upper right',ncol=4,fontsize=8)
ax[2].plot(T,d(9),label='boom cyl'); ax[2].plot(T,d(10),label='stick cyl'); ax[2].plot(T,d(11),label='bucket cyl'); ax[2].set_ylabel('cyl m/s (model)'); ax[2].set_ylim(-1.2,1.2); ax[2].legend(loc='upper right',ncol=3,fontsize=8); ax[2].axhline(0,color='k',lw=.5)
ax[3].plot(T,[r[6] for r in R],label='reach r'); ax[3].plot(T,[r[7] for r in R],label='tip y'); ax[3].plot(T,[r[12] for r in R],label='load'); ax[3].set_ylabel('m'); ax[3].legend(loc='upper right',ncol=3,fontsize=8)
plt.tight_layout(); plt.savefig(f'{tag}-plot.png',dpi=70)
mx=lambda i:max(abs(v) for v in d(i))
print('max cyl speed m/s model: boom %.2f stick %.2f bucket %.2f | max joint deg/s boom %.0f stick %.0f bucket %.0f swing %.0f'%(mx(9),mx(10),mx(11),mx(3)*deg,mx(4)*deg,mx(5)*deg,max(abs(v) for v in sw)))
