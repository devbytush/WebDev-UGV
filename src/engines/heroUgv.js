/* eslint-disable */
import THREE from '../lib/threeLegacy';
import '../styles/ugv.css';

export default function heroUgv() {
  if (window.__eng_heroUgv) return;
  window.__eng_heroUgv = 1;
(function(){
const root=document.getElementById('heroUgv'),cv=document.getElementById('ugvCv'),hudEl=document.getElementById('ugvHud');
if(!root||!cv||!hudEl)return;
const T=THREE,PI=Math.PI,TAU=PI*2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hero=root.closest('.hero');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,damp=(dt,k)=>1-Math.exp(-dt*k),smooth=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let R;try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(err){root.classList.add('nogl');return}
R.setPixelRatio(Math.min(devicePixelRatio,1.5));
const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,.1,100);

const LOGO={tx:-1224.9057,ty:1.1103735,w:1080,h:816};

const PARTS=[
 {id:'ground',t:5,z:0,k:1,w:.7,d:'m 1711.4124,775.251 c 102.463,-6.70275 205.1203,-18.29948 305.2101,-41.62999 29.7354,-16.97169 -95.8371,5.65987 -61.5974,-1.23624 -153.442,14.0465 -310.0165,20.30722 -462.1148,-8.82369 -31.3154,1.67783 -93.1169,-41.46382 -104.3769,-28.73137 36.7538,58.7142 108.2479,74.96048 172.6419,79.4599 49.9184,4.34994 100.2206,2.29036 150.2371,0.96139 z'},
 {id:'body1',t:0,z:-0.1,k:1,w:1,d:'m 1922.4124,163.25877 c 24.2942,-1.61939 82.3473,3.47837 36.0026,-22.73683 -56.2954,-45.485299 -125.5499,-70.734315 -197.1241,-78.34159 -93.1869,-13.057328 -189.2167,-2.531449 -278.8785,24.977512 28.2069,38.761338 81.4028,44.404218 124.9101,55.724778 103.61,20.36357 209.8286,23.15185 315.0899,20.37613 z'},
 {id:'body2',t:0,z:-0.1,k:1,w:1,d:'m 2060.3301,560.67418 c 41.1021,-75.97175 37.3844,-168.65903 14.4905,-249.98168 -14.5656,-35.60292 -28.9783,-96.68308 -64.9738,-108.65395 -28.3391,9.35862 -76.1965,9.45387 -96.468,16.23664 91.7451,57.62008 139.9083,169.39163 133.205,275.73318 6.0804,16.49494 -11.9763,70.90864 13.7463,66.66581 z'},
 {id:'body3',t:0,z:-0.1,k:1,w:1,d:'m 1417.2999,560.41638 c 9.7739,-58.94901 -2.7445,-121.91073 18.7644,-179.61697 28.2547,-98.68748 110.0849,-179.51545 210.7451,-202.30296 -39.5384,-16.37008 -79.6208,-32.29525 -116.4734,-54.45719 -124.0019,84.1538 -186.7529,249.87465 -141.5682,393.9915 5.7246,12.61344 8.541,51.34964 28.5321,42.38562 z'},
 {id:'wl',t:3,z:0.08,k:0.95,w:1,d:'m 1636.7774,715.16803 c 55.2955,-8.64964 107.6213,-42.90919 133.5304,-92.94292 -26.8326,-25.36942 -83.8197,-14.91397 -122.1239,-25.97043 -45.1845,-8.43845 -119.481,0.0815 -122.624,-63.94413 -6.5908,-68.81186 70.1674,-73.80378 115.3203,-48.76649 50.0587,12.8387 99.0457,32.11204 149.899,40.39619 15.6927,-51.27823 -22.5808,-112.49162 -61.8033,-147.44281 -74.4,-66.95701 -201.2471,-54.72569 -261.5834,25.03062 -68.7444,80.34886 -53.9728,214.61305 31.6182,277.19281 38.6579,30.28467 89.2333,43.36797 137.7667,36.44716 z'},
 {id:'wr',t:3,z:0.08,k:0.95,w:1,d:'m 1950.0085,713.40534 c 77.8634,-15.02511 120.0787,-111.11264 83.4246,-179.77051 -32.3074,-70.00446 -133.0017,-92.09485 -190.4872,-39.77679 -38.9988,21.75308 -22.7328,52.27216 16.4912,52.65781 37.2283,13.06508 122.8588,17.52766 89.5339,77.11426 -38.0603,22.3145 -88.2325,-6.84326 -131.2269,-4.10666 -32.9048,13.13614 16.3702,62.91382 36.5767,76.39246 27.8995,19.13273 62.8745,24.11053 95.6877,17.48943 z'},
 {id:'belt',t:4,z:0.34,k:1.2,w:1,d:'m 1914.8455,608.87715 c 22.2746,-45.24789 -63.4495,-34.34082 -89.6491,-50.25543 -63.7242,-14.63628 -126.4348,-35.00411 -190.8514,-45.76121 -53.4072,0.46269 -23.7614,68.70232 18.5949,57.8208 84.2991,13.2498 168.3287,29.23491 252.7448,41.09299 l 5.2295,-0.90892 z'},
 {id:'head',t:1,z:0.22,k:1,w:1,d:'m 2054.5027,153.37236 c 29.6641,-7.39877 46.8822,-35.68506 79.5957,-30.96879 26.1064,-13.29506 26.7316,-51.102696 11.5151,-72.026108 -40.6702,-29.338933 -92.0794,-3.051607 -135.6959,5.517102 -27.9358,1.383121 -95.0697,30.997634 -39.7014,49.657616 30.7931,-0.41171 42.3436,8.92739 44.2369,39.35022 8.9261,14.66494 26.2579,10.02562 40.0496,8.46996 z'},
 {id:'eyeL',t:2,z:0,k:1.2,w:2.0,d:'m 2087.5917,99.600221 c -34.4499,-20.942928 13.5793,-72.338618 15.5011,-22.761749 0.9364,9.080038 -1.6364,28.774188 -15.5011,22.761749 z'},
 {id:'eyeR',t:2,z:0,k:1.2,w:2.0,d:'m 2129.6292,98.697641 c -22.3037,-18.648048 15.6132,-59.830157 14.4952,-18.424779 -0.1791,6.423678 -3.6043,24.965618 -14.4952,18.424779 z'},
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
 const hm=info.head.mask;['eyeL','eyeR'].forEach(k=>{const m=info[k].mask;for(let i=0;i<W*H;i++)if(m[i])hm[i]=0});
 let tot=0;
 const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=(rnd()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a};
 PARTS.forEach(p=>{const o=info[p.id],idx=[],eIdx=[];let md=0;o.dt=chamfer(o.mask);for(let i=0;i<W*H;i++)if(o.mask[i]){idx.push(i);if(o.dt[i]<=2.2)eIdx.push(i);if(o.dt[i]>md)md=o.dt[i]}o.idx=shuf(idx);o.eIdx=shuf(eIdx.length?eIdx:idx.slice());o.maxdt=Math.max(md,1);o.wgt=idx.length*(p.w||1);tot+=o.wgt});
 const headP=PARTS.find(p=>p.id==='head');
 const pos=[],nrm=[],typ=[],edg=[],eid=[];
 PARTS.forEach(p=>{const o=info[p.id],n=Math.round(N*o.wgt/tot),th=Math.min(.22,o.maxdt/SC*WS*(p.t===2?.25:.65)),zOff=p.t===2?headP.z:p.z,dt=o.dt;
  const nEdge=Math.round(n*.16),nSurf=Math.round(n*.54);
  for(let q=0;q<n;q++){const isEdge=q<nEdge,pool=isEdge?o.eIdx:o.idx,i=pool[(isEdge?q:q-nEdge)%pool.length],jx=(i%W)+rnd(),jy=((i/W)|0)+rnd(),lx=jx/SC,ly=jy/SC,wx=(lx-CXL)*WS,wy=-(ly-CYL)*WS,u=Math.min(1,dt[i]/o.maxdt);
   if(p.t===5){pos.push(wx,FLOOR+.012,(ly-735)*WS*1.5);nrm.push(0,1,0)}
   else{const f=Math.sqrt(Math.max(0,1-(1-u)*(1-u))),side=rnd()<.5?-1:1;let z;
    if(isEdge)z=(rnd()*2-1)*th*.38;
    else if(q<nEdge+nSurf)z=side*th*f+(rnd()+rnd()+rnd()-1.5)*.01;
    else z=(rnd()*2-1)*th*f;
    pos.push(wx,wy,z+zOff);

    const gx=(dt[i+1]||0)-(dt[i-1]||0),gy=(dt[i+W]||0)-(dt[i-W]||0),gl=Math.hypot(gx,gy),r=isEdge?.85:1-u,ox=gl>1e-3?-gx/gl:0,oy=gl>1e-3?-gy/gl:0;
    const nx=ox*r,ny=-oy*r,nz=(z>=0?1:-1)*Math.max(.2,f),nl=Math.hypot(nx,ny,nz)||1;nrm.push(nx/nl,ny/nl,nz/nl)}
   typ.push(p.t);edg.push(Math.min(1,dt[i]/o.maxdt*1.6));eid.push(p.id==='eyeL'?0:p.id==='eyeR'?1:-1)}});
 const eyeC=[0,1].map(k=>{const o=info[k?'eyeR':'eyeL'];let sx=0,sy=0;o.idx.forEach(i=>{sx+=i%W;sy+=(i/W)|0});sx/=o.idx.length;sy/=o.idx.length;return[((sx+.5)/SC-CXL)*WS,-((sy+.5)/SC-CYL)*WS,headP.z+.015]});

 const sr=342*WS,scx=(510-CXL)*WS,scy=-(408-CYL)*WS;
 for(let i=0;i<NS;i++){const y=1-(i+.5)/NS*1.68,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.399963,cx=Math.cos(a)*r,cz=Math.sin(a)*r;
  const pz=cz>0?cz*.16-.14:cz*sr*.45-.14,nz=cz>0?Math.max(.45,cz):cz*.45;
  pos.push(scx+cx*sr+(rnd()-.5)*.016,scy+y*sr+(rnd()-.5)*.012,pz+(rnd()-.5)*.016);
  const nl=Math.hypot(cx,y,nz)||1;nrm.push(cx/nl,y/nl,nz/nl);typ.push(6);edg.push(1);eid.push(-1)}

 const total=typ.length,perm=new Uint32Array(total);for(let i=0;i<total;i++)perm[i]=i;for(let i=total-1;i>0;i--){const j=(rnd()*(i+1))|0,tmp=perm[i];perm[i]=perm[j];perm[j]=tmp}
 const P2=new Float32Array(total*3),N2=new Float32Array(total*3),T2=new Float32Array(total),E2=new Float32Array(total),I2=new Int8Array(total);
 for(let k=0;k<total;k++){const s=perm[k];P2[k*3]=pos[s*3];P2[k*3+1]=pos[s*3+1];P2[k*3+2]=pos[s*3+2];N2[k*3]=nrm[s*3];N2[k*3+1]=nrm[s*3+1];N2[k*3+2]=nrm[s*3+2];T2[k]=typ[s];E2[k]=edg[s];I2[k]=eid[s]}
 return{N:total,pos:P2,nrm:N2,typ:T2,edg:E2,eid:I2,eyeC}}

const KS=9.5,DAMP=3.7,CR=.95,KR=1.2,KW=2.6,KN=26,KB=5.2,DUR=1.55,MAXOFF=5;
const ease=a=>a*a*a*(a*(a*6-15)+10);
function makeSystem(M){
 const N=M.N,HM=M.pos,CLD=new Float32Array(N*3),O=new Float32Array(N*3),Vv=new Float32Array(N*3),Ps=new Float32Array(N*3),DD=new Float32Array(N),RN=new Float32Array(N),R2=new Float32Array(N),DL=new Float32Array(N),SW=new Float32Array(N),rnd=rngf(5),eC=M.eyeC;
 for(let i=0;i<N;i++){RN[i]=rnd();R2[i]=rnd();DL[i]=1.05*cl((HM[i*3+1]+2.1)/4.4,0,1)+.3*rnd();SW[i]=2.2+rnd()*1.4;const a=rnd()*TAU,rr=.9+Math.sqrt(rnd())*3.5;CLD[i*3]=Math.cos(a)*rr;CLD[i*3+1]=FLOOR+.02+rnd()*.06;CLD[i*3+2]=Math.sin(a)*rr}
 let NA=N;
 function burst(cx,cy,cz,s){for(let i=0;i<NA;i++){const i3=i*3,dx=Ps[i3]-cx,dy=Ps[i3+1]-cy,dz=Ps[i3+2]-cz,d=Math.sqrt(dx*dx+dy*dy+dz*dz)+.05,f=s*(.5+RN[i])/d;Vv[i3]+=dx*f+(rnd()-.5)*2;Vv[i3+1]+=dy*f+(rnd()-.5)*2;Vv[i3+2]+=dz*f+(rnd()-.5)*2}}
 function rayDisturb(ox,oy,oz,dxr,dyr,dzr,t){const k=.08;for(let i=0;i<NA;i++){const i3=i*3,rn=RN[i],px=Ps[i3],py=Ps[i3+1],pz=Ps[i3+2],rx=px-ox,ry=py-oy,rz=pz-oz,proj=rx*dxr+ry*dyr+rz*dzr,dx=rx-proj*dxr,dy=ry-proj*dyr,dz=rz-proj*dzr,d2=dx*dx+dy*dy+dz*dz,warp=.42*Math.sin(py*3.1-px*2.3+t*1.4)+.24*Math.cos(px*5.7+py*4.3-t*1.9),rEff=CR*(.58+warp+.35*rn);
  if(rEff>.15&&d2<rEff*rEff){const d=Math.sqrt(d2)+1e-4,w=1-d/rEff,w2=w*w,push=KR*w2/d,nx=Math.sin(py*3.4+t*2.2+rn*.4)*Math.cos(pz*2.9-t*1.5)+.55*Math.sin(px*7.3-py*5.1-t*2.9),ny=Math.sin(pz*3.6+t*2.4+rn*.4)*Math.cos(px*2.8+t*1.3)+.55*Math.cos(py*6.9+pz*4.8+t*2.6),nz=Math.sin(px*3.2-t*2.0+rn*.4)*Math.cos(py*3.1+t*1.7)+.55*Math.sin(pz*6.5-px*4.4-t*2.4);
   Vv[i3]+=(dx*push+nx*KN*1.5*w2)*k;Vv[i3+1]+=(dy*push+ny*KN*1.5*w2+KB*1.6*w2)*k;Vv[i3+2]+=(dz*push+nz*KN*1.5*w2)*k}}}
 function step(dt,t,st){
  const bob=Math.sin(t*.8)*.04,R2c=CR*CR,dm=Math.exp(-DAMP*dt),pl=st.pulses,np=pl.length,form=st.form,dis=st.dis,hasWave=form<3.0||dis>.0005,hasForce=st.active||np>0;let disp=0;
  for(let i=0;i<NA;i++){const i3=i*3,rn=RN[i];
   let hx=HM[i3],hy=HM[i3+1]+(M.typ[i]===5?0:bob),hz=HM[i3+2];
   const e=M.eid[i];if(e>=0){const c=eC[e];hy=c[1]+bob+(HM[i3+1]-c[1])*st.blink+st.lookY;hx+=st.lookX}
   let bx=hx,by=hy,bz=hz;
   if(hasWave){const a=cl((form-DL[i])/DUR,0,1),w0=1-ease(a),wd=smooth(R2[i]*.6,R2[i]*.6+.4,dis),W=w0>wd?w0:wd;
    if(W>.0005){if(w0>=wd){const tSkim=smooth(.72,1.,w0),tClimb=smooth(0.,.96,w0),swl=Math.sin(tClimb*PI)*.16;
      bx=hx+(CLD[i3]-hx)*tSkim+Math.sin(tClimb*5.+rn*12.)*swl;
      bz=hz+(CLD[i3+2]-hz)*tSkim+Math.cos(tClimb*4.5+rn*15.)*swl;
      by=FLOOR+.02+(hy-FLOOR-.02)*(1-tClimb)}
     else{const cx=CLD[i3]+Math.sin(t*.35+rn*20)*.25,cy=CLD[i3+1]+Math.sin(t*.28+rn*13)*.2,cz=CLD[i3+2]+Math.cos(t*.31+rn*17)*.25,mx=hx+(cx-hx)*W,mz=hz+(cz-hz)*W,ang=W*SW[i],cs=Math.cos(ang),sn=Math.sin(ang);bx=mx*cs-mz*sn;bz=mx*sn+mz*cs;by=hy+(cy-hy)*W}}}
   let ox=O[i3],oy=O[i3+1],oz=O[i3+2],vx=Vv[i3],vy=Vv[i3+1],vz=Vv[i3+2];
   if(!hasForce&&ox*ox+oy*oy+oz*oz<1e-8&&vx*vx+vy*vy+vz*vz<1e-8&&DD[i]<1e-3){
    if(ox!==0||oy!==0||oz!==0||vx!==0||vy!==0||vz!==0||DD[i]!==0){O[i3]=O[i3+1]=O[i3+2]=Vv[i3]=Vv[i3+1]=Vv[i3+2]=DD[i]=0}
    Ps[i3]=bx;Ps[i3+1]=by;Ps[i3+2]=bz;continue}
   const k=KS*(.7+.6*rn)*(1-.6*DD[i]);vx-=ox*k*dt;vy-=oy*k*dt;vz-=oz*k*dt;
   if(st.active){const px=bx+ox,py=by+oy,pz=bz+oz,rx=px-st.ox,ry=py-st.oy,rz=pz-st.oz,proj=rx*st.dx+ry*st.dy+rz*st.dz,
     dx=rx-proj*st.dx,dy=ry-proj*st.dy,dz=rz-proj*st.dz,d2=dx*dx+dy*dy+dz*dz,
     warp=.42*Math.sin(py*3.1-px*2.3+t*1.4)+.24*Math.cos(px*5.7+py*4.3-t*1.9),rEff=CR*(.58+warp+.35*rn);
    if(rEff>.15&&d2<rEff*rEff){const d=Math.sqrt(d2)+1e-4,w=1-d/rEff,w2=w*w,push=KR*w2/d,
     nx=Math.sin(py*3.4+t*2.2+rn*.4)*Math.cos(pz*2.9-t*1.5)+.55*Math.sin(px*7.3-py*5.1-t*2.9),
     ny=Math.sin(pz*3.6+t*2.4+rn*.4)*Math.cos(px*2.8+t*1.3)+.55*Math.cos(py*6.9+pz*4.8+t*2.6),
     nz=Math.sin(px*3.2-t*2.0+rn*.4)*Math.cos(py*3.1+t*1.7)+.55*Math.sin(pz*6.5-px*4.4-t*2.4);
     vx+=(dx*push+st.vx*KW*w2+nx*KN*w2)*dt;vy+=(dy*push+st.vy*KW*w2+ny*KN*w2+KB*w2)*dt;vz+=(dz*push+st.vz*KW*w2+nz*KN*w2)*dt}}
   for(let q=0;q<np;q++){const p=pl[q],dx=bx+ox-p.x,dy=by+oy-p.y,dz=bz+oz-p.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-4,r=p.age*6.5,b=Math.exp(-(d-r)*(d-r)*2.4)*(1-p.age/1.6)*p.s;if(b>.001){const f=b*26/d;vx+=dx*f*dt;vy+=dy*f*dt;vz+=dz*f*dt}}
   vx*=dm;vy*=dm;vz*=dm;ox+=vx*dt;oy+=vy*dt;oz+=vz*dt;
   const ol=ox*ox+oy*oy+oz*oz;if(ol>MAXOFF*MAXOFF){const s=MAXOFF/Math.sqrt(ol);ox*=s;oy*=s;oz*=s}
   O[i3]=ox;O[i3+1]=oy;O[i3+2]=oz;Vv[i3]=vx;Vv[i3+1]=vy;Vv[i3+2]=vz;Ps[i3]=bx+ox;Ps[i3+1]=by+oy;Ps[i3+2]=bz+oz;
   const dd=Math.sqrt(ol)*1.4,tg=dd>1?1:dd;DD[i]+=(tg-DD[i])*.2;if(DD[i]>.15)disp++}
  return disp/NA}
 return{N,Ps,DD,step,burst,rayDisturb,setActive(n){NA=Math.min(N,Math.max(1000,n|0))},get NA(){return NA}}}

function getMask(p){const c=document.createElement('canvas');c.width=MW;c.height=MH;const g=c.getContext('2d',{willReadFrequently:true});g.setTransform(SC,0,0,SC,LOGO.tx*SC,LOGO.ty*SC);g.fillStyle='#fff';g.fill(new Path2D(p.d));const d=g.getImageData(0,0,MW,MH).data,m=new Uint8Array(MW*MH);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>127?1:0;return m}
const lowSpec=(navigator.hardwareConcurrency||8)<=2||(navigator.deviceMemory||8)<=2;
let M,sys;try{M=buildModel(getMask,lowSpec?48000:68000,lowSpec?8500:12000);sys=makeSystem(M)}catch(err){root.classList.add('nogl');return}
const U={uTime:{value:0},uK:{value:900},uSize:{value:.036},uLight:{value:0},uScanY:{value:0},uScan:{value:0},uShell:{value:1},uFade:{value:0},uWave:{value:-9},uBuildY:{value:-9}};
const geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(sys.Ps,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('aD',new T.BufferAttribute(sys.DD,1).setUsage(T.DynamicDrawUsage));
geo.setAttribute('aN',new T.BufferAttribute(M.nrm,3));geo.setAttribute('aT',new T.BufferAttribute(M.typ,1));geo.setAttribute('aE',new T.BufferAttribute(M.edg,1));
const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:U,
 vertexShader:`attribute vec3 aN;attribute float aD,aT,aE;uniform float uK,uSize,uLight,uScanY,uScan,uShell,uFade,uTime,uWave,uBuildY;varying vec3 vC;varying float vA,vD,vB;
float h1(float n){return fract(sin(n*91.3458)*47453.5453);}
vec3 env(vec3 r){
 float up=r.y*.5+.5;vec3 c=mix(vec3(.24,.26,.31),vec3(.68,.71,.76),smoothstep(.05,.95,up));
 c+=vec3(1.15)*smoothstep(.78,.97,dot(r,normalize(vec3(.5,.8,.6))));
 c+=vec3(.55,.61,.72)*smoothstep(.84,.98,dot(r,normalize(vec3(-.7,.3,.5))));
 c+=vec3(.75)*smoothstep(.92,.99,dot(r,normalize(vec3(.0,.2,-1.))));return c;}
void main(){
 vec3 N=normalize(aN);float rn=h1(position.x*13.1+position.y*7.7+position.z*3.3+aT);
 N=normalize(N+(vec3(h1(rn+.1),h1(rn+.2),h1(rn+.3))-.5)*.12);
 vec3 V=normalize(cameraPosition-position);vec3 Rf=reflect(-V,N);float ndv=max(dot(N,V),0.);
 vec3 E=env(Rf);float lum=dot(E,vec3(.333));float rim=pow(1.-ndv,2.6);
 float wrap=.54+.46*max(dot(N,normalize(vec3(.35,.65,.85))),0.);
 vec3 alb;float a;
 if(aT<.5)alb=vec3(.88,.90,.94);else if(aT<1.5)alb=vec3(.96,.97,1.);else if(aT<2.5)alb=vec3(.28,.30,.34);else if(aT<3.5)alb=vec3(.74,.78,.84);else if(aT<4.5)alb=vec3(.82,.85,.90);else if(aT<5.5)alb=vec3(.58,.64,.72);else alb=vec3(.54,.60,.68);
 vec3 col;
 if(uLight>.5){
  float l=clamp(lum*.72+rim*.3,0.,1.);col=mix(vec3(.05,.06,.08),vec3(.56,.6,.66),l)*((aT>2.4&&aT<3.5)?.8:1.);if(aT>1.5&&aT<2.5)col=vec3(.16,.18,.21)+l*.12;a=.86;
  col=mix(col,vec3(.3,.34,.4),aD*.6);
 }else{
  col=alb*(E*.52+vec3(wrap*.36)+rim*.42);if(aT>1.5&&aT<2.5)col=vec3(.34,.37,.42)*(.75+.45*lum);
  a=(aT>1.5&&aT<2.5)?.58:(aT>4.5&&aT<5.5)?.42:.62;
  float tw=pow(.5+.5*sin(uTime*(.6+rn*1.6)+rn*40.),26.)*.22;col+=alb*tw;
  col=mix(col,vec3(.96,.99,1.),aD*.95);
 }
 if(aT>5.5)a=.34*uShell*(uLight>.5?1.35:1.);
 a*=mix(1.,.52,aD);
 float sc=exp(-pow((position.y-uScanY)*2.6,2.))*uScan,wv=exp(-pow((position.y-uWave)*3.2,2.))*step(-5.,uWave),bd=smoothstep(0.,1.,clamp(1.-(uBuildY-position.y)*.85,0.,1.))*step(-5.,uBuildY),bf=exp(-pow((position.y-uBuildY)*3.2,2.))*step(-5.,uBuildY);
 vec3 acc=uLight>.5?vec3(.0,.3,.7):vec3(.62,.84,1.);col+=acc*(sc+wv*.9+bf*.9)*(uLight>.5?.7:.9);a=a*(1.-uScan*.5*(1.-sc))+(sc+wv*.5+bd*.25+bf*.3)*.4*(aT>5.5?0.:1.);
 vec4 mv=modelViewMatrix*vec4(position,1.);float depth=clamp(1.25-(-mv.z-10.)*.06,.6,1.);
 vC=col;vA=(aT>1.5&&aT<2.5)?0.:a*uFade*depth;vD=aD;vB=bd;gl_Position=vA<.01?vec4(2.,2.,2.,1.):projectionMatrix*mv;
 gl_PointSize=uSize*uK*(1.+aD*1.45+sc*.7+wv*.6+bd*.65+lum*.08)/max(.1,-mv.z);}`,
 fragmentShader:`varying vec3 vC;varying float vA,vD,vB;uniform float uTime;void main(){vec2 p=gl_PointCoord-.5;float ca=cos(uTime*1.8+vB*6.28),sa=sin(uTime*1.8+vB*6.28);vec2 rp=mix(p,vec2(p.x*ca-p.y*sa,p.x*sa+p.y*ca),vB);float d=mix(length(p),max(abs(rp.x),abs(rp.y)),vB);if(d>.5||vA<.01)discard;float s=smoothstep(.5,mix(.08,0.,vD),d);float facet=1.+vB*(dot(rp,vec2(.8,.6))*.55);gl_FragColor=vec4(vC*facet,mix(s,s*s,vD*.75)*vA);}`});
const pts=new T.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=3;S.add(pts);

const eyeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,uniforms:U,
 vertexShader:`attribute vec3 aN;attribute float aD,aT,aE;uniform float uK,uSize,uLight,uScanY,uScan,uFade,uTime,uWave;varying vec3 vC;varying float vA;
float h1(float n){return fract(sin(n*91.3458)*47453.5453);}
void main(){
 if(aT<1.5||aT>2.5){vC=vec3(0.);vA=0.;gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
 vec3 N=normalize(aN);float rn=h1(position.x*13.1+position.y*7.7+position.z*3.3);
 vec3 V=normalize(cameraPosition-position);float ndv=max(dot(N,V),0.);
 float wrap=.55+.45*max(dot(N,normalize(vec3(.35,.65,.85))),0.);float rim=pow(1.-ndv,2.6);
 vec3 col=uLight>.5?vec3(.22,.25,.29)*(wrap+.2):vec3(.38,.41,.46)*(wrap+.25+rim*.3);
 col=mix(col,uLight>.5?vec3(.12,.14,.18):vec3(.68,.74,.82),aD*.6);
 float sc=exp(-pow((position.y-uScanY)*2.6,2.))*uScan,wv=exp(-pow((position.y-uWave)*3.2,2.))*step(-5.,uWave);
 col+=(uLight>.5?vec3(.0,.3,.7):vec3(.62,.84,1.))*(sc+wv*.9)*.6;
 vec4 mv=modelViewMatrix*vec4(position,1.);float depth=clamp(1.25-(-mv.z-10.)*.06,.6,1.);
 vC=col;vA=.92*uFade*depth;gl_Position=projectionMatrix*mv;
 gl_PointSize=uSize*uK*(1.+aD*1.3+sc*.7+wv*.6)/max(.1,-mv.z);}`,
 fragmentShader:`varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vA<.01)discard;gl_FragColor=vec4(vC,smoothstep(.5,.08,d)*vA);}`});
const eyePts=new T.Points(geo,eyeMat);eyePts.frustumCulled=false;eyePts.renderOrder=4;S.add(eyePts);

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

const st={cx:0,cy:0,cz:0,ox:0,oy:0,oz:10,dx:0,dy:0,dz:-1,vx:0,vy:0,vz:0,active:false,dis:0,form:calm?9:0,blink:1,lookX:0,lookY:0,pulses:[]};
const flags={scan:false,dissolve:false,shell:true};
const V=new T.Vector3(),V2=new T.Vector3(),tgt=new T.Vector3(0,-.15,0),plane=new T.Plane(),rc=new T.Raycaster(),ndc=new T.Vector2(),cur=new T.Vector3(),curRaw=new T.Vector3(),curPrev=new T.Vector3();
const ptr={x:0,y:0,in:false,touch:false},FORM_DONE=3.0,YAW0=.26,THETA=.50;
let yaw=YAW0,pit=.14,yawP=0,pitP=0,vy=0,idle=0,rad=12.8,fit=1,t=0,W=1,H=1,drag=null,down=null,last=0,vis=true,raf=0,hudT=0,fps=60,blinkT=2.5,blinkPh=-1,pulseN=0,disT=0,haveCur=false,fade=0,waveT=-1,lvl=0,qT=0,qN=0,dispFrac=0,builtOnce=calm,rcHits=[];
const ctl=[...root.querySelectorAll('.ugv-ctl button')];
const sync=()=>ctl.forEach(b=>{const m=b.dataset.m;if(m in flags){b.classList.toggle('on',flags[m]);b.setAttribute('aria-pressed',flags[m])}});sync();
const used=()=>{root.classList.add('used');idle=0};
function addPulse(x,y,z,s){st.pulses.push({x,y,z,age:0,s:s==null?1:s});if(st.pulses.length>4)st.pulses.shift();FU.uP.value[pulseN%4].set(x,z,t,s==null?1:s);pulseN++}
function doBurst(){sys.burst(0,-.1,0,5.5);addPulse(0,FLOOR,0,1.4)}
function reset(){yaw=YAW0;pit=.14;vy=0;idle=0;st.form=0;st.dis=0;disT=0;flags.dissolve=false;fade=0;waveT=-1;builtOnce=false;sync()}
ctl.forEach(b=>b.addEventListener('click',()=>{used();const m=b.dataset.m;if(m==='burst')doBurst();else if(m==='reset')reset();else if(m in flags){flags[m]=!flags[m];if(m==='dissolve'&&flags.dissolve)disT=0}sync()}));
function setPtr(ev){const r=cv.getBoundingClientRect();ptr.x=(ev.clientX-r.left)/r.width*2-1;ptr.y=-((ev.clientY-r.top)/r.height)*2+1;ptr.in=true}
cv.addEventListener('pointerdown',ev=>{setPtr(ev);ptr.touch=ev.pointerType!=='mouse';drag={x:ev.clientX,y:ev.clientY,on:false};down={x:ev.clientX,y:ev.clientY,t:performance.now()};vy=0;used();cv.setPointerCapture(ev.pointerId)});
cv.addEventListener('pointermove',ev=>{setPtr(ev);
 if(drag){const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;if(!drag.on&&Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>6){drag.on=true;root.classList.add('drag')}
  if(drag.on){yaw=cl(yaw-dx*.008,YAW0-THETA,YAW0+THETA);pit=cl(pit+dy*.005,-.15,.85);vy=vy*.6-dx*.008*40*.4;idle=0}drag.x=ev.clientX;drag.y=ev.clientY}});
const up=ev=>{if(ev.type==='pointerup'&&drag&&!drag.on&&performance.now()-down.t<450){
  if(ev.button===2){const now=performance.now();rcHits=rcHits.filter(h=>now-h.t<1100);
   if(rcHits.length&&Math.hypot(ev.clientX-rcHits[rcHits.length-1].x,ev.clientY-rcHits[rcHits.length-1].y)>40)rcHits=[];
   rcHits.push({t:now,x:ev.clientX,y:ev.clientY});
   if(rcHits.length>=4){rcHits=[];flags.dissolve=!flags.dissolve;if(flags.dissolve)disT=0;sync()}}
  else{setPtr(ev);computeCursor();if(haveCur){V.copy(curRaw).sub(C.position).normalize();sys.rayDisturb(C.position.x,C.position.y,C.position.z,V.x,V.y,V.z,t);addPulse(curRaw.x,curRaw.y,curRaw.z,.9);idle=0}}}
 if(ptr.touch)ptr.in=false;drag=null;down=null;root.classList.remove('drag')};
cv.addEventListener('contextmenu',ev=>ev.preventDefault());
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{if(!drag)ptr.in=false});
cv.addEventListener('keydown',ev=>{const k=ev.key;if(k===' '){doBurst();used();ev.preventDefault()}else if(k==='ArrowLeft'){yaw=cl(yaw+.15,YAW0-THETA,YAW0+THETA);used()}else if(k==='ArrowRight'){yaw=cl(yaw-.15,YAW0-THETA,YAW0+THETA);used()}else if(k==='ArrowUp'){pit=cl(pit+.05,-.15,.85);used();ev.preventDefault()}else if(k==='ArrowDown'){pit=cl(pit-.05,-.15,.85);used();ev.preventDefault()}});
function applyQuality(){const vFrac=cl(Math.sqrt((W*H)/(580*480)),.45,1),fScale=[1,.85,.72,.58][lvl]||.58;sys.setActive(M.N*vFrac*fScale);geo.setDrawRange(0,sys.NA);U.uSize.value=.036*cl(Math.sqrt(80000/sys.NA),1,1.55)}
function size(){W=root.clientWidth||1;H=root.clientHeight||1;R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();fit=Math.max(1,1.05/C.aspect);U.uK.value=H*R.getPixelRatio()*.5/Math.tan(C.fov*PI/360);applyQuality()}
size();new ResizeObserver(size).observe(root);
new IntersectionObserver(es_=>{vis=es_[0].isIntersecting;if(vis&&!raf){last=0;raf=requestAnimationFrame(frame)}},{rootMargin:'80px'}).observe(root);
function computeCursor(){
 haveCur=false;if(!ptr.in)return;rc.setFromCamera(ndc.set(ptr.x,ptr.y),C);C.getWorldDirection(V);plane.setFromNormalAndCoplanarPoint(V,V2.set(0,-.1,.3));
 if(!rc.ray.intersectPlane(plane,curRaw))return;haveCur=true}
function placeCamera(){const ya=yaw+yawP,pa=pit+pitP,r=rad*fit;C.position.set(tgt.x+Math.sin(ya)*Math.cos(pa)*r,tgt.y+Math.sin(pa)*r,tgt.z+Math.cos(ya)*Math.cos(pa)*r);C.lookAt(tgt)}

hudEl.innerHTML='<div class="h-t"><b>UGV minion</b><span>particles</span></div><div><span>Particles</span><b data-k="n">-</b></div><div><span>Displaced</span><b data-k="d">-</b></div><div><span>Mode</span><b data-k="m">-</b></div><div><span>FPS</span><b data-k="f">-</b></div>';
const hv={};hudEl.querySelectorAll('[data-k]').forEach(n=>hv[n.dataset.k]=n);

placeCamera();try{R.compile(S,C)}catch(e){}U.uFade.value=0;sys.step(.016,0,st);R.render(S,C);

function frame(ms){raf=0;if(!vis)return;
 const raw=last?(ms-last)/1000:.016,dt=Math.min(.033,raw||.016);last=ms;t+=dt;idle+=dt;fps+=(1/Math.max(raw,.001)-fps)*.05;U.uTime.value=t;

 const go=calm||(hero&&hero.classList.contains('go'));if(go){if(st.form<9)st.form+=dt*.72;fade=Math.min(1,fade+dt*1.2)}U.uFade.value=smooth(0,1,fade);
 U.uBuildY.value=go&&!calm&&st.form<FORM_DONE?FLOOR+smooth(0,2.85,st.form)*4.6:-9;
 if(go&&!builtOnce&&st.form>=FORM_DONE){builtOnce=true;waveT=0}
 if(waveT>=0){waveT+=dt/1.5;U.uWave.value=FLOOR+waveT*5.2;if(waveT>=1){waveT=-1;U.uWave.value=-9}}

 if(flags.dissolve){disT+=dt;const c=disT%10;st.dis=c<3.5?0:c<5.4?smooth(0,1,(c-3.5)/1.9):c<7?1:1-smooth(0,1,(c-7)/3)}else st.dis+=(0-st.dis)*damp(dt,2.2);

 computeCursor();st.active=haveCur&&!(drag&&drag.on)&&fade>.3;
 if(haveCur){if(cur.lengthSq()===0)cur.copy(curRaw);else cur.lerp(curRaw,damp(dt,28));const rvx=(cur.x-curPrev.x)/dt,rvy=(cur.y-curPrev.y)/dt,rvz=(cur.z-curPrev.z)/dt,k=damp(dt,10),mag=Math.hypot(rvx,rvy,rvz),cap=mag>14?14/mag:1;st.vx+=(rvx*cap-st.vx)*k;st.vy+=(rvy*cap-st.vy)*k;st.vz+=(rvz*cap-st.vz)*k;curPrev.copy(cur);st.cx=cur.x;st.cy=cur.y;st.cz=cur.z;V.copy(cur).sub(C.position).normalize();st.ox=C.position.x;st.oy=C.position.y;st.oz=C.position.z;st.dx=V.x;st.dy=V.y;st.dz=V.z}
 else{st.vx*=.9;st.vy*=.9;st.vz*=.9;cur.set(0,0,0)}

 blinkT-=dt;if(blinkT<0&&blinkPh<0)blinkPh=0;if(blinkPh>=0){blinkPh+=dt/.2;if(blinkPh>=1){blinkPh=-1;blinkT=2.5+Math.random()*3.5;st.blink=1}else st.blink=Math.abs(1-Math.sin(blinkPh*PI))*.92+.08}
 st.lookX=0;st.lookY=0;
 for(let i=st.pulses.length-1;i>=0;i--){st.pulses[i].age+=dt;if(st.pulses[i].age>1.6)st.pulses.splice(i,1)}
 dispFrac=sys.step(dt,t,st);
 geo.attributes.position.needsUpdate=true;geo.attributes.aD.needsUpdate=true;
 U.uShell.value+=((flags.shell?1:0)-U.uShell.value)*damp(dt,6);
 U.uScan.value+=((flags.scan?1:0)-U.uScan.value)*damp(dt,6);const sy=Math.sin(t*.9)*2.1-.1;U.uScanY.value=sy;scanPl.visible=U.uScan.value>.02;scanPl.position.y=sy;

 const disturbing=st.active||dispFrac>.015;if(disturbing)idle=0;
 if(!drag||!drag.on){yaw=cl(yaw+vy*dt,YAW0-THETA,YAW0+THETA);vy*=Math.exp(-dt*4);if(!calm&&!disturbing&&idle>3){const tgtYaw=YAW0+Math.sin((idle-3)*.45)*.18;yaw+=(tgtYaw-yaw)*damp(dt,1.5)}}
 if(!disturbing){yawP+=(ptr.x*.2*(ptr.in&&!ptr.touch?1:0)-yawP)*damp(dt,3);pitP+=(ptr.y*.06*(ptr.in&&!ptr.touch?1:0)-pitP)*damp(dt,3)}
 placeCamera();R.render(S,C);

 if(builtOnce&&raw<.25){qT+=raw;qN++;if(qN>=80){const avg=qT/qN;if(avg>1/28&&lvl<3){lvl++;applyQuality()}else if(avg<1/48&&lvl>0){lvl--;applyQuality()}qT=0;qN=0}}
 hudT+=dt;if(hudT>.2){hudT=0;hv.n.textContent=sys.NA.toLocaleString('en-US');hv.d.textContent=Math.round(dispFrac*100)+'%';hv.f.textContent=Math.round(fps);
  hv.m.textContent=go&&st.form<FORM_DONE?'BUILD':flags.dissolve&&st.dis>.05?'DISSOLVE':flags.scan?'SCAN':'FORM'}
 raf=requestAnimationFrame(frame)}
raf=requestAnimationFrame(frame);
})();
t}
