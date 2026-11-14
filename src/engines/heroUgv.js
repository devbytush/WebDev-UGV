/* eslint-disable */
import THREE from '../lib/threeLegacy';
import '../styles/ugv.css';

/*
 * Hero — "The autonomy stack, for real": an inspectable reference architecture of a standard ROS-style UGV.
 *
 *   6 layers (Sense → Perceive → Localize → Map → Plan → Control) + a watchdog / LoRa e-stop tower.
 *   14 modules, 20 topics. Every block is clickable: the inspector shows what it does, what it publishes,
 *   what it listens to, its health and a live signal. Packets flow along the real topic graph.
 *
 *   Break things on purpose (INJECT FAULT, right side):
 *     LiDAR out   → limp mode (camera only, 35 % speed)        Camera blind → low obstacles become invisible → bumper hit
 *     GPS drop    → dead-reckoning, pose uncertainty grows     IMU noise / wheel slip → it grows faster
 *     LiDAR + camera out → safe stop.   Drive into the GPS-denied canopy (hatched) to watch the EKF at work.
 *
 *   Tools (left): SELECT inspect · GOAL click a map layer to send it there · ROCK place / remove an unseen obstacle.
 *   Keys: 1–6 select layer · Space e-stop · Esc close · arrows nudge the camera.
 *   The architecture (names, topics, rates) is a typical reference — edit LAYERS / NODES / EDGES to match your build.
 */
export default function heroUgv() {
  if (window.__eng_heroUgv) return;
  window.__eng_heroUgv = 1;
(function(){
const root=document.getElementById('heroUgv'),cv=document.getElementById('ugvCv'),hudEl=document.getElementById('ugvHud'),insp=document.getElementById('ugvInsp');
if(!root||!cv||!hudEl||!insp)return;
const T=THREE,PI=Math.PI,TAU=PI*2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hero=root.closest('.hero');
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,damp=(dt,k)=>1-Math.exp(-dt*k),wrapA=a=>{while(a>PI)a-=TAU;while(a<-PI)a+=TAU;return a};
let R;try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(err){root.classList.add('nogl');return}
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,.1,120);

/*SIM-START*/
/* ================= vehicle + world simulation (no rendering here) ================= */
const SZ=4,G=32,CELL=SZ/G,RS=1.05,CAMR=1,CAMA=.8,M_PER_U=.9,VMAX=.9,START=[-1.6,1.5];
const BASE=[[-1,-.95,.28],[.25,-1.2,.22],[1.2,-.35,.3],[-.35,.25,.27],[.65,.95,.24],[-1.3,.8,.3],[1.45,1.4,.2],[0,1.55,.22],[-1.65,-.1,.2],[.6,-.2,.2]]; // tall obstacles: lidar + camera see them
const LOWS=[[-.45,-1.1,.16],[1.1,1.05,.16],[-1.25,-.5,.16]];                                                                                         // low obstacles (curbs): only the depth camera sees them
const ZONE={x0:-.15,x1:1.25,z0:-1.75,z1:-.45};                                                                                                         // canopy / underpass: GPS denied
const GOALS=[[1.55,-1.5],[-1.6,-1.6],[1.65,.55],[-.9,1.3],[.7,-.85],[.9,1.7],[1.5,-.2],[-1.1,.1]];
let ROCKS=[];
const truth=new Uint8Array(G*G),known=new Uint8Array(G*G),cost=new Float32Array(G*G),blk=new Uint8Array(G*G),tblk=new Uint8Array(G*G);
const cw=i=>(i+.5)*CELL-SZ/2,toCell=x=>cl(Math.floor((x+SZ/2)/CELL),0,G-1);
const faults={lidar:0,gps:0,cam:0,imu:0,slip:0};
const pos={x:START[0],z:START[1]},err={x:0,z:0};
let th=-.5,v=0,w=0,vT=0,wT=0,wl=0,wr=0,sigma=.022,fix='FIX',locLost=false,holdT=0,bumpT=0,ES=false,AUTO=true,blindPrev=false,limpPrev=false,fixPrev='FIX';
let goal=null,path=null,pathCells=null,pathIdx=1,order=[],planT=0,planDelay=.7,planDone=false,status='IDLE',replans=0,flash=0,idleT=0,knownN=0,expanded=0,bumps=0,reloc=0;
const logs=[];function log(msg,k){logs.push({msg,k:k||'',t:0});if(logs.length>4)logs.shift()}
function zoneDist(x,z){const dx=Math.max(ZONE.x0-x,0,x-ZONE.x1),dz=Math.max(ZONE.z0-z,0,z-ZONE.z1);return(x>=ZONE.x0&&x<=ZONE.x1&&z>=ZONE.z0&&z<=ZONE.z1)?0:Math.hypot(dx,dz)}
const talls=()=>BASE.concat(ROCKS);
function rebuildTruth(){truth.fill(0);for(const o of talls())for(let j=0;j<G;j++)for(let i=0;i<G;i++)if(Math.hypot(cw(i)-o[0],cw(j)-o[1])<=o[2]+.02)truth[j*G+i]=1;
 for(const o of LOWS)for(let j=0;j<G;j++)for(let i=0;i<G;i++)if(Math.abs(cw(i)-o[0])<=o[2]&&Math.abs(cw(j)-o[1])<=o[2]&&!truth[j*G+i])truth[j*G+i]=2;
 build(k=>truth[k]>0,tblk,null)}
function build(isOcc,blkO,costO){blkO.fill(0);if(costO)costO.fill(0);
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){if(!isOcc(j*G+i))continue;
  for(let dj=-4;dj<=4;dj++)for(let di=-4;di<=4;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=G||jj>=G)continue;const d=Math.hypot(di,dj);if(d>4.2)continue;const k=jj*G+ii;if(d<=2)blkO[k]=1;if(costO){const c=1-d/4.2;if(c>costO[k])costO[k]=c}}}
 for(let i=0;i<G;i++){blkO[i]=blkO[(G-1)*G+i]=blkO[i*G]=blkO[i*G+G-1]=1}}
function astar(sx,sz,gx,gz,useBlk){
 // the cells right around the vehicle are never "inflated" shut (it must be able to drive away from an obstacle it is touching)
 const isB=n=>{if(known[n]===2)return true;if(useBlk===2)return cost[n]>.66;  // tight pass: never closer than ~1.4 cells (about 0.17 u) to a known obstacle
  if(!blk[n])return false;if(cost[n]>.66)return true;const cx=n%G,cz=(n/G)|0;return Math.hypot(cx-sx,cz-sz)>3.2}; // normal pass: full inflation, relaxed only right around the vehicle
 const N=G*G,g=new Float32Array(N).fill(1e9),f=new Float32Array(N),par=new Int16Array(N).fill(-1),closed=new Uint8Array(N),open=[],ord=[],s=sz*G+sx,gl=gz*G+gx;
 const h=(x,z)=>{const dx=Math.abs(x-gx),dz=Math.abs(z-gz);return Math.max(dx,dz)+.414*Math.min(dx,dz)};
 g[s]=0;f[s]=h(sx,sz);open.push(s);
 while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(f[open[i]]<f[open[bi]])bi=i;const c=open[bi];open[bi]=open[open.length-1];open.pop();
  if(closed[c])continue;closed[c]=1;ord.push(c);if(c===gl)break;
  const cx=c%G,cz=(c/G)|0;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const nx=cx+dx,nz=cz+dz;if(nx<0||nz<0||nx>=G||nz>=G)continue;const n=nz*G+nx;if(closed[n])continue;
   if(isB(n)&&n!==gl)continue;if(dx&&dz&&(isB(cz*G+nx)||isB(nz*G+cx)))continue;
   const ng=g[c]+(dx&&dz?1.414:1)+cost[n]*3;if(ng<g[n]){g[n]=ng;par[n]=c;f[n]=ng+h(nx,nz);open.push(n)}}}
 if(!closed[gl])return null;const cells=[];for(let c=gl;c!==-1;c=par[c])cells.push(c);cells.reverse();return{cells,ord}}
function lineFree(a,b){const ax=a%G+.5,az=((a/G)|0)+.5,bx=b%G+.5,bz=((b/G)|0)+.5,n=Math.ceil(Math.hypot(bx-ax,bz-az)*2);
 for(let i=0;i<=n;i++){const x=Math.floor(lerp(ax,bx,i/n)),z=Math.floor(lerp(az,bz,i/n));if(blk[z*G+x])return false}return true}
function freeCell(x,z){const ci=toCell(x),cj=toCell(z);for(let r=0;r<10;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const i=ci+di,j=cj+dj;if(i<1||j<1||i>G-2||j>G-2)continue;if(!tblk[j*G+i])return[i,j]}return null}
const estX=()=>pos.x+err.x,estZ=()=>pos.z+err.z;
function startPlan(delay){
 if(!goal)return;const s=[toCell(estX()),toCell(estZ())],gc=[toCell(goal.x),toCell(goal.z)];
 let r=astar(s[0],s[1],gc[0],gc[1],1);if(!r)r=astar(s[0],s[1],gc[0],gc[1],2);
 if(!r){goal=null;path=null;pathCells=null;status='NO PATH';idleT=0;log('NO PATH TO GOAL','x');return}
 pathCells=r.cells;order=r.ord;expanded=r.ord.length;
 const pts=[[cw(r.cells[0]%G),cw((r.cells[0]/G)|0)]];let a=0;
 while(a<r.cells.length-1){let b=r.cells.length-1;while(b>a+1&&!lineFree(r.cells[a],r.cells[b]))b--;a=b;pts.push([cw(r.cells[a]%G),cw((r.cells[a]/G)|0)])}
 if(pts.length<2)pts.push([goal.x,goal.z]);
 path=pts;pathIdx=1;planT=0;planDelay=delay==null?.75:delay;planDone=false;status='SEARCHING'}
function setGoal(x,z){const c=freeCell(x,z);if(!c)return;goal={x:cw(c[0]),z:cw(c[1])};startPlan();log('GOAL SET','ok')}
function pickGoal(){const opts=GOALS.filter(p=>Math.hypot(p[0]-pos.x,p[1]-pos.z)>1.3),p=opts[Math.floor(Math.random()*opts.length)];if(p)setGoal(p[0],p[1])}
function afterMapChange(){build(k=>known[k]===2,blk,cost);if(path&&planDone&&pathCells&&pathCells.some((k,ix)=>ix>0&&blk[k])){replans++;flash=1.4;log('OBSTACLE ON PATH → REPLAN','m');startPlan(.35)}}
function sensors(){let newOcc=false;
 if(!faults.lidar){const ci=toCell(pos.x),cj=toCell(pos.z),n=Math.ceil(RS/CELL)+1;
  for(let j=Math.max(0,cj-n);j<=Math.min(G-1,cj+n);j++)for(let i=Math.max(0,ci-n);i<=Math.min(G-1,ci+n);i++){const k=j*G+i;if(known[k])continue;if(Math.hypot(cw(i)-pos.x,cw(j)-pos.z)<=RS){known[k]=truth[k]===1?2:1;knownN++;if(truth[k]===1)newOcc=true}}}  // the lidar plane misses low obstacles: it marks them as free!
 if(!faults.cam){const ci=toCell(pos.x),cj=toCell(pos.z),n=Math.ceil(CAMR/CELL)+1;
  for(let j=Math.max(0,cj-n);j<=Math.min(G-1,cj+n);j++)for(let i=Math.max(0,ci-n);i<=Math.min(G-1,ci+n);i++){const k=j*G+i,dx=cw(i)-pos.x,dz=cw(j)-pos.z;if(Math.hypot(dx,dz)>CAMR||Math.abs(wrapA(Math.atan2(dz,dx)-th))>CAMA)continue;
   if(truth[k]>0){if(known[k]!==2){if(!known[k])knownN++;known[k]=2;newOcc=true}}else if(!known[k]){known[k]=1;knownN++}}}
 if(newOcc)afterMapChange()}
function bumpCheck(){if(bumpT>0)return;let hit=null,nx=0,nz=0,pen=0;
 for(const o of talls()){const dx=pos.x-o[0],dz=pos.z-o[1],d=Math.hypot(dx,dz),m=o[2]+.08;if(d<m){hit=o;nx=dx/(d||1);nz=dz/(d||1);pen=m-d;break}}
 if(!hit)for(const o of LOWS){const dx=pos.x-o[0],dz=pos.z-o[1],m=o[2]+.08;if(Math.abs(dx)<m&&Math.abs(dz)<m){hit=o;const d=Math.hypot(dx,dz)||1;nx=dx/d;nz=dz/d;pen=.12;break}}
 if(!hit)return;
 pos.x+=nx*(pen+.05);pos.z+=nz*(pen+.05);v=0;w=0;bumpT=1.6;bumps++;log('BUMPER HIT → SAFE STOP','x');
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){const k=j*G+i;if(truth[k]>0&&Math.hypot(cw(i)-hit[0],cw(j)-hit[1])<hit[2]+.25&&known[k]!==2){if(!known[k])knownN++;known[k]=2}}
 afterMapChange();if(path)startPlan(.35)}
function follow(dt){
 const ex=estX(),ez=estZ(),last=path.length-1;let tx=path[pathIdx][0],tz=path[pathIdx][1],d=Math.hypot(tx-ex,tz-ez);
 while(pathIdx<last&&d<.2){pathIdx++;tx=path[pathIdx][0];tz=path[pathIdx][1];d=Math.hypot(tx-ex,tz-ez)}
 if(pathIdx===last&&d<.1){path=null;pathCells=null;goal=null;planDone=false;status='ARRIVED';idleT=0;vT=0;wT=0;return}
 const errA=wrapA(Math.atan2(tz-ez,tx-ex)-th);
 vT=VMAX*cl(1-Math.abs(errA)/1.2,.1,1)*(pathIdx===last?cl(d/.5,.3,1):1);wT=cl(errA*3.2,-2.4,2.4)}
function safeStopActive(){return ES||locLost||(faults.lidar&&faults.cam)||bumpT>0}
function resetSim(){known.fill(0);knownN=0;build(k=>false,blk,cost);pos.x=START[0];pos.z=START[1];th=-.5;v=w=vT=wT=0;sigma=.022;fix='FIX';fixPrev='FIX';locLost=false;holdT=0;bumpT=0;goal=null;path=null;pathCells=null;order=[];planDone=false;status='IDLE';replans=0;flash=0;idleT=0;bumps=0;err.x=err.z=0;logs.length=0;expanded=0}
function simStep(dt,t){
 // --- GNSS fix quality + state estimator (EKF-style uncertainty)
 const dz=zoneDist(pos.x,pos.z);fix=(faults.gps||dz<=0)?'NONE':dz<.45?'FLOAT':'FIX';
 if(fix!==fixPrev){log(fix==='FIX'?'GPS: RTK FIX':fix==='FLOAT'?'GPS: RTK FLOAT (multipath)':faults.gps?'GPS LOST → dead-reckoning':'GPS DENIED → dead-reckoning',fix==='FIX'?'ok':'m');fixPrev=fix}
 if(fix==='FIX')sigma+=(.022-sigma)*damp(dt,1.2);else if(fix==='FLOAT')sigma+=(.2-sigma)*damp(dt,.8);
 else sigma+=((.04*Math.abs(v)+.012)*(faults.imu?3:1)*(faults.slip?2:1))*dt;
 sigma=cl(sigma,.015,.9);err.x=sigma*Math.sin(t*.7+1)*Math.cos(t*.31);err.z=sigma*Math.cos(t*.53)*Math.sin(t*.23+2);
 // --- watchdog
 if(sigma>.3&&!locLost){locLost=true;holdT=0;log('POSE UNCERTAIN → HOLD','x')}
 else if(locLost){holdT+=dt;if(sigma<.15){locLost=false;log('POSE RECOVERED','ok')}else if(holdT>8){sigma=.12;locLost=false;reloc++;log('OPERATOR RELOCALIZED','m')}}
 const blind=faults.lidar&&faults.cam,limp=faults.lidar&&!faults.cam;
 if(blind&&!blindPrev)log('LIDAR + CAMERA LOST → SAFE STOP','x');blindPrev=blind;
 if(limp&&!limpPrev)log('LIDAR LOST → LIMP MODE','m');if(!limp&&limpPrev)log('LIMP MODE CLEARED','ok');limpPrev=limp;
 bumpT=Math.max(0,bumpT-dt);const safe=safeStopActive();
 // --- mission: plan, follow or idle
 vT=0;wT=0;
 if(!safe){
  if(path&&!planDone){planT+=dt;if(planT>=planDelay){planDone=true;status='PATH OK'}}
  else if(path){follow(dt);if(path)status=flash>0?'REPLANNING':'DRIVING';if(limp)vT*=.35}
  else{idleT+=dt;if(AUTO&&idleT>1.3)pickGoal()}}
 else if(path)status='HALTED';
 // --- velocity controller + true (skid-steer) motion
 v+=(vT-v)*damp(dt,safe?9:3.2);w+=(wT-w)*damp(dt,safe?9:6);th=wrapA(th+w*dt);pos.x+=Math.cos(th)*v*dt;pos.z+=Math.sin(th)*v*dt;
 pos.x=cl(pos.x,-1.85,1.85);pos.z=cl(pos.z,-1.85,1.85);
 wl=cl((v-w*.15)/VMAX,-1,1);wr=cl((v+w*.15)/VMAX,-1,1);
 bumpCheck();sensors();if(flash>0)flash-=dt}
/*SIM-END*/

/* ================= reference architecture (typical ROS-style UGV — edit to match your build) ================= */
const LAYERS=[
 {n:'Sense',d:'Sensors turn the world into raw data.'},
 {n:'Perceive',d:'Raw data becomes objects: what is an obstacle, and where.'},
 {n:'Localize',d:'Fuses GPS, IMU and wheel odometry into one pose — and says how sure it is.'},
 {n:'Map',d:'Keeps a costmap of free, occupied and unknown space around the vehicle.'},
 {n:'Plan',d:'The global planner finds a route; the local planner steers around what shows up.'},
 {n:'Control',d:'Turns velocity commands into wheel speeds, smoothly and within limits.'}];
const NODES=[
 {id:'lidar',L:0,n:'LiDAR',s:'LiDAR',pub:'/scan',hz:10,d:'Spinning laser rangefinder: a 360° obstacle scan. It only sees at its own height, so it can miss low objects.'},
 {id:'cam',L:0,n:'Depth camera',s:'Depth cam',pub:'/depth/points',hz:30,d:'Depth + colour in a forward cone. Sees the low obstacles the lidar plane misses.'},
 {id:'gps',L:0,n:'RTK GPS',s:'RTK GPS',pub:'/fix',hz:10,d:'Centimetre-level global position — needs a clear sky view and RTK corrections.'},
 {id:'imu',L:0,n:'IMU',s:'IMU',pub:'/imu',hz:100,d:'Accelerometer + gyro. Fast and smooth, but drifts if used alone.'},
 {id:'enc',L:0,n:'Wheel encoders',s:'Encoders',pub:'/odom',hz:50,d:'Count wheel rotation to estimate distance travelled. Wrong when the wheels slip.'},
 {id:'obs',L:1,n:'Obstacle detector',s:'Obstacles',pub:'/obstacles',hz:10,d:'Clusters lidar returns into obstacles with a position and a range.'},
 {id:'low',L:1,n:'Low-obstacle detector',s:'Low obj',pub:'/low_obstacles',hz:15,d:'Finds curbs and low objects in the depth image.'},
 {id:'ekf',L:2,n:'State estimator (EKF)',s:'EKF',pub:'/pose',hz:50,d:'Blends GPS, IMU and odometry into one pose plus an uncertainty. Without GPS it dead-reckons and the uncertainty grows.'},
 {id:'cost',L:3,n:'Costmap',s:'Costmap',pub:'/costmap',hz:5,d:'Grid of free / occupied / unknown cells, inflated around obstacles to keep a safety margin.'},
 {id:'glob',L:4,n:'Global planner',s:'A* global',pub:'/path',hz:1,d:'Searches the costmap (A*) for the cheapest collision-free route. Runs again whenever the map changes under the path.'},
 {id:'loc',L:4,n:'Local planner',s:'Local plan',pub:'/cmd_vel_raw',hz:20,d:'Follows the path and picks safe short arcs. Limits speed in limp mode.'},
 {id:'ctrl',L:5,n:'Velocity controller',s:'Controller',pub:'/wheel_cmd',hz:50,d:'Smooths and limits speed and acceleration, and obeys the safety stop.'},
 {id:'mot',L:5,n:'Motor drivers',s:'Motors',pub:'/wheel_ticks',hz:50,d:'Drive the left and right wheel groups. Skid-steer: turning means different left and right speeds.'},
 {id:'wd',L:-1,n:'Watchdog + e-stop',s:'Watchdog',pub:'/safety_stop',hz:100,d:'Checks heartbeats and pose confidence, listens to the LoRa kill switch and can stop the vehicle at any moment. Overrides everything.'}];
const NBY={};NODES.forEach(n=>NBY[n.id]=n);
const EDGES=[['lidar','obs','/scan'],['cam','low','/depth/points'],['gps','ekf','/fix'],['imu','ekf','/imu'],['enc','ekf','/odom'],['obs','cost','/obstacles'],['low','cost','/low_obstacles'],['ekf','cost','/pose'],
 ['ekf','glob','/pose'],['cost','glob','/costmap'],['cost','loc','/costmap'],['glob','loc','/path'],['ekf','loc','/pose'],['loc','ctrl','/cmd_vel_raw'],['ctrl','mot','/wheel_cmd'],['mot','enc','/wheel_ticks'],
 ['wd','ctrl','/safety_stop'],['lidar','wd','/diagnostics'],['cam','wd','/diagnostics'],['ekf','wd','/diagnostics']].map(a=>({a:NBY[a[0]],b:NBY[a[1]],topic:a[2]}));
function nstat(id){switch(id){ // 0 ok · 1 degraded · 2 fault
 case'lidar':return faults.lidar?2:0;case'cam':return faults.cam?2:0;case'gps':return faults.gps?2:fix==='FIX'?0:1;case'imu':return faults.imu?1:0;case'enc':return faults.slip?1:0;
 case'obs':return faults.lidar?2:0;case'low':return faults.cam?2:0;case'ekf':return sigma>.3?2:sigma>.1?1:0;case'cost':return 0;
 case'glob':return status==='NO PATH'?1:0;case'loc':return(faults.lidar&&!faults.cam)||locLost?1:0;case'ctrl':return safeStopActive()?1:0;case'mot':return ES?2:0;case'wd':return safeStopActive()?2:0}return 0}
const SN=['OK','DEGRADED','FAULT'];

/* ================= theme / palette ================= */
const CS=384,K=CS/SZ,CP=CS/G,X=x=>(x+SZ/2)*K,MONO='ui-monospace,SFMono-Regular,Menlo,monospace';
let P={};
const A=a=>'rgba('+P.rgb+','+a+')',AMB=a=>'rgba(245,158,11,'+a+')',CY=a=>'rgba('+P.secondary+','+a+')';
const stCol=s=>s===0?P.acc:s===1?'#f59e0b':P.red;
const STC={dark:[[.76,.79,.83],[1,.72,.2],[1,.3,.3]],light:[[.34,.38,.43],[.8,.42,.04],[.8,.12,.12]]};
const STH={dark:[0xc6cbd2,0xf59e0b,0xef4444],light:[0x59636f,0xd97706,0xdc2626]};
function setPal(){const light=document.documentElement.getAttribute('data-theme')==='light';
 P=light?{light,rgb:'89,99,111',secondary:'79,91,106',acc:'#59636f',glow:'#3f4a57',text:'#2d3742',mute:'rgba(45,55,66,.6)',red:'#dc2626'}:{light,rgb:'198,203,210',secondary:'160,170,183',acc:'#c6cbd2',glow:'#edf0f4',text:'#e0e4e9',mute:'rgba(224,228,233,.55)',red:'#ef4444'};
 if(typeof applyTheme3D==='function')applyTheme3D()}

/* ================= 2D layer drawing ================= */
let lidarA=0,lidarPrev=0,tsim=0;const trailT=[],trailE=[];
function gridBG(c){c.strokeStyle=A(.08);c.lineWidth=1;c.beginPath();for(let i=0;i<=8;i++){const p=i*CS/8;c.moveTo(p,0);c.lineTo(p,CS);c.moveTo(0,p);c.lineTo(CS,p)}c.stroke()}
function title(c,s,sub,col){c.textBaseline='top';c.textAlign='left';c.fillStyle=P.glow;c.font='700 16px '+MONO;c.fillText(s,14,12);if(sub){c.fillStyle=col||P.mute;c.font='500 11px '+MONO;c.fillText(sub,14,34)}}
function agentAt(c,x,z,ang,sz,col){c.save();c.translate(X(x),X(z));c.rotate(ang);c.fillStyle=col;c.beginPath();c.moveTo(sz,0);c.lineTo(-sz*.7,sz*.65);c.lineTo(-sz*.35,0);c.lineTo(-sz*.7,-sz*.65);c.closePath();c.fill();c.restore()}
function goalMark(c){if(!goal)return;const x=X(goal.x),y=X(goal.z),p=(performance.now()/900)%1;c.strokeStyle=A(.9);c.lineWidth=2;c.beginPath();c.arc(x,y,5,0,TAU);c.stroke();c.strokeStyle=A(.5*(1-p));c.beginPath();c.arc(x,y,5+p*16,0,TAU);c.stroke()}
function brackets(c,x,y,w_,h_,l){c.beginPath();[[x,y,1,1],[x+w_,y,-1,1],[x,y+h_,1,-1],[x+w_,y+h_,-1,-1]].forEach(q=>{c.moveTo(q[0]+q[2]*l,q[1]);c.lineTo(q[0],q[1]);c.lineTo(q[0],q[1]+q[3]*l)});c.stroke()}
function rayHit(ox,oz,a,max){const dx=Math.cos(a),dz=Math.sin(a);let best=Infinity;
 for(const o of talls()){const fx=ox-o[0],fz=oz-o[1],b=fx*dx+fz*dz,cc=fx*fx+fz*fz-o[2]*o[2],disc=b*b-cc;if(disc<0)continue;const t=-b-Math.sqrt(disc);if(t>.02&&t<best)best=t}
 return best<=max?best:-1}
function labels(c,li){c.fillStyle=P.light?'rgba(255,255,255,.6)':'rgba(10,12,16,.62)';c.fillRect(0,CS-34,CS,34);c.textBaseline='middle';c.textAlign='center';c.font='600 10px '+MONO;
 NODES.filter(n=>n.L===li).forEach(n=>{const x=X(n.local.x),s=nstat(n.id);c.fillStyle=stCol(s);c.beginPath();c.arc(x,CS-24,3,0,TAU);c.fill();c.fillStyle=P.text;c.fillText(n.s,x,CS-10)});c.textAlign='left'}
function noSignal(c,txt){c.fillStyle=P.red;c.font='700 14px '+MONO;c.textAlign='center';c.textBaseline='alphabetic';c.fillText(txt,CS/2,CS/2);c.textAlign='left'}
function zoneDraw(c,label){const x=X(ZONE.x0),y=X(ZONE.z0),w_=(ZONE.x1-ZONE.x0)*K,h_=(ZONE.z1-ZONE.z0)*K;c.fillStyle=AMB(.08);c.fillRect(x,y,w_,h_);c.strokeStyle=AMB(.35);c.lineWidth=1;c.setLineDash([5,4]);c.strokeRect(x,y,w_,h_);c.setLineDash([]);
 c.save();c.beginPath();c.rect(x,y,w_,h_);c.clip();c.strokeStyle=AMB(.12);for(let i=-h_;i<w_;i+=14){c.beginPath();c.moveTo(x+i,y+h_);c.lineTo(x+i+h_,y);c.stroke()}c.restore();
 if(label){c.fillStyle=AMB(.9);c.font='600 9px '+MONO;c.textBaseline='top';c.fillText('GPS-DENIED · CANOPY',x+5,y+4)}}

function drawSense(c,t){
 c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.1)';c.fillRect(0,0,CS,CS);c.globalCompositeOperation='source-over';
 gridBG(c);const ax=X(pos.x),az=X(pos.z);
 c.strokeStyle=faults.cam?P.red:A(.45);c.setLineDash([4,4]);c.lineWidth=1;c.beginPath();c.moveTo(ax,az);c.arc(ax,az,CAMR*K,th-CAMA,th+CAMA);c.closePath();c.stroke();c.setLineDash([]);
 if(!faults.lidar){c.strokeStyle=A(.2);[.33,.66,1].forEach(f=>{c.beginPath();c.arc(ax,az,RS*K*f,0,TAU);c.stroke()});
  c.fillStyle=A(.17);c.beginPath();c.moveTo(ax,az);c.arc(ax,az,RS*K,lidarA-.5,lidarA);c.closePath();c.fill();
  for(let a=lidarPrev;a<lidarA;a+=.035){const h=rayHit(pos.x,pos.z,a,RS);
   if(h>0){c.fillStyle=P.glow;c.beginPath();c.arc(ax+Math.cos(a)*h*K,az+Math.sin(a)*h*K,2.4,0,TAU);c.fill()}else{c.fillStyle=A(.3);c.beginPath();c.arc(ax+Math.cos(a)*RS*K,az+Math.sin(a)*RS*K,1.2,0,TAU);c.fill()}}}
 else noSignal(c,'NO LIDAR SIGNAL');
 lidarPrev=lidarA;agentAt(c,pos.x,pos.z,th,9,P.acc);
 title(c,'01 · SENSE','4 SENSORS · '+[faults.lidar,faults.gps,faults.cam,faults.imu,faults.slip].filter(Boolean).length+' FAULT(S)',[faults.lidar,faults.gps,faults.cam,faults.imu,faults.slip].some(Boolean)?P.red:P.mute);labels(c,0)}
function drawPerceive(c,t){
 c.clearRect(0,0,CS,CS);gridBG(c);c.lineWidth=2;c.font='600 10px '+MONO;c.textBaseline='alphabetic';c.textAlign='left';let nT=0,nL=0;
 if(!faults.lidar)for(const o of talls()){const d=Math.hypot(o[0]-pos.x,o[1]-pos.z);if(d>RS+o[2])continue;nT++;const x=X(o[0]),y=X(o[1]),r=o[2]*K+6,al=cl((RS+o[2]-d)/.25,.3,1);
  c.fillStyle=AMB(.14*al);c.beginPath();c.arc(x,y,o[2]*K,0,TAU);c.fill();c.strokeStyle=AMB(.95*al);brackets(c,x-r,y-r,2*r,2*r,8);c.fillStyle=P.text;c.fillText('OBSTACLE  '+((d-o[2])*M_PER_U).toFixed(1)+' m',x-r,y-r-5)}
 if(!faults.cam)for(const o of LOWS){const dx=o[0]-pos.x,dz=o[1]-pos.z,d=Math.hypot(dx,dz);if(d>CAMR+o[2]||Math.abs(wrapA(Math.atan2(dz,dx)-th))>CAMA+.25)continue;nL++;const x=X(o[0]),y=X(o[1]),r=o[2]*K+6;
  c.fillStyle=CY(.16);c.fillRect(x-o[2]*K,y-o[2]*K,o[2]*2*K,o[2]*2*K);c.strokeStyle=CY(.95);brackets(c,x-r,y-r,2*r,2*r,8);c.fillStyle=P.text;c.fillText('LOW  '+((d-o[2])*M_PER_U).toFixed(1)+' m',x-r,y-r-5)}
 if(faults.lidar)noSignal(c,'NO LIDAR DATA');
 if(faults.cam){c.fillStyle=P.red;c.font='700 11px '+MONO;c.textAlign='center';c.fillText('CAMERA BLIND — LOW OBSTACLES INVISIBLE',CS/2,CS/2+22);c.textAlign='left'}
 agentAt(c,pos.x,pos.z,th,9,P.acc);title(c,'02 · PERCEIVE',nT+' OBSTACLE'+(nT===1?'':'S')+' · '+nL+' LOW');labels(c,1)}
function drawLocalize(c,t){
 c.clearRect(0,0,CS,CS);gridBG(c);zoneDraw(c,true);
 c.lineWidth=1.5;c.strokeStyle=A(.22);c.beginPath();trailT.forEach((p,i)=>i?c.lineTo(X(p[0]),X(p[1])):c.moveTo(X(p[0]),X(p[1])));c.stroke();
 c.strokeStyle=A(.6);c.beginPath();trailE.forEach((p,i)=>i?c.lineTo(X(p[0]),X(p[1])):c.moveTo(X(p[0]),X(p[1])));c.stroke();
 const ex=estX(),ez=estZ(),fc=fix==='FIX'?P.acc:fix==='FLOAT'?'#f59e0b':P.red;
 c.fillStyle=fc.length===7?fc+'22':'rgba('+P.rgb+',.12)';c.strokeStyle=fc;c.lineWidth=1.5;c.beginPath();c.arc(X(ex),X(ez),Math.max(4,sigma*K),0,TAU);c.fill();c.stroke();
 c.strokeStyle=P.mute;c.setLineDash([3,3]);c.beginPath();c.moveTo(X(pos.x),X(pos.z));c.lineTo(X(ex),X(ez));c.stroke();c.setLineDash([]);
 c.strokeStyle=P.text;c.lineWidth=1.5;c.beginPath();c.arc(X(pos.x),X(pos.z),4,0,TAU);c.stroke();
 agentAt(c,ex,ez,th,9,P.acc);goalMark(c);
 c.font='600 9px '+MONO;c.textBaseline='top';c.fillStyle=P.text;c.fillText('○ TRUE  ▶ ESTIMATE  ◯ UNCERTAINTY',14,CS-52);
 title(c,'03 · LOCALIZE','GPS '+(fix==='FIX'?'RTK FIX':fix==='FLOAT'?'RTK FLOAT':'NONE')+' · σ '+(sigma*M_PER_U).toFixed(2)+' m'+(fix==='NONE'?' · DEAD-RECKONING':''),fix==='FIX'?P.mute:fc);labels(c,2)}
function drawMap(c,t){
 c.clearRect(0,0,CS,CS);gridBG(c);zoneDraw(c,false);let occ=0;
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){const k=j*G+i,kn=known[k],x=i*CP,y=j*CP;
  if(!kn){c.fillStyle=A(.14);c.fillRect(x+CP/2-1,y+CP/2-1,2,2)}else if(kn===2){occ++;c.fillStyle=A(.85);c.fillRect(x+1,y+1,CP-2,CP-2)}else if(cost[k]>0){const q=cost[k];c.fillStyle=q>.55?AMB(q*.5):A(q*.35);c.fillRect(x,y,CP,CP)}else{c.fillStyle=A(.06);c.fillRect(x,y,CP,CP)}}
 goalMark(c);agentAt(c,estX(),estZ(),th,9,P.acc);title(c,'04 · MAP','KNOWN '+Math.round(knownN/(G*G)*100)+'% · '+occ+' OCCUPIED CELLS');labels(c,3)}
function drawPlan(c,t){
 c.clearRect(0,0,CS,CS);gridBG(c);
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){const k=j*G+i;if(known[k]===2){c.fillStyle=A(.5);c.fillRect(i*CP+1,j*CP+1,CP-2,CP-2)}else if(cost[k]>0&&known[k]){const q=cost[k];c.fillStyle=q>.55?AMB(q*.45):A(q*.3);c.fillRect(i*CP,j*CP,CP,CP)}}
 if(path&&order.length){const cnt=Math.min(order.length,Math.floor(planT*1100));c.fillStyle=A(.17);for(let i=0;i<cnt;i++){const k=order[i];c.fillRect((k%G)*CP+2,((k/G)|0)*CP+2,CP-4,CP-4)}}
 if(path&&planDone){c.lineJoin='round';c.strokeStyle=A(.25);c.lineWidth=7;c.beginPath();c.moveTo(X(estX()),X(estZ()));for(let i=pathIdx;i<path.length;i++)c.lineTo(X(path[i][0]),X(path[i][1]));c.stroke();
  c.strokeStyle=P.glow;c.lineWidth=2.5;c.setLineDash([9,7]);c.lineDashOffset=-t*30;c.stroke();c.setLineDash([]);c.lineDashOffset=0}
 // local planner: short candidate arcs, blocked ones dimmed, chosen one bold
 {let best=-1,bd=9;const arcs=[];for(let q=-3;q<=3;q++){const om=q*.5;let x=estX(),z=estZ(),a=th,ok=true;const pts=[[x,z]];for(let s=0;s<7;s++){a+=om*.2;x+=Math.cos(a)*.11;z+=Math.sin(a)*.11;pts.push([x,z]);if(blk[toCell(z)*G+toCell(x)])ok=false}arcs.push({pts,ok,om});if(ok&&Math.abs(om-w)<bd){bd=Math.abs(om-w);best=q+3}}
  arcs.forEach((r,qi)=>{c.strokeStyle=qi===best?P.glow:(r.ok?A(.35):'rgba(239,68,68,.45)');c.lineWidth=qi===best?3:1.5;c.beginPath();r.pts.forEach((p,i)=>i?c.lineTo(X(p[0]),X(p[1])):c.moveTo(X(p[0]),X(p[1])));c.stroke()})}
 goalMark(c);agentAt(c,estX(),estZ(),th,9,P.acc);title(c,'05 · PLAN',status+(goal?'':'  ·  GOAL TOOL: CLICK A MAP'),status==='NO PATH'?P.red:P.mute);
 if(flash>0){c.globalAlpha=cl(flash,0,1);c.fillStyle='#f59e0b';c.font='700 26px '+MONO;c.textAlign='center';c.textBaseline='alphabetic';c.fillText('REPLAN',CS/2,CS/2-12);c.textAlign='left';c.globalAlpha=1}labels(c,4)}
function drawControl(c,t){
 c.clearRect(0,0,CS,CS);gridBG(c);const stop=safeStopActive(),limp=faults.lidar&&!faults.cam;
 title(c,'06 · CONTROL',stop?(ES?'E-STOP':bumpT>0?'BUMP STOP':locLost?'HOLD · POSE':'SAFE STOP'):limp?'LIMP MODE · 35% SPEED':'SKID-STEER · '+(Math.abs(v)*M_PER_U).toFixed(2)+' M/S',stop?P.red:limp?'#f59e0b':P.mute);
 const col=stop?P.red:P.acc,base=170,hmax=62;c.font='600 10px '+MONO;c.textAlign='center';c.textBaseline='top';
 [['FL',54,wl],['RL',112,wl],['FR',272,wr],['RR',330,wr]].forEach(([n,x,val])=>{c.strokeStyle=A(.3);c.lineWidth=1;c.strokeRect(x-14,base-hmax,28,hmax*2);c.fillStyle=stop?'rgba(239,68,68,.75)':A(.75);const h=val*hmax;c.fillRect(x-12,h>=0?base-h:base,24,Math.abs(h)||1);
  const m=val*(faults.slip?.72:1)*hmax;c.strokeStyle=faults.slip?'#f59e0b':P.text;c.lineWidth=2;c.beginPath();c.moveTo(x-16,base-m);c.lineTo(x+16,base-m);c.stroke();c.fillStyle=P.text;c.fillText(n,x,base+hmax+6)});
 c.fillStyle=P.mute;c.fillText('— = ENCODER',192,base+hmax+22);
 const dx=192,dy=base;c.strokeStyle=A(.35);c.lineWidth=2;c.beginPath();c.arc(dx,dy,48,PI*.85,PI*2.15);c.stroke();
 const ang=-PI/2+cl(w/2.4,-1,1)*1.0;c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+Math.cos(ang)*42,dy+Math.sin(ang)*42);c.stroke();c.fillStyle=col;c.beginPath();c.arc(dx,dy,4,0,TAU);c.fill();c.fillStyle=P.mute;c.fillText('TURN',dx,dy+18);
 c.textAlign='left';c.fillText('SPEED · LAST 4 S',16,262);c.strokeStyle=A(.25);c.lineWidth=1;c.strokeRect(14,276,CS-28,56);c.strokeStyle=col;c.lineWidth=2;c.beginPath();vHist.forEach((s,i)=>{const x=14+i/(vHist.length-1)*(CS-28),y=332-s/VMAX*50-3;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
 if(stop){c.globalAlpha=.55+.45*Math.sin(t*14);c.fillStyle=P.red;c.font='700 24px '+MONO;c.textAlign='center';c.textBaseline='alphabetic';c.fillText('BRAKING',CS/2,CS/2+18);c.textAlign='left';c.globalAlpha=1}labels(c,5)}
const vHist=new Array(120).fill(0);
const DRAW=[drawSense,drawPerceive,drawLocalize,drawMap,drawPlan,drawControl];

/* ================= 3D scene ================= */
const stack=new T.Group();S.add(stack);const layers=[],overs=[],chipMeshes=[];
LAYERS.forEach((d,i)=>{
 const g=new T.Group();stack.add(g);const cvs=document.createElement('canvas');cvs.width=cvs.height=CS;
 const tex=new T.CanvasTexture(cvs);tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
 const geo=new T.BoxGeometry(SZ,.05,SZ),base=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x101318,transparent:true,opacity:.6,depthWrite:false}));
 const edge=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0xc6cbd2,transparent:true,opacity:.7}));
 const over=new T.Mesh(new T.PlaneGeometry(SZ,SZ),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide}));over.rotation.x=-PI/2;over.position.y=.03;
 base.renderOrder=edge.renderOrder=i*2;over.renderOrder=i*2+1;g.add(base,edge,over);
 const l=Object.assign({},d,{i,g,ctx:cvs.getContext('2d'),tex,base,edge,over,a:1,hov:0,y:0,baseOp:.6,nodes:NODES.filter(n=>n.L===i)});over.userData.layer=l;layers.push(l);overs.push(over)});
const chipGeo=new T.BoxGeometry(.5,.12,.26),chipEdge=new T.EdgesGeometry(chipGeo);
function mkChip(n){const m=new T.Mesh(chipGeo,new T.MeshBasicMaterial({color:0xc6cbd2,transparent:true,opacity:.95})),e=new T.LineSegments(chipEdge,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.5}));m.add(e);m.userData.node=n;n.chip=m;n.edgeL=e;chipMeshes.push(m);return m}
layers.forEach(l=>l.nodes.forEach((n,k)=>{n.local=new T.Vector3((k-(l.nodes.length-1)/2)*.8,.1,SZ/2+.2);const m=mkChip(n);m.position.copy(n.local);m.renderOrder=l.i*2+1;l.g.add(m)}));
// LoRa e-stop / watchdog tower
const tower=new T.Group();tower.position.set(2.65,0,-2.05);S.add(tower);
const towerMat=new T.MeshBasicMaterial({color:0xc6cbd2,transparent:true,opacity:.7}),tRod=new T.Mesh(new T.CylinderGeometry(.025,.025,1,8),towerMat),tBase=new T.Mesh(new T.CylinderGeometry(.16,.2,.06,24),towerMat),tTip=new T.Mesh(new T.SphereGeometry(.07,16,12),towerMat);tower.add(tRod,tBase,tTip);
const wdChip=mkChip(NBY.wd);tower.add(wdChip);NBY.wd.local=new T.Vector3(0,0,0);
const waves=layers.map(()=>{const m=new T.Mesh(new T.RingGeometry(.97,1,72),new T.MeshBasicMaterial({color:0xef4444,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-PI/2;m.visible=false;m.renderOrder=13;S.add(m);return{m,t0:-9}});

// topic edges + packets (custom shaders so they can fade per vertex)
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const SEG=18,NE=EDGES.length,UL={uK:{value:900}};
const lg=new T.BufferGeometry(),lpos=new Float32Array(NE*SEG*2*3),lcol=new Float32Array(NE*SEG*2*3),lA=new Float32Array(NE*SEG*2);
lg.setAttribute('position',new T.BufferAttribute(lpos,3).setUsage(T.DynamicDrawUsage));lg.setAttribute('aC',new T.BufferAttribute(lcol,3).setUsage(T.DynamicDrawUsage));lg.setAttribute('aA',new T.BufferAttribute(lA,1).setUsage(T.DynamicDrawUsage));
const lmat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute vec3 aC;attribute float aA;varying vec3 vC;varying float vA;void main(){vC=aC;vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(vC,vA);}'});
const lines=new T.LineSegments(lg,lmat);lines.frustumCulled=false;lines.renderOrder=11;S.add(lines);
const NPK=NE*2,pg=new T.BufferGeometry(),ppos=new Float32Array(NPK*3),pcol=new Float32Array(NPK*3),pA=new Float32Array(NPK),pS=new Float32Array(NPK);
pg.setAttribute('position',new T.BufferAttribute(ppos,3).setUsage(T.DynamicDrawUsage));pg.setAttribute('aC',new T.BufferAttribute(pcol,3).setUsage(T.DynamicDrawUsage));pg.setAttribute('aA',new T.BufferAttribute(pA,1).setUsage(T.DynamicDrawUsage));pg.setAttribute('aS',new T.BufferAttribute(pS,1).setUsage(T.DynamicDrawUsage));
const pmat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:UL,vertexShader:'attribute vec3 aC;attribute float aA,aS;uniform float uK;varying vec3 vC;varying float vA;void main(){vC=aC;vA=aA;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aS*uK/max(.1,-mv.z);}',
 fragmentShader:'varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vA<.01)discard;gl_FragColor=vec4(vC,smoothstep(.5,.1,d)*vA);}'});
const packets=new T.Points(pg,pmat);packets.frustumCulled=false;packets.renderOrder=12;S.add(packets);

// ground
const gridU={uC:{value:new T.Vector2()},uMin:{value:new T.Color()},uMaj:{value:new T.Color()},uR:{value:10},uOp:{value:1}};
const GY=-3.9,ground=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:gridU,
 vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:'uniform vec2 uC;uniform vec3 uMin,uMaj;uniform float uR,uOp;varying vec3 vW;float ln(vec2 p,float s){vec2 q=p/s;vec2 g=abs(fract(q-.5)-.5)/fwidth(q);return 1.-min(min(g.x,g.y),1.);}void main(){float d=length(vW.xz-uC);float f=1.-smoothstep(uR*.4,uR,d);float a=ln(vW.xz,.5)*.4;float m=ln(vW.xz,2.);a=max(a,m*.9);gl_FragColor=vec4(mix(uMin,uMaj,m),a*f*uOp);}'}));
ground.rotation.x=-PI/2;ground.position.y=GY;ground.renderOrder=-2;S.add(ground);
const poolMat=new T.MeshBasicMaterial({map:glowTex,color:0xc6cbd2,transparent:true,opacity:.35,depthWrite:false}),pool=new T.Mesh(new T.PlaneGeometry(9,9),poolMat);pool.rotation.x=-PI/2;pool.position.y=GY+.01;pool.renderOrder=-1;S.add(pool);
const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xedf0f4,transparent:true,opacity:0,depthTest:false,depthWrite:false}));halo.renderOrder=14;S.add(halo);

function applyTheme3D(){const light=P.light,acc=light?0x59636f:0xc6cbd2;
 layers.forEach(l=>{l.base.material.color.setHex(light?0xffffff:0x101318);l.baseOp=light?.5:.6;l.edge.material.color.setHex(acc)});
 chipMeshes.forEach(m=>m.material.color.setHex(acc));gridU.uMin.value.setHex(light?0x8d98ad:0x3b4655);gridU.uMaj.value.setHex(acc);poolMat.color.setHex(acc);poolMat.opacity=light?.18:.35;
 lmat.blending=pmat.blending=light?T.NormalBlending:T.AdditiveBlending;lmat.needsUpdate=pmat.needsUpdate=true;halo.material.color.setHex(light?0x3f4a57:0xedf0f4)}
setPal();new MutationObserver(setPal).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

/* ================= state, tools, selection ================= */
rebuildTruth();resetSim();
const V=new T.Vector3(),V2=new T.Vector3(),V3=new T.Vector3(),tg=new T.Vector3(),gT=new T.Vector3();
let yaw=.62,pit=.36,pitGoal=.36,pitAnim=0,rad=15,gR=15,fit=1,focusL=null,vy=0,idle=0,t=0,Wd=1,Ht=1,drag=null,down=null,last=0,vis=true,raf=0,hudT=0,inspT=0,sampT=0,trT=0,intro=1,gap=1.05,frameN=0,ts=1,tool='select',hoverNode=null,sel=null,flowT=0;
const flags={slow:false,spread:false};
const hist={};NODES.forEach(n=>hist[n.id]=new Array(70).fill(0));
const root$=s=>[...root.querySelectorAll(s)];
const toolB=root$('[data-t]'),faultB=root$('[data-f]'),ctlB=root$('[data-m]');
const FN={lidar:'LIDAR',gps:'GPS',cam:'CAMERA',imu:'IMU',slip:'WHEEL SLIP'};
function sync(){toolB.forEach(b=>{const on=b.dataset.t===tool;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});faultB.forEach(b=>{const on=!!faults[b.dataset.f];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 ctlB.forEach(b=>{const m=b.dataset.m;if(m==='reset')return;const on=m==='auto'?AUTO:m==='estop'?ES:!!flags[m];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
const used=()=>{root.classList.add('used');idle=0};
function setEstop(on){if(on===ES)return;ES=on;log(on?'LoRa E-STOP PRESSED':'E-STOP RELEASED',on?'x':'ok');if(on)waves.forEach((w_,i)=>w_.t0=tsim+(layers.length-1-i)*.13);else waves.forEach(w_=>w_.t0=-9);sync()}
function toggleRock(pt){const x=cl(pt.x,-1.75,1.75),z=cl(pt.z,-1.75,1.75),i=ROCKS.findIndex(r=>Math.hypot(r[0]-x,r[1]-z)<r[2]+.15);
 if(i>=0){ROCKS.splice(i,1);log('ROCK REMOVED','')}else{if(Math.hypot(x-pos.x,z-pos.z)<.7){log('TOO CLOSE TO VEHICLE','m');return}if(ROCKS.length>=6)ROCKS.shift();ROCKS.push([x,z,.26]);log('ROCK PLACED (UNSEEN UNTIL SCANNED)','')}
 rebuildTruth();for(let k=0;k<G*G;k++)if(known[k]===2&&!truth[k])known[k]=1;afterMapChange();if(path)startPlan(.3)}
function setGoalFromClick(pt){if(ES)log('E-STOP ACTIVE','m');setGoal(cl(pt.x,-1.8,1.8),cl(pt.z,-1.8,1.8));idleT=0}
function resetAll(){for(const k in faults)faults[k]=0;ES=false;ROCKS.length=0;rebuildTruth();resetSim();trailT.length=0;trailE.length=0;vHist.fill(0);waves.forEach(w_=>w_.t0=-9);select(null);yaw=.62;vy=0;sync()}
toolB.forEach(b=>b.addEventListener('click',()=>{used();tool=b.dataset.t;sync()}));
faultB.forEach(b=>b.addEventListener('click',()=>{used();const k=b.dataset.f;faults[k]=faults[k]?0:1;log((faults[k]?'FAULT INJECTED: ':'FAULT CLEARED: ')+FN[k],faults[k]?'x':'ok');sync()}));
ctlB.forEach(b=>b.addEventListener('click',()=>{used();const m=b.dataset.m;
 if(m==='reset')resetAll();else if(m==='estop')setEstop(!ES);else if(m==='auto')AUTO=!AUTO;else if(m==='slow'){flags.slow=!flags.slow;ts=flags.slow?.25:1}else if(m==='spread')flags.spread=!flags.spread;sync()}));
sync();

/* ---- selection + inspector ---- */
function setFocus(i){focusL=i;gR=i===null?15:7.8;pitGoal=i===null?.36:.85;pitAnim=1}
function select(s){sel=s;if(!s){setFocus(null)}else if(s.type==='layer')setFocus(s.i);else{const n=NBY[s.id];setFocus(n.L>=0?n.L:null)}renderInsp()}
const sigVal=id=>{switch(id){case'lidar':return faults.lidar?0:.85+.1*Math.sin(tsim*5);case'cam':return faults.cam?0:.85+.1*Math.sin(tsim*7);case'gps':return fix==='FIX'?1:fix==='FLOAT'?.5:0;case'imu':return cl(Math.abs(w)/2.4+(faults.imu?Math.random()*.4:0),0,1);case'enc':return Math.abs(v)/VMAX;
 case'obs':{let m=1;if(!faults.lidar)for(const o of talls())m=Math.min(m,Math.max(0,Math.hypot(o[0]-pos.x,o[1]-pos.z)-o[2])/RS);return 1-m}case'low':{let c=0;if(!faults.cam)for(const o of LOWS){const dx=o[0]-pos.x,dz=o[1]-pos.z;if(Math.hypot(dx,dz)<CAMR&&Math.abs(wrapA(Math.atan2(dz,dx)-th))<CAMA)c++}return c/3}
 case'ekf':return sigma/.9;case'cost':return knownN/(G*G);case'glob':return Math.min(1,expanded/600);case'loc':return Math.abs(vT)/VMAX;case'ctrl':return Math.abs(v)/VMAX;case'mot':return(Math.abs(wl)+Math.abs(wr))/2;case'wd':return safeStopActive()?1:0}return 0};
function liveRows(n){const m=x=>(x*M_PER_U).toFixed(2)+' m';switch(n.id){
 case'lidar':return[['Returns',faults.lidar?'none':'≈ 9.6 k / s'],['Range',m(RS)]];case'cam':return[['Cone','±'+Math.round(CAMA*57.3)+'° · '+m(CAMR)],['Image',faults.cam?'blind':'depth OK']];
 case'gps':return[['Fix',fix==='FIX'?'RTK FIX':fix==='FLOAT'?'RTK FLOAT':'NO FIX'],['In canopy',zoneDist(pos.x,pos.z)<=0?'yes':'no']];case'imu':return[['Yaw rate',w.toFixed(2)+' rad/s'],['Noise',faults.imu?'HIGH (×3 drift)':'low']];
 case'enc':return[['Speed',(Math.abs(v)*M_PER_U).toFixed(2)+' m/s'],['Slip',faults.slip?'YES (×2 drift)':'none']];case'obs':{let c=0,nr=9;if(!faults.lidar)for(const o of talls()){const d=Math.hypot(o[0]-pos.x,o[1]-pos.z);if(d<RS+o[2]){c++;nr=Math.min(nr,d-o[2])}}return[['Objects',faults.lidar?'no data':String(c)],['Nearest',c?m(nr):'—']]}
 case'low':{let c=0;if(!faults.cam)for(const o of LOWS){const dx=o[0]-pos.x,dz=o[1]-pos.z;if(Math.hypot(dx,dz)<CAMR+o[2]&&Math.abs(wrapA(Math.atan2(dz,dx)-th))<CAMA+.25)c++}return[['Low objects',faults.cam?'no data':String(c)],['Bumper hits',String(bumps)]]}
 case'ekf':return[['Position σ',m(sigma)],['Mode',fix==='NONE'?'dead-reckoning':'GPS-corrected'],['Limit',locLost?'EXCEEDED → hold':'σ < '+m(.3)]];case'cost':return[['Known',Math.round(knownN/(G*G)*100)+'%'],['Grid',G+' × '+G+' cells']];
 case'glob':return[['State',status],['Nodes searched',String(expanded)],['Re-plans',String(replans)]];case'loc':return[['Mode',faults.lidar&&!faults.cam?'LIMP (35%)':locLost?'HOLD':'NORMAL'],['Cmd',vT.toFixed(2)+' u/s · '+wT.toFixed(2)+' rad/s']];
 case'ctrl':return[['Output',(Math.abs(v)*M_PER_U).toFixed(2)+' m/s'],['Safety',safeStopActive()?'STOP ACTIVE':'clear']];case'mot':return[['Left',(wl*100).toFixed(0)+'%'],['Right',(wr*100).toFixed(0)+'%']];
 case'wd':{const r=[];if(ES)r.push('E-stop');if(locLost)r.push('pose σ');if(faults.lidar&&faults.cam)r.push('no perception');if(bumpT>0)r.push('bumper');return[['State',r.length?'STOP':'armed'],['Reasons',r.join(', ')||'none']]}}return[]}
const insEsc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function renderInsp(){
 if(!sel){insp.classList.remove('on');insp.innerHTML='';return}
 insp.classList.add('on');
 if(sel.type==='layer'){const l=layers[sel.i];insp.innerHTML='<button class="i-x" aria-label="Close">×</button><div class="i-h"><b>'+insEsc(l.n)+'</b><em class="badge">LAYER '+(sel.i+1)+'</em></div><p class="i-d">'+insEsc(l.d)+'</p><div class="i-nodes">'+l.nodes.map(n=>'<button type="button" data-n="'+n.id+'">'+insEsc(n.n)+'</button>').join('')+'</div><small class="i-foot">Click a block to inspect it. Reference architecture — edit NODES in heroUgv.js.</small>'}
 else{const n=NBY[sel.id],ins=[...new Set(EDGES.filter(e=>e.b===n).map(e=>e.topic))],outs=EDGES.filter(e=>e.a===n).map(e=>e.b.n);
  insp.innerHTML='<button class="i-x" aria-label="Close">×</button><div class="i-h"><b>'+insEsc(n.n)+'</b><em class="badge" data-b></em></div><p class="i-d">'+insEsc(n.d)+'</p>'+
   '<div class="i-row"><span>Publishes</span><b data-hz>'+insEsc(n.pub)+' · '+n.hz+' Hz</b></div><div class="i-row"><span>Listens to</span><b>'+(ins.length?insEsc(ins.join(', ')):'— (source)')+'</b></div><div class="i-row"><span>Feeds</span><b>'+insEsc(outs.join(', ')||'—')+'</b></div>'+
   '<div class="i-live" data-live></div><canvas class="i-spark" width="220" height="34"></canvas><small class="i-foot">Reference architecture — typical names and rates. Edit NODES in heroUgv.js to match your build.</small>'}
 insp.querySelector('.i-x').onclick=()=>select(null);insp.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>select({type:'node',id:b.dataset.n}));updateInsp()}
function updateInsp(){if(!sel||sel.type!=='node')return;const n=NBY[sel.id],s=nstat(n.id),b=insp.querySelector('[data-b]'),lv=insp.querySelector('[data-live]'),hz=insp.querySelector('[data-hz]'),sp=insp.querySelector('.i-spark');if(!b)return;
 b.textContent=SN[s];b.className='badge s'+s;hz.textContent=n.pub+' · '+(s===2&&n.id!=='wd'&&n.id!=='mot'?0:n.hz)+' Hz';
 lv.innerHTML=liveRows(n).map(r=>'<div class="i-row"><span>'+insEsc(r[0])+'</span><b>'+insEsc(r[1])+'</b></div>').join('');
 const c=sp.getContext('2d'),h=hist[n.id];c.clearRect(0,0,220,34);c.strokeStyle='rgba('+P.rgb+',.25)';c.strokeRect(.5,.5,219,33);c.strokeStyle=stCol(s);c.lineWidth=1.6;c.beginPath();h.forEach((q,i)=>{const x=i/(h.length-1)*218+1,y=32-cl(q,0,1)*30;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}

/* ---- picking + pointer ---- */
const rc=new T.Raycaster(),ndc=new T.Vector2(),pickList=chipMeshes.concat(overs);
function pick(ev){const r=cv.getBoundingClientRect();ndc.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);rc.setFromCamera(ndc,C);
 const hits=rc.intersectObjects(pickList,false);if(!hits.length)return null;const h=hits[0],o=h.object;return o.userData.node?{node:o.userData.node}:{layer:o.userData.layer,pt:h.point}}
function clickAt(ev){const p=pick(ev);
 if(!p){select(null);return}
 if(p.node){select({type:'node',id:p.node.id});return}
 if(p.layer.i<=4&&tool==='goal'){setGoalFromClick(p.pt);return}
 if(p.layer.i<=4&&tool==='rock'){toggleRock(p.pt);return}
 select({type:'layer',i:p.layer.i})}
cv.addEventListener('pointerdown',ev=>{drag={x:ev.clientX,y:ev.clientY};down={x:ev.clientX,y:ev.clientY,t:performance.now(),m:0};vy=0;used();cv.setPointerCapture(ev.pointerId);root.classList.add('drag')});
cv.addEventListener('pointermove',ev=>{
 if(drag){const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;drag.x=ev.clientX;drag.y=ev.clientY;yaw-=dx*.008;pit=cl(pit+dy*.006,.08,1.35);pitAnim=0;vy=vy*.6-dx*.008*40*.4;idle=0;if(down)down.m=Math.max(down.m,Math.hypot(ev.clientX-down.x,ev.clientY-down.y))}
 else if(ev.pointerType==='mouse'){const p=pick(ev),hn=p&&p.node?p.node:null;if(hn!==hoverNode){hoverNode=hn;cv.style.cursor=hn||(p&&p.layer&&tool!=='select'&&p.layer.i<=4)?'crosshair':p&&p.layer?'pointer':''}}});
const up=ev=>{if(ev.type==='pointerup'&&down&&down.m<6&&performance.now()-down.t<450)clickAt(ev);drag=null;down=null;root.classList.remove('drag')};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{hoverNode=null;cv.style.cursor=''});
cv.addEventListener('keydown',ev=>{const k=ev.key;
 if(k===' '){setEstop(!ES);used();ev.preventDefault()}else if(k==='Escape'){select(null)}
 else if(k>='1'&&k<='6'){select({type:'layer',i:+k-1});used()}
 else if(k==='ArrowLeft'){yaw+=.15;used()}else if(k==='ArrowRight'){yaw-=.15;used()}else if(k==='ArrowUp'){pit=cl(pit+.06,.08,1.35);used();ev.preventDefault()}else if(k==='ArrowDown'){pit=cl(pit-.06,.08,1.35);used();ev.preventDefault()}});
function size(){Wd=root.clientWidth||1;Ht=root.clientHeight||1;R.setSize(Wd,Ht,false);C.aspect=Wd/Ht;C.updateProjectionMatrix();fit=Math.max(1,1.12/C.aspect);UL.uK.value=Ht*R.getPixelRatio()*.5/Math.tan(C.fov*PI/360)}
size();new ResizeObserver(size).observe(root);
new IntersectionObserver(es_=>{vis=es_[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(frame)},{rootMargin:'80px'}).observe(root);

/* ---- HUD ---- */
hudEl.innerHTML='<div class="h-t"><b>Vehicle</b><span>sim</span></div><div><span>Mode</span><b data-k="mode">—</b></div><div><span>Speed</span><b data-k="spd">—</b></div><div><span>GPS</span><b data-k="gps">—</b></div><div><span>Pose σ</span><b data-k="sig">—</b></div><div><span>Map</span><b data-k="map">—</b></div><div><span>Re-plans</span><b data-k="rep">—</b></div><div class="h-log" data-k="log"></div>';
const hv={};hudEl.querySelectorAll('[data-k]').forEach(n=>hv[n.dataset.k]=n);

/* ---- helpers for the frame ---- */
const E0=new T.Vector3(),E1=new T.Vector3(),EC=new T.Vector3();
function nodePos(n,out){if(n.L>=0)return out.set(n.local.x,layers[n.L].y+.2,n.local.z);return out.set(tower.position.x,tower.position.y+.2,tower.position.z)}
function bez(a,c,b,u,out){const w0=(1-u)*(1-u),w1=2*(1-u)*u,w2=u*u;return out.set(a.x*w0+c.x*w1+b.x*w2,a.y*w0+c.y*w1+b.y*w2,a.z*w0+c.z*w1+b.z*w2)}

/* ================= frame ================= */
function frame(ms){raf=0;if(!vis)return;
 const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;t+=dt;idle+=dt;frameN++;const light=P.light,pal=light?STC.light:STC.dark,hexs=light?STH.light:STH.dark;
 const goT=calm?0:(hero&&hero.classList.contains('go')?0:1);intro+=(goT-intro)*damp(dt,2.2);if(Math.abs(goT-intro)<.002)intro=goT;
 // ---- simulation (slow-mo scales it)
 const sdt=dt*ts;lidarA+=sdt*9;
 if(intro<.12){tsim+=sdt;simStep(sdt,tsim);flowT+=sdt;
  trT+=sdt;if(trT>.07&&Math.abs(v)>.02){trT=0;trailT.push([pos.x,pos.z]);trailE.push([estX(),estZ()]);if(trailT.length>150){trailT.shift();trailE.shift()}}
  if(frameN%4===0){vHist.push(Math.abs(v));vHist.shift()}}
 logs.forEach(l=>l.t+=dt);
 // ---- stack layout + layer visuals
 gap+=((flags.spread?1.7:1.05)-gap)*damp(dt,4);const g_=lerp(gap,2.8,intro);
 layers.forEach((l,i)=>{l.y=(i-2.5)*g_;l.g.position.y=l.y;const lf=sel&&((sel.type==='layer'&&sel.i===i)||(sel.type==='node'&&NBY[sel.id].L===i));
  const tgtA=(focusL!==null?(i===focusL?1:.16):1)*(1-.8*intro);l.a+=(tgtA-l.a)*damp(dt,7);l.hov+=((lf?1:0)-l.hov)*damp(dt,10);
  l.base.material.opacity=l.baseOp*l.a;l.over.material.opacity=l.a;l.edge.material.opacity=(.55+.45*l.hov)*l.a;l.edge.material.color.setHex(ES?0xef4444:(light?0x59636f:0xc6cbd2))});
 if(frameN%2===0)layers.forEach(l=>{DRAW[l.i](l.ctx,t);l.tex.needsUpdate=true});
 // chips: colour = health
 NODES.forEach(n=>{const s=nstat(n.id),m=n.chip,l=n.L>=0?layers[n.L]:null,isSel=sel&&sel.type==='node'&&sel.id===n.id;m.material.color.setHex(hexs[s]);m.material.opacity=(l?l.a:1)*(1-.8*intro)*(s===2?.7+.3*Math.sin(t*10):.95);
  const sc=isSel?1.35:(hoverNode===n?1.2:1);m.scale.setScalar(lerp(m.scale.x,sc,damp(dt,12)));n.edgeL.material.opacity=isSel?1:.45});
 // tower
 const ty0=GY+.03,ty1=layers[5].y+.9;tRod.scale.y=ty1-ty0;tRod.position.y=(ty0+ty1)/2;tBase.position.y=ty0;tTip.position.y=ty1;wdChip.position.y=.0;
 const tc=ES?0xef4444:(light?0x59636f:0xc6cbd2);towerMat.color.setHex(tc);
 // ---- topic edges + packets
 const sh=sel&&sel.type==='node'?sel.id:null;
 EDGES.forEach((e,ei)=>{nodePos(e.a,E0);nodePos(e.b,E1);EC.set((E0.x+E1.x)/2,(E0.y+E1.y)/2+.25,Math.max(E0.z,E1.z)+.55);
  const s=nstat(e.a.id),col=pal[s],conn=sh&&(e.a.id===sh||e.b.id===sh),al=(sh?(conn?.95:.07):(light?.34:.26))*(1-intro);
  for(let q=0;q<SEG;q++){bez(E0,EC,E1,q/SEG,V);bez(E0,EC,E1,(q+1)/SEG,V2);const o=(ei*SEG+q)*2;
   lpos[o*3]=V.x;lpos[o*3+1]=V.y;lpos[o*3+2]=V.z;lpos[o*3+3]=V2.x;lpos[o*3+4]=V2.y;lpos[o*3+5]=V2.z;
   for(let k=0;k<2;k++){lcol[(o+k)*3]=col[0];lcol[(o+k)*3+1]=col[1];lcol[(o+k)*3+2]=col[2];lA[o+k]=al}}
  const alive=s<2,spd=(.18+.3*Math.min(1,e.a.hz/50)),sizeB=conn?.2:.12;
  for(let k=0;k<2;k++){const u=((flowT*spd+k*.5+ei*.137)%1),pi=ei*2+k;bez(E0,EC,E1,u,V);ppos[pi*3]=V.x;ppos[pi*3+1]=V.y;ppos[pi*3+2]=V.z;pcol[pi*3]=col[0];pcol[pi*3+1]=col[1];pcol[pi*3+2]=col[2];
   pA[pi]=alive?(sh?(conn?1:.1):.85)*(1-intro):0;pS[pi]=sizeB*(.7+.3*Math.sin(u*PI))}});
 lg.attributes.position.needsUpdate=lg.attributes.aC.needsUpdate=lg.attributes.aA.needsUpdate=true;pg.attributes.position.needsUpdate=pg.attributes.aC.needsUpdate=pg.attributes.aA.needsUpdate=pg.attributes.aS.needsUpdate=true;
 waves.forEach((w_,i)=>{const a=tsim-w_.t0;if(ES&&a>0){const f=(a%1.6)/1.6;w_.m.visible=true;w_.m.position.set(tower.position.x,layers[i].y+.04,tower.position.z);w_.m.scale.setScalar(.2+f*3.4);w_.m.material.opacity=.6*(1-f)*(1-f)}else w_.m.visible=false});
 // halo on hovered / selected chip
 {const hn=hoverNode||(sel&&sel.type==='node'?NBY[sel.id]:null);if(hn){nodePos(hn,V);V.y-=.06;halo.position.copy(V);halo.scale.setScalar(.7+.06*Math.sin(t*6));halo.material.opacity+=(.85-halo.material.opacity)*damp(dt,12)}else halo.material.opacity+=(0-halo.material.opacity)*damp(dt,12)}
 // ---- camera
 if(!drag){yaw+=vy*dt;vy*=Math.exp(-dt*3);if(!calm&&focusL===null&&idle>2.8)yaw+=dt*.1*cl((idle-2.8)/1.5,0,1)}
 if(pitAnim>0&&!drag){pit+=(pitGoal-pit)*damp(dt,5);pitAnim-=dt*1.1}
 gT.set(0,focusL!==null?layers[focusL].y:0,0);tg.lerp(gT,damp(dt,5));
 const tr=gR*fit*(focusL!==null?1:1+.3*(gap-1.05)/.65+.12*intro);rad+=(tr-rad)*damp(dt,4);
 C.position.set(tg.x+Math.sin(yaw)*Math.cos(pit)*rad,tg.y+Math.sin(pit)*rad,tg.z+Math.cos(yaw)*Math.cos(pit)*rad);C.lookAt(tg);
 R.render(S,C);

 // ---- DOM: history, inspector, HUD
 sampT+=dt;if(sampT>.1){sampT=0;NODES.forEach(n=>{const h=hist[n.id];h.push(sigVal(n.id));h.shift()})}
 inspT+=dt;if(inspT>.2){inspT=0;updateInsp()}
 hudT+=dt;if(hudT>.12){hudT=0;const stop=safeStopActive(),mode=ES?'E-STOP':bumpT>0?'BUMP STOP':faults.lidar&&faults.cam?'SAFE STOP':locLost?'HOLD · POSE':path&&!planDone?'PLANNING':(faults.lidar&&!faults.cam)?'LIMP MODE':path?'DRIVING':'IDLE';
  hv.mode.textContent=mode;hv.mode.dataset.s=stop?'x':(faults.lidar&&!faults.cam)||flash>0?'m':path?'a':'i';hv.spd.textContent=(Math.abs(v)*M_PER_U).toFixed(2)+' m/s';
  hv.gps.textContent=fix==='FIX'?'RTK FIX':fix==='FLOAT'?'RTK FLOAT':'NO FIX';hv.gps.dataset.s=fix==='FIX'?'':fix==='FLOAT'?'m':'x';hv.sig.textContent=(sigma*M_PER_U).toFixed(2)+' m';hv.sig.dataset.s=sigma>.3?'x':sigma>.1?'m':'';
  hv.map.textContent=Math.round(knownN/(G*G)*100)+'%';hv.rep.textContent=replans;
  hv.log.innerHTML=logs.slice().reverse().map(l=>'<div class="'+l.k+'" style="opacity:'+cl(1-l.t/14,.25,1).toFixed(2)+'">'+insEsc(l.msg)+'</div>').join('')}
 raf=requestAnimationFrame(frame)}
raf=requestAnimationFrame(frame);

})();
}
