/* eslint-disable */
import THREE from '../lib/threeLegacy';
import '../styles/ugv.css';

/*
 * Hero — "UGV minion": the UGV-DTU logo as a living 3D particle sculpture in polished silver / gunmetal.
 *
 *   • The real logo paths are rasterised at load, inflated into 3D (thickness + a depth layer per part) and turned into
 *     ~46,000 particles with surface normals, so every particle is lit like a tiny piece of chrome (studio reflections,
 *     sparkle, rim light) — in both the dark and the light theme.
 *   • BUILD-IN: particles spiral in from a vortex and assemble bottom-up on an eased path (no spring physics → smooth).
 *   • MOVE the cursor through it → particles are blown away and glow, then glide back.   CLICK → shockwave.   DRAG → orbit.
 *   • SCAN lidar-style plane · DISSOLVE loop · BURST (or Space) · SHELL faint dome body · ↺ replays the build-in.
 *   • Adaptive quality: if the frame rate drops, the engine quietly lowers the particle count.
 */
export default function heroUgv() {
  if (window.__eng_heroUgv) return;
  window.__eng_heroUgv = 1;
(function(){
const root=document.getElementById('heroUgv'),cv=document.getElementById('ugvCv'),hudEl=document.getElementById('ugvHud');
if(!root||!cv||!hudEl)return;
const T=THREE,PI=Math.PI,TAU=PI*2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hero=root.closest('.hero');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,damp=(dt,k)=>1-Math.exp(-dt*k),smooth=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let R;try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(err){root.classList.add('nogl');return}
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,.1,100);

/*BUILD-START*/
/* ================= logo → 3D point model (with surface normals) ================= */
const LOGO={tx:-1224.9057,ty:1.1103735,w:1080,h:816};
// t: 0 shell-arc · 1 head · 2 eye · 3 wheel · 4 belt · 5 ground swoosh   (z = depth layer, k = thickness factor, w = density weight)
const PARTS=[
 {id:'ground',t:5,z:0,k:1,w:1.2,d:'m 1711.4124,775.251 c 102.463,-6.70275 205.1203,-18.29948 305.2101,-41.62999 29.7354,-16.97169 -95.8371,5.65987 -61.5974,-1.23624 -153.442,14.0465 -310.0165,20.30722 -462.1148,-8.82369 -31.3154,1.67783 -93.1169,-41.46382 -104.3769,-28.73137 36.7538,58.7142 108.2479,74.96048 172.6419,79.4599 49.9184,4.34994 100.2206,2.29036 150.2371,0.96139 z'},
 {id:'body1',t:0,z:-0.1,k:1,w:1,d:'m 1922.4124,163.25877 c 24.2942,-1.61939 82.3473,3.47837 36.0026,-22.73683 -56.2954,-45.485299 -125.5499,-70.734315 -197.1241,-78.34159 -93.1869,-13.057328 -189.2167,-2.531449 -278.8785,24.977512 28.2069,38.761338 81.4028,44.404218 124.9101,55.724778 103.61,20.36357 209.8286,23.15185 315.0899,20.37613 z'},
 {id:'body2',t:0,z:-0.1,k:1,w:1,d:'m 2060.3301,560.67418 c 41.1021,-75.97175 37.3844,-168.65903 14.4905,-249.98168 -14.5656,-35.60292 -28.9783,-96.68308 -64.9738,-108.65395 -28.3391,9.35862 -76.1965,9.45387 -96.468,16.23664 91.7451,57.62008 139.9083,169.39163 133.205,275.73318 6.0804,16.49494 -11.9763,70.90864 13.7463,66.66581 z'},
 {id:'body3',t:0,z:-0.1,k:1,w:1,d:'m 1417.2999,560.41638 c 9.7739,-58.94901 -2.7445,-121.91073 18.7644,-179.61697 28.2547,-98.68748 110.0849,-179.51545 210.7451,-202.30296 -39.5384,-16.37008 -79.6208,-32.29525 -116.4734,-54.45719 -124.0019,84.1538 -186.7529,249.87465 -141.5682,393.9915 5.7246,12.61344 8.541,51.34964 28.5321,42.38562 z'},
 {id:'wl',t:3,z:0.08,k:0.95,w:1,d:'m 1636.7774,715.16803 c 55.2955,-8.64964 107.6213,-42.90919 133.5304,-92.94292 -26.8326,-25.36942 -83.8197,-14.91397 -122.1239,-25.97043 -45.1845,-8.43845 -119.481,0.0815 -122.624,-63.94413 -6.5908,-68.81186 70.1674,-73.80378 115.3203,-48.76649 50.0587,12.8387 99.0457,32.11204 149.899,40.39619 15.6927,-51.27823 -22.5808,-112.49162 -61.8033,-147.44281 -74.4,-66.95701 -201.2471,-54.72569 -261.5834,25.03062 -68.7444,80.34886 -53.9728,214.61305 31.6182,277.19281 38.6579,30.28467 89.2333,43.36797 137.7667,36.44716 z'},
 {id:'wr',t:3,z:0.08,k:0.95,w:1,d:'m 1950.0085,713.40534 c 77.8634,-15.02511 120.0787,-111.11264 83.4246,-179.77051 -32.3074,-70.00446 -133.0017,-92.09485 -190.4872,-39.77679 -38.9988,21.75308 -22.7328,52.27216 16.4912,52.65781 37.2283,13.06508 122.8588,17.52766 89.5339,77.11426 -38.0603,22.3145 -88.2325,-6.84326 -131.2269,-4.10666 -32.9048,13.13614 16.3702,62.91382 36.5767,76.39246 27.8995,19.13273 62.8745,24.11053 95.6877,17.48943 z'},
 {id:'belt',t:4,z:0.34,k:1.2,w:1.4,d:'m 1914.8455,608.87715 c 22.2746,-45.24789 -63.4495,-34.34082 -89.6491,-50.25543 -63.7242,-14.63628 -126.4348,-35.00411 -190.8514,-45.76121 -53.4072,0.46269 -23.7614,68.70232 18.5949,57.8208 84.2991,13.2498 168.3287,29.23491 252.7448,41.09299 l 5.2295,-0.90892 z'},
 {id:'head',t:1,z:0.22,k:1,w:1.5,d:'m 2054.5027,153.37236 c 29.6641,-7.39877 46.8822,-35.68506 79.5957,-30.96879 26.1064,-13.29506 26.7316,-51.102696 11.5151,-72.026108 -40.6702,-29.338933 -92.0794,-3.051607 -135.6959,5.517102 -27.9358,1.383121 -95.0697,30.997634 -39.7014,49.657616 30.7931,-0.41171 42.3436,8.92739 44.2369,39.35022 8.9261,14.66494 26.2579,10.02562 40.0496,8.46996 z'},
 {id:'eyeL',t:2,z:0,k:1.2,w:3,d:'m 2087.5917,99.600221 c -34.4499,-20.942928 13.5793,-72.338618 15.5011,-22.761749 0.9364,9.080038 -1.6364,28.774188 -15.5011,22.761749 z'},
 {id:'eyeR',t:2,z:0,k:1.2,w:3,d:'m 2129.6292,98.697641 c -22.3037,-18.648048 15.6132,-59.830157 14.4952,-18.424779 -0.1791,6.423678 -3.6043,24.965618 -14.4952,18.424779 z'},
];
const SC=.5,MW=540,MH=408,WS=.0058,CXL=540,CYL=400,FLOOR=-2.0;
function rngf(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function chamfer(m){const W=MW,H=MH,d=new Float32Array(W*H);for(let i=0;i<W*H;i++)d[i]=m[i]?1e9:0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!m[i])continue;let v=d[i];if(x>0)v=Math.min(v,d[i-1]+3);if(y>0){v=Math.min(v,d[i-W]+3);if(x>0)v=Math.min(v,d[i-W-1]+4);if(x<W-1)v=Math.min(v,d[i-W+1]+4)}d[i]=v}
 for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(!m[i])continue;let v=d[i];if(x<W-1)v=Math.min(v,d[i+1]+3);if(y<H-1){v=Math.min(v,d[i+W]+3);if(x<W-1)v=Math.min(v,d[i+W+1]+4);if(x>0)v=Math.min(v,d[i+W-1]+4)}d[i]=v}
 for(let i=0;i<W*H;i++)d[i]/=3;return d}
function buildModel(getMask,N,NS){
 const rnd=rngf(11),W=MW,H=MH,info={};
 PARTS.forEach(p=>{info[p.id]={mask:getMask(p)}});
 const hm=info.head.mask;['eyeL','eyeR'].forEach(k=>{const m=info[k].mask;for(let i=0;i<W*H;i++)if(m[i])hm[i]=0}); // eyes are carved out of the head
 let tot=0;
 PARTS.forEach(p=>{const o=info[p.id],idx=[];let md=0;o.dt=chamfer(o.mask);for(let i=0;i<W*H;i++)if(o.mask[i]){idx.push(i);if(o.dt[i]>md)md=o.dt[i]}o.idx=idx;o.maxdt=Math.max(md,1);o.wgt=idx.length*(p.w||1);tot+=o.wgt});
 const headP=PARTS.find(p=>p.id==='head'),headTh=info.head.maxdt/SC*WS*1.0;
 const pos=[],nrm=[],typ=[],edg=[],eid=[];
 PARTS.forEach(p=>{const o=info[p.id],n=Math.round(N*o.wgt/tot),th=o.maxdt/SC*WS*p.k,zOff=p.id.startsWith('eye')?headP.z+headTh*.8:p.z,dt=o.dt;
  for(let q=0;q<n;q++){const i=o.idx[(rnd()*o.idx.length)|0],jx=(i%W)+rnd(),jy=((i/W)|0)+rnd(),lx=jx/SC,ly=jy/SC,wx=(lx-CXL)*WS,wy=-(ly-CYL)*WS,u=Math.min(1,dt[i]/o.maxdt);
   if(p.t===5){pos.push(wx,FLOOR+.012,(ly-735)*WS*1.3);nrm.push(0,1,0)}
   else{const f=Math.sqrt(Math.max(0,1-(1-u)*(1-u))),side=rnd()<.5?-1:1;let z;if(rnd()<.14)z=(rnd()*2-1)*th*f;else z=side*th*f+(rnd()+rnd()+rnd()-1.5)*.012;pos.push(wx,wy,z+zOff);
    // dome-like cross-section → analytic surface normal (in-plane outward direction scaled by r, depth component by f)
    const gx=(dt[i+1]||0)-(dt[i-1]||0),gy=(dt[i+W]||0)-(dt[i-W]||0),gl=Math.hypot(gx,gy),r=1-u,ox=gl>1e-3?-gx/gl:0,oy=gl>1e-3?-gy/gl:0;
    const nx=ox*r,ny=-oy*r,nz=(z>=0?1:-1)*f,nl=Math.hypot(nx,ny,nz)||1;nrm.push(nx/nl,ny/nl,nz/nl)}
   typ.push(p.t);edg.push(Math.min(1,dt[i]/o.maxdt*1.6));eid.push(p.id==='eyeL'?0:p.id==='eyeR'?1:-1)}});
 const eyeC=[0,1].map(k=>{const o=info[k?'eyeR':'eyeL'];let sx=0,sy=0;o.idx.forEach(i=>{sx+=i%W;sy+=(i/W)|0});sx/=o.idx.length;sy/=o.idx.length;return[((sx+.5)/SC-CXL)*WS,-((sy+.5)/SC-CYL)*WS,headP.z+headTh*.8]});
 // faint dome "body" the logo arcs belong to
 const sr=355*WS,scx=(510-CXL)*WS,scy=-(412-CYL)*WS;
 for(let i=0;i<NS;i++){const y=1-(i+.5)/NS*2,r=Math.sqrt(1-y*y),a=i*2.399963,cx=Math.cos(a)*r,cz=Math.sin(a)*r;pos.push(scx+cx*sr+(rnd()-.5)*.02,scy+y*sr,cz*sr+(rnd()-.5)*.02);nrm.push(cx,y,cz);typ.push(6);edg.push(1);eid.push(-1)}
 // shuffle so that drawing / simulating only the first n particles is a uniform decimation (adaptive quality)
 const total=typ.length,perm=new Uint32Array(total);for(let i=0;i<total;i++)perm[i]=i;for(let i=total-1;i>0;i--){const j=(rnd()*(i+1))|0,tmp=perm[i];perm[i]=perm[j];perm[j]=tmp}
 const P2=new Float32Array(total*3),N2=new Float32Array(total*3),T2=new Float32Array(total),E2=new Float32Array(total),I2=new Int8Array(total);
 for(let k=0;k<total;k++){const s=perm[k];P2[k*3]=pos[s*3];P2[k*3+1]=pos[s*3+1];P2[k*3+2]=pos[s*3+2];N2[k*3]=nrm[s*3];N2[k*3+1]=nrm[s*3+1];N2[k*3+2]=nrm[s*3+2];T2[k]=typ[s];E2[k]=edg[s];I2[k]=eid[s]}
 return{N:total,pos:P2,nrm:N2,typ:T2,edg:E2,eid:I2,eyeC}}
/*BUILD-END*/

/*PHYS-START*/
/* ================= particle motion (CPU) =================
 * position = base(t) + offset. base() is a smooth, eased choreography (vortex build-in, dissolve, eyes, float);
 * the offset is a small damped spring that only reacts to the cursor, clicks and bursts. */
const KS=13,DAMP=4.6,CR=1.25,KR=40,KW=1.5,KN=15,DUR=1.7,MAXOFF=5;
const ease=a=>a*a*a*(a*(a*6-15)+10);
function makeSystem(M){
 const N=M.N,HM=M.pos,CLD=new Float32Array(N*3),O=new Float32Array(N*3),Vv=new Float32Array(N*3),Ps=new Float32Array(N*3),DD=new Float32Array(N),RN=new Float32Array(N),R2=new Float32Array(N),DL=new Float32Array(N),SW=new Float32Array(N),rnd=rngf(5),eC=M.eyeC;
 for(let i=0;i<N;i++){RN[i]=rnd();R2[i]=rnd();DL[i]=.75*cl((HM[i*3+1]+2.4)/4.6,0,1)+.3*rnd();SW[i]=2.2+rnd()*1.4;const a=rnd()*TAU,rr=2.6+rnd()*3.6;CLD[i*3]=Math.cos(a)*rr;CLD[i*3+1]=(rnd()*2-1)*3.2;CLD[i*3+2]=Math.sin(a)*rr} // vortex halo around the stage
 let NA=N;
 function burst(cx,cy,cz,s){for(let i=0;i<NA;i++){const i3=i*3,dx=Ps[i3]-cx,dy=Ps[i3+1]-cy,dz=Ps[i3+2]-cz,d=Math.sqrt(dx*dx+dy*dy+dz*dz)+.05,f=s*(.5+RN[i])/d;Vv[i3]+=dx*f+(rnd()-.5)*2;Vv[i3+1]+=dy*f+(rnd()-.5)*2;Vv[i3+2]+=dz*f+(rnd()-.5)*2}}
 function step(dt,t,st){
  const bob=Math.sin(t*.8)*.04,R2c=CR*CR,dm=Math.exp(-DAMP*dt),pl=st.pulses,np=pl.length,form=st.form,dis=st.dis;let disp=0;
  for(let i=0;i<NA;i++){const i3=i*3,rn=RN[i];
   let hx=HM[i3],hy=HM[i3+1]+(M.typ[i]===5?0:bob),hz=HM[i3+2];
   const e=M.eid[i];if(e>=0){const c=eC[e];hy=c[1]+bob+(HM[i3+1]-c[1])*st.blink+st.lookY;hx+=st.lookX}
   const a=cl((form-DL[i])/DUR,0,1),w0=1-ease(a),wd=smooth(R2[i]*.6,R2[i]*.6+.4,dis),W=w0>wd?w0:wd;let bx=hx,by=hy,bz=hz;
   if(W>.0005){const cx=CLD[i3]+Math.sin(t*.35+rn*20)*.25,cy=CLD[i3+1]+Math.sin(t*.28+rn*13)*.2,cz=CLD[i3+2]+Math.cos(t*.31+rn*17)*.25,mx=hx+(cx-hx)*W,mz=hz+(cz-hz)*W,ang=W*SW[i],cs=Math.cos(ang),sn=Math.sin(ang);bx=mx*cs-mz*sn;bz=mx*sn+mz*cs;by=hy+(cy-hy)*W}
   let ox=O[i3],oy=O[i3+1],oz=O[i3+2],vx=Vv[i3],vy=Vv[i3+1],vz=Vv[i3+2];
   const k=KS*(1-.7*DD[i]);vx-=ox*k*dt;vy-=oy*k*dt;vz-=oz*k*dt;
   if(st.active){const px=bx+ox,py=by+oy,pz=bz+oz,dx=px-st.cx,dy=py-st.cy,dz=pz-st.cz,d2=dx*dx+dy*dy+dz*dz;
    if(d2<R2c){const d=Math.sqrt(d2)+1e-4,w=1-d/CR,w2=w*w,push=KR*w2/d,nx=Math.sin(py*4.1+t*1.9+rn*30)*Math.cos(pz*3.3-t*1.3),ny=Math.sin(pz*4.7+t*2.1+rn*17)*Math.cos(px*3.1+t*1.1),nz=Math.sin(px*3.9-t*1.7+rn*23)*Math.cos(py*3.7+t*1.5);
     vx+=(dx*push+st.vx*KW*w2+nx*KN*w2)*dt;vy+=(dy*push+st.vy*KW*w2+ny*KN*w2)*dt;vz+=(dz*push+st.vz*KW*w2+nz*KN*w2)*dt}}
   for(let q=0;q<np;q++){const p=pl[q],dx=bx+ox-p.x,dy=by+oy-p.y,dz=bz+oz-p.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-4,r=p.age*6.5,b=Math.exp(-(d-r)*(d-r)*2.4)*(1-p.age/1.6)*p.s;if(b>.001){const f=b*26/d;vx+=dx*f*dt;vy+=dy*f*dt;vz+=dz*f*dt}}
   vx*=dm;vy*=dm;vz*=dm;ox+=vx*dt;oy+=vy*dt;oz+=vz*dt;
   const ol=ox*ox+oy*oy+oz*oz;if(ol>MAXOFF*MAXOFF){const s=MAXOFF/Math.sqrt(ol);ox*=s;oy*=s;oz*=s}
   O[i3]=ox;O[i3+1]=oy;O[i3+2]=oz;Vv[i3]=vx;Vv[i3+1]=vy;Vv[i3+2]=vz;Ps[i3]=bx+ox;Ps[i3+1]=by+oy;Ps[i3+2]=bz+oz;
   const dd=Math.sqrt(ol)*1.4,tg=dd>1?1:dd;DD[i]+=(tg-DD[i])*.2;if(DD[i]>.15)disp++}
  return disp/NA}
 return{N,Ps,DD,step,burst,setActive(n){NA=Math.min(N,Math.max(1000,n|0))},get NA(){return NA}}}
/*PHYS-END*/

/* ================= model + GPU objects ================= */
function getMask(p){const c=document.createElement('canvas');c.width=MW;c.height=MH;const g=c.getContext('2d',{willReadFrequently:true});g.setTransform(SC,0,0,SC,LOGO.tx*SC,LOGO.ty*SC);g.fillStyle='#fff';g.fill(new Path2D(p.d));const d=g.getImageData(0,0,MW,MH).data,m=new Uint8Array(MW*MH);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>127?1:0;return m}
const small=Math.min(innerWidth,innerHeight)<720||(navigator.hardwareConcurrency||8)<=4;
let M,sys;try{M=buildModel(getMask,small?30000:46000,small?2800:4200);sys=makeSystem(M)}catch(err){root.classList.add('nogl');return}
const U={uTime:{value:0},uK:{value:900},uSize:{value:.03},uLight:{value:0},uScanY:{value:0},uScan:{value:0},uShell:{value:1},uFade:{value:0},uWave:{value:-9}};
const geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(sys.Ps,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('aD',new T.BufferAttribute(sys.DD,1).setUsage(T.DynamicDrawUsage));
geo.setAttribute('aN',new T.BufferAttribute(M.nrm,3));geo.setAttribute('aT',new T.BufferAttribute(M.typ,1));geo.setAttribute('aE',new T.BufferAttribute(M.edg,1));
const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:U,
 vertexShader:`attribute vec3 aN;attribute float aD,aT,aE;uniform float uK,uSize,uLight,uScanY,uScan,uShell,uFade,uTime,uWave;varying vec3 vC;varying float vA;
float h1(float n){return fract(sin(n*91.3458)*47453.5453);}
vec3 env(vec3 r){ // soft studio: dark floor, bright sky, two softboxes and a strip light
 float up=r.y*.5+.5;vec3 c=mix(vec3(.06,.065,.075),vec3(.6,.63,.68),smoothstep(.05,.95,up));
 c+=vec3(1.25)*smoothstep(.80,.97,dot(r,normalize(vec3(.5,.8,.6))));
 c+=vec3(.5,.56,.68)*smoothstep(.86,.98,dot(r,normalize(vec3(-.7,.3,.5))));
 c+=vec3(.75)*smoothstep(.93,.99,dot(r,normalize(vec3(.0,.2,-1.))));return c;}
void main(){
 vec3 N=normalize(aN);float rn=h1(position.x*13.1+position.y*7.7+position.z*3.3+aT);
 N=normalize(N+(vec3(h1(rn+.1),h1(rn+.2),h1(rn+.3))-.5)*.34);
 vec3 V=normalize(cameraPosition-position);vec3 Rf=reflect(-V,N);float ndv=max(dot(N,V),0.);
 vec3 E=env(Rf);float lum=dot(E,vec3(.333));float rim=pow(1.-ndv,3.);
 vec3 alb;float a;
 if(aT<.5)alb=vec3(.84,.86,.9);else if(aT<1.5)alb=vec3(.95,.96,1.);else if(aT<2.5)alb=vec3(.7,.9,1.);else if(aT<3.5)alb=vec3(.46,.49,.55);else if(aT<4.5)alb=vec3(.74,.77,.82);else if(aT<5.5)alb=vec3(.62,.68,.76);else alb=vec3(.5,.55,.62);
 vec3 col;
 if(uLight>.5){
  float l=clamp(lum*.72+rim*.3,0.,1.);col=mix(vec3(.05,.06,.08),vec3(.56,.6,.66),l)*((aT>2.4&&aT<3.5)?.8:1.);if(aT>1.5&&aT<2.5)col=vec3(.02,.32,.62)+l*.1;a=.82;
  col=mix(col,vec3(.3,.34,.4),aD*.6);
 }else{
  col=alb*(E*.74+rim*.5);if(aT>1.5&&aT<2.5)col=vec3(.62,.86,1.)*(.8+.5*lum);a=.6;
  float tw=pow(.5+.5*sin(uTime*(.6+rn*1.6)+rn*40.),26.)*.55;col+=alb*tw;
  col=mix(col,vec3(.88,.95,1.),aD*.8);
 }
 if(aT>5.5)a=.16*uShell*(uLight>.5?1.6:1.);
 float sc=exp(-pow((position.y-uScanY)*2.6,2.))*uScan,wv=exp(-pow((position.y-uWave)*3.2,2.))*step(-5.,uWave);
 vec3 acc=uLight>.5?vec3(.0,.3,.7):vec3(.62,.84,1.);col+=acc*(sc+wv*.9)*(uLight>.5?.7:.9);a=a*(1.-uScan*.5*(1.-sc))+(sc+wv*.5)*.4*(aT>5.5?0.:1.);
 vec4 mv=modelViewMatrix*vec4(position,1.);float depth=clamp(1.25-(-mv.z-10.)*.06,.6,1.);
 vC=col;vA=a*uFade*depth;gl_Position=projectionMatrix*mv;
 gl_PointSize=uSize*uK*(1.+aD*1.3+sc*.7+wv*.6+lum*.08)/max(.1,-mv.z);}`,
 fragmentShader:`varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vA<.01)discard;gl_FragColor=vec4(vC,smoothstep(.5,.1,d)*vA);}`});
const pts=new T.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=3;S.add(pts);

// floor: concentric particle rings that ripple on shockwaves
const fp=[],fr=[],frn=[],frg=rngf(9);
for(let rr=.3;rr<3.6;rr+=.12){const n=Math.floor(TAU*rr/.075);for(let k=0;k<n;k++){const a=k/n*TAU+frg()*.05,r2=rr+(frg()-.5)*.03;fp.push(Math.cos(a)*r2,FLOOR,Math.sin(a)*r2);fr.push(r2);frn.push(frg())}}
const fgeo=new T.BufferGeometry();fgeo.setAttribute('position',new T.Float32BufferAttribute(fp,3));fgeo.setAttribute('aR',new T.Float32BufferAttribute(fr,1));fgeo.setAttribute('aRn',new T.Float32BufferAttribute(frn,1));
const FU={uTime:U.uTime,uK:U.uK,uSize:{value:.026},uLight:U.uLight,uFade:U.uFade,uP:{value:[0,1,2,3].map(()=>new T.Vector4(0,0,-99,0))}};
const fmat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:FU,
 vertexShader:`attribute float aR,aRn;uniform float uK,uSize,uTime,uLight,uFade;uniform vec4 uP[4];varying vec3 vC;varying float vA;
void main(){vec3 p=position;float w=0.;
 for(int i=0;i<4;i++){float age=uTime-uP[i].z;if(age>0.&&age<2.6){float d=length(p.xz-uP[i].xy);float r=age*4.2;w+=sin((d-r)*7.)*exp(-pow(d-r,2.)*1.6)*(1.-age/2.6)*.22*uP[i].w;}}
 p.y+=w+.012*sin(uTime*1.2+aR*3.);
 vA=((1.-smoothstep(2.3,3.6,aR))*(.26+.38*aRn)+abs(w)*1.6)*(uLight>.5?1.5:1.)*uFade;
 vC=uLight>.5?vec3(.16,.18,.22):vec3(.74,.78,.86);vC+=abs(w)*(uLight>.5?vec3(.0,.1,.3):vec3(.3,.35,.5));
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uSize*uK*(1.+abs(w)*6.)/max(.1,-mv.z);}`,
 fragmentShader:`varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vA<.01)discard;gl_FragColor=vec4(vC,smoothstep(.5,.1,d)*vA);}`});
const floor_=new T.Points(fgeo,fmat);floor_.frustumCulled=false;floor_.renderOrder=1;S.add(floor_);

// stage dressing: rings, glow pool / contact shadow, light cone, scan plane
const rings=[];[[3.75,.012,.55],[3.4,.006,.3],[1.9,.006,.22]].forEach(r=>{const m=new T.Mesh(new T.RingGeometry(r[0]-r[1],r[0]+r[1],160),new T.MeshBasicMaterial({color:0xc5ccd4,transparent:true,opacity:r[2],side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));m.userData.o=r[2];m.rotation.x=-PI/2;m.position.y=FLOOR-.015;m.renderOrder=0;S.add(m);rings.push(m)});
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const poolMat=new T.MeshBasicMaterial({map:glowTex,color:0xaab4c4,transparent:true,opacity:.28,depthWrite:false,blending:T.AdditiveBlending}),pool=new T.Mesh(new T.PlaneGeometry(9,9),poolMat);pool.rotation.x=-PI/2;pool.position.y=FLOOR-.02;pool.renderOrder=0;S.add(pool);
const coneMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uLight:U.uLight},
 vertexShader:'varying float vY;void main(){vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float uLight;varying float vY;void main(){float a=smoothstep(-2.,5.5,vY)*.06*(uLight>.5?0.:1.);gl_FragColor=vec4(.78,.86,.96,a);}'});
const cone=new T.Mesh(new T.CylinderGeometry(.5,3.5,7.5,64,1,true),coneMat);cone.position.y=FLOOR+3.75;cone.renderOrder=0;S.add(cone);
const scanMat=new T.MeshBasicMaterial({color:0xbfe3ff,transparent:true,opacity:.11,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),scanPl=new T.Mesh(new T.CircleGeometry(3.4,72),scanMat);scanPl.rotation.x=-PI/2;scanPl.visible=false;scanPl.renderOrder=2;S.add(scanPl);
const scanRingMat=new T.MeshBasicMaterial({color:0xbfe3ff,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});const scanRing=new T.Mesh(new T.RingGeometry(3.37,3.4,96),scanRingMat);scanPl.add(scanRing);

function applyTheme(){const light=document.documentElement.getAttribute('data-theme')==='light';U.uLight.value=light?1:0;
 const bl=light?T.NormalBlending:T.AdditiveBlending;mat.blending=fmat.blending=bl;mat.needsUpdate=fmat.needsUpdate=true;
 rings.forEach(m=>{m.material.color.setHex(light?0x59626b:0xc5ccd4);m.material.opacity=m.userData.o*(light?1.15:1);m.material.blending=bl;m.material.needsUpdate=true});
 poolMat.color.setHex(light?0x1b2127:0xaab4c4);poolMat.opacity=light?.13:.28;poolMat.blending=bl;poolMat.needsUpdate=true;
 [scanMat,scanRingMat].forEach(m=>{m.color.setHex(light?0x2a6fd0:0xbfe3ff);m.blending=bl;m.needsUpdate=true});scanMat.opacity=light?.09:.11}
applyTheme();new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

/* ================= state, input ================= */
const st={cx:0,cy:0,cz:0,vx:0,vy:0,vz:0,active:false,dis:0,form:calm?9:0,blink:1,lookX:0,lookY:0,pulses:[]};
const flags={scan:false,dissolve:false,shell:true};
const V=new T.Vector3(),V2=new T.Vector3(),tgt=new T.Vector3(0,-.15,0),plane=new T.Plane(),rc=new T.Raycaster(),ndc=new T.Vector2(),cur=new T.Vector3(),curRaw=new T.Vector3(),curPrev=new T.Vector3();
const ptr={x:0,y:0,in:false,touch:false},FORM_DONE=2.9;
let yaw=.38,pit=.14,yawP=0,pitP=0,vy=0,idle=0,rad=12.8,fit=1,t=0,W=1,H=1,drag=null,down=null,last=0,vis=true,raf=0,hudT=0,fps=60,blinkT=2.5,blinkPh=-1,pulseN=0,disT=0,haveCur=false,fade=0,waveT=-1,lvl=0,qT=0,qN=0,dispFrac=0,builtOnce=calm;
const ctl=[...root.querySelectorAll('.ugv-ctl button')];
const sync=()=>ctl.forEach(b=>{const m=b.dataset.m;if(m in flags){b.classList.toggle('on',flags[m]);b.setAttribute('aria-pressed',flags[m])}});sync();
const used=()=>{root.classList.add('used');idle=0};
function addPulse(x,y,z,s){st.pulses.push({x,y,z,age:0,s:s==null?1:s});if(st.pulses.length>4)st.pulses.shift();FU.uP.value[pulseN%4].set(x,z,t,s==null?1:s);pulseN++}
function doBurst(){sys.burst(0,-.1,0,5.5);addPulse(0,FLOOR,0,1.4)}
function reset(){yaw=.38;pit=.14;vy=0;st.form=0;st.dis=0;disT=0;flags.dissolve=false;fade=0;waveT=-1;builtOnce=false;sync()}
ctl.forEach(b=>b.addEventListener('click',()=>{used();const m=b.dataset.m;if(m==='burst')doBurst();else if(m==='reset')reset();else if(m in flags){flags[m]=!flags[m];if(m==='dissolve'&&flags.dissolve)disT=0}sync()}));
function setPtr(ev){const r=cv.getBoundingClientRect();ptr.x=(ev.clientX-r.left)/r.width*2-1;ptr.y=-((ev.clientY-r.top)/r.height)*2+1;ptr.in=true}
cv.addEventListener('pointerdown',ev=>{setPtr(ev);ptr.touch=ev.pointerType!=='mouse';drag={x:ev.clientX,y:ev.clientY,on:false};down={x:ev.clientX,y:ev.clientY,t:performance.now()};vy=0;used();cv.setPointerCapture(ev.pointerId)});
cv.addEventListener('pointermove',ev=>{setPtr(ev);
 if(drag){const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;if(!drag.on&&Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>6){drag.on=true;root.classList.add('drag')}
  if(drag.on){yaw-=dx*.008;pit=cl(pit+dy*.005,-.15,.85);vy=vy*.6-dx*.008*40*.4;idle=0}drag.x=ev.clientX;drag.y=ev.clientY}});
const up=ev=>{if(ev.type==='pointerup'&&drag&&!drag.on&&performance.now()-down.t<450){setPtr(ev);computeCursor();if(haveCur){addPulse(curRaw.x,curRaw.y,curRaw.z,1);sys.burst(curRaw.x,curRaw.y,curRaw.z,2.2)}}
 if(ptr.touch)ptr.in=false;drag=null;down=null;root.classList.remove('drag')};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{if(!drag)ptr.in=false});
cv.addEventListener('keydown',ev=>{const k=ev.key;if(k===' '){doBurst();used();ev.preventDefault()}else if(k==='ArrowLeft'){yaw+=.15;used()}else if(k==='ArrowRight'){yaw-=.15;used()}else if(k==='ArrowUp'){pit=cl(pit+.05,-.15,.85);used();ev.preventDefault()}else if(k==='ArrowDown'){pit=cl(pit-.05,-.15,.85);used();ev.preventDefault()}});
function size(){W=root.clientWidth||1;H=root.clientHeight||1;R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();fit=Math.max(1,1.05/C.aspect);U.uK.value=H*R.getPixelRatio()*.5/Math.tan(C.fov*PI/360)}
size();new ResizeObserver(size).observe(root);
new IntersectionObserver(es_=>{vis=es_[0].isIntersecting;if(vis&&!raf){last=0;raf=requestAnimationFrame(frame)}},{rootMargin:'80px'}).observe(root);
function computeCursor(){ // pointer ray → point on a camera-facing plane just in front of the model
 haveCur=false;if(!ptr.in)return;rc.setFromCamera(ndc.set(ptr.x,ptr.y),C);C.getWorldDirection(V);plane.setFromNormalAndCoplanarPoint(V,V2.set(0,-.1,.3));
 if(!rc.ray.intersectPlane(plane,curRaw))return;haveCur=true}
function placeCamera(){const ya=yaw+yawP,pa=pit+pitP,r=rad*fit;C.position.set(tgt.x+Math.sin(ya)*Math.cos(pa)*r,tgt.y+Math.sin(pa)*r,tgt.z+Math.cos(ya)*Math.cos(pa)*r);C.lookAt(tgt)}

hudEl.innerHTML='<div class="h-t"><b>UGV minion</b><span>particles</span></div><div><span>Particles</span><b data-k="n">—</b></div><div><span>Displaced</span><b data-k="d">—</b></div><div><span>Mode</span><b data-k="m">—</b></div><div><span>FPS</span><b data-k="f">—</b></div>';
const hv={};hudEl.querySelectorAll('[data-k]').forEach(n=>hv[n.dataset.k]=n);

// warm-up: compile shaders and upload the buffers once, invisibly, so the build-in doesn't hitch on its first frame
placeCamera();try{R.compile(S,C)}catch(e){}U.uFade.value=0;sys.step(.016,0,st);R.render(S,C);

/* ================= frame ================= */
function frame(ms){raf=0;if(!vis)return;
 const raw=last?(ms-last)/1000:.016,dt=Math.min(.033,raw||.016);last=ms;t+=dt;idle+=dt;fps+=(1/Math.max(raw,.001)-fps)*.05;U.uTime.value=t;
 // build-in is a deterministic, eased timeline (no physics) → smooth even if a frame is slow
 const go=calm||(hero&&hero.classList.contains('go'));if(go){if(st.form<9)st.form+=dt*.9;fade=Math.min(1,fade+dt*1.4)}U.uFade.value=smooth(0,1,fade);
 if(go&&!builtOnce&&st.form>=FORM_DONE){builtOnce=true;waveT=0}
 if(waveT>=0){waveT+=dt/1.5;U.uWave.value=FLOOR+waveT*5.2;if(waveT>=1){waveT=-1;U.uWave.value=-9}}
 // dissolve loop: hold → drift apart → hold → re-form
 if(flags.dissolve){disT+=dt;const c=disT%10;st.dis=c<3.5?0:c<5.4?smooth(0,1,(c-3.5)/1.9):c<7?1:1-smooth(0,1,(c-7)/3)}else st.dis+=(0-st.dis)*damp(dt,2.2);
 // cursor (smoothed so the velocity has no spikes)
 computeCursor();st.active=haveCur&&!(drag&&drag.on)&&fade>.3;
 if(haveCur){if(cur.lengthSq()===0)cur.copy(curRaw);else cur.lerp(curRaw,damp(dt,28));const rvx=(cur.x-curPrev.x)/dt,rvy=(cur.y-curPrev.y)/dt,rvz=(cur.z-curPrev.z)/dt,k=damp(dt,10),mag=Math.hypot(rvx,rvy,rvz),cap=mag>14?14/mag:1;st.vx+=(rvx*cap-st.vx)*k;st.vy+=(rvy*cap-st.vy)*k;st.vz+=(rvz*cap-st.vz)*k;curPrev.copy(cur);st.cx=cur.x;st.cy=cur.y;st.cz=cur.z}
 else{st.vx*=.9;st.vy*=.9;st.vz*=.9;cur.set(0,0,0)}
 // eyes: blink + look at the cursor
 blinkT-=dt;if(blinkT<0&&blinkPh<0)blinkPh=0;if(blinkPh>=0){blinkPh+=dt/.16;if(blinkPh>=1){blinkPh=-1;blinkT=2.5+Math.random()*3.5;st.blink=1}else st.blink=Math.abs(1-Math.sin(blinkPh*PI))*.9+.1}
 const tlx=haveCur?cl((cur.x-1.66)*.05,-.07,.07):0,tly=haveCur?cl((cur.y-1.76)*.05,-.05,.05):0;st.lookX+=(tlx-st.lookX)*damp(dt,6);st.lookY+=(tly-st.lookY)*damp(dt,6);
 for(let i=st.pulses.length-1;i>=0;i--){st.pulses[i].age+=dt;if(st.pulses[i].age>1.6)st.pulses.splice(i,1)}
 dispFrac=sys.step(dt,t,st);
 geo.attributes.position.needsUpdate=true;geo.attributes.aD.needsUpdate=true;
 U.uShell.value+=((flags.shell?1:0)-U.uShell.value)*damp(dt,6);
 U.uScan.value+=((flags.scan?1:0)-U.uScan.value)*damp(dt,6);const sy=Math.sin(t*.9)*2.1-.1;U.uScanY.value=sy;scanPl.visible=U.uScan.value>.02;scanPl.position.y=sy;
 // camera
 if(!drag||!drag.on){yaw+=vy*dt;vy*=Math.exp(-dt*3);if(!calm&&idle>3)yaw+=Math.sin(t*.25)*dt*.05}
 yawP+=(ptr.x*.2*(ptr.in&&!ptr.touch?1:0)-yawP)*damp(dt,3);pitP+=(ptr.y*.06*(ptr.in&&!ptr.touch?1:0)-pitP)*damp(dt,3);
 placeCamera();R.render(S,C);
 // adaptive quality: only ever steps down, only after the build-in, ignores tab-switch hiccups
 if(builtOnce&&raw<.25){qT+=raw;qN++;if(qN>=100){if(qT/qN>1/38&&lvl<2){lvl++;sys.setActive(M.N*(lvl===1?.72:.5));geo.setDrawRange(0,sys.NA)}qT=0;qN=0}}
 hudT+=dt;if(hudT>.2){hudT=0;hv.n.textContent=sys.NA.toLocaleString('en-US');hv.d.textContent=Math.round(dispFrac*100)+'%';hv.f.textContent=Math.round(fps);
  hv.m.textContent=go&&st.form<FORM_DONE?'BUILD':flags.dissolve&&st.dis>.05?'DISSOLVE':flags.scan?'SCAN':'FORM'}
 raf=requestAnimationFrame(frame)}
raf=requestAnimationFrame(frame);
})();
}
