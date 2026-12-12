import json, numpy as np, os
from gen import synth
os.makedirs("/tmp/wwp/eval",exist_ok=True)
LT="en_US-libritts_r-medium"
cases=[]
for spk in (803,827,851,877,899): cases.append(("pos",f"hey teacher (US spk {spk})",[LT,"hey teacher",spk,1.0,0.667,0]))
cases+= [("pos","hey teacher (Hindi voice, pratham)",["hi_IN-pratham-medium","हे टीचर",None,1.0,0.667,0]),
 ("pos","hey teacher (Hindi voice, priyamvada)",["hi_IN-priyamvada-medium","हे टीचर",None,1.1,0.667,0]),
 ("pos","hey teacher (Malayalam voice, meera)",["ml_IN-meera-medium","ഹേ ടീച്ചർ",None,1.0,0.667,0]),
 ("pos","hey teacher (Malayalam voice, arjun)",["ml_IN-arjun-medium","ഹേ ടീച്ചർ",None,0.9,0.667,0]),
 ("pos","hey teacher (UK voice, alba)",["en_GB-alba-medium","hey teacher",None,1.0,0.667,0]),
 ("pos","hey teacher, what is photosynthesis (US 840)",[LT,"hey teacher, what is photosynthesis?",840,1.0,0.667,0])]
negs=["hey teach her","a group","hey guru","hey group","hey preacher","hey creature","my teacher gave us homework","the teacher is here","hey there","hey buddy","Photosynthesis happens in the leaves of green plants.","The Chola kings built the big temple in Thanjavur.","Can you repeat the question please?"]
for i,t in enumerate(negs): cases.append(("neg",t+f" (US spk {810+i*7})",[LT,t,810+i*7,1.0,0.667,0]))
cases.append(("neg","टीचर ने होमवर्क दिया (Hindi)",["hi_IN-pratham-medium","टीचर ने होमवर्क दिया",None,1.0,0.667,0]))
cases.append(("neg","ടീച്ചർ വന്നു (Malayalam)",["ml_IN-meera-medium","ടീച്ചർ വന്നു",None,1.0,0.667,0]))
man=[]
for k,(lab,name,job) in enumerate(cases):
    a=synth(job); f=f"/tmp/wwp/eval/{k:02d}.raw"; a.tofile(f); man.append({"label":lab,"name":name,"file":f})
rng=np.random.default_rng(5)
for name,a in [("silence 4 s",np.zeros(64000)),("white noise 4 s",rng.normal(0,800,64000)),("loud noise 4 s",rng.normal(0,5000,64000))]:
    f=f"/tmp/wwp/eval/{name.split()[0]}{len(man)}.raw"; np.clip(a,-32768,32767).astype(np.int16).tofile(f); man.append({"label":"neg","name":name,"file":f})
json.dump(man,open("/tmp/wwp/eval/manifest.json","w"),indent=1); print(len(man))
