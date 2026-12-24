# A trilha eletrônica própria dos comerciais do Treino Livre (sem direito autoral de terceiros).
# Uso: python3 material/trilha-eletronica.py <segundos> <saida.wav> [BPM] [tom: 0-11 semitons]
import numpy as np, wave, sys
SR=48000; BPM=float(sys.argv[3]) if len(sys.argv)>3 else 126; TOM=2**(int(sys.argv[4])/12) if len(sys.argv)>4 else 1; b=60/BPM; dur=float(sys.argv[1]); n=int(SR*dur)
out=np.zeros(n)
def add(sig,t):
    i=int(t*SR); j=min(n,i+len(sig))
    if i<n: out[i:j]+=sig[:j-i]
def env(L,a=0.002,d=0.2):
    t=np.arange(int(L*SR))/SR; return np.minimum(t/a,1)*np.exp(-t/d)
rng=np.random.default_rng(7)
def kick():
    L=0.35;t=np.arange(int(L*SR))/SR;f=50+110*np.exp(-t*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)*1.0
def hat(o=False):
    L=0.25 if o else 0.05; s=rng.standard_normal(int(L*SR)); s=np.diff(s,prepend=0)
    return s*env(L,0.001,0.08 if o else 0.015)*0.18
def clap():
    L=0.25; s=rng.standard_normal(int(L*SR)); s=np.convolve(s,np.ones(6)/6,'same')
    e=env(L,0.001,0.06); e[:int(0.01*SR)]*=1.3
    return s*e*0.45
def nota(freq,L,vol,tipo='saw'):
    t=np.arange(int(L*SR))/SR
    if tipo=='saw': s=sum(np.sin(2*np.pi*freq*k*t)/k for k in range(1,9))
    else: s=np.sin(2*np.pi*freq*t)
    return s*env(L,0.005,L*0.6)*vol
# progressão Am F C G (bass e acorde stab)
prog=[(55.0,[220,261.6,329.6]),(43.65,[174.6,220,261.6]),(65.4,[261.6,329.6,392]),(49.0,[196,246.9,293.7])]
prog=[(b0*TOM,[a*TOM for a in ac]) for b0,ac in prog]
bar=4*b; nb=int(dur/bar)+1
for k in range(nb):
    t0=k*bar; baixo,acorde=prog[k%4]; intro=k<1
    for q in range(4):
        tq=t0+q*b
        if not intro: add(kick(),tq)
        add(hat(), tq+b/2); add(hat(), tq+b/4*3*0+b*0.75) if not intro else None
        if q in (1,3) and not intro: add(clap(),tq)
        # baixo em colcheias fora do tempo
        if not intro: add(nota(baixo,b/2*0.9,0.35,'saw'),tq+b/2)
    for q in (0,1.5,3):
        add(sum(nota(f*2,0.22,0.06) for f in acorde), t0+q*b)
    # subida a cada 8 compassos
    if k%8==7:
        L=bar; s=rng.standard_normal(int(L*SR)); s=np.diff(s,prepend=0)*np.linspace(0,0.25,len(s)); add(s,t0)
out=np.tanh(out*1.2)*0.8
f=np.linspace(0,1,int(SR*1.5)); out[:len(f)]*=f; out[-len(f):]*=f[::-1]
st=np.stack([out,out],1); st=(st*32767).astype(np.int16)
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
