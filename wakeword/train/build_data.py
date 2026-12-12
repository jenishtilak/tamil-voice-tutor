import random, re, html, numpy as np, multiprocessing as mp, time
from gen import synth
import oww
random.seed(1); np.random.seed(1)
LT="en_US-libritts_r-medium"; HI=["hi_IN-pratham-medium","hi_IN-priyamvada-medium"]; ML=["ml_IN-meera-medium","ml_IN-arjun-medium"]; GB="en_GB-alba-medium"
harv=[html.unescape(s).strip() for s in re.findall(r"<li>\s*([^<]+)", open("harvard.html").read()) if len(s.strip())>10]
def p(): return round(random.uniform(0.75,1.4),2), round(random.uniform(0.4,0.9),2)
jobs=[]  # (job, label, split)
def add(v,t,spk,lab):
    ls,ns=p(); split="test" if ((spk is not None and spk>=800) or (spk is None and random.random()<0.15)) else "train"
    jobs.append(([v,t,spk,ls,ns,0],lab,split))
pos_en=["hey teacher","hey, teacher","hey teacher!","hey teacher?","hey teacher.","hay teacher"]
for i in range(2600): add(LT,random.choice(pos_en),random.randrange(904),1)
for v in HI:
    for i in range(350): add(v,random.choice(["हे टीचर","हे टीचर!","हे, टीचर","हेय टीचर","हे टीचर?"]),None,1)
for v in ML:
    for i in range(350): add(v,random.choice(["ഹേ ടീച്ചർ","ഹേയ് ടീച്ചർ","ഹേ ടീച്ചർ!","ഹേ, ടീച്ചർ"]),None,1)
for i in range(300): add(GB,random.choice(pos_en),None,1)
near=["hey teach her","hey preacher","hey creature","hey feature","hey cheetah","hey Peter","a teacher","the teacher","my teacher","teacher","hey","hey there","hey guru","a group","hey buddy","hey beach","hey reach her","hey richer","hey picture","hey keeper","hey sister","hey Jarvis","hey leader","hey speaker","hey tea","hey cheater","hey reacher","pay the teacher","they teach her","hey Tina","hey Siri","okay Google","hello","hi","next question","repeat please","open history","geography lesson two","I don't know","the answer is the Chola dynasty","play shooter","my teacher gave homework today","the teacher is coming","what is the capital of Tamil Nadu","hey what is this","stop","yes","no","one two three four five"]
for i in range(1800): add(LT,random.choice(near),random.randrange(904),0)
for s in harv:
    for k in range(2): add(LT,s,random.randrange(904),0)
for i in range(250): add(GB,random.choice(near+harv[:100]),None,0)
hin=["टीचर","हे","हेलो","नमस्ते","मेरा नाम राजा है","आज मौसम अच्छा है","यह सवाल बहुत आसान है","टीचर ने होमवर्क दिया","हे भगवान","अगला सवाल","मुझे नहीं पता","चलो पढ़ाई करते हैं","हे पीटर","हे टीना"]
mal=["ടീച്ചർ","ഹേ","ഹലോ","നമസ്കാരം","എന്റെ പേര് രാജ","ഇന്ന് നല്ല കാലാവസ്ഥ","അടുത്ത ചോദ്യം","എനിക്കറിയില്ല","ടീച്ചർ വന്നു","ഹേ പീറ്റർ","ചരിത്രം പഠിക്കാം"]
for v in HI:
    for i in range(250): add(v,random.choice(hin),None,0)
for v in ML:
    for i in range(250): add(v,random.choice(mal),None,0)
print("jobs",len(jobs)); t=time.time()
with mp.Pool(8) as pool: audio=pool.map(synth,[j[0] for j in jobs],chunksize=8)
print("synth s",round(time.time()-t))
def noise(n,kind=None):
    kind=kind or random.choice(["white","pink","brown","quiet"])
    w=np.random.randn(n)
    if kind in("pink","brown"):
        f=np.fft.rfft(w); fr=np.arange(len(f))+1; f/= (np.sqrt(fr) if kind=="pink" else fr); w=np.fft.irfft(f,n)
    w/= (np.std(w)+1e-9); return w*(0.02 if kind=="quiet" else 1)
def place(a,lab):
    a=a.astype(np.float32); a*=random.uniform(0.3,1.0)
    rms=np.sqrt(np.mean(a**2))+1e-6
    pre=int(16000*random.uniform(1.0,2.0)); post=int(16000*random.uniform(0.0,0.3)) if lab else int(16000*0.5)
    x=np.concatenate([np.zeros(pre),a,np.zeros(post)])
    snr=random.uniform(5,35) if random.random()<0.8 else 60
    x=x+noise(len(x))*rms/(10**(snr/20))
    return np.clip(x,-32768,32767).astype(np.int16), pre+len(a)
X={"train":[[],[]],"test":[[],[]]}
t=time.time()
for (job,lab,split),a in zip(jobs,audio):
    x,end=place(a,lab); e=oww.embeddings(x); W=oww.windows(e)
    if len(W)==0: continue
    # window i covers audio up to sample (i+16-1)*1280+76*160 approx (embedding j ends at mel frame 8j+76)
    ends=np.array([((i+15)*8+76)*160 for i in range(len(W))])
    if lab:
        sel=np.where((ends>=end)&(ends<=end+16000*0.35))[0]
        X[split][0].append(W[sel]); X[split][1].append(np.ones(len(sel)))
    else:
        X[split][0].append(W); X[split][1].append(np.zeros(len(W)))
# pure noise negatives
for k in range(120):
    x=(noise(16000*4)*random.choice([50,300,1500,5000])).astype(np.int16); W=oww.windows(oww.embeddings(x))
    sp="test" if k%6==0 else "train"; X[sp][0].append(W); X[sp][1].append(np.zeros(len(W)))
print("feat s",round(time.time()-t))
for sp in X:
    Xa=np.concatenate(X[sp][0]).astype(np.float32); ya=np.concatenate(X[sp][1]).astype(np.float32)
    np.save(f"/tmp/wwp/X_{sp}.npy",Xa.astype(np.float16)); np.save(f"/tmp/wwp/y_{sp}.npy",ya); print(sp,Xa.shape,ya.sum())
# save some raw test clips for later eval
