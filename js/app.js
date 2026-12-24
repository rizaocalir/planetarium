// Arayüz ve durum
{
const KEY='gezegenevi-v1',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const S={place:null,t:Date.now(),n:null,live:false,run:false,darkness:saved.darkness??2,tour:[],i:-1,mode:'intro',sel:null,auto:!still,speak:false,isTonight:true};
Object.assign(layers,saved.layers||{},{air:true});
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({place:S.place,darkness:S.darkness,layers,mini:S.mini}))}catch{}};
const fmt=(ms,o)=>new Intl.DateTimeFormat('tr-TR',{timeZone:S.place.tz,...o}).format(ms);
const hm=ms=>ms?fmt(ms,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).replace(':','.'):'–';
const ymd=(ms,tz=S.place.tz)=>new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(ms);
const deg=x=>Math.round(x)+'°',nf=(x,d=1)=>x.toLocaleString('tr-TR',{maximumFractionDigits:d,minimumFractionDigits:d});
const I={play:'<svg viewBox="0 0 24 24"><path d="M7 4.500v15l12-7.500z"/></svg>'.replace(/\.500/g,'.5'),pause:'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',prev:'<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',voice:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/></svg>'.replace('6.500','6.5')};

// ---- konum tahmini
function guessPlace(){const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;const c=tz==='Europe/Istanbul'||tz==='Turkey'?CITIES.find(c=>c.name==='İstanbul'):CITIES.find(c=>c.tz===tz);if(c)return{...c};
  const off=-new Date().getTimezoneOffset(),near=CITIES.find(c=>{const p=new Intl.DateTimeFormat('en',{timeZone:c.tz,timeZoneName:'longOffset'}).format().match(/GMT([+-]\d+):?(\d+)?/);return(p?+p[1]*60+Math.sign(+p[1])*+(p[2]||0):0)===off});return{...(near||CITIES.find(c=>c.name==='İstanbul'))}}

// ---- anlık gök durumu
let cache={};
function state(){const p=S.place;if(cache.t!==S.t||cache.p!==p){const M=horizonMatrix(S.t,p);const bodies=PLANETS.map(o=>{const v=bodyVec(o.id,S.t,p);return{o,v,h:mul(M,v)}});cache={t:S.t,p,M,bodies,sunAlt:altaz(bodies[0].h).alt,moonAlt:altaz(bodies[1].h).alt,lit:AE.Illumination('Moon',new Date(S.t)).phase_fraction}}
  return{...cache,stop:S.mode==='tour'?S.tour[S.i]:null,sel:S.mode==='object'?S.sel:null,darkness:S.darkness,now:performance.now()}}
let need=true;window.redraw=()=>{need=true};

// ---- görünüm yerleşimi
let aim={};
// Telefonda kart küçük başlar; ok düğmesi açıp kapatır. Kart içeriği her yenilendiğinde düğme yeniden eklenir.
S.mini=saved.mini??true;
function foldUI(){const c=$('card');c.classList.toggle('mini',S.mini);c.classList.toggle('home',S.mode==='intro');let b=$('fold');if(!b){b=document.createElement('button');b.id='fold';b.innerHTML='<svg viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></svg>';c.prepend(b)}b.ariaExpanded=!S.mini;b.ariaLabel=b.title=S.mini?'Ayrıntıları aç':'Ayrıntıları gizle'}
function layout(jump){foldUI();const c=$('card').getBoundingClientRect(),land=H<=500,wide=W>720||land,foot=H-$('sky-foot').offsetHeight,top=wide?(land?10:70):$('dateBtn').getBoundingClientRect().bottom,bot=wide?foot:S.mini?c.top:Math.max(c.top,top+180);const x0=land||W>900?c.right:0;uiBoxes=['title','placeBtn','dateBtn','q','card','tools'].map(i=>$(i).getBoundingClientRect()).filter(r=>r.width).map(r=>[r.x,r.y,r.width,r.height]).concat([[0,foot,W,H-foot]]);aim={cx:(x0+W)/2,cy:(top+bot)/2,span:Math.max(200,Math.min(W-x0,(bot-top)*1.12))};if(jump)Object.assign(view,aim);need=true}

// ---- uçuş
let fly=null;
function goTo(o,ms=1800){const to={az:view.az,alt:view.alt,fov:view.fov,t:S.t,...o};to.alt=clamp(to.alt,-5,89);const d=((to.az-view.az)%360+540)%360-180;if(still)ms=0;const dt=Math.abs(to.t-S.t);if(dt>20*MIN)ms=Math.max(ms,3200);
  fly={s:performance.now(),ms,f:{...view,t:S.t},d,to};need=true;return ms}
function stepFly(now){if(!fly)return;const u=fly.ms?clamp((now-fly.s)/fly.ms,0,1):1,e=u<.5?4*u**3:1-(-2*u+2)**3/2,{f,to,d}=fly;view.az=(f.az+d*e+360)%360;view.alt=f.alt+(to.alt-f.alt)*e;view.fov=f.fov+(to.fov-f.fov)*e+(fly.ms?Math.sin(Math.PI*e)*Math.min(30,Math.abs(d)*.25):0);if(to.t!==f.t)setTime(f.t+(to.t-f.t)*e);if(u>=1)fly=null;need=true}

// ---- zaman
function setTime(t){S.t=t;if(t<S.n.start||t>S.n.end){S.n=nightContaining(t,S.place);drawTrack()}updateClock();need=true}
function updateClock(){$('hhmm').textContent=hm(S.t);const a=altaz(mul(horizonMatrix(S.t,S.place),bodyVec('Sun',S.t,S.place))).alt;$('phase').textContent=a>-.83?'Gündüz':a>-6?'Alacakaranlık':a>-18?(a>-12?'Hava kararıyor'.replace('kararıyor',S.t<S.n.darkest.t?'kararıyor':'aydınlanıyor'):'Neredeyse karanlık'):'Tam karanlık';if(document.activeElement!==$('slider')||S.run||fly)$('slider').value=(S.t-S.n.start)/MIN;$('slider').setAttribute('aria-valuetext',hm(S.t))}
function drawTrack(){const n=S.n;$('bar').style.background='linear-gradient(90deg,'+n.s.filter((_,i)=>i%4===0).map(x=>{const a=x.sun;return a>0?'#8fc3dc':a>-6?'#5b86a3':a>-12?'#2f5470':a>-18?'#1b3547':'#0a1a24'}).join()+')';
  let h='';const m0=Math.ceil(n.start/HOUR)*HOUR;for(let t=m0;t<n.end;t+=HOUR){const hh=+fmt(t,{hour:'2-digit',hourCycle:'h23'});const x=(t-n.start)/(24*HOUR)*100;if(hh%3===0&&x>3&&x<97)h+=`<span style="left:${x}%">${String(hh).padStart(2,'0')}</span>`}$('ticks').innerHTML=h}
function stopClock(){S.live=S.run=false;runIcon()}
function runIcon(){$('run').innerHTML=S.run?I.pause:I.play;const l=S.run?'Durdur':'Geceyi hızlı oynat';$('run').ariaLabel=l;$('run').title=l}

// ---- gece kurulumu
function setNight(ms,opt={}){const now=Date.now();S.isTonight=ms===null;S.n=ms===null?tonight(now,S.place):nightContaining(ms,S.place);S.from=S.isTonight?bestStart(S.n,now):(S.n.dusk?S.n.dusk+5*MIN:S.n.darkest.t);S.tour=planTour(S.n,S.from,S.place);S.live=S.isTonight&&Math.abs(S.from-now)<MIN;S.run=false;S.t=S.from;S.i=-1;S.sel=null;layers.air=true;layersUI();cache={};
  $('title').textContent=S.isTonight?'Bu gece gökyüzü':fmt(S.n.start,{day:'numeric',month:'long'})+' gecesi';$('placeBtn').textContent=S.place.name;$('dateBtn').textContent=fmt(S.n.start,{day:'numeric',month:'long',year:'numeric',weekday:'long'});
  runIcon();drawTrack();updateClock();const f=S.tour[0];if(f)goTo({az:f.az,alt:clamp(f.alt,24,60),fov:92},opt.jump?0:1600);intro()}
const noonOf=s=>{const[y,m,d]=s.split('-').map(Number);const u=new Date(0);u.setUTCFullYear(y,m-1,d);let t=u.getTime()+12*HOUR-S.place.lon/15*HOUR;while(ymd(t+3*HOUR)<s)t+=6*HOUR;return t+2*HOUR};

const stopName=s=>s.kind==='planet'?s.body.name:s.kind==='shower'?s.shower.name:s.title;
function moonLine(n){if(n.lit<.05)return'Ay neredeyse hiç yok; sönük yıldızlar ve Samanyolu için ideal bir gece.';const share=n.moonShare>.75?'gecenin neredeyse tamamında':n.moonShare>.4?'gecenin büyük bölümünde':n.moonShare>.08?'gecenin bir bölümünde':null;
  return`Ay %${Math.round(n.lit*100)} aydınlık (${phaseName(n.phase).toLocaleLowerCase('tr')})${share?` ve ${share} ufkun üstünde`:n.darkest.sun<-9?', ama karanlık saatlerde gökte değil':''}.`+(share&&n.lit>.6?' Sönük cisimler onun ışığında zor seçilir.':'')}
function intro(){S.mode='intro';hush();const n=S.n,mins=Math.max(1,Math.round(S.tour.reduce((a,s)=>a+dwell(s),0)/6e4));
  const dark=n.dusk&&n.dawn?`Gök <b>${hm(n.dusk)}</b> ile <b>${hm(n.dawn)}</b> arasında karanlık.`:n.darkest.sun>-.83?'Bu gece Güneş hiç batmıyor. Tur, gün ışığını kaldırıp arkasındaki yıldızları gösterir.':n.darkest.sun>-12?'Bu gece gök tam kararmıyor. Tur, alacakaranlığı kaldırıp arkasındaki yıldızları gösterir.':'Bu gece uzun süre karanlık.';
  $('card').innerHTML=`<p>${dark} ${moonLine(n)}</p><div class="act"><button class="go" id="start">Turu başlat</button><small>${S.tour.length} durak, yaklaşık ${mins} dakika</small></div><ol>${S.tour.map((s,i)=>`<li><button data-i="${i}"><time>${hm(s.t)}</time><span>${esc(stopName(s))}</span></button></li>`).join('')}</ol>
  <details><summary>Veri ve doğruluk</summary><p>Konumlar tarayıcınızda <a href="https://github.com/cosinekitty/astronomy">Astronomy Engine</a> ile hesaplanır; yıldızlar, takımyıldız çizgileri ve Samanyolu <a href="https://github.com/ofrohn/d3-celestial">d3-celestial</a> verisidir (© 2015 Olaf Frohn). Hava durumu ve çevrenizdeki engeller hesaba katılmaz. Ay ve gezegenler seçilsin diye büyütülerek çizilir.</p></details>`;
  $('card').scrollTop=0;layout();need=true}

// ---- tur
const height=a=>a<12?'ufka çok yakın':a<28?'ufkun biraz üstünde':a<55?'orta yükseklikte':a<75?'yüksekte':'neredeyse tam tepede';
function stopText(s){
  const n=S.n,near=(id)=>{if(id==='Moon')return'';const m=bodyVec('Moon',s.t,S.place),d=sep(m,s.vec);return d<9?` Ay hemen yanında, yalnız ${Math.round(d)} derece ötede.`:''};
  if(s.id==='Moon'){const con=CON_TR[conOf(s.vec)],a=n.phase;const look=n.lit>.93?'Işık tam karşıdan geldiği için gölge azdır; kraterler silikleşir, koyu düzlükler öne çıkar. Güneydeki Tycho kraterinden yayılan parlak çizgileri arayın.':n.lit<.35?'Karanlık bölümün de hafifçe seçildiğine dikkat edin: o, Dünya’dan yansıyıp Ay’a düşen ışıktır.':'Aydınlıkla karanlığın sınırına bakın; gölgeler orada uzadığı için kraterler en belirgin hâlini alır.';
    const q=AE.SearchMoonPhase(a<180?180:0,new Date(s.t),32);return{see:'Çıplak göz; kraterler için dürbün',text:`${phaseName(a)}, ${con} yönünde. Yüzünün %${Math.round(AE.Illumination('Moon',new Date(s.t)).phase_fraction*100)} kadarı aydınlık. ${look} Bir sonraki ${a<180?'dolunay':'yeni ay'}: ${fmt(q.date,{day:'numeric',month:'long'})}.`}}
  if(s.kind==='planet'){const il=AE.Illumination(s.id,new Date(s.t));return{see:s.body.see,text:`${CON_TR[conOf(s.vec)]} yönünde, ${nf(il.mag)} kadir parlaklıkta. ${s.body.about}${near(s.id)}`}}
  if(s.kind==='shower'){const k=s.shower,o=s.off;const when=o===0?'Doruk gecesi bu gece.':o>0?`Doruğa ${o} gün var.`:`Doruk ${-o} gün önceydi.`;return{see:'Çıplak göz; dürbün kullanmayın',text:`${when} Bu meteorlar ${k.src} bıraktığı toz taneleridir. Kusursuz bir gökte doruk saatinde en çok ${k.zhr} kadar beklenir; gerçekte bundan az görürsünüz${n.lit>.5&&n.moonShare>.4?', bu gece Ay ışığı yüzünden epey az':''}. Saçılma noktasına değil göğün geniş bölümüne bakın ve gözünüze 20 dakika tanıyın. Ekrandaki meteorlar hızlandırılmıştır.`}}
  return{see:s.see,text:s.text+(['sagittarius','clouds','andromeda'].includes(s.id)&&n.lit>.6&&n.moonShare>.4?' Bu gece Ay ışığı işi zorlaştırıyor; aysız bir gecede yeniden deneyin.':'')}}
const conOf=v=>{const ra=(Math.atan2(v[1],v[0])/RAD+360)%360/15;return AE.Constellation(ra,Math.asin(v[2])/RAD).symbol};
const dwell=s=>7000+(s.words??=stopText(s).text.split(' ').length)*400;
let dwellAt=0,dwellMs=0;
function showStop(i,manual){
  if(i>=S.tour.length)return ending();S.i=i;S.mode='tour';stopClock();const s=S.tour[i],x=stopText(s),prev=S.t;
  if(S.n.darkest.sun>-9&&layers.air){layers.air=false;layersUI()}
  const jump=s.t-prev;const fov=s.kind==='planet'?(s.id==='Moon'?34:46):s.kind==='shower'?85:s.fov;
  $('card').innerHTML=`<div id="prog"><i></i></div><h2>${esc(stopName(s))}</h2><p class="meta where"><b>${hm(s.t)}</b>, ${dirName(s.az)} yönünde, ${height(s.alt)} (${deg(s.alt)})${jump>40*MIN?`. Saati ${hm(s.t)} yaptık; gök bu arada döndü.`:''}</p>
  ${s.kind==='planet'?'<div class="eye"><canvas width="192" height="192" id="eye"></canvas><span id="cap"></span></div>':''}<p>${esc(x.text)}</p><p class="meta">Nasıl görülür: <b>${esc(x.see)}</b></p>
  <div class="act nav"><button class="ic" id="pv" aria-label="Önceki durak" title="Önceki durak">${I.prev}</button><button class="ic" id="pp"></button>${trVoice()?`<button class="ic" id="vo" aria-label="Sesli anlat" title="Sesli anlat" aria-pressed="${S.speak}">${I.voice}</button>`:''}<button class="go" id="nx">${i+1<S.tour.length?'Sonraki':'Turu bitir'}</button><button class="txt" id="quit" title="Durak listesi">${i+1} / ${S.tour.length}</button></div>`;
  $('card').scrollTop=0;if(s.kind==='planet')$('cap').textContent=cap(eyepiece($('eye'),s.id,s.t));ppIcon();layout();
  const wide=view.span<420?1.15:1,ms=goTo({az:s.az,alt:Math.max(s.alt,s.kind==='shower'?30:14),fov:fov*wide,t:s.t},manual?1800:2600);
  dwellAt=performance.now()+ms;dwellMs=dwell(s);say(`${stopName(s)}. ${x.text}`)}
const cap=t=>t+'. Kuzey yukarıda.';
function ppIcon(){const b=$('pp');if(b){b.innerHTML=S.auto?I.pause:I.play;b.ariaLabel=b.title=S.auto?'Turu duraklat':'Turu sürdür'}}
function ending(){S.mode='end';hush();$('card').innerHTML=`<h2>Tur bitti</h2><p>Şimdi gök sizin. Bir cisme dokunup bilgisini açın, alttaki saati kaydırın ya da başka bir gece seçin.</p><div class="act"><button class="go" id="other">Başka gece seç</button><button class="txt" id="quit">Durak listesi</button></div>`;layout();goTo({fov:95,alt:42})}

// ---- ses
let voices=[];const trVoice=()=>voices.find(v=>v.lang.toLowerCase().startsWith('tr'));
if('speechSynthesis'in window){const l=()=>{voices=speechSynthesis.getVoices()};l();speechSynthesis.addEventListener?.('voiceschanged',l)}
let talking=false;function hush(){talking=false;if('speechSynthesis'in window)speechSynthesis.cancel()}
function say(t){hush();if(!S.speak||!trVoice())return;const u=new SpeechSynthesisUtterance(t);u.voice=trVoice();u.lang='tr-TR';u.rate=.96;talking=true;u.onend=u.onerror=()=>{talking=false};speechSynthesis.speak(u)}

// ---- cisim kartı
const KIND={star:'Yıldız',con:'Takımyıldız',dso:'Derin gök cismi',shower:'Meteor yağmuru',body:'Gezegen'};
const nameOf=o=>STAR_ALIAS[o.name]||o.name||`${o.desig} ${CON_TR[o.con]||''}`.trim()||'Adsız yıldız';
function riseSet(o){const ob=observer(S.place),from=new Date(S.n.start);let b=o.id;if(o.kind!=='body'){const ra=o.ra??(Math.atan2(o.v[1],o.v[0])/RAD+360)%360,de=o.dec??Math.asin(o.v[2])/RAD;AE.DefineStar('Star1',ra/15,de,1000);b='Star1'}
  const tr=AE.SearchHourAngle(b,ob,0,from),r=AE.SearchRiseSet(b,ob,1,from,1),s=AE.SearchRiseSet(b,ob,-1,from,1);return{tr:tr.time.date.getTime(),trAlt:tr.hor.altitude,r:r&&r.date.getTime(),s:s&&s.date.getTime()}}
function showObject(o,move){if(S.mode==='tour'||S.mode==='object'&&S.back>=0)S.back=S.mode==='tour'?S.i:S.back;else S.back=-1;hush();S.mode='object';S.sel=o;fly=null;
  const a=altazOf(o,S.t,S.place),k=riseSet(o),rows=[];const v=vecOf(o,S.t,S.place);let mag=o.mag,about=o.about||STAR_ABOUT[o.name]||'';
  if(o.kind==='body'){const il=AE.Illumination(o.id,new Date(S.t));mag=il.mag;rows.push(['Uzaklık',o.id==='Moon'?Math.round(v.dist*149597870.7/100)*100+0:null].map((x,i)=>i&&x?x.toLocaleString('tr-TR')+' km':i?nf(v.dist*149.5978707,0)+' milyon km':x))}
  if(o.kind==='shower')about=`Her yıl ${o.peak[1]} ${['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'][o.peak[0]-1]} dolayında doruğa çıkar. Tozu ${o.src} izinden gelir; kusursuz koşullarda saatte en çok ${o.zhr} kadar meteor beklenir.`;
  if(o.kind==='con')about=`Latince adı ${o.latin}.`;else if(o.kind!=='body'||o.id!=='Sun')rows.unshift(['Takımyıldız',CON_TR[o.con||conOf(v)]]);
  if(mag!=null)rows.push(['Parlaklık',nf(mag)+' kadir']);
  const polar=!k.r&&!k.s;rows.unshift(['Bu saatteki yeri',a.alt<0?'ufkun altında':`${dirName(a.az)}, ${deg(a.alt)} yükseklikte`]);
  if(polar)rows.push(['Doğuş ve batış',k.trAlt>0?'hiç batmaz':'buradan hiç doğmaz']);else rows.push(['Doğuş',hm(k.r)],['Batış',hm(k.s)]);if(k.trAlt>0)rows.push(['En yüksek',`${hm(k.tr)}, ${deg(k.trAlt)}`]);
  const kind=o.id==='Sun'?'Yıldız':o.id==='Moon'?'Dünya’nın uydusu':KIND[o.kind],eye=o.kind==='body'&&o.id!=='Sun';
  $('card').innerHTML=`<h2>${esc(nameOf(o))}</h2><p class="meta where">${a.alt<0?'Şu saatte ufkun altında':`${hm(S.t)}, ${dirName(a.az)}, ${deg(a.alt)}`}</p><p class="meta">${kind}${o.see?', '+esc(o.see[0].toLocaleLowerCase('tr')+o.see.slice(1)):''}</p>${eye?'<div class="eye"><canvas width="192" height="192" id="eye"></canvas><span id="cap"></span></div>':''}<dl>${rows.map(([d,x])=>`<dt>${d}</dt><dd>${esc(x)}</dd>`).join('')}</dl>${about?`<p>${esc(about)}</p>`:''}<div class="act">${S.back>=0?'<button class="go" id="back">Tura dön</button>':''}${a.alt<0&&!(polar&&k.trAlt<0)?'<button class="go" id="when">Göründüğü saate git</button>':''}<button class="txt" id="quit">Durak listesi</button></div>`;
  $('card').scrollTop=0;if(eye)$('cap').textContent=cap(eyepiece($('eye'),o.id,S.t));layout();
  if(move&&a.alt>-3)goTo({az:a.az,alt:Math.max(a.alt,12),fov:o.kind==='con'?55:Math.min(view.fov,50)});need=true}
function bestTime(o){const ok=S.n.s.map(x=>({t:x.t,sun:x.sun,alt:altaz(mul(x.m,vecOf(o,x.t,S.place))).alt}));const d=ok.filter(x=>x.sun<-6);return(d.find(x=>x.alt>20)||(d.length?d:ok).reduce((a,b)=>b.alt>a.alt?b:a)).t}

$('card').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.id;
  if(id==='fold'){S.mini=!S.mini;save();$('card').scrollTop=0;layout()}else if(b.dataset.i)showStop(+b.dataset.i,1);else if(id==='start'){S.auto=!still;showStop(0,1)}else if(id==='nx')showStop(S.i+1,1);else if(id==='pv')showStop(Math.max(0,S.i-1),1);
  else if(id==='pp'){S.auto=!S.auto;dwellAt=performance.now();ppIcon();need=true}else if(id==='vo'){S.speak=!S.speak;b.setAttribute('aria-pressed',S.speak);const s=S.tour[S.i];S.speak?say(stopName(s)+'. '+stopText(s).text):hush()}
  else if(id==='quit')intro();else if(id==='back')showStop(S.back,1);else if(id==='other')openDlg();
  else if(id==='when'){stopClock();const t=bestTime(S.sel),o=S.sel;setTime(t);showObject(o,1)}});

// ---- arama
const fold=s=>s.replace(/[İIı]/g,'i').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’']/g,'');
let found=[],cur=0;
function search(){const q=fold($('q').value.trim());found=q?sky.objects.map(o=>{const t=[nameOf(o),o.name,o.latin,o.id].filter(x=>typeof x==='string').map(fold);const s=Math.min(...t.map(x=>x===q?0:x.startsWith(q)?1:x.split(' ').some(w=>w.startsWith(q))?2:x.includes(q)&&q.length>2?3:9));return[s,o]}).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,8).map(x=>x[1]):[];cur=0;paintResults(!!q)}
function paintResults(open){$('results').hidden=!open;$('q').setAttribute('aria-expanded',open);$('results').innerHTML=found.length?found.map((o,i)=>`<li role="option" id="r${i}" data-r="${i}" aria-selected="${i===cur}">${esc(nameOf(o))}<span>${o.id==='Moon'?'Uydu':o.id==='Sun'?'Yıldız':KIND[o.kind]}</span></li>`).join(''):'<li>Sonuç yok</li>';found.length&&open?$('q').setAttribute('aria-activedescendant','r'+cur):$('q').removeAttribute('aria-activedescendant')}
const openFind=o=>{$('find').classList.toggle('open',o);$('findBtn').setAttribute('aria-expanded',o)};$('findBtn').onclick=()=>{openFind(true);$('q').focus()};
const choose=o=>{if(!o)return;$('q').value='';found=[];paintResults(false);$('q').blur();showObject(o,1)};
$('q').addEventListener('input',search);$('q').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cur=clamp(cur+(e.key==='ArrowDown'?1:-1),0,found.length-1);paintResults(true)}else if(e.key==='Enter')choose(found[cur]);else if(e.key==='Escape'){paintResults(false);$('q').blur()}});
$('results').addEventListener('pointerdown',e=>{e.preventDefault();const l=e.target.closest('[data-r]');if(l)choose(found[+l.dataset.r])});$('q').addEventListener('blur',()=>{paintResults(false);openFind(false)});

// ---- katmanlar
const LN={lines:'Takımyıldız çizgileri',names:'Adlar',mw:'Samanyolu',grid:'Yükseklik ve yön ızgarası',ground:'Ufuk',air:'Hava ve gün ışığı',red:'Kırmızı gece ışığı'};
let ask=null;const app=matchMedia('(display-mode:standalone)').matches||navigator.standalone,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,own=window.self===window.top&&!window.claude;
const installUI=()=>app||!own?'':ask?'<button id="install" class="go">Uygulamayı yükle</button>':ios?'<p>Uygulama olarak eklemek için Safari’de Paylaş, ardından Ana Ekrana Ekle’yi seçin.</p>':'';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;layersUI()});addEventListener('appinstalled',()=>{ask=null;layersUI()});
$('layers').addEventListener('click',e=>{if(e.target.id==='install'&&ask){ask.prompt();ask=null;layersUI()}});
if(own&&'serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(e=>console.warn(e));
function layersUI(){$('layers').innerHTML=Object.entries(LN).map(([k,n])=>`<label><input type="checkbox" id="l-${k}" data-k="${k}" ${layers[k]?'checked':''}>${n}</label>`).join('')+installUI();$('redveil').hidden=!layers.red;document.body.classList.toggle('red',layers.red);need=true}
$('layers').addEventListener('change',e=>{layers[e.target.dataset.k]=e.target.checked;$('redveil').hidden=!layers.red;document.body.classList.toggle('red',layers.red);save();need=true});
$('layersBtn').onclick=()=>{const h=$('layers').hidden=!$('layers').hidden;$('layersBtn').setAttribute('aria-expanded',!h)};
const zoomBy=k=>{const f=clamp((fly?fly.to.fov:view.fov)*k,8,130);if(fly)fly.to.fov=f;else goTo({fov:f},300)};
$('zin').onclick=()=>zoomBy(.7);$('zout').onclick=()=>zoomBy(1.43);
if(!document.fullscreenEnabled)$('full').hidden=true;$('full').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch?.(()=>{$('full').hidden=true})};

// ---- sürükleme, dokunma, klavye
const ptr=new Map;let moved=0,pinch=0;
const manual=()=>{fly=null;if(S.mode==='tour'&&S.auto){S.auto=false;ppIcon()}need=true};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0;pinch=0;$('layers').hidden=true;$('layersBtn').setAttribute('aria-expanded',false)});
cv.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];moved+=Math.abs(dx)+Math.abs(dy);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(moved<5)return;manual();
  if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)view.fov=clamp(view.fov*pinch/d,8,130);pinch=d}
  const k=1/SC/RAD/ptr.size;view.az=(view.az-dx*k/Math.max(.25,Math.cos(view.alt*RAD))+360)%360;view.alt=clamp(view.alt+dy*k,layers.ground?-5:-89,89)});
const up=e=>{const had=ptr.delete(e.pointerId);pinch=0;if(had&&e.type==='pointerup'&&moved<6&&!ptr.size){let b=null,bd=26;for(const h of hits){const d=Math.hypot(h.x-e.clientX,h.y-e.clientY);if(d<26&&d+h.w<bd){bd=d+h.w;b=h}}if(b)showObject(b.o)}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();const h=unproj(e.clientX,e.clientY);manual();view.fov=clamp(view.fov*Math.exp(clamp(e.deltaY,-80,80)*.0022),8,130);B=basis();SC=scale();const g=unproj(e.clientX,e.clientY),p=altaz(h),q=altaz(g);if(Math.abs(p.alt)<80){view.az=(view.az+((p.az-q.az+540)%360-180)+360)%360;view.alt=clamp(view.alt+p.alt-q.alt,layers.ground?-5:-89,89)}},{passive:false});
cv.addEventListener('keydown',e=>{const d=view.fov*.08,m={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,d],ArrowDown:[0,-d]}[e.key];if(m){e.preventDefault();manual();view.az=(view.az+m[0]+360)%360;view.alt=clamp(view.alt+m[1],-5,89)}else if(e.key==='+'||e.key==='=')zoomBy(.8);else if(e.key==='-')zoomBy(1.25)});

// ---- saat çubuğu
$('slider').addEventListener('input',e=>{S.live=S.run=false;fly=null;runIcon();if(S.mode==='tour'&&S.auto){S.auto=false;ppIcon()}setTime(S.n.start+e.target.value*MIN)});
$('slider').addEventListener('change',()=>{if(S.mode==='object')showObject(S.sel)});
$('run').onclick=()=>{S.run=!S.run;S.live=false;fly=null;if(S.run&&S.mode==='tour'){S.auto=false;ppIcon()}runIcon();if(!S.run&&S.mode==='object')showObject(S.sel);need=true};
$('now').onclick=()=>{fly=null;S.run=false;runIcon();if(S.mode==='tour'){S.auto=false;ppIcon()}S.live=true;setTime(Date.now());if(S.mode==='object')showObject(S.sel)};

// ---- gece ve konum penceresi
let draft;
$('city').innerHTML='<option value="">Koordinat gir</option>'+CITIES.map((c,i)=>`<option value="${i}">${c.name}</option>`).join('');
function openDlg(){draft={...S.place};fillPlace();$('date').value=ymd(S.n.start);$('dark').value=S.darkness;$('geoMsg').textContent='';const now=Date.now(),q=[['Bu gece',ymd(tonight(now,S.place).start)]];
  q.push(['Yeni ay gecesi',ymd(AE.SearchMoonPhase(0,new Date(now),32).date.getTime())],['Dolunay gecesi',ymd(AE.SearchMoonPhase(180,new Date(now),32).date.getTime())]);
  const y=+ymd(now).slice(0,4),c=ymd(now);const nx=SHOWERS.filter(s=>s.zhr>=80).flatMap(s=>[0,1].map(k=>[s.name,`${y+k}-${String(s.peak[0]).padStart(2,0)}-${String(s.peak[1]).padStart(2,0)}`])).filter(x=>x[1]>=c).sort((a,b)=>a[1]<b[1]?-1:1).slice(0,2);
  q.push(...nx);$('quick').innerHTML=q.map(([n,d])=>`<button type="button" data-d="${d}">${n}</button>`).join('');$('dlg').showModal()}
function fillPlace(){const i=CITIES.findIndex(c=>c.name===draft.name&&c.lat===draft.lat);$('city').value=i<0?'':i;$('lat').value=draft.lat;$('lon').value=draft.lon}
$('placeBtn').onclick=$('dateBtn').onclick=openDlg;$('cancel').onclick=()=>$('dlg').close();
$('quick').addEventListener('click',e=>{if(e.target.dataset.d)$('date').value=e.target.dataset.d});
const shift=k=>{const v=$('date').value;if(v)$('date').value=new Date(Date.parse(v+'T12:00Z')+k*864e5).toISOString().slice(0,10)};$('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);
$('city').onchange=()=>{const c=CITIES[$('city').value];if($('city').value!==''&&c){draft={...c};fillPlace()}};
const custom=()=>{const lat=+$('lat').value,lon=+$('lon').value;$('city').value='';draft={lat,lon,name:`${nf(Math.abs(lat))}° ${lat<0?'G':'K'}, ${nf(Math.abs(lon))}° ${lon<0?'B':'D'}`,tz:nearTz(lat,lon)}};
// Koordinat için saat dilimi: 6 derece içindeki en yakın şehir, yoksa boylama göre tam saat
function nearTz(lat,lon){const v=unit(lon,lat),b=CITIES.map(c=>[sep(v,unit(c.lon,c.lat)),c.tz]).sort((a,b)=>a[0]-b[0])[0];if(b[0]<6)return b[1];const h=Math.round(lon/15);return h?`Etc/GMT${h>0?'-':'+'}${Math.abs(h)}`:'UTC'}
$('lat').addEventListener('input',custom);$('lon').addEventListener('input',custom);
if(navigator.geolocation&&window.self===window.top&&isSecureContext)$('geo').hidden=false;
$('geo').onclick=()=>{$('geoMsg').textContent='Konum alınıyor…';navigator.geolocation.getCurrentPosition(p=>{$('lat').value=p.coords.latitude.toFixed(2);$('lon').value=p.coords.longitude.toFixed(2);custom();draft.name='Konumum';draft.tz=Intl.DateTimeFormat().resolvedOptions().timeZone;$('geoMsg').textContent='Konum alındı.'},()=>{$('geoMsg').textContent='Konum alınamadı. Listeden şehir seçin ya da koordinat girin.'},{timeout:10000})};
$('form').addEventListener('submit',e=>{e.preventDefault();S.place=draft;S.darkness=+$('dark').value;save();const d=$('date').value;$('dlg').close();setNight(ymd(tonight(Date.now(),S.place).start)===d?null:noonOf(d))});

// ---- döngü
let last=0,lastLive=0,nextM=0;
function frame(now){const dt=Math.min(100,now-last);last=now;stepFly(now);
  if(S.run&&!document.hidden){if(S.t+dt*600>S.n.end){S.run=false;runIcon()}else{setTime(S.t+dt*600);if(S.mode==='object'&&S.sel&&!ptr.size){const a=altazOf(S.sel,S.t,S.place);if(a.alt>0){const d=((a.az-view.az)%360+540)%360-180;view.az=(view.az+d*.08+360)%360;view.alt+=(clamp(a.alt,10,89)-view.alt)*.08}}}}
  else if(S.live&&now-lastLive>2000){lastLive=now;setTime(Date.now())}
  for(const k of['cx','cy','span'])if(Math.abs(view[k]-aim[k])>.3){view[k]+=(aim[k]-view[k])*(still?1:.14);need=true}
  if(S.mode==='tour'){const s=S.tour[S.i];if(s.kind==='shower'&&!still&&!fly){if(now>nextM){spawnMeteor(s.shower.v,now);nextM=now+300+Math.random()*900}need=true}
    if(S.auto){const u=(now-dwellAt)/dwellMs,b=$('prog')?.firstChild;if(b)b.style.width=clamp(u,0,1)*100+'%';if(u>=1&&!talking&&!$('dlg').open)showStop(S.i+1)}}
  if(need){need=false;render(state())}requestAnimationFrame(frame)}
addEventListener('resize',()=>{resize();layout(true)});

// ---- yükleme
(async()=>{const get=async(f,cb)=>{const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);if(!r.body||!cb)return r.json();const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;cb(n)}return JSON.parse(await new Blob(ch).text())};
  try{const[st,co,mw]=await Promise.all([get('data/stars.json',n=>{$('load').textContent=`Yıldız kataloğu yükleniyor: ${Math.round(n/1024)} KB`}),get('data/constellations.json'),get('data/milkyway.json')]);loadSky(st,co);
    resize();try{initGL(mw[0].src)}catch(e){console.warn(e);gl=null}
    const old=saved.place;S.place=old&&isFinite(old.lat)&&old.tz?old:guessPlace();layersUI();
    const boot=d=>{if(d?.place){S.place=d.place;S.darkness=d.darkness}setNight(d?.night&&!d.isTonight?d.night:null,{jump:1});if(d?.i>=0&&d.i<S.tour.length){S.auto=false;showStop(d.i,1)}layout(true);requestAnimationFrame(frame);document.fonts?.ready.then(()=>layout())};
    const hot=window.claude?.hot;hot?.snapshot?.(()=>({place:S.place,darkness:S.darkness,isTonight:S.isTonight,night:S.n?.start+HOUR,i:S.mode==='tour'?S.i:-1}));hot?.ready?hot.ready(boot):boot(hot?.data);
    window.__S=S; // sınama için
  }
  catch(e){console.error(e);$('card').innerHTML='<h2>Gök yüklenemedi</h2><p>Yıldız verisi alınamadı. Sayfayı yenileyin. Dosyayı doğrudan açtıysanız bir web sunucusu üzerinden açmanız gerekir.</p>'}})();
}
