// Çizim: WebGL gök/ufuk katmanı + 2B yıldız, çizgi ve etiket katmanı
const $ = id => document.getElementById(id);
const glc=$('gl'),cv=$('sky'),g2=cv.getContext('2d');
let W=0,H=0,DPR=1;
const view={az:180,alt:35,fov:80,cx:0,cy:0,span:600};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const HILL=[[1.1,3,1],[.7,7,2.3],[.35,17,.6],[.16,41,4],[.12,97,2]];
const hill=az=>1.5+HILL.reduce((s,[a,k,p])=>s+a*Math.sin(k*az*RAD+p),0);

const FS=`precision highp float;
uniform vec2 uC;uniform float uS,uSun,uMoonL,uMW,uGround,uCity;uniform vec3 uF,uR,uU,uSd,uMd;uniform mat3 uG;uniform sampler2D uT;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float hsh3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hsh3(i),hsh3(i+vec3(1,0,0)),f.x),mix(hsh3(i+vec3(0,1,0)),hsh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hsh3(i+vec3(0,0,1)),hsh3(i+vec3(1,0,1)),f.x),mix(hsh3(i+vec3(0,1,1)),hsh3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
 vec2 p=(gl_FragCoord.xy-uC)/uS;float q=dot(p,p);
 vec3 d=uF*(4.-q)/(4.+q)+(uR*p.x+uU*p.y)*4./(4.+q);
 float alt=asin(clamp(d.z,-1.,1.)),az=atan(-d.y,d.x),a=max(alt,0.);
 float t1=smoothstep(-18.,-5.,uSun),t2=smoothstep(-7.,4.,uSun);
 float h=exp(-a*2.6),lo=exp(-a*6.);
 float sd=max(dot(normalize(vec3(d.xy,.0001)),normalize(vec3(uSd.xy,.0001))),0.);
 vec3 zen=mix(mix(vec3(.010,.026,.052),vec3(.05,.13,.25),t1),vec3(.17,.39,.68),t2);
 vec3 hor=mix(mix(vec3(.040,.110,.130),vec3(.30,.38,.44),t1),vec3(.62,.78,.87),t2);
 vec3 c=mix(zen,hor,h);
 float tw=t1*(1.-smoothstep(0.,12.,uSun));
 c+=vec3(.62,.26,.08)*tw*lo*pow(sd,2.)+vec3(.20,.06,.05)*tw*h*pow(sd,3.);
 c+=vec3(1.,.9,.65)*(pow(max(dot(d,uSd),0.),400.)*.8+pow(max(dot(d,uSd),0.),12.)*.12)*t2;
 float n=1.-t1;
 c+=vec3(.030,.052,.070)*uMoonL*n*(1.+h);
 float md=max(dot(d,uMd),0.);c+=vec3(.40,.44,.46)*uMoonL*n*(pow(md,220.)*.45+pow(md,18.)*.10);
 c+=vec3(.17,.125,.085)*uCity*n*(lo*.9+h*.35+.08);
 if(uMW>0.01){vec3 g=uG*d;vec2 uv=vec2(atan(g.y,g.x)/6.2831853+.5,.5-asin(clamp(g.z,-1.,1.))/3.1415927);
  float m=texture2D(uT,uv).r,k=noise(g*9.)*.5+noise(g*23.)*.3+noise(g*60.)*.2;
  m=pow(m,1.15)*(.55+.9*k);c+=mix(vec3(.30,.38,.46),vec3(.56,.50,.42),smoothstep(.2,.7,m))*m*uMW*(1.-h*.5);}
 if(uGround>.5){float z=az;float y=1.5+1.1*sin(3.*z+1.)+.7*sin(7.*z+2.3)+.35*sin(17.*z+.6)+.16*sin(41.*z+4.)+.12*sin(97.*z+2.);
  float e=alt*57.29578-y;float far=y+1.6+.8*sin(5.*z+.4)+.4*sin(13.*z);float ef=alt*57.29578-far;
  float aa=60./uS;vec3 gc=mix(vec3(.010,.022,.027),vec3(.13,.19,.17),t2)*(1.+uMoonL*.7);
  c=mix(c,mix(gc*1.5,c,.45),1.-smoothstep(-aa,aa,ef));
  c=mix(gc*mix(1.,.45,smoothstep(0.,-30.,e)),c,smoothstep(-aa,aa,e));}
 c+=(hash(gl_FragCoord.xy)-.5)/160.;
 gl_FragColor=vec4(c,1.);}`;
let gl=null,U={};
function initGL(src){
  gl=glc.getContext('webgl',{antialias:false,alpha:false});if(!gl)return;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
  for(const n of['uC','uS','uSun','uMoonL','uMW','uGround','uCity','uF','uR','uU','uSd','uMd','uG','uT'])U[n]=gl.getUniformLocation(pr,n);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,1,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,new Uint8Array([0]));
  const im=new Image;im.onload=()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,im);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);redraw()};im.src=src;
}
const GAL=[-.0548755604,-.873437091,-.4838350155,.4941094279,-.44482963,.7469822445,-.867666149,-.1980763734,.4559837762];

function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;for(const c of[glc,cv]){const k=c===glc?Math.min(DPR,1.5):DPR;c.width=Math.round(W*k);c.height=Math.round(H*k)}}
const scale=()=>view.span/2/(2*Math.tan(view.fov*RAD/4));
function basis(){const a=view.az*RAD,e=view.alt*RAD,ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e);const f=[ce*ca,-ce*sa,se],r=[-sa,-ca,0];return{f,r,u:cross(r,f)}}
// Ufuk vektörü → ekran; arkada kalan için null
let B=basis(),SC=1;
function proj(h){const z=dot(h,B.f);if(z<-.55)return null;const k=2/(1+z)*SC;return[view.cx+dot(h,B.r)*k,view.cy-dot(h,B.u)*k]}
function unproj(x,y){const X=(x-view.cx)/SC,Y=(view.cy-y)/SC,q=X*X+Y*Y;return[0,1,2].map(i=>B.f[i]*(4-q)/(4+q)+(B.r[i]*X+B.u[i]*Y)*4/(4+q))}
const above=h=>{if(!layers.ground)return true;const a=Math.asin(clamp(h[2],-1,1))/RAD;return a>8||a>hill(Math.atan2(-h[1],h[0])/RAD)};

const BV=[[-.35,'#9fbcff'],[-.1,'#bcd0ff'],[.15,'#dfe8ff'],[.4,'#fbf8ff'],[.65,'#fff3e0'],[.95,'#ffe0b8'],[1.3,'#ffc890'],[1.7,'#ffab74']];
const bvCol=b=>BV.reduce((a,c)=>Math.abs(c[0]-b)<Math.abs(a[0]-b)?c:a)[1];
const sprites={};
function sprite(col){if(sprites[col])return sprites[col];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),gr=x.createRadialGradient(48,48,0,48,48,48);gr.addColorStop(0,'#fff');gr.addColorStop(.13,'#fff');gr.addColorStop(.2,col+'d0');gr.addColorStop(.34,col+'40');gr.addColorStop(.6,col+'12');gr.addColorStop(1,col+'00');x.fillStyle=gr;x.fillRect(0,0,96,96);return sprites[col]=c}

function drawPhase(c,x,y,R,k,rot,col){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle='#26343c';c.beginPath();c.arc(0,0,R,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(0,0,R,-Math.PI/2,Math.PI/2);c.ellipse(0,0,R*Math.abs(1-2*k),R,0,Math.PI/2,-Math.PI/2,k<.5);c.fill();c.restore()}
const MARIA=[[-25,30,17],[18,28,11],[30,8,12],[52,-8,9],[59,17,7],[-48,12,20],[-38,-24,8],[-16,-21,10],[34,-15,6],[-45,45,6],[0,56,8]];
function moonFace(c,x,y,R,k,rot,tilt){c.save();c.beginPath();c.arc(x,y,R,0,7);c.clip();c.fillStyle='#f3efe2';c.fillRect(x-R,y-R,2*R,2*R);c.translate(x,y);c.rotate(tilt);c.fillStyle='#8f9a98';c.globalAlpha=.55;
  for(const[l,b,r]of MARIA){const X=Math.cos(b*RAD)*Math.sin(l*RAD),Y=-Math.sin(b*RAD),z=Math.sqrt(Math.max(.05,1-X*X-Y*Y));c.beginPath();c.ellipse(X*R,Y*R,r*RAD*R*z,r*RAD*R,Math.atan2(Y,X),0,7);c.fill()}
  c.globalAlpha=.9;c.fillStyle='#fffdf4';c.beginPath();c.arc(-.14*R,.68*R,R*.035,0,7);c.fill();c.rotate(-tilt);
  // gölge: aydınlık bölgenin tümleyeni
  c.rotate(rot);c.globalAlpha=.94;c.fillStyle='#0a171e';c.beginPath();c.arc(0,0,R+1,Math.PI/2,-Math.PI/2);c.ellipse(0,0,(R+1)*Math.abs(1-2*k),R+1,0,-Math.PI/2,Math.PI/2,k>=.5);c.fill();c.restore()}

const layers={lines:true,names:true,mw:true,grid:false,ground:true,air:true,red:false};
const DARK=[{lim:3.6,city:1},{lim:4.9,city:.4},{lim:6.2,city:0}];
const ACC='#ff7d61',LINE='#8fc0c8';
let hits=[],meteors=[],uiBoxes=[]; // uiBoxes: panellerin altında etiket çizilmesin
function render(st){
  // st: {M, sunAlt, bodies, lit, moonAlt, stop, sel, darkness, now}
  B=basis();SC=scale();const M=st.M,sunE=layers.air?st.sunAlt:Math.min(st.sunAlt,-30),dk=DARK[st.darkness];
  const moonL=smooth(-2,25,st.moonAlt)*st.lit**1.6*(layers.air?1:0),bod=Object.fromEntries(st.bodies.map(b=>[b.o.id,b]));
  if(gl){const k=glc.width/W;gl.viewport(0,0,glc.width,glc.height);gl.uniform2f(U.uC,view.cx*k,glc.height-view.cy*k);gl.uniform1f(U.uS,SC*k);gl.uniform1f(U.uSun,sunE);gl.uniform1f(U.uMoonL,moonL);
    gl.uniform1f(U.uMW,layers.mw?(1-smooth(-15,-8,sunE))*(1-.72*moonL)*[.04,.38,1][st.darkness]:0);gl.uniform1f(U.uGround,layers.ground?1:0);gl.uniform1f(U.uCity,layers.air?dk.city:0);
    gl.uniform3fv(U.uF,B.f);gl.uniform3fv(U.uR,B.r);gl.uniform3fv(U.uU,B.u);gl.uniform3fv(U.uSd,bod.Sun.h);gl.uniform3fv(U.uMd,bod.Moon.h);
    // uG: ufuk → galaktik = GAL · Mᵀ (sütun öncelikli verilir)
    const G=[];for(let c=0;c<3;c++)for(let r=0;r<3;r++)G.push(GAL[r*3]*M[c*3]+GAL[r*3+1]*M[c*3+1]+GAL[r*3+2]*M[c*3+2]);gl.uniformMatrix3fv(U.uG,false,G);gl.drawArrays(gl.TRIANGLES,0,3)}
  const c=g2;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,H);if(!gl){c.fillStyle='#071822';c.fillRect(0,0,W,H)}
  hits=[];const boxes=uiBoxes.slice(),free=(x,y,w,h)=>{if(x<2||x+w>W-2)return false;for(const b of boxes)if(x<b[0]+b[2]&&x+w>b[0]&&y<b[1]+b[3]&&y+h>b[1])return false;boxes.push([x,y,w,h]);return true};
  const seg=(a,b)=>{const ha=mul(M,a),hb=mul(M,b);let p=ha,q=hb;if(layers.ground){const lo=.03;if(p[2]<lo&&q[2]<lo)return;if(p[2]<lo||q[2]<lo){const t=(lo-p[2])/(q[2]-p[2]),m=norm(p.map((v,i)=>v+(q[i]-v)*t));if(p[2]<lo)p=m;else q=m}}const P=proj(p),Q=proj(q);if(!P||!Q||Math.hypot(P[0]-Q[0],P[1]-Q[1])>W+H)return;c.moveTo(...P);c.lineTo(...Q)};
  const nightA=1-smooth(-9,-1,sunE);
  if(layers.grid){c.strokeStyle='#8fc0c8';c.globalAlpha=.16;c.lineWidth=1;const curve=f=>{c.beginPath();let on=false;for(let i=0;i<=72;i++){const[a,e]=f(i/72),P=proj([Math.cos(e*RAD)*Math.cos(a*RAD),-Math.cos(e*RAD)*Math.sin(a*RAD),Math.sin(e*RAD)]);if(!P||Math.abs(P[0])>4*W){on=false;continue}on?c.lineTo(...P):c.moveTo(...P);on=true}c.stroke()};
    for(let e=layers.ground?15:-75;e<90;e+=15)curve(t=>[t*360,e]);for(let a=0;a<360;a+=30)curve(t=>[a,(layers.ground?0:-90)+t*(layers.ground?90:180)]);
    c.globalAlpha=.75;c.fillStyle=LINE;c.font='13px "Alegreya Sans",sans-serif';c.textAlign='center';for(const e of[15,30,45,60,75]){const a=view.az*RAD,P=proj([Math.cos(e*RAD)*Math.cos(a),-Math.cos(e*RAD)*Math.sin(a),Math.sin(e*RAD)]);if(P)c.fillText(e+'°',P[0],P[1]-3)}}
  const act=new Set(st.stop?.con||[]);if(st.sel?.kind==='con')act.add(st.sel.id);
  if(layers.lines){c.lineCap='round';for(const hi of[0,1]){c.beginPath();for(const k of sky.cons)if(act.has(k.id)==hi)for(const l of k.segs)for(let i=1;i<l.length;i++)seg(l[i-1],l[i]);c.strokeStyle=LINE;c.lineWidth=hi?1.8:1;c.globalAlpha=(hi?.85:st.stop?.22:.36)*Math.max(nightA,.12);c.stroke()}}
  // yıldızlar
  const zoom=clamp(Math.log2(90/view.fov),-1,4),lim=Math.min(6.4,dk.lim+zoom*.5)-moonL*.9-smooth(-15,1,sunE)*7.5,sz=1+zoom*.13;
  c.globalAlpha=1;const lab=[];
  for(const s of sky.stars){if(s.mag>lim)break;const v=s.v,x=M[0]*v[0]+M[1]*v[1]+M[2]*v[2],y=M[3]*v[0]+M[4]*v[1]+M[5]*v[2],z=M[6]*v[0]+M[7]*v[1]+M[8]*v[2];
    if(layers.ground&&z<-.05)continue;const d=x*B.f[0]+y*B.f[1]+z*B.f[2];if(d<-.4)continue;const k=2/(1+d)*SC,X=view.cx+(x*B.r[0]+y*B.r[1])*k,Y=view.cy-(x*B.u[0]+y*B.u[1]+z*B.u[2])*k;
    if(X<-20||X>W+20||Y<-20||Y>H+20)continue;if(z<.14&&!above([x,y,z]))continue;
    const ext=layers.air?.25/(Math.max(z,0)+.06)*.35:0,m=s.mag+ext;if(m>lim)continue;
    const b=lim-m,r=(.5+.36*b+Math.max(0,1.5-m)*.35)*sz;s.col??=bvCol(s.bv);
    if(r<1.15){c.globalAlpha=clamp(.35+b*.5,.3,.95);c.fillStyle=s.col;const q=.9+r*.55;c.fillRect(X-q/2,Y-q/2,q,q)}else{c.globalAlpha=1;const q=r*7;c.drawImage(sprite(s.col),X-q/2,Y-q/2,q,q)}
    if(s.name||s.mag<4.5)hits.push({o:s,x:X,y:Y,w:s.mag*2});
    if(s.name&&s.mag<(st.stop?(zoom>1?2.7:1.7):zoom>1.3?4.5:zoom>.5?3:1.7))lab.push([s,X,Y,r])}
  const ringSet=new Set(st.stop?.ring||[]);
  // derin gök
  for(const d of DSO){const h=mul(M,d.v),P=proj(h);if(!P||!above(h))continue;const on=ringSet.has(d.id)||st.sel===d;if(!on&&(d.mag>lim+1.2||nightA<.5||view.fov>75))continue;c.globalAlpha=.9;c.strokeStyle=on?ACC:'#b9dcd6';c.lineWidth=1.2;c.setLineDash([2.5,2.5]);c.beginPath();c.arc(...P,on?0.01:6,0,7);c.stroke();c.setLineDash([]);
    const gr=c.createRadialGradient(...P,0,...P,9*sz);gr.addColorStop(0,'#dcecf0a0');gr.addColorStop(1,'#dcecf000');c.fillStyle=gr;c.beginPath();c.arc(...P,9*sz,0,7);c.fill();hits.push({o:d,x:P[0],y:P[1],w:3});if(!on)lab.push([d,...P,3])}
  c.globalAlpha=1;
  // Güneş, Ay, gezegenler
  const text=(s,x,y,f,col,al='left')=>{c.font=f;const w=c.measureText(s).width,x0=al==='center'?x-w/2:x;if(!free(x0-3,y-12,w+6,16))return false;c.textAlign='left';c.lineWidth=3;c.strokeStyle='#06121acc';c.lineJoin='round';c.strokeText(s,x0,y);c.fillStyle=col;c.fillText(s,x0,y);return true};
  const F='"Alegreya Sans",sans-serif';
  const pl=st.bodies.filter(b=>above(b.h)).map(b=>({...b,P:proj(b.h)})).filter(b=>b.P&&b.P[0]>-60&&b.P[0]<W+60&&b.P[1]>-60&&b.P[1]<H+60);
  for(const b of pl){const o=b.o,[x,y]=b.P,faint=o.id==='Uranus'||o.id==='Neptune';if(faint&&(view.fov>50&&st.sel!==o))continue;if(sunE>-4&&!['Sun','Moon','Venus'].includes(o.id)&&st.sel!==o)continue;
    if(o.id==='Moon'){const R=Math.max(o.r,.26*RAD*SC),S=bod.Sun.h,t=norm(S.map((v,i)=>v-b.h[i]*dot(S,b.h))),Q=proj(norm(b.h.map((v,i)=>v+t[i]*.01)));const rot=Q?Math.atan2(Q[1]-y,Q[0]-x):0;const np=mul(M,[0,0,1]),tn=norm(np.map((v,i)=>v-b.h[i]*dot(np,b.h))),N=proj(norm(b.h.map((v,i)=>v+tn[i]*.01)));moonFace(c,x,y,R,st.lit,rot,N?Math.atan2(N[1]-y,N[0]-x)+Math.PI/2:0);b.R=R}
    else{const q=o.r*(o.id==='Sun'?7:6.5)*sz;c.drawImage(sprite(o.col),x-q/2,y-q/2,q,q);b.R=o.r*sz}
    hits.push({o,x,y,w:-12});if(layers.names||st.sel===o)text(o.name,x+b.R+(st.stop?.body===o||st.sel===o?18:6),y+4,'700 15px '+F,o.id==='Moon'||o.id==='Sun'?'#f3efe2':o.col)}
  // tur şekilleri ve halkalar
  if(st.stop){const V=n=>sky.named[n].v;c.strokeStyle=ACC;c.lineWidth=2.2;c.globalAlpha=.95;c.beginPath();for(const l of st.stop.lines||[])for(let i=1;i<l.length;i++)seg(V(l[i-1]),V(l[i]));c.stroke();c.setLineDash([2,7]);c.beginPath();for(const l of st.stop.dash||[])for(let i=1;i<l.length;i++)seg(V(l[i-1]),V(l[i]));c.stroke();c.setLineDash([]);
    for(const n of ringSet){const o=sky.named[n],h=mul(M,o.v),P=proj(h);if(P&&above(h)){c.strokeStyle=ACC;c.lineWidth=1.8;c.beginPath();c.arc(...P,15,0,7);c.stroke();text(STAR_ALIAS[n]||o.name,P[0]+20,P[1]+5,'700 15px '+F,'#ffd3c6')}}
    if(st.stop.shower){const P=proj(mul(M,st.stop.shower.v));if(P){c.strokeStyle=ACC;c.lineWidth=1.8;for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(P[0]+Math.cos(a)*10,P[1]+Math.sin(a)*10);c.lineTo(P[0]+Math.cos(a)*20,P[1]+Math.sin(a)*20);c.stroke()}text('Saçılma noktası',P[0]+26,P[1]+5,'700 15px '+F,'#ffd3c6')}}}
  const so=st.stop?.body||st.sel;if(so&&so.kind!=='con'){const h=so.kind==='body'?bod[so.id].h:mul(M,so.v),P=proj(h);if(P&&above(h)){const R=(so.id==='Moon'?Math.max(12,.26*RAD*SC):8)+10;c.strokeStyle=ACC;c.lineWidth=2;c.beginPath();c.arc(...P,R,0,7);c.stroke();if(so.kind!=='body')text(STAR_ALIAS[so.name]||so.name||so.desig||'',P[0]+R+5,P[1]+5,'700 15px '+F,'#ffd3c6')}}
  if(layers.names){if(nightA>.3)for(const[s,x,y,r]of lab)if(!ringSet.has(s.name)&&!ringSet.has(s.id)&&s!==st.sel){c.globalAlpha=.88;text(STAR_ALIAS[s.name]||s.name,x+r+5,y+4,'500 14px '+F,'#dbe7e6')}
    for(const k of sky.cons){const h=mul(M,k.v),P=proj(h),hi=act.has(k.id);if(!P||!above(h)||P[1]<0||P[1]>H)continue;if(!hi&&(nightA<.3||(st.stop&&view.fov>60)))continue;c.globalAlpha=hi?1:.62;if(text(k.name,P[0],P[1],`italic ${hi?600:500} ${hi?21:17}px Alegreya,Georgia,serif`,hi?'#d8f0f2':LINE,'center'))hits.push({o:k,x:P[0],y:P[1]-4,w:14})}c.globalAlpha=1}
  // yönler
  for(let i=0;i<8;i++){const a=i*45,e=layers.ground?-2.2:0,P=proj([Math.cos(e*RAD)*Math.cos(a*RAD),-Math.cos(e*RAD)*Math.sin(a*RAD),Math.sin(e*RAD)]);if(!P)continue;const big=i%2===0;c.font=`${big?700:500} ${big?17:14}px ${F}`;c.textAlign='center';c.fillStyle=big?'#ffb7a5':'#a9bfc2';const n=DIRS[i];c.fillText(big?n[0].toLocaleUpperCase('tr')+n.slice(1):n,P[0],P[1]+12)}
  // meteorlar
  for(const m of meteors){const t=(st.now-m.t)/m.d;if(t<0||t>1)continue;const pt=s=>norm([0,1,2].map(i=>m.r[i]*Math.cos(s)+m.q[i]*Math.sin(s)));const hd=mul(M,pt(m.a+t*m.l)),tl=mul(M,pt(m.a+Math.max(0,t-.45)*m.l));if(!above(hd)||!above(tl))continue;const P=proj(hd),Q=proj(tl);if(!P||!Q)continue;const gr=c.createLinearGradient(...Q,...P);gr.addColorStop(0,'#fff0');gr.addColorStop(1,'#fff');c.strokeStyle=gr;c.globalAlpha=Math.sin(Math.PI*t);c.lineWidth=2;c.beginPath();c.moveTo(...Q);c.lineTo(...P);c.stroke();c.globalAlpha=1}
}
function spawnMeteor(v,now){const x=norm(cross(v,Math.random()<.5?[.3,.2,1]:[1,.1,.2])),y=cross(v,x),a=Math.random()*6.28;meteors=meteors.filter(m=>now-m.t<m.d);meteors.push({t:now,d:500+Math.random()*400,r:v,q:x.map((k,i)=>k*Math.cos(a)+y[i]*Math.sin(a)),a:.12+Math.random()*.5,l:.12+Math.random()*.2})}

// Karttaki “göz merceği”: o anki gerçek evre, uydu dizilişi ya da halka eğimi
function eyepiece(el,id,ms){
  const c=el.getContext('2d'),S=el.width,m=S/2;c.clearRect(0,0,S,S);c.fillStyle='#02080c';c.beginPath();c.arc(m,m,m,0,7);c.fill();c.save();c.beginPath();c.arc(m,m,m,0,7);c.clip();
  const T=new Date(ms),il=AE.Illumination(id,T),e=AE.GeoVector(id,T,true),su=AE.GeoVector('Sun',T,true),v=norm([e.x,e.y,e.z]),s=norm([su.x,su.y,su.z]),east=norm([-v[1],v[0],0]),north=cross(v,east),sun=[dot(s,east),dot(s,north)],rot=Math.atan2(-sun[1],-sun[0]);let cap='';
  if(id==='Moon'){moonFace(c,m,m,m*.78,il.phase_fraction,rot,0);cap=`%${Math.round(il.phase_fraction*100)} aydınlık`}
  else if(id==='Jupiter'){const j=AE.JupiterMoons(T),R=m*.085;c.fillStyle='#ffe9c4';c.beginPath();c.arc(m,m,R,0,7);c.fill();c.fillStyle='#c79a6d';c.fillRect(m-R*.9,m-R*.4,R*1.8,R*.2);c.fillRect(m-R*.9,m+R*.2,R*1.8,R*.2);for(const k of['io','europa','ganymede','callisto']){const q=[j[k].x,j[k].y,j[k].z],X=dot(q,east)/4.7789e-4,Y=dot(q,north)/4.7789e-4,Z=dot(q,v);if(Z>0&&Math.hypot(X,Y)<1)continue;c.fillStyle='#fff';c.beginPath();c.arc(m-X*m*.034,m-Y*m*.034,S*.011,0,7);c.fill()}cap='Dört uydunun şu anki dizilişi'}
  else if(id==='Saturn'){const R=m*.3,t=Math.sin(Math.abs(il.ring_tilt||0)*RAD),ring=(a,b)=>{for(const[r,w,k]of[[2.13,.34,'#e8d3a2'],[1.72,.34,'#c4ab7a']]){c.strokeStyle=k;c.lineWidth=R*w*Math.max(t,.12);c.beginPath();c.ellipse(m,m,R*r,Math.max(R*r*t,1),0,a,b);c.stroke()}};ring(Math.PI,2*Math.PI);c.fillStyle='#f2dba6';c.beginPath();c.ellipse(m,m,R,R*.91,0,0,7);c.fill();ring(0,Math.PI);cap=`Halka eğimi ${Math.abs(il.ring_tilt).toFixed(0)}°`}
  else{drawPhase(c,m,m,m*.45,il.phase_fraction,rot,PLANETS.find(p=>p.id===id).col);cap=`%${Math.round(il.phase_fraction*100)} aydınlık`}
  c.restore();return cap}
