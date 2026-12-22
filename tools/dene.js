// node tools/dene.js — farklı yer ve tarihler için tur planını yazdırır
const fs=require('fs'),vm=require('vm'),path=require('path'),r=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx=vm.createContext({console,Intl,Date,self:{},window:{}});
vm.runInContext(r('vendor/astronomy-2.1.19.min.js')+';if(typeof Astronomy==="undefined")globalThis.Astronomy=self.Astronomy||window.Astronomy;',ctx);
ctx.S=JSON.parse(r('data/stars.json'));ctx.C=JSON.parse(r('data/constellations.json'));
vm.runInContext(r('js/data.js')+r('js/sky.js')+`
loadSky(S,C);
for(const s of STOPS)for(const a of [...s.at,...(s.ring||[]),...(s.lines||[]).flat(),...(s.dash||[]).flat()])if(!sky.named[a])console.log('EKSİK YILDIZ',s.id,a);
for(const c of sky.cons)if(!c.name)console.log('ADSIZ',c.id);
for(const [city,when] of [['İstanbul','2026-12-22T09:00Z'],['İstanbul','2026-12-22T21:00Z'],['İstanbul','2026-07-15T12:00Z'],['İstanbul','2026-04-10T12:00Z'],['Sidney','2026-12-22T09:00Z'],['Sidney','2026-06-15T05:00Z'],['Tromsø','2026-06-21T12:00Z'],['Tromsø','2026-12-21T12:00Z'],['Nairobi','2026-08-12T12:00Z'],['New York','2027-01-03T18:00Z'],['Reykjavik','2026-06-21T12:00Z']]){
 const p=CITIES.find(c=>c.name===city),now=Date.parse(when),f=t=>t?new Date(t).toLocaleString('tr',{timeZone:p.tz,day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'-',n=tonight(now,p),b=bestStart(n,now);
 console.log('\\n'+city,when,'| batış',f(n.set),'karanlık',f(n.dusk),'→',f(n.dawn),'doğuş',f(n.rise),'| Ay %'+Math.round(n.lit*100),phaseName(n.phase),n.moonShare.toFixed(2),'| açılış',f(b));
 for(const s of planTour(n,b,p))console.log('  ',f(s.t),s.id==='shower'?s.shower.name:s.id,'alt',s.alt.toFixed(0),dirName(s.az));
}`,ctx);
