# Synthesized sound for the ring test (run from the repo root with a Python that has numpy) -> out/ringtest/sfx.wav
import numpy as np, wave
SR=48000; T=8.0; n=int(SR*T); t=np.arange(n)/SR; r=np.random.RandomState(1); L=np.zeros(n); Rr=np.zeros(n)
def filt(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); return np.fft.irfft(X,len(x))
def add(x,at,g=1,pan=0):
    i=int(at*SR); m=min(len(x),n-i)
    if m>0: L[i:i+m]+=x[:m]*g*(1-max(0,pan)); Rr[i:i+m]+=x[:m]*g*(1+min(0,pan))
ss=lambda x:(lambda y:y*y*(3-2*y))(np.clip(x,0,1))
CUT=3.75; gate=1-ss((t-CUT+.05)/.08)
for f0,p,rate,g in ((4300,-.5,2.1,.012),(4850,.5,1.7,.010),(3900,0,2.6,.007)):   # crickets
    add(np.sin(2*np.pi*f0*t)*(np.sin(2*np.pi*28*t)>0)*np.clip(np.sin(2*np.pi*rate*t+p*4),0,1)**2*gate,0,g*1.4,p)
add(filt(r.randn(n),120,700)*gate*(.6+.4*np.sin(t*.9)),0,.045)
def clink(f,d,g):
    x=np.arange(int(SR*d))/SR; return g*sum(a*np.sin(2*np.pi*f*k*x+k)*np.exp(-x*(3.2+k*1.5)) for k,a in ((1,1),(2.76,.7),(5.4,.45),(8.93,.28),(1.004,.8),(2.79,.5)))
def rustle(d): x=np.arange(int(SR*d))/SR; return filt(r.randn(len(x))*(r.rand(len(x))>.6),900,6000)*np.exp(-x*9)
for at,g in ((.72,1),(1.30,.55),(1.62,.3)): add(clink(1480+90*g,2.4,.10*g),at); add(rustle(.6),at,.55*g,-.2)
add(np.sin(2*np.pi*2100*t)*np.exp(-((t-.35)/.25)**2)*np.sin(2*np.pi*11*t)**2,0,.02)
for f,g in ((55,.16),(82.4,.11),(110,.07),(164.8,.035)): add(np.sin(2*np.pi*f*t+.6*np.sin(t*3))*ss((t-1.6)/2.1)*(1-ss((t-7.2)/.8)),0,g)
add(clink(740,3,.05),1.9); 
w=filt(r.randn(n),250,2600)*np.exp(-np.clip(CUT-t,0,9)*3.4)*(t<CUT); add(w,0,.5)
def boom(d=1.8,f=52): x=np.arange(int(SR*d))/SR; return np.sin(2*np.pi*(f*x+26*(1-np.exp(-x*9))/9))*np.exp(-x*3.0)
add(boom(),CUT,.75)
wh=filt(r.randn(int(SR*1.2)),90,1500); x=np.arange(len(wh))/SR; add(wh*np.exp(-x*3.5)*ss(x/.03),CUT,.9)
roar=filt(r.randn(n),45,520)*(.75+.25*filt(r.randn(n),.5,5)/.012*.02)*ss((t-CUT)/.2)*(.7+.5*ss((t-CUT-1.2)/2)); add(roar,0,.55)
add(filt(r.randn(n),500,3200)*ss((t-CUT)/.2),0,.10)
for k in range(230):
    at=CUT+r.rand()*4.2; d=int(SR*r.uniform(.003,.018)); add(r.randn(d)*np.exp(-np.arange(d)/d*5),at,r.uniform(.04,.26)*r.rand(),r.uniform(-.8,.8))
for at,g in ((CUT+1.3,.6),(CUT+2.0,.5),(CUT+2.9,.65)): add(boom(1.6,46),at,g); q=filt(r.randn(int(SR*.9)),80,1100); x=np.arange(len(q))/SR; add(q*np.exp(-x*4)*ss(x/.05),at,.5,r.uniform(-.4,.4))
e=1-ss((t-7.55)/.45); S=np.stack([L*e,Rr*e],1); S=np.tanh(S*1.25); S*=.89/np.abs(S).max()
f=wave.open('out/ringtest/sfx.wav','wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((S*32767).astype('<i2').tobytes()); f.close(); print('ok')
