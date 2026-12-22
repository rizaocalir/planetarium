import json,sys,base64,io,numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops
S,O=sys.argv[1:3]
s=json.load(open(S+'/stars.6.json'))['features'];n=json.load(open(S+'/starnames.json'))
rows=[]
for f in sorted(s,key=lambda f:f['properties']['mag']):
  i=n.get(str(f['id']),{});ra,de=f['geometry']['coordinates']
  try:bv=round(float(f['properties']['bv']),2)
  except:bv=.5
  nm=i.get('name','')
  if nm=='Navi': nm='Gamma Cas'
  if nm=='Shedar': nm='Schedar'
  rows.append([round(ra%360,3),round(de,3),f['properties']['mag'],bv,nm,i.get('desig',''),i.get('c','')])
open(O+'/stars.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n')
L={f['id']:f['geometry']['coordinates'] for f in json.load(open(S+'/constellations.lines.json'))['features']}
C=[];seen={}
for f in json.load(open(S+'/constellations.json'))['features']:
  p=f['properties'];r=dict(id=f['id'],name=p['la'] if p['la'] else p['name'],en=p['en'],at=[round(x,2) for x in f['geometry']['coordinates']],lines=[[[round(a,2),round(b,2)] for a,b in l] for l in L.get(f['id'],[])])
  if f['id'] in seen: r['lines']=[]
  seen[f['id']]=1;C.append(r)
print([c['id'] for c in C if not c['lines']],set(L)-set(seen))
open(O+'/constellations.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in C)+'\n]\n')
G=np.array([[-.0548755604,-.8734370902,-.4838350155],[.4941094279,-.4448296300,.7469822445],[-.8676661490,-.1980763734,.4559837762]])
N=3000;k=N/2/150
A=np.zeros((N,N),float)
for f,w in zip(json.load(open(S+'/mw.json'))['features'],[.16,.2,.22,.22,.2]):
  for poly in f['geometry']['coordinates']:
    m=Image.new('1',(N,N))
    for ring in poly:
      a=np.radians(np.array(ring));v=np.stack([np.cos(a[:,1])*np.cos(a[:,0]),np.cos(a[:,1])*np.sin(a[:,0]),np.sin(a[:,1])])
      g=G@v;l=np.arctan2(g[1],g[0]);r=(np.degrees(np.arcsin(np.clip(g[2],-1,1)))+90)*k
      if len(l)<3:continue
      t=Image.new('1',(N,N));ImageDraw.Draw(t).polygon([(N/2+x,N/2+y) for x,y in zip(r*np.cos(l),r*np.sin(l))],fill=1);m=ImageChops.logical_xor(m,t)
    A+=w*np.array(m)
W,H=1024,512
l=(np.arange(W)+.5)/W*2*np.pi-np.pi;b=90-(np.arange(H)+.5)/H*180
l,b=np.meshgrid(l,b);r=(b+90)*k
x=np.clip(N/2+r*np.cos(l),0,N-1).astype(int);y=np.clip(N/2+r*np.sin(l),0,N-1).astype(int)
T=np.where(b<58,A[y,x],0)
T=np.concatenate([T]*3,1);im=Image.fromarray((np.clip(T,0,1)*255).astype('uint8'))
q=sum(np.array(im.filter(ImageFilter.GaussianBlur(z)),float)*w for z,w in((2,.4),(5,.35),(14,.25)))[:,W:2*W]
im=Image.fromarray(np.clip(q,0,255).astype('uint8'));bio=io.BytesIO();im.save(bio,'JPEG',quality=82)
open(O+'/milkyway.json','w').write('[\n'+json.dumps({"src":"data:image/jpeg;base64,"+base64.b64encode(bio.getvalue()).decode()})+'\n]\n')
