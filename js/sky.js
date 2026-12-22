// Gök mekaniği: konumlar, gece penceresi, tur planı. Çizim ve arayüzden bağımsızdır.
const AE = Astronomy, RAD = Math.PI/180, MIN = 6e4, HOUR = 36e5;
const DIRS = ['kuzey','kuzeydoğu','doğu','güneydoğu','güney','güneybatı','batı','kuzeybatı'];
const dirName = az => DIRS[Math.round(az/45)%8];
const unit = (ra,dec) => [Math.cos(dec*RAD)*Math.cos(ra*RAD),Math.cos(dec*RAD)*Math.sin(ra*RAD),Math.sin(dec*RAD)];
const norm = v => {const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sep = (a,b) => Math.acos(Math.max(-1,Math.min(1,dot(a,b))))/RAD;
const mul = (m,v) => [m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const observer = p => new AE.Observer(p.lat,p.lon,0);
// J2000 → ufuk (x kuzey, y batı, z başucu), satır öncelikli 3×3
const horizonMatrix = (ms,p) => {const r=AE.Rotation_EQJ_HOR(new Date(ms),observer(p)).rot;return [r[0][0],r[1][0],r[2][0],r[0][1],r[1][1],r[2][1],r[0][2],r[1][2],r[2][2]]};
const altaz = h => ({alt:Math.asin(Math.max(-1,Math.min(1,h[2])))/RAD,az:(Math.atan2(-h[1],h[0])/RAD+360)%360});
const bodyVec = (id,ms,p) => {const e=AE.Equator(id,new Date(ms),observer(p),false,true);return Object.assign(norm([e.vec.x,e.vec.y,e.vec.z]),{dist:e.dist})};

const sky = {stars:[],named:{},cons:[],objects:[]};
function loadSky(stars,cons){
  sky.stars=stars.map(([ra,dec,mag,bv,name,desig,con])=>({kind:'star',ra,dec,mag,bv,name,desig,con,v:unit(ra,dec)}));
  for(const s of sky.stars) if(s.name&&!sky.named[s.name]) sky.named[s.name]=s;
  for(const d of DSO){d.v=unit(d.ra,d.dec);sky.named[d.id]=d}
  for(const s of SHOWERS) s.v=unit(s.ra,s.dec);
  sky.cons=cons.map(c=>({kind:'con',id:c.id,name:CON_TR[c.id],latin:c.name,v:unit(...c.at),segs:c.lines.map(l=>l.map(q=>unit(...q)))}));
  for(const p of PLANETS) p.kind='body';
  sky.objects=[...PLANETS,...sky.cons.filter((c,i)=>sky.cons.findIndex(x=>x.id===c.id)===i),...DSO,...sky.stars.filter(s=>s.name),...SHOWERS];
}
const vecOf = (o,ms,p) => o.kind==='body'?bodyVec(o.id,ms,p):o.v;
const altazOf = (o,ms,p) => altaz(mul(horizonMatrix(ms,p),vecOf(o,ms,p)));

// Öğleden öğleye 24 saatlik pencere; 10 dakikada bir örneklenir.
function nightWindow(start,p){
  const n={start,end:start+24*HOUR,s:[]};
  for(let i=0;i<=144;i++){const t=start+i*10*MIN,m=horizonMatrix(t,p);n.s.push({t,m,sun:altaz(mul(m,bodyVec('Sun',t,p))).alt,moon:altaz(mul(m,bodyVec('Moon',t,p))).alt})}
  const cr=(k,h,up)=>{const i=n.s.findIndex((a,i)=>i&&(up?n.s[i-1][k]<h&&a[k]>=h:n.s[i-1][k]>=h&&a[k]<h));if(i<0)return null;const a=n.s[i-1],b=n.s[i];return a.t+(h-a[k])/(b[k]-a[k])*(b.t-a.t)};
  n.set=cr('sun',-.83,false);n.rise=cr('sun',-.83,true);n.dusk=cr('sun',-12,false);n.dawn=cr('sun',-12,true);n.moonrise=cr('moon',-.8,true);n.moonset=cr('moon',-.8,false);
  n.darkest=n.s.reduce((a,b)=>b.sun<a.sun?b:a);
  n.lit=AE.Illumination('Moon',new Date(n.darkest.t)).phase_fraction;n.phase=AE.MoonPhase(new Date(n.darkest.t));
  const dark=n.s.filter(x=>x.sun<-9);n.moonShare=dark.length?dark.filter(x=>x.moon>5).length/dark.length:0;
  return n;
}
const noonBefore = (ms,p) => AE.SearchHourAngle('Sun',observer(p),0,new Date(ms),-1).time.date.getTime();
const nightContaining = (ms,p) => nightWindow(noonBefore(ms,p),p);
// Sabah saatlerinde “bu gece” önümüzdeki gecedir.
function tonight(now,p){let n=nightContaining(now,p);if(n.rise&&now>n.rise-20*MIN)n=nightWindow(noonBefore(n.end+6*HOUR,p),p);return n}
function bestStart(n,now){const cur=n.s.find(x=>Math.abs(x.t-now)<=5*MIN);if(cur&&cur.sun<-11)return now;return n.dusk&&n.dusk>now-10*MIN?n.dusk+5*MIN:n.darkest.t}

const PHASES=['Yeni ay','Büyüyen hilal','İlk dördün','Büyüyen şişkin ay','Dolunay','Küçülen şişkin ay','Son dördün','Küçülen hilal'];
const phaseName = a => {if(a<8||a>352)return PHASES[0];if(a<82)return PHASES[1];if(a<98)return PHASES[2];if(a<172)return PHASES[3];if(a<188)return PHASES[4];if(a<262)return PHASES[5];if(a<278)return PHASES[6];return PHASES[7]};

function showerState(s,ms,tz){
  const [y,m,d]=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(ms).split('-').map(Number);
  const day=(yy,q)=>Date.UTC(yy,q[0]-1,q[1])/864e5,cur=day(y,[m,d]);
  const off=[-1,0,1].map(k=>Math.round(day(y+k,s.peak)-cur)).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];
  const py=[-1,0,1].map(k=>y+k).find(yy=>Math.round(day(yy,s.peak)-cur)===off);
  const a=day(py-(s.from[0]>s.peak[0]?1:0),s.from),b=day(py,s.to);
  return {off,active:cur>=a&&cur<=b};
}

function planTour(n,from,p){
  let slots=n.s.filter(x=>x.sun<-9);
  if(!slots.length)slots=n.s.filter(x=>x.sun<n.darkest.sun+1);
  const later=slots.filter(x=>x.t>=from-5*MIN);if(later.length)slots=later;
  const t0=slots[0].t,pick=(vec,min,s=slots)=>{let best=null;for(const x of s){const alt=altaz(mul(x.m,vec(x.t))).alt;if(alt>=min)return{t:x.t,alt};if(!best||alt>best.alt)best={t:x.t,alt}}return best&&best.alt>=Math.min(min,12)?best:null};
  const out=[];
  const moonV=t=>bodyVec('Moon',t,p);
  if(n.lit>.02){const b=pick(moonV,14);if(b)out.push({id:'Moon',kind:'planet',body:PLANETS[1],must:1,...b})}
  const tw=n.s.filter(x=>x.sun<-7&&x.t>=from-5*MIN);
  for(const id of['Venus','Jupiter','Saturn','Mars','Mercury']){
    const v=t=>bodyVec(id,t,p),low=id==='Mercury'?7:id==='Venus'?10:20;
    const b=pick(v,low,id==='Mercury'||id==='Venus'?tw:slots);
    if(b&&b.alt>=(id==='Mercury'?7:10))out.push({id,kind:'planet',body:PLANETS.find(q=>q.id===id),must:1,...b});
  }
  const sh=SHOWERS.map(s=>({s,...showerState(s,t0,p.tz)})).filter(x=>x.active&&Math.abs(x.off)<=3).sort((a,b)=>Math.abs(a.off)-Math.abs(b.off))[0];
  if(sh){const b=pick(()=>sh.s.v,30);if(b)out.push({id:'shower',kind:'shower',shower:sh.s,off:sh.off,must:1,...b})}
  const cand=STOPS.map(st=>{const v=norm(st.at.map(a=>sky.named[a].v).reduce((a,b)=>a.map((x,i)=>x+b[i])));const b=pick(()=>v,st.min);return b&&{...st,kind:'stars',v,...b,score:st.w-(b.t-t0)/HOUR*1.1-(b.alt<st.min?3:0)}}).filter(Boolean).sort((a,b)=>b.score-a.score);
  out.push(...cand.slice(0,Math.max(4,10-out.length)));
  // Yakın saatleri tek saatte topla, her grupta en az dönüşle sırala
  out.sort((a,b)=>a.t-b.t);const tour=[];let i=0,lastAz=null;
  while(i<out.length){
    // Batmakta olan bir cisim grubu bekletmez
    const ok=t=>out.slice(i,j).every(s=>{const v=s.body?vecOf(s.body,t,p):s.shower?s.shower.v:s.v,a=altaz(mul(horizonMatrix(t,p),v)).alt;return a>=12||a>=s.alt-2});
    let j=i+1;while(j<out.length&&out[j].t-out[i].t<=50*MIN&&ok(out[j].t))j++;
    const g=out.slice(i,j),t=Math.max(i?0:from,g[g.length-1].t);
    for(const s of g){s.t=t;s.vec=s.body?vecOf(s.body,t,p):s.shower?s.shower.v:s.v;Object.assign(s,altaz(mul(horizonMatrix(t,p),s.vec)))}
    const d=(a,b)=>{const x=Math.abs(a-b)%360;return x>180?360-x:x};
    while(g.length){let k=0;if(lastAz!==null)g.forEach((s,q)=>{if(d(s.az,lastAz)<d(g[k].az,lastAz))k=q});else g.forEach((s,q)=>{if((s.id==='Moon')>(g[k].id==='Moon')||(g[k].id!=='Moon'&&s.must&&!g[k].must))k=q});const s=g.splice(k,1)[0];lastAz=s.az;tour.push(s)}
    i=j;
  }
  return tour;
}
