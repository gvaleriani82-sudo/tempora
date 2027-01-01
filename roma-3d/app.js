(function(){
'use strict';
const $=s=>document.querySelector(s);
const D2R=Math.PI/180, PI=Math.PI;
const LAT0=41.8925, LON0=12.4853, KLAT=111130, KLON=111320*Math.cos(LAT0*D2R);
const P=(lat,lon)=>[(lon-LON0)*KLON, -(lat-LAT0)*KLAT];
const LL=a=>a.map(p=>P(p[0],p[1]));
const smooth=(a,b,x)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const C=h=>new THREE.Color(h).convertSRGBToLinear();
function catmull(pts,n,closed){const out=[],L=pts.length,g=i=>closed?pts[(i+L)%L]:pts[Math.max(0,Math.min(L-1,i))];const segs=closed?L:L-1;
 for(let i=0;i<segs;i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;
  out.push([0,1].map(j=>0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)));}}
 out.push(closed?pts[0]:pts[L-1]);return out;}
class Poly{constructor(p){this.p=p;this.s=[];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];this.s.push([a[0],a[1],b[0],b[1],Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])]);}}
 dist(x,z){let m=1e9;for(const s of this.s){if(x<s[4]-m||x>s[5]+m||z<s[6]-m||z>s[7]+m)continue;const dx=s[2]-s[0],dz=s[3]-s[1],l=dx*dx+dz*dz;let t=l?((x-s[0])*dx+(z-s[1])*dz)/l:0;t=t<0?0:t>1?1:t;const ex=s[0]+t*dx-x,ez=s[1]+t*dz-z,d=Math.sqrt(ex*ex+ez*ez);if(d<m)m=d;}return m;}
 tangent(x,z){let m=1e9,k=0;this.s.forEach((s,i)=>{const dx=s[2]-s[0],dz=s[3]-s[1],l=dx*dx+dz*dz;let t=l?((x-s[0])*dx+(z-s[1])*dz)/l:0;t=t<0?0:t>1?1:t;const d=Math.hypot(s[0]+t*dx-x,s[1]+t*dz-z);if(d<m){m=d;k=i;}});
  const s=this.s[k],l=Math.hypot(s[2]-s[0],s[3]-s[1])||1;return[(s[2]-s[0])/l,(s[3]-s[1])/l];}}
function pip(poly,x,z){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>z)!==(b[1]>z))&&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;}
const G=window.GEO||{roads:[],aq:[],urb:[],modern_urban:[]};
const O=window.OSM||null;

/* ---------- Geography ---------- */
const TIBER=O?new Poly(LL(O.tiber)):new Poly(catmull(LL([[42.0600,12.5537],[42.0502,12.5307],[42.0386,12.5154],[42.0216,12.5092],[42.0032,12.5127],[41.9974,12.5051],[41.9899,12.4997],[41.9752,12.4929],[41.9589,12.4943],[41.9442,12.4922],[41.9395,12.4870],
 [41.9362,12.4800],[41.9356,12.4725],[41.9355,12.4675],[41.9345,12.4628],[41.9312,12.4610],[41.9265,12.4632],[41.9215,12.4676],[41.9150,12.4705],[41.9080,12.4735],[41.9035,12.4715],[41.9012,12.4668],[41.9000,12.4648],[41.8965,12.4660],
 [41.8935,12.4695],[41.8912,12.4760],[41.8895,12.4795],[41.8865,12.4793],[41.8830,12.4775],[41.8795,12.4745],[41.8760,12.4712],[41.8700,12.4695],[41.8655,12.4683],[41.8570,12.4668],[41.8489,12.4650],[41.8410,12.4626],[41.8361,12.4595],
 [41.8336,12.4461],[41.8344,12.4303],[41.8319,12.4172],[41.8267,12.4153],[41.8189,12.4163],[41.8108,12.4159],[41.8045,12.4103],[41.8032,12.4038],[41.8065,12.3635],[41.8092,12.3505],[41.8077,12.3394],[41.7971,12.3285],[41.7900,12.3100]]),3));
const ANIENE=O?new Poly(LL(O.aniene)):new Poly(catmull(LL([[41.9300,12.6700],[41.9270,12.6400],[41.9285,12.6200],[41.9300,12.6000],[41.9320,12.5850],[41.9285,12.5700],[41.9275,12.5590],[41.9302,12.5460],[41.9335,12.5330],[41.9366,12.5228],
 [41.9390,12.5130],[41.9405,12.5050],[41.9415,12.4980],[41.9406,12.4920],[41.9396,12.4876]]),4));
const GRA_LL=[[41.9118,12.6306],[41.9225,12.6232],[41.9257,12.6204],[41.9427,12.6031],[41.9610,12.5880],[41.9787,12.5714],[41.9900,12.5600],[41.9969,12.5482],[42.0011,12.5404],[42.0037,12.5321],[42.0047,12.5234],[42.0040,12.5145],
 [42.0010,12.4960],[41.9951,12.4773],[41.9850,12.4480],[41.9737,12.4210],[41.9690,12.4112],[41.9635,12.4017],[41.9569,12.3955],[41.9485,12.3923],[41.9394,12.3912],[41.9250,12.3915],[41.9113,12.3917],[41.8979,12.3906],[41.8650,12.3830],
 [41.8420,12.3780],[41.8280,12.3755],[41.8150,12.3860],[41.8045,12.4060],[41.7970,12.4300],[41.7920,12.4550],[41.7915,12.4800],[41.7960,12.5080],[41.8040,12.5350],[41.8150,12.5600],[41.8300,12.5830],[41.8490,12.6030],[41.8700,12.6180],[41.8900,12.6280]];
const GRA=O?LL(O.graRing.concat([O.graRing[0]])):catmull(LL(GRA_LL),5,true);
const GRAPOLY=GRA.slice(0,-1);

const HILLS=[
 {n:'Campidoglio',lat:41.8928,lon:12.4823,A:32,rx:105,rz:165,rot:0},{n:'Palatino',lat:41.8890,lon:12.4875,A:32,rx:190,rz:150,rot:-24},
 {n:'Aventino',lat:41.8832,lon:12.4818,A:32,rx:280,rz:230,rot:0},{n:'Celio',lat:41.8865,lon:12.4965,A:28,rx:380,rz:180,rot:-10},
 {n:'Oppio',lat:41.8935,lon:12.4950,A:30,rx:220,rz:170,rot:0,nolabel:true},{n:'Esquilino',lat:41.8975,lon:12.4990,A:33,rx:300,rz:200,rot:0},
 {n:'Viminale',lat:41.8995,lon:12.4935,A:30,rx:280,rz:110,rot:40},{n:'Quirinale',lat:41.9000,lon:12.4880,A:34,rx:420,rz:140,rot:35},
 {n:'Pincio',lat:41.9105,lon:12.4815,A:36,rx:380,rz:300,rot:0},{n:'Gianicolo',lat:41.8890,lon:12.4625,A:60,rx:260,rz:900,rot:-10},
 {n:'Vaticano',lat:41.9035,lon:12.4515,A:45,rx:450,rz:450,rot:0},
 {n:'Monte Mario',lat:41.9265,lon:12.4470,A:118,rx:420,rz:1500,rot:8},{n:'Balduina',lat:41.9150,lon:12.4400,A:82,rx:700,rz:700,rot:0,nolabel:true},
 {n:'Monteverde',lat:41.8770,lon:12.4560,A:55,rx:500,rz:900,rot:0,nolabel:true},{n:'Parioli',lat:41.9235,lon:12.4890,A:48,rx:650,rz:330,rot:25},
 {n:'Monte Antenne',lat:41.9368,lon:12.4985,A:40,rx:280,rz:220,rot:0},{n:'Monte Sacro',lat:41.9368,lon:12.5385,A:26,rx:260,rz:230,rot:0},
 {n:'Colle di Fidenae',lat:41.9724,lon:12.5121,A:58,rx:350,rz:480,rot:0,nolabel:true},{n:'Colli Portuensi',lat:41.8600,lon:12.4400,A:55,rx:700,rz:800,rot:0,nolabel:true}
].map(h=>{const[x,z]=P(h.lat,h.lon);return Object.assign(h,{x,z,c:Math.cos(h.rot*D2R),s:Math.sin(h.rot*D2R)});});
function fbm(x,z){return 7*Math.sin(x*0.00042+1.1)*Math.cos(z*0.00037-0.4)+4*Math.sin(x*0.0011-z*0.0009+2.3)+2.5*Math.cos(x*0.0023+z*0.0019)+1.2*Math.sin(x*0.0051-1.7)*Math.sin(z*0.0047+0.6);}
function baseH(x,z,dT,dA){let h=0;for(const k of HILLS){const dx=x-k.x,dz=z-k.z;const u=(dx*k.c-dz*k.s)/k.rx,v=(dx*k.s+dz*k.c)/k.rz;const q=u*u+v*v;if(q<9){const y=k.A*Math.exp(-Math.pow(q,1.6));if(y>h)h=y;}}
 const r=Math.hypot(x-100,z-150),w=smooth(2300,5200,r);
 h+=(22*smooth(900,2300,x)+1.5*Math.sin(x*0.0031+1.3)*Math.cos(z*0.0027))*(1-w);
 const plat=(34+fbm(x,z)+0.0024*Math.max(0,0.6*x+0.8*z)+0.0028*Math.max(0,-0.7*x-0.7*z))*w;if(plat>h)h=plat;
 const fw=60+590*smooth(-3500,-6000,z)+320*smooth(2500,4500,z);
 const vT=lerp(1,smooth(fw,fw+320,dT),w),vA=smooth(110,360,dA);return h*Math.min(vT,vA);}
const DM=window.DEM?Object.assign({},window.DEM,{a:Int16Array.from(window.DEM.v.split(','),Number)}):null;
function dem(x,z){const lat=LAT0-z/KLAT,lon=LON0+x/KLON;let r=(DM.lat1-lat)/DM.dlat,c=(lon-DM.lon0)/DM.dlon;r=Math.max(0,Math.min(DM.rows-1.001,r));c=Math.max(0,Math.min(DM.cols-1.001,c));
 const r0=r|0,c0=c|0,fr=r-r0,fc=c-c0,W1=DM.cols,a=DM.a;return(a[r0*W1+c0]*(1-fc)+a[r0*W1+c0+1]*fc)*(1-fr)+(a[(r0+1)*W1+c0]*(1-fc)+a[(r0+1)*W1+c0+1]*fc)*fr;}
function v1H(x,z){let h=0;for(let i=0;i<11;i++){const k=HILLS[i],dx=x-k.x,dz=z-k.z;const u=(dx*k.c-dz*k.s)/k.rx,v=(dx*k.s+dz*k.c)/k.rz;const q=u*u+v*v;if(q<9){const y=k.A*Math.exp(-Math.pow(q,1.6));if(y>h)h=y;}}
 return h+22*smooth(900,2300,x)+1.5*Math.sin(x*0.0031+1.3)*Math.cos(z*0.0027);}
function H(x,z){const dT=TIBER.dist(x,z),dA=ANIENE.dist(x,z);H.dT=dT;H.dA=dA;
 if(!DM){const b=baseH(x,z,dT,dA);const t=Math.min(smooth(45,130,dT),smooth(14,45,dA));return -6*(1-t)+(b+6)*t;}
 const r=Math.hypot(x-100,z-150),w=smooth(2000,4300,r);const base=lerp(v1H(x,z)+6,Math.max(dem(x,z)-12,-3),w);
 return base-8*(1-smooth(40,120,dT))-5*(1-smooth(12,40,dA));}

/* terrain grid (denser at the centre) and exact mesh-height lookup */
const TG={N:380,S:DM?18000:32000,cx:1300,cz:-500,a:DM?0.3:0.19};
const tmap=u=>TG.S*(TG.a*u+(1-TG.a)*u*u*u);
const GX=new Float64Array(TG.N+1),GZ=new Float64Array(TG.N+1);for(let i=0;i<=TG.N;i++){const u=-1+2*i/TG.N;GX[i]=TG.cx+tmap(u);GZ[i]=TG.cz+tmap(u);}
const GH=new Float32Array((TG.N+1)*(TG.N+1));
function bs(arr,v){let lo=0,hi=arr.length-2;if(v<=arr[0])return 0;if(v>=arr[hi+1])return hi;while(lo<hi){const m=(lo+hi+1)>>1;if(arr[m]<=v)lo=m;else hi=m-1;}return lo;}
function TH(x,z){const i=bs(GX,x),j=bs(GZ,z),N1=TG.N+1;let fx=(x-GX[i])/(GX[i+1]-GX[i]),fz=(z-GZ[j])/(GZ[j+1]-GZ[j]);fx=fx<0?0:fx>1?1:fx;fz=fz<0?0:fz>1?1:fz;
 const h00=GH[j*N1+i],h10=GH[j*N1+i+1],h01=GH[(j+1)*N1+i],h11=GH[(j+1)*N1+i+1];
 return fx+fz<=1?h00+fx*(h10-h00)+fz*(h01-h00):h11+(1-fx)*(h01-h11)+(1-fz)*(h10-h11);}
function minH(x,z,r){let m=TH(x,z);if(r>0)for(let i=0;i<8;i++){const a=i*PI/4;const h=TH(x+Math.cos(a)*r,z+Math.sin(a)*r);if(h<m)m=h;}return m;}

/* ancient city outline (Aurelian walls + river) */
const WALL_E=LL([[41.9111,12.4764],[41.9125,12.4800],[41.9098,12.4855],[41.9086,12.4883],[41.9095,12.4935],[41.9098,12.4980],[41.9083,12.5045],[41.9082,12.5075],
 [41.9035,12.5095],[41.8990,12.5117],[41.8950,12.5140],[41.8914,12.5153],[41.8880,12.5130],[41.8848,12.5078],[41.8805,12.4975],[41.8780,12.5005],
 [41.8765,12.5023],[41.8737,12.5011],[41.8726,12.4935],[41.8745,12.4870],[41.8757,12.4812],[41.8742,12.4760],[41.8738,12.4718]]);
const EAST_CLOSE=LL([[41.8795,12.4752],[41.8830,12.4782],[41.8865,12.4800],[41.8895,12.4802],[41.8912,12.4765],[41.8935,12.4700],[41.8965,12.4665],[41.9000,12.4655],[41.9012,12.4675],[41.9035,12.4722],[41.9080,12.4742]]);
const WALL_T=LL([[41.8938,12.4688],[41.8920,12.4672],[41.8844,12.4628],[41.8815,12.4680],[41.8818,12.4718],[41.8795,12.4738]]);
const TRAS_CLOSE=LL([[41.8830,12.4768],[41.8862,12.4786],[41.8893,12.4788],[41.8910,12.4752],[41.8930,12.4695]]);
const EASTPOLY=WALL_E.concat(EAST_CLOSE),TRASPOLY=WALL_T.concat(TRAS_CLOSE);
const inCity=(x,z)=>pip(EASTPOLY,x,z)||pip(TRASPOLY,x,z);
const MODPOLY=LL(G.modern_urban||[]);
const PARKS=[[41.9129,12.4856,650,520],[41.9310,12.4990,620,520],[41.8860,12.4480,800,650],[41.9140,12.5110,180,150],[41.8600,12.5200,900,1400],[41.8350,12.5450,900,1300],[41.8150,12.5650,800,1100],
 [41.8530,12.5570,600,450],[41.9550,12.4300,1000,1100],[41.9280,12.4470,380,1100],[41.9050,12.4300,420,380],[41.9300,12.4740,260,220],[41.9360,12.5550,700,380],[41.9800,12.5250,550,450],
 [41.9500,12.4800,700,1400],[41.8400,12.4000,900,800],[41.8720,12.5680,450,380],[41.9530,12.4990,420,600],[41.9030,12.5230,380,300],[41.9950,12.4900,600,700],[41.9880,12.4450,1500,900],
 [41.8895,12.4880,560,480],[41.8791,12.4925,260,260],[41.8330,12.4670,300,220],[41.8660,12.4660,200,700],[41.9700,12.4950,500,1300],[41.9290,12.4600,260,400]].map(p=>{const[x,z]=P(p[0],p[1]);return[x,z,p[2],p[3]];});
const XD=window.X||null;
function decE(s){const v=s.split(','),o=[];let a=0,b=0;for(let i=0;i+1<v.length;i+=2){a+=+v[i];b+=+v[i+1];o.push([a/1e5,b/1e5]);}return o;}
const MK={lat0:42.03,lat1:41.77,lon0:12.35,lon1:12.65,N:1024};let mU=null,mG=null,mR=null,mW=null;
function mpx(x,z){const lat=LAT0-z/KLAT,lon=LON0+x/KLON;return[(lon-MK.lon0)/(MK.lon1-MK.lon0)*MK.N,(MK.lat0-lat)/(MK.lat0-MK.lat1)*MK.N];}
function mAt(a,x,z){if(!a)return 0;const[px,py]=mpx(x,z);const i=px|0,j=py|0;if(i<0||j<0||i>=MK.N||j>=MK.N)return 0;return a[j*MK.N+i];}
function buildMasks(){if(!XD)return;const N=MK.N,mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.strokeStyle='#fff';x.lineCap='round';x.lineJoin='round';return x;};
 const cU=mk(),cG=mk(),cR=mk(),cW=mk();const toPx=p=>[(p[1]-MK.lon0)/(MK.lon1-MK.lon0)*N,(MK.lat0-p[0])/(MK.lat0-MK.lat1)*N];
 const poly=(ctx,pts)=>{ctx.beginPath();pts.forEach((p,i)=>{const q=toPx(p);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});ctx.closePath();ctx.fill();};
 const line=(ctx,pts,w)=>{ctx.lineWidth=w;ctx.beginPath();pts.forEach((p,i)=>{const q=toPx(p);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});ctx.stroke();};
 XD.lu.split('\n').forEach(l=>{const f=l.split('|');if(f.length<4)return;const pts=decE(f[3]);if(f[0]==='U'||f[0]==='C')poly(cU,pts);else if(f[0]==='G'||f[0]==='A')poly(cG,pts);else if(f[0]==='W')poly(cW,pts);else if(f[0]==='L')line(cR,pts,0.7);});
 XD.st.split('\n').forEach(l=>{const f=l.split('|');if(f.length<3)return;line(cR,decE(f[2]),f[1]<=2?0.9:0.55);});
 if(O){[O.mw,O.trunk,O.primary,O.gra].forEach(arr=>arr.forEach(pts=>line(cR,pts,1)));}
 const rd=ctx=>{const d=ctx.getImageData(0,0,N,N).data,a=new Uint8Array(N*N);for(let i=0;i<N*N;i++)a[i]=d[i*4+3];return a;};mU=rd(cU);mG=rd(cG);mR=rd(cR);mW=rd(cW);}
const inPark=(x,z)=>{if(mG)return mAt(mG,x,z)>127||mAt(mW,x,z)>127;for(const p of PARKS){const u=(x-p[0])/p[2],v=(z-p[1])/p[3];if(u*u+v*v<1)return true;}return false;};
const ZONES=[[41.868,12.452,41.916,12.522],[41.955,12.515,41.992,12.575],[41.925,12.515,41.955,12.565],[41.818,12.450,41.848,12.490]];
const inZone=(x,z)=>{if(!XD)return false;const lat=LAT0-z/KLAT,lon=LON0+x/KLON;return ZONES.some(q=>lat>q[0]&&lat<q[2]&&lon>q[1]&&lon<q[3]);};

/* ---------- Renderer & scene ---------- */
const canvas=$('#c'),app=$('#app');
const small=Math.min(window.innerWidth,window.innerHeight)<700;
const leggero=small||(window.matchMedia&&matchMedia('(pointer:coarse)').matches);   /* telefoni e tavolette */
const calmo=window.matchMedia?matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
const DPRMAX=Math.min(window.devicePixelRatio||1,leggero?1.75:2);let dpr=DPRMAX;renderer.setPixelRatio(dpr);
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setScissorTest(true);
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xcfdad9,6000,40000);
const camera=new THREE.PerspectiveCamera(45,1,2,200000);
const HOME={pos:new THREE.Vector3(1500,2300,3300),tgt:new THREE.Vector3(-150,0,-150)};
const WIDE={pos:new THREE.Vector3(3000,13500,17500),tgt:new THREE.Vector3(1200,0,-800)};
camera.position.copy(HOME.pos);
const controls=new THREE.OrbitControls(camera,canvas);
controls.target.copy(HOME.tgt);controls.enableDamping=!calmo.matches;controls.dampingFactor=0.08;controls.screenSpacePanning=false;
controls.minDistance=35;controls.maxDistance=42000;controls.maxPolarAngle=1.45;controls.zoomSpeed=1.15;
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;
/* un sole per ogni epoca (i livelli di three.js valgono anche per le luci): le ombre si ricalcolano solo quando la vista si sposta */
const ombraPx=leggero?2048:4096;const sunM=sun.clone();const SOLI=[sun,sunM];
SOLI.forEach((l,i)=>{l.castShadow=true;l.shadow.mapSize.set(ombraPx,ombraPx);l.shadow.bias=-0.0006;l.shadow.normalBias=1.2;l.shadow.autoUpdate=false;l.layers.mask=i?4:2;scene.add(l);scene.add(l.target);l.userData={S:0,t:new THREE.Vector3(1e9,0,0),n:0,sporca:true};});
const ombreSporche=()=>SOLI.forEach(l=>l.userData.sporca=true);
let sporco=5,uiSporca=true;const ridisegna=n=>{sporco=Math.max(sporco,n||2);};
const SUNDIR=new THREE.Vector3(-0.55,0.7,0.45).normalize();
const skyGeo=new THREE.SphereGeometry(1,32,16);const skyCol=new Float32Array(skyGeo.attributes.position.count*3);skyGeo.setAttribute('color',new THREE.BufferAttribute(skyCol,3));
const sky=new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,depthWrite:false,fog:false}));sky.scale.setScalar(150000);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
function paintSky(top,hor){const p=skyGeo.attributes.position,a=C(top),b=C(hor),c=new THREE.Color();for(let i=0;i<p.count;i++){const y=p.getY(i);c.copy(b).lerp(a,Math.pow(Math.max(0,y),0.6));skyCol[i*3]=c.r;skyCol[i*3+1]=c.g;skyCol[i*3+2]=c.b;}skyGeo.attributes.color.needsUpdate=true;}

/* layers: bit0 common, bit1 ancient, bit2 modern */
const MA=2,MM=4,MB=6;
const setMask=(o,m)=>o.traverse(c=>{c.layers.mask=m;});

/* ---------- Procedural textures ---------- */
const R0=rng(7);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});draw(x,w,h);const t=new THREE.CanvasTexture(c);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
function grain(x,w,h,amt){const img=x.getImageData(0,0,w,h),d=img.data;for(let i=0;i<d.length;i+=4){const n=(R0()-0.5)*amt;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}x.putImageData(img,0,0);}
const TEX={
 brick:canvasTex(256,256,(x,w,h)=>{x.fillStyle='#c9b8a0';x.fillRect(0,0,w,h);for(let r=0;r<h/8;r++){const off=(r%2)*16;for(let cx=-off;cx<w;cx+=32){const v=R0();
   x.fillStyle=`rgb(${176+v*45|0},${92+v*32|0},${62+v*22|0})`;x.fillRect(cx+1,r*8+1,30,6);}}
   x.fillStyle='rgba(110,55,35,.35)';for(let y=0;y<h;y+=128)x.fillRect(0,y,w,7);x.fillStyle='rgba(40,25,20,.5)';for(let i=0;i<6;i++)x.fillRect(R0()*w|0,R0()*h|0,5,5);grain(x,w,h,16);}),
 blocks:canvasTex(256,256,(x,w,h)=>{x.fillStyle='#d8ccb1';x.fillRect(0,0,w,h);for(let r=0;r<8;r++){const off=(r%2)*32;for(let cx=-off;cx<w;cx+=64){const v=R0()*18-9;
   x.fillStyle=`rgb(${218+v|0},${206+v|0},${178+v|0})`;x.fillRect(cx+1,r*32+1,62,30);}}for(let i=0;i<500;i++){x.fillStyle=`rgba(120,105,80,${R0()*.35})`;x.fillRect(R0()*w,R0()*h,1+R0()*2,1);}grain(x,w,h,10);}),
 marble:canvasTex(256,256,(x,w,h)=>{x.fillStyle='#efeae0';x.fillRect(0,0,w,h);x.strokeStyle='rgba(150,140,125,.18)';for(let i=0;i<7;i++){x.beginPath();x.moveTo(R0()*w,0);x.bezierCurveTo(R0()*w,h*.3,R0()*w,h*.6,R0()*w,h);x.lineWidth=0.6+R0();x.stroke();}
   x.fillStyle='rgba(160,150,130,.35)';for(let y=0;y<h;y+=43)x.fillRect(0,y,w,1);grain(x,w,h,6);}),
 tile:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#b25c3c';x.fillRect(0,0,w,h);for(let cx=0;cx<w;cx+=16){const g=x.createLinearGradient(cx,0,cx+16,0);g.addColorStop(0,'rgba(60,20,10,.35)');g.addColorStop(.5,'rgba(255,200,160,.18)');g.addColorStop(1,'rgba(60,20,10,.35)');x.fillStyle=g;x.fillRect(cx,0,16,h);}
   for(let y=0;y<h;y+=22){x.fillStyle='rgba(50,15,5,.35)';x.fillRect(0,y,w,2);}for(let i=0;i<60;i++){x.fillStyle=`rgba(${R0()<.5?90:210},${R0()<.5?60:120},40,.15)`;x.fillRect(R0()*w,R0()*h,8,10);}grain(x,w,h,14);}),
 pave:canvasTex(256,256,(x,w,h)=>{x.fillStyle='#8f8676';x.fillRect(0,0,w,h);let y=0;while(y<h){const rh=24+R0()*28;let cx=0;while(cx<w){const rw=30+R0()*50,v=R0()*22-11;x.fillStyle=`rgb(${205+v|0},${196+v|0},${175+v|0})`;x.fillRect(cx+1.5,y+1.5,rw-3,rh-3);cx+=rw;}y+=rh;}grain(x,w,h,10);}),
 plaster:canvasTex(256,256,(x,w,h)=>{x.fillStyle='#e8dcc6';x.fillRect(0,0,w,h);for(let i=0;i<40;i++){const r=10+R0()*40;x.fillStyle=`rgba(${R0()<.5?150:250},${R0()<.5?130:235},110,.06)`;x.beginPath();x.arc(R0()*w,R0()*h,r,0,7);x.fill();}grain(x,w,h,10);}),
 insula:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#f3eadb';x.fillRect(0,0,w,h);for(let f=0;f<2;f++){const y0=f*64;x.fillStyle='rgba(120,90,60,.25)';x.fillRect(0,y0+61,w,3);
   for(const wx of[14,78]){x.fillStyle='#3a2e27';x.fillRect(wx,y0+16,20,26);x.fillStyle='rgba(120,70,40,.55)';x.fillRect(wx-5,y0+16,5,26);x.fillRect(wx+20,y0+16,5,26);}}grain(x,w,h,12);}),
 modern:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#ece8e0';x.fillRect(0,0,w,h);for(let f=0;f<2;f++){const y0=f*64;x.fillStyle='rgba(90,90,90,.28)';x.fillRect(0,y0+58,w,6);
   for(const wx of[8,50,92]){x.fillStyle='#56626d';x.fillRect(wx,y0+14,28,30);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(wx,y0+14,28,4);}}grain(x,w,h,8);}),
 sand:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#d7c08c';x.fillRect(0,0,w,h);grain(x,w,h,26);})
};
const matCache=new Map();
function wuv(tex,size,color,defs){const m=new THREE.MeshLambertMaterial({color:C(color==null?0xffffff:color),map:tex});m.userData.size=size;m.defines=Object.assign({},defs||{});
 const roof=(defs&&defs.ROOFPLAIN)?C(defs.roof||0x8d8a84):new THREE.Color();
 m.onBeforeCompile=sh=>{sh.uniforms.uTS={value:size};sh.uniforms.uRoof={value:roof};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;varying vec3 vRel;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 wpA=vec4(transformed,1.0);vec4 oA=vec4(0.0,0.0,0.0,1.0);vec3 nA=objectNormal;
#ifdef USE_INSTANCING
wpA=instanceMatrix*wpA;oA=instanceMatrix*oA;nA=mat3(instanceMatrix)*nA;
#endif
wpA=modelMatrix*wpA;oA=modelMatrix*oA;vWP=wpA.xyz;vRel=wpA.xyz-oA.xyz;vWN=mat3(modelMatrix)*nA;`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vWN;varying vec3 vRel;uniform float uTS;uniform vec3 uRoof;')
   .replace('#include <map_fragment>',`vec3 nW=normalize(vWN);vec2 uvW;
if(abs(nW.y)>0.6){uvW=vWP.xz;}else{
#ifdef CURVED
uvW=vec2(atan(vRel.z,vRel.x)*length(vRel.xz),vWP.y);
#else
vec2 tg=normalize(vec2(-nW.z,nW.x));uvW=vec2(dot(vRel.xz,tg),vWP.y);
#endif
}
vec4 texelColor=mapTexelToLinear(texture2D(map,uvW/uTS));
#ifdef ROOFPLAIN
if(nW.y>0.6)texelColor=vec4(uRoof,1.0);
#endif
diffuseColor*=texelColor;`);};
 m.customProgramCacheKey=()=>'wuv'+JSON.stringify(m.defines);return m;}
function curved(m){if(m&&m.userData&&m.userData.wd)return curvedW(m);if(!m.userData||!m.userData.size)return m;if(matCache.has(m))return matCache.get(m);const c=wuv(m.map,m.userData.size,null,Object.assign({},m.defines,{CURVED:''}));c.color.copy(m.color);matCache.set(m,c);return c;}
const lam=h=>new THREE.MeshLambertMaterial({color:C(h)});
const M={marble:wuv(TEX.marble,6),trav:wuv(TEX.blocks,4.8),brick:wuv(TEX.brick,2.4),brickD:wuv(TEX.brick,2.4,0xc9b3a8),tile:wuv(TEX.tile,3),
 pave:wuv(TEX.pave,6),sand:wuv(TEX.sand,8),green:lam(0x6f8a48),stone:wuv(TEX.blocks,4.8,0xc6c0b4),plaster:wuv(TEX.plaster,5),tufa:wuv(TEX.blocks,3.6,0xa39a86),
 bronze:new THREE.MeshPhongMaterial({color:C(0x9c8246),shininess:40,specular:C(0x6b5a30)}),shard:wuv(TEX.plaster,6,0xc07a5c),cypress:lam(0x2f4a2c),
 wall:wuv(TEX.brick,2.4,0xe0c0b0),
 water:new THREE.MeshPhongMaterial({color:C(0x4b7e87),shininess:80,specular:C(0x5a6a6a)}),
 insula:wuv(TEX.insula,6.4),roofI:wuv(TEX.tile,3),modern:wuv(TEX.modern,6,null,{ROOFPLAIN:'',roof:0x8d8a84})};
const ghostMat=new THREE.MeshLambertMaterial({color:C(0xf4f1ea),transparent:true,opacity:0.3,depthWrite:false});

/* ---------- Primitives ---------- */
const geoBox=new THREE.BoxGeometry(1,1,1),geoCyl=new THREE.CylinderGeometry(1,1,1,40),geoCone=new THREE.ConeGeometry(1,1,24),geoHemi=new THREE.SphereGeometry(1,32,14,0,PI*2,0,PI/2);
const geoVault=new THREE.CylinderGeometry(1,1,1,20,1,false,0,PI).rotateZ(PI/2);
const geoCol=new THREE.LatheGeometry([[0,0],[1.3,0],[1.3,0.018],[1.18,0.03],[1.07,0.045],[1,0.055],[0.97,0.45],[0.87,0.89],[0.94,0.905],[1.1,0.93],[1.28,0.96],[1.28,1],[0,1]].map(p=>new THREE.Vector2(p[0],p[1])),12);
function box(g,mat,x,y,z,w,h,d,ry){const m=new THREE.Mesh(geoBox,md(mat));m.scale.set(w,h,d);m.position.set(x,y+h/2,z);if(ry)m.rotation.y=ry;g.add(m);
 if(DETAIL&&!NOWIN&&WINMAT.has(mat)&&h>=9&&Math.min(w,d)>=14)autoWin(g,mat,x,y,z,w,h,d,ry||0);return m;}
let NOWIN=false;const WINMAT=new Set([M.brick,M.brickD]);
function autoWin(g,mat,x,y,z,w,h,d,ry){const L=(g.userData.wins||(g.userData.wins=[])),c=Math.cos(ry),s=Math.sin(ry);const lv=Math.max(1,Math.round(h/7.5)),lh=h/lv;
 for(const [ox,oz,len,a] of [[0,d/2,w,0],[0,-d/2,w,PI],[w/2,0,d,PI/2],[-w/2,0,d,-PI/2]]){const nb=Math.max(1,Math.round(len/9)),Wb=len/nb;
  for(let i=0;i<nb;i++){const t=-len/2+(i+0.5)*Wb,lx=ox+(a===0?t:a===PI?-t:0),lz=oz+(a===PI/2?-t:a===-PI/2?t:0);const nx=Math.sin(a)*0.04,nz=Math.cos(a)*0.04;
   const px=x+(lx+nx)*c+(lz+nz)*s,pz=z-(lx+nx)*s+(lz+nz)*c;for(let k=0;k<lv;k++)L.push([px,y+k*lh,pz,a+ry,Wb/9,lh/7.5,mat]);}}}
function cyl(g,mat,x,y,z,r,h,rz){const m=new THREE.Mesh(geoCyl,curved(md(mat)));m.scale.set(r,h,rz==null?r:rz);m.position.set(x,y+h/2,z);g.add(m);return m;}
function cone(g,mat,x,y,z,r,h,rz){const m=new THREE.Mesh(geoCone,curved(md(mat)));m.scale.set(r,h,rz==null?r:rz);m.position.set(x,y+h/2,z);g.add(m);return m;}
function dome(g,mat,x,y,z,r,hy){const m=new THREE.Mesh(geoHemi,curved(md(mat)));m.scale.set(r,hy==null?r:hy,r);m.position.set(x,y,z);g.add(m);return m;}
function vault(g,mat,x,y,z,L,r,hy,ry){const m=new THREE.Mesh(geoVault,curved(md(mat)));m.scale.set(L,hy,r);m.position.set(x,y,z);if(ry)m.rotation.y=ry;g.add(m);return m;}
function gableGeo(L,W,h){const s=new THREE.Shape();s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(0,h);s.lineTo(-W/2,0);const geo=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false});geo.translate(0,0,-L/2);geo.rotateY(PI/2);return geo;}
function gable(g,mat,x,y,z,L,W,h,ry){const m=new THREE.Mesh(gableGeo(L,W,h),md(mat));m.position.set(x,y,z);if(ry)m.rotation.y=ry;g.add(m);return m;}
function ringGeo(ax,az,bx,bz,h,a0,a1){const s=new THREE.Shape();
 if(a1-a0>=PI*2-1e-6){s.absellipse(0,0,ax,az,0,PI*2,false);const hp=new THREE.Path();hp.absellipse(0,0,bx,bz,0,PI*2,true);s.holes.push(hp);}
 else{s.moveTo(ax*Math.cos(a0),az*Math.sin(a0));s.absellipse(0,0,ax,az,a0,a1,false);s.lineTo(bx*Math.cos(a1),bz*Math.sin(a1));s.absellipse(0,0,bx,bz,a1,a0,true);s.closePath();}
 const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:44});geo.rotateX(-PI/2);return geo;}
function ring(g,mat,x,y,z,ax,az,bx,bz,h,a0,a1){if(a0==null){a0=0;a1=PI*2;}const m=new THREE.Mesh(ringGeo(ax,az,bx,bz,h,a0,a1),curved(md(mat)));m.position.set(x,y,z);g.add(m);
 if(DETAIL&&!NOWIN&&WINMAT.has(mat)&&h>=9&&ax>=12){const L=(g.userData.wins||(g.userData.wins=[])),per=(a1-a0)*(ax+az)/2,nb=Math.max(2,Math.round(per/9)),Wb=per/nb,lv=Math.max(1,Math.round(h/7.5)),lh=h/lv;
  for(let i=0;i<nb;i++){const a=a0+(a1-a0)*(i+0.5)/nb,px=x+(ax+0.04)*Math.cos(a),pz=z-(az+0.04)*Math.sin(a),r=Math.atan2(Math.cos(a)/ax,-Math.sin(a)/az);for(let k=0;k<lv;k++)L.push([px,y+k*lh,pz,r,Wb/9*0.97,lh/7.5,mat]);}}return m;}
function cavea(g,mat,x,y,z,ax,az,bx,bz,h,steps,a0,a1){if(DETAIL)return caveaD(g,mat,x,y,z,ax,az,bx,bz,h,steps,a0,a1);for(let i=0;i<steps;i++){const t0=i/steps,t1=(i+1)/steps;
  ring(g,i%2?mat:M.stone,x,y,z,lerp(ax,bx,t0),lerp(az,bz,t0),lerp(ax,bx,t1),lerp(az,bz,t1),Math.max(0.8,h*(1-t0*0.93)),a0,a1);}}
function col(o,x,y,z,r,h,k){(o.userData.cols||(o.userData.cols=[])).push([x,y,z,r,h,DETAIL?1:0,k==='g'?'g':k==='y'?'y':'m']);}
const texCache={};
function arcadeTex(levels,attic){const key=levels+'_'+attic;if(texCache[key])return texCache[key];
 const w=64,lh=64,ah=attic?34:0,c=document.createElement('canvas');c.width=w;c.height=lh*levels+ah;const x=c.getContext('2d',{willReadFrequently:true});
 x.fillStyle='#d8cbaf';x.fillRect(0,0,w,c.height);
 if(attic){x.fillStyle='#cdbfa2';x.fillRect(0,0,w,ah);x.fillStyle='#e3d8bf';x.fillRect(4,0,6,ah);x.fillRect(54,0,6,ah);x.fillStyle='#4b3e33';x.fillRect(26,12,12,10);x.fillStyle='#b8aa8e';x.fillRect(0,ah-3,w,3);}
 for(let l=0;l<levels;l++){const y0=ah+l*lh;x.fillStyle='#b8aa8e';x.fillRect(0,y0,w,5);x.fillStyle='#e8dec7';x.fillRect(3,y0+5,7,lh-5);x.fillRect(54,y0+5,7,lh-5);
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(10,y0+5,2,lh-5);x.fillStyle='#43372d';x.beginPath();x.moveTo(15,lh+y0);x.lineTo(15,y0+30);x.arc(32,y0+30,17,PI,0);x.lineTo(49,lh+y0);x.closePath();x.fill();
  x.strokeStyle='#bfb192';x.lineWidth=2;x.beginPath();x.arc(32,y0+30,19,PI,0);x.stroke();}
 for(let i=0;i<300;i++){x.fillStyle=`rgba(90,80,60,${Math.random()*.25})`;x.fillRect(Math.random()*w,Math.random()*c.height,1,1);}
 const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;texCache[key]=t;return t;}
function arcadeMat(levels,attic,rep){const t=arcadeTex(levels,attic).clone();t.needsUpdate=true;t.wrapS=THREE.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(rep)),1);return new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide});}
function facade(g,x,y,z,rx,rz,h,bays,levels,attic,t0,tl){if(DETAIL)return facadeD(g,x,y,z,rx,rz,h,bays,levels,attic,t0,tl);if(t0==null){t0=0;tl=PI*2;}const geo=new THREE.CylinderGeometry(1,1,1,Math.max(24,Math.round(bays*1.5)),1,true,t0,tl);
 geo.translate(0,0.5,0);const m=new THREE.Mesh(geo,arcadeMat(levels,attic,bays));m.scale.set(rx,h,rz);m.position.set(x,y,z);g.add(m);return m;}
function facadePlane(g,x,y,z,len,h,ry,levels,attic){if(DETAIL)return facadePlaneD(g,x,y,z,len,h,ry,levels,attic);const geo=new THREE.PlaneGeometry(1,1);geo.translate(0,0.5,0);const m=new THREE.Mesh(geo,arcadeMat(levels,attic,len/7.5));m.scale.set(len,h,1);m.position.set(x,y,z);m.rotation.y=ry||0;g.add(m);return m;}

/* ---------- Composite builders ---------- */
function temple(g,o){if(DETAIL)return templeD(g,o);const t=new THREE.Group();t.position.set(o.x||0,o.y||0,o.z||0);t.rotation.y=o.ry||0;g.add(t);
 const L=o.L,W=o.W,pod=o.pod==null?4:o.pod,ch=o.ch||12,nf=o.nf||6,peri=o.peri!==false;
 box(t,M.trav,0,0,0,L,pod,W);box(t,M.marble,0,pod-0.7,0,L+0.7,0.7,W+0.7);
 const ns=Math.max(3,Math.min(14,Math.round(pod/0.4)));for(let i=0;i<ns;i++)box(t,M.marble,L/2+0.35+i*0.45,0,0,0.45,pod*(1-i/ns),W*0.72);
 const r=Math.max(0.45,Math.min(1.1,W/nf*0.2)),s=(W-2.5*r)/(nf-1),x0=L/2-1.5*r;
 for(let i=0;i<nf;i++){const zc=-W/2+1.25*r+i*s;col(t,x0,pod,zc,r,ch);if(!peri)col(t,x0-s,pod,zc,r,ch);}
 let cx,cl,cw;
 if(peri){for(let x=x0-s;x>-L/2+r;x-=s){col(t,x,pod,-W/2+1.25*r,r,ch);col(t,x,pod,W/2-1.25*r,r,ch);}for(let i=1;i<nf-1;i++)col(t,-x0,pod,-W/2+1.25*r+i*s,r,ch);cl=Math.max(4,L-4*s);cw=Math.max(3,W-2.2*s);cx=-s*0.4;}
 else{cl=L-2.3*s;cw=W-0.4;cx=-L/2+cl/2;}
 box(t,M.plaster,cx,pod,0,cl,ch,cw);box(t,M.marble,0,pod+ch,0,L+0.3,ch*0.14,W+0.3);box(t,M.marble,0,pod+ch*1.14,0,L+1.3,0.55,W+1.3);
 const ry=pod+ch*1.14+0.55,rh=W*0.2;gable(t,M.tile,0,ry,0,L+1.2,W+1.3,rh);gable(t,M.marble,L/2+0.35,ry,0,0.5,W+1.3,rh);gable(t,M.marble,-L/2-0.35,ry,0,0.5,W+1.3,rh);
 box(t,M.bronze,L/2+0.4,ry+rh,0,0.8,1.6,0.8);box(t,M.bronze,-L/2-0.4,ry+rh,0,0.8,1.6,0.8);return t;}
function roundTemple(g,x,z,r,h,y){const t=new THREE.Group();t.position.set(x,y||0,z);g.add(t);cyl(t,M.trav,0,0,0,r+1,2);cyl(t,M.plaster,0,2,0,r*0.7,h);
 const n=Math.max(10,Math.round(r*2.6));for(let i=0;i<n;i++){const a=i/n*PI*2;col(t,Math.cos(a)*r,2,Math.sin(a)*r,0.45,h);}cyl(t,M.marble,0,2+h,0,r+0.3,1);cone(t,M.bronze,0,3+h,0,r+0.6,r*0.5);return t;}
function stoa(g,ax,az,bx,bz,depth,side,h,y){if(DETAIL)return stoaD(g,ax,az,bx,bz,depth,side,h,y);y=y||0;const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz*side,nz=ux*side,ry=Math.atan2(-dz,dx);
 const n=Math.max(2,Math.round(L/4.5));for(let i=0;i<=n;i++){const t=i/n;col(g,ax+dx*t,y,az+dz*t,0.5,h);}
 const mx=(ax+bx)/2,mz=(az+bz)/2;box(g,M.marble,mx,y+h,mz,L+1,1,1.4,ry);box(g,M.plaster,mx+nx*depth/2,y+h+0.2,mz+nz*depth/2,L,0.8,depth+1,ry);
 gable(g,M.tile,mx+nx*depth/2,y+h+1,mz+nz*depth/2,L,depth+1.5,1.6,ry);box(g,M.plaster,mx+nx*depth,y,mz+nz*depth,L,h+1,1.2,ry);}
function stoaRect(g,x,z,W,D,depth,h,skip,y){skip=skip||{};const a=W/2,b=D/2;
 if(!skip.n)stoa(g,x-a,z-b,x+a,z-b,depth,-1,h,y);if(!skip.s)stoa(g,x+a,z+b,x-a,z+b,depth,-1,h,y);
 if(!skip.w)stoa(g,x-a,z+b,x-a,z-b,depth,-1,h,y);if(!skip.e)stoa(g,x+a,z-b,x+a,z+b,depth,-1,h,y);}
function basilica(g,x,z,L,W,h,ry){if(DETAIL)return basilicaD(g,x,z,L,W,h,ry);const t=new THREE.Group();t.position.set(x,0,z);t.rotation.y=ry||0;g.add(t);
 box(t,M.trav,0,0,0,L,h*0.62,W);box(t,M.plaster,0,0,0,L*0.92,h,W*0.46);gable(t,M.tile,0,h,0,L*0.92,W*0.46,W*0.1);
 gable(t,M.tile,0,h*0.62,W*0.38,L,W*0.24,1.6);gable(t,M.tile,0,h*0.62,-W*0.38,L,W*0.24,1.6);
 const n=Math.round(L/6);for(let i=0;i<=n;i++){col(t,-L/2+L*i/n,0,W/2+1,0.7,h*0.55);}return t;}
function arch(g,x,z,ry,W,Ht,D,y,mat){if(DETAIL)return archD(g,x,z,ry,W,Ht,D,y,mat);const t=new THREE.Group();t.position.set(x,y||0,z);t.rotation.y=ry||0;g.add(t);mat=mat||M.marble;
 const u=W/26;const segs=[[-13,-10.5,0],[-10.5,-7.1,7.4],[-7.1,-3.25,0],[-3.25,3.25,11.5],[3.25,7.1,0],[7.1,10.5,7.4],[10.5,13,0]];
 const bodyH=Ht*0.72;for(const s of segs){const a=s[0]*u,b=s[1]*u,o=s[2]*u*(bodyH/15);box(t,mat,(a+b)/2,o,0,b-a,bodyH-o,D);}
 for(const cx of[-8.8,-5.2,5.2,8.8])col(t,cx*u,0,D/2+0.8,0.55*u,bodyH*0.95);
 box(t,mat,0,bodyH,0,W+0.4,0.8,D+0.4);box(t,mat,0,bodyH+0.8,0,W,Ht-bodyH-0.8,D);box(t,M.bronze,0,Ht,0,W*0.25,Ht*0.12,D*0.5);return t;}
function baths(g,o){if(DETAIL)return bathsD(g,o);return bathsS(g,o);}
function bathsS(g,o){const ew=o.E[0],ed=o.E[1],bw=o.B[0],bd=o.B[1],bh=o.B[2],bx=o.bx||0,t=14;
 box(g,M.green,0,0,0,ew,0.4,ed);
 box(g,M.brick,0,0,-ed/2+t/2,ew,12,t);box(g,M.brick,0,0,ed/2-t/2,ew,12,t);box(g,M.brick,-ew/2+t/2,0,0,t,12,ed);box(g,M.brick,ew/2-t/2,0,0,t,12,ed);
 [[0,-ed/2+t/2,ew],[0,ed/2-t/2,ew]].forEach(a=>gable(g,M.tile,a[0],12,a[1],a[2],t+1,2.5));
 const er=ew*0.14;ring(g,M.brick,0,0,-ed/2,er,er,er-12,er-12,14,0,PI);ring(g,M.brick,0,0,ed/2,er,er,er-12,er-12,14,-PI,0);
 if(o.exedra){ring(g,M.brick,ew/2,0,0,o.exedra,o.exedra,o.exedra-12,o.exedra-12,13,-PI/2,PI/2);}
 box(g,M.brick,bx,0,0,bw,bh*0.68,bd);
 box(g,M.brickD,bx,0,0,bw*0.5,bh,bd*0.46);vault(g,M.tile,bx,bh,0,bw*0.5,bd*0.23,bd*0.08);
 for(let i=-1;i<=1;i++)vault(g,M.tile,bx+i*bw*0.16,bh,0,bd*0.46,bw*0.07,bd*0.05,PI/2);
 box(g,M.brickD,bx+bw*0.32,0,0,bw*0.12,bh*0.86,bd*0.32);vault(g,M.tile,bx+bw*0.32,bh*0.86,0,bw*0.12,bd*0.16,bd*0.05);
 [[-0.3,0.28],[-0.3,-0.28],[0.3,0.28],[0.3,-0.28]].forEach(a=>box(g,M.sand,bx+bw*a[0],bh*0.68,bd*a[1],bw*0.2,0.3,bd*0.3));
 box(g,M.marble,bx-bw/2-14,0,0,28,1.5,bd*0.62);box(g,M.water,bx-bw/2-14,1.5,0,25,0.25,bd*0.58);
 cyl(g,M.brick,bx+bw/2,0,0,o.cr,bh*1.08);dome(g,M.tile,bx+bw/2,bh*1.08,0,o.cr,o.cr*0.55);}
function theatre(g,o){const R=o.R,h=o.h;facade(g,0,0,0,R,R,h,R*PI/7.5,o.levels||2,o.attic,0,PI);
 cavea(g,M.trav,0,0,0,R-0.6,R-0.6,R*0.3,R*0.3,h-2,12,-PI/2,PI/2);ring(g,M.marble,0,0,0,R*0.3,R*0.3,0.5,0.5,0.8,-PI/2,PI/2);
 box(g,M.marble,-6,0,0,12,1.6,R*1.55);box(g,M.brickD,-15,0,0,6,h*0.92,R*2);box(g,M.brick,-19,0,R*0.85,8,h*0.8,R*0.3);box(g,M.brick,-19,0,-R*0.85,8,h*0.8,R*0.3);
 for(let i=0;i<14;i++){col(g,-11.5,1.6,-R*0.7+i*R*1.4/13,0.6,h*0.35);col(g,-11.5,1.6+h*0.37,-R*0.7+i*R*1.4/13,0.5,h*0.3);}}
function stands(g,x,len,zOut,side,h,steps){if(DETAIL)return standsD(g,x,len,zOut,side,h,steps);for(let i=0;i<steps;i++){box(g,i%2?M.trav:M.stone,x,0,side*(zOut-(i+0.5)*(28/steps)),len,h*(1-i/steps*0.85),28/steps);}}
function bridge(g,len,w,y,nArch){if(DETAIL)return bridgeD(g,len,w,y,nArch);box(g,M.trav,0,y-2.5,0,len,2.5,w);box(g,M.stone,0,y,w/2-0.4,len,1.2,0.8);box(g,M.stone,0,y,-w/2+0.4,len,1.2,0.8);
 for(let i=0;i<=nArch;i++){const x=-len/2+len*i/nArch;box(g,M.trav,x,-30,0,i===0||i===nArch?10:6,y-2.5+30,w+1);}}
function villaBlock(g,w,d,h){box(g,M.plaster,0,0,0,w,h,d);gable(g,M.tile,0,h,0,w+1,d+1,d*0.22);}

/* ================= DETAILED RECONSTRUCTIONS (LOD 0) ================= */
let DETAIL=false;
function hcanvas(w,h,draw){const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=w;a.height=b.height=h;const x=a.getContext('2d',{willReadFrequently:true}),y=b.getContext('2d',{willReadFrequently:true});
 y.fillStyle='#808080';y.fillRect(0,0,w,h);draw(x,y,w,h);return[a,b];}
function toNormal(hc,str){const w=hc.width,h=hc.height,d=hc.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true}),img=x.createImageData(w,h),o=img.data;
 const Hh=(i,j)=>d[((((j%h)+h)%h)*w+(((i%w)+w)%w))*4]/255;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dx=(Hh(i+1,j)-Hh(i-1,j))*str,dy=(Hh(i,j+1)-Hh(i,j-1))*str;const l=Math.hypot(dx,dy,1),k=(j*w+i)*4;
  o[k]=(-dx/l*0.5+0.5)*255;o[k+1]=(dy/l*0.5+0.5)*255;o[k+2]=(1/l*0.5+0.5)*255;o[k+3]=255;}
 x.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
const RD=rng(4242);const rr=(a,b)=>a+(b-a)*RD();
const TD={};
function mkSet(name,size,str,draw,px){px=px||512;const[a,hc]=hcanvas(px,px,draw);const t=new THREE.CanvasTexture(a);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;
 t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());TD[name]={map:t,nor:toNormal(hc,str),size};}
function speck(x,y,w,h,n,cA,hA){for(let i=0;i<n;i++){const px=RD()*w,py=RD()*h,s=0.6+RD()*1.6;x.fillStyle=cA;x.fillRect(px,py,s,s);if(y){y.fillStyle=hA;y.fillRect(px,py,s,s);}}}
mkSet('ashlar',4.8,5,(x,y,w,h)=>{x.fillStyle='#b9ab8e';x.fillRect(0,0,w,h);y.fillStyle='#303030';y.fillRect(0,0,w,h);
 for(let r=0;r<8;r++){const off=(r%2)*64;for(let c=-1;c<5;c++){const bx=c*128+off,by=r*64,v=rr(-12,12);
  x.fillStyle=`rgb(${214+v|0},${202+v|0},${174+v|0})`;x.fillRect(bx+2,by+2,124,60);
  for(let k=0;k<6;k++){x.fillStyle=`rgba(150,130,95,${rr(0.05,0.18)})`;x.fillRect(bx+2,by+2+rr(0,58),124,rr(1,3));}
  const g=y.createLinearGradient(0,by,0,by+64);g.addColorStop(0,'#b8b8b8');g.addColorStop(0.5,'#c8c8c8');g.addColorStop(1,'#b0b0b0');y.fillStyle=g;y.fillRect(bx+2,by+2,124,60);}}
 speck(x,y,w,h,2600,'rgba(110,95,70,.55)','#707070');});
mkSet('marble',6,2.5,(x,y,w,h)=>{x.fillStyle='#ece6da';x.fillRect(0,0,w,h);y.fillStyle='#2a2a2a';y.fillRect(0,0,w,h);
 for(let r=0;r<5;r++){const off=(r%2)*103;for(let c=-1;c<6;c++){const bx=c*205+off,by=r*103,v=rr(-8,8);x.fillStyle=`rgb(${236+v|0},${231+v|0},${220+v|0})`;x.fillRect(bx+1,by+1,203,101);y.fillStyle='#c4c4c4';y.fillRect(bx+1,by+1,203,101);}}
 x.strokeStyle='rgba(140,130,115,.16)';for(let i=0;i<14;i++){x.beginPath();x.moveTo(RD()*w,0);x.bezierCurveTo(RD()*w,h*.3,RD()*w,h*.7,RD()*w,h);x.lineWidth=0.5+RD()*1.4;x.stroke();}speck(x,null,w,h,500,'rgba(160,150,130,.25)');});
mkSet('brick',2.4,6,(x,y,w,h)=>{x.fillStyle='#b9ab96';x.fillRect(0,0,w,h);y.fillStyle='#404040';y.fillRect(0,0,w,h);
 for(let r=0;r<h/10;r++){const off=(r%2)*32;for(let c=-1;c<w/64+1;c++){const v=RD();x.fillStyle=`rgb(${168+v*52|0},${84+v*36|0},${56+v*24|0})`;x.fillRect(c*64+off+1,r*10+1,62,8);
  y.fillStyle=`rgb(${190+v*30|0},${190+v*30|0},${190+v*30|0})`;y.fillRect(c*64+off+1,r*10+1,62,8);}}
 for(let yy=0;yy<h;yy+=256){x.fillStyle='rgba(120,60,40,.35)';x.fillRect(0,yy,w,10);}speck(x,y,w,h,900,'rgba(60,30,20,.35)','#707070');});
mkSet('tile',3,7,(x,y,w,h)=>{x.fillStyle='#9e4f34';x.fillRect(0,0,w,h);y.fillStyle='#303030';y.fillRect(0,0,w,h);
 for(let r=0;r<h/96;r++)for(let c=0;c<w/64;c++){const v=rr(-14,14);x.fillStyle=`rgb(${176+v|0},${92+v*0.6|0},${62+v*0.4|0})`;x.fillRect(c*64+2,r*96,60,94);
  const g=y.createLinearGradient(0,r*96,0,r*96+96);g.addColorStop(0,'#909090');g.addColorStop(1,'#606060');y.fillStyle=g;y.fillRect(c*64,r*96,64,96);}
 for(let c=0;c<w/64;c++){const cx=c*64;const g=y.createLinearGradient(cx-12,0,cx+12,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(0.5,'#ffffff');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(cx-12,0,24,h);
  const g2=x.createLinearGradient(cx-12,0,cx+12,0);g2.addColorStop(0,'rgba(80,30,15,.5)');g2.addColorStop(0.5,'rgba(215,140,100,.55)');g2.addColorStop(1,'rgba(80,30,15,.5)');x.fillStyle=g2;x.fillRect(cx-12,0,24,h);}
 speck(x,null,w,h,600,'rgba(60,40,20,.25)');});
mkSet('stucco',5,1.5,(x,y,w,h)=>{x.fillStyle='#e6dccb';x.fillRect(0,0,w,h);y.fillStyle='#808080';y.fillRect(0,0,w,h);
 for(let i=0;i<120;i++){const r=6+RD()*40,px=RD()*w,py=RD()*h;x.fillStyle=`rgba(${RD()<.5?150:255},${RD()<.5?135:240},110,.05)`;x.beginPath();x.arc(px,py,r,0,7);x.fill();y.fillStyle=`rgba(${RD()<.5?90:170},${RD()<.5?90:170},${RD()<.5?90:170},.12)`;y.beginPath();y.arc(px,py,r,0,7);y.fill();}});
mkSet('pave',6,4,(x,y,w,h)=>{x.fillStyle='#7a7266';x.fillRect(0,0,w,h);y.fillStyle='#303030';y.fillRect(0,0,w,h);let yy=0;
 while(yy<h){const rh=40+RD()*50;let cx=0;while(cx<w){const rw=60+RD()*90,v=rr(-14,14);x.fillStyle=`rgb(${208+v|0},${199+v|0},${178+v|0})`;x.fillRect(cx+2,yy+2,rw-4,rh-4);y.fillStyle='#b8b8b8';y.fillRect(cx+2,yy+2,rw-4,rh-4);cx+=rw;}yy+=rh;}
 speck(x,y,w,h,1500,'rgba(90,80,60,.3)','#909090');});
mkSet('sand',8,1.2,(x,y,w,h)=>{x.fillStyle='#d4bb86';x.fillRect(0,0,w,h);y.fillStyle='#808080';y.fillRect(0,0,w,h);speck(x,y,w,h,9000,'rgba(150,120,70,.35)','#6a6a6a');speck(x,y,w,h,5000,'rgba(250,235,200,.35)','#9a9a9a');});
mkSet('flute',1,1.6,(x,y,w,h)=>{x.fillStyle='#eee8dc';x.fillRect(0,0,w,h);for(let c=0;c<8;c++){const cx=c*w/8;const g=y.createLinearGradient(cx,0,cx+w/8,0);
 g.addColorStop(0,'#ffffff');g.addColorStop(0.12,'#606060');g.addColorStop(0.5,'#303030');g.addColorStop(0.88,'#606060');g.addColorStop(1,'#ffffff');y.fillStyle=g;y.fillRect(cx,0,w/8,h);
 const g2=x.createLinearGradient(cx,0,cx+w/8,0);g2.addColorStop(0,'rgba(255,255,255,.2)');g2.addColorStop(0.5,'rgba(120,110,95,.18)');g2.addColorStop(1,'rgba(255,255,255,.2)');x.fillStyle=g2;x.fillRect(cx,0,w/8,h);}},256);
mkSet('acanthus',1,2.5,(x,y,w,h)=>{x.fillStyle='#eae3d6';x.fillRect(0,0,w,h);y.fillStyle='#606060';y.fillRect(0,0,w,h);
 for(let row=0;row<3;row++)for(let c=0;c<8;c++){const cx=c*w/8+(row%2)*w/16,cy=h-row*h/3.2;y.fillStyle='#e0e0e0';x.fillStyle='rgba(150,140,120,.25)';
  for(const t of[y,x]){t.beginPath();t.moveTo(cx-w/20,cy);t.quadraticCurveTo(cx-w/14,cy-h/4,cx,cy-h/2.4);t.quadraticCurveTo(cx+w/14,cy-h/4,cx+w/20,cy);t.closePath();t.fill();}
  y.fillStyle='#909090';y.fillRect(cx-1,cy-h/2.6,2,h/2.6);}},256);
mkSet('relief',1,6,(x,y,w,h)=>{x.fillStyle='#ebe4d7';x.fillRect(0,0,w,h);y.fillStyle='#707070';y.fillRect(0,0,w,h);
 for(let k=-1;k<=1;k++){y.strokeStyle='#202020';y.lineWidth=10;y.beginPath();y.moveTo(0,k*h);y.lineTo(w,k*h+h);y.stroke();x.strokeStyle='rgba(120,105,85,.55)';x.lineWidth=5;x.beginPath();x.moveTo(0,k*h);x.lineTo(w,k*h+h);x.stroke();}
 for(let i=0;i<260;i++){const px=RD()*w,py=RD()*h,s=4+RD()*9;y.fillStyle=`rgb(${190+RD()*60|0},${190+RD()*60|0},${190+RD()*60|0})`;y.beginPath();y.ellipse(px,py,s*0.45,s,0.2,0,7);y.fill();y.beginPath();y.arc(px,py-s*1.2,s*0.35,0,7);y.fill();
  x.fillStyle='rgba(150,135,110,.18)';x.beginPath();x.ellipse(px+1,py+1,s*0.45,s,0.2,0,7);x.fill();}});
function wD(set,col,rough,metal,defs){const s=TD[set];const m=new THREE.MeshStandardMaterial({color:C(col),map:s.map,normalMap:s.nor,roughness:rough,metalness:metal||0});
 m.userData.wd={set,col,rough,metal:metal||0};m.userData.size=s.size;m.defines=Object.assign({},defs||{});
 m.onBeforeCompile=sh=>{sh.uniforms.uTS={value:s.size};sh.vertexShader='uniform float uTS;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 wpA=vec4(transformed,1.0);vec4 oA=vec4(0.0,0.0,0.0,1.0);vec3 nA=objectNormal;
#ifdef USE_INSTANCING
wpA=instanceMatrix*wpA;oA=instanceMatrix*oA;nA=mat3(instanceMatrix)*nA;
#endif
wpA=modelMatrix*wpA;oA=modelMatrix*oA;vec3 nWd=normalize(mat3(modelMatrix)*nA);vec3 relD=wpA.xyz-oA.xyz;
if(abs(nWd.y)>0.6){vUv=wpA.xz/uTS;}else{
#ifdef CURVED
vUv=vec2(atan(relD.z,relD.x)*length(relD.xz),wpA.y)/uTS;
#else
vec2 tgD=normalize(vec2(-nWd.z,nWd.x));vUv=vec2(dot(relD.xz,tgD),wpA.y)/uTS;
#endif
}`);};
 m.customProgramCacheKey=()=>'wd'+set+JSON.stringify(m.defines);return m;}
function uvMat(set,col,rough,metal,rep){const s=TD[set];const mp=s.map.clone(),nr=s.nor.clone();mp.needsUpdate=nr.needsUpdate=true;mp.repeat.set(rep[0],rep[1]);nr.repeat.set(rep[0],rep[1]);
 return new THREE.MeshStandardMaterial({color:C(col),map:mp,normalMap:nr,roughness:rough,metalness:metal||0});}
const MD={ashlar:wD('ashlar',0xffffff,0.85),stone:wD('ashlar',0xd6d0c4,0.9),tufa:wD('ashlar',0xb0a58e,0.95),marble:wD('marble',0xffffff,0.42),
 brick:wD('brick',0xffffff,0.92),brickD:wD('brick',0xcdb8ad,0.92),tile:wD('tile',0xffffff,0.72),stucco:wD('stucco',0xffffff,0.9),pave:wD('pave',0xffffff,0.8),
 sand:wD('sand',0xffffff,1),granite:wD('marble',0x7f7c7a,0.35),giallo:wD('marble',0xe6c98a,0.4),pavo:wD('marble',0xd9c9cf,0.4),bronzeTile:wD('tile',0xb8954e,0.4,0.55),
 bronze:new THREE.MeshStandardMaterial({color:C(0x8a6b2e),metalness:0.6,roughness:0.4}),gilt:new THREE.MeshStandardMaterial({color:C(0xd4af5a),metalness:0.7,roughness:0.3}),
 dark:new THREE.MeshStandardMaterial({color:C(0x1d1916),roughness:1}),door:new THREE.MeshStandardMaterial({color:C(0x5a4526),metalness:0.6,roughness:0.5}),
 fluteM:uvMat('flute',0xffffff,0.42,0,[3,1]),fluteG:uvMat('flute',0xe6c98a,0.4,0,[3,1]),capM:uvMat('acanthus',0xffffff,0.45,0,[4,1]),relief:uvMat('relief',0xffffff,0.5,0,[1,23]),
 granS:new THREE.MeshStandardMaterial({color:C(0x7a7775),roughness:0.35,map:TD.marble.map})};
{const pm=new THREE.PMREMGenerator(renderer);const es=new THREE.Scene();const eg=new THREE.SphereGeometry(100,32,16);const ec=new Float32Array(eg.attributes.position.count*3);
 for(let i=0;i<eg.attributes.position.count;i++){const yv=eg.attributes.position.getY(i)/100;const c=yv>0?C(0xbfd3e6).lerp(C(0x6e98c4),yv):C(0xb4a88f).lerp(C(0x6b6150),-yv);ec[i*3]=c.r;ec[i*3+1]=c.g;ec[i*3+2]=c.b;}
 eg.setAttribute('color',new THREE.BufferAttribute(ec,3));es.add(new THREE.Mesh(eg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 scene.environment=pm.fromScene(es,0.04).texture;Object.values(MD).forEach(m=>{if(m.isMeshStandardMaterial)m.envMapIntensity=0.55;});}
const MDmap=new Map([[M.marble,MD.marble],[M.trav,MD.ashlar],[M.brick,MD.brick],[M.brickD,MD.brickD],[M.tile,MD.tile],[M.pave,MD.pave],[M.sand,MD.sand],[M.stone,MD.stone],
 [M.plaster,MD.stucco],[M.tufa,MD.tufa],[M.bronze,MD.bronze],[M.wall,MD.brick]]);
const md=m=>DETAIL?(MDmap.get(m)||m):m;
const curvedD=new Map();
function curvedW(m){if(curvedD.has(m))return curvedD.get(m);const w=m.userData.wd;const c=wD(w.set,0xffffff,w.rough,w.metal,{CURVED:''});c.color.copy(m.color);c.side=THREE.DoubleSide;curvedD.set(m,c);return c;}
function mergeGeos(list){let n=0;const L=list.map(g=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.normal)g.computeVertexNormals();
  if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));n+=g.attributes.position.count;return g;});
 const Pp=new Float32Array(n*3),Nn=new Float32Array(n*3),Uu=new Float32Array(n*2);let o=0;L.forEach(g=>{Pp.set(g.attributes.position.array,o*3);Nn.set(g.attributes.normal.array,o*3);Uu.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;});
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(Pp,3));r.setAttribute('normal',new THREE.BufferAttribute(Nn,3));r.setAttribute('uv',new THREE.BufferAttribute(Uu,2));return r;}
const tG=(g,x,y,z,sx,sy,sz)=>{g=g.clone();g.scale(sx||1,sy||1,sz||1);g.translate(x,y,z);return g;};
/* extrude a 2D profile (u outward, v up) along p0->p1 */
function extrudeProfile(g,mat,prof,p0,p1,out){const P0=new THREE.Vector3(...p0),P1=new THREE.Vector3(...p1),Z=P1.clone().sub(P0),L=Z.length();Z.normalize();
 const X=new THREE.Vector3(...out);X.addScaledVector(Z,-X.dot(Z)).normalize();const Y=new THREE.Vector3().crossVectors(Z,X);
 const s=new THREE.Shape();prof.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();
 const geo=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false,curveSegments:4});const m=new THREE.Mesh(geo,mat);const mx=new THREE.Matrix4().makeBasis(X,Y,Z);m.quaternion.setFromRotationMatrix(mx);m.position.copy(P0);g.add(m);return m;}
const ENT=[[0,0],[0.02,0],[0.02,0.12],[0.04,0.12],[0.04,0.24],[0.06,0.24],[0.06,0.36],[0.09,0.38],[0.03,0.40],[0.03,0.68],[0.07,0.70],[0.07,0.75],[0.16,0.77],[0.18,0.84],[0.32,0.86],[0.34,0.95],[0.38,1]];
const CRN=[[0,0],[0.1,0.1],[0.1,0.3],[0.35,0.4],[0.45,0.7],[0.55,1]];
function entab(g,mat,ax,az,bx,bz,y,h,depth,side,ext){ext=ext==null?h*0.4:ext;const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz*side,nz=ux*side;
 const prof=ENT.map(p=>[p[0]*h,p[1]*h]).concat([[-depth,h],[-depth,0]]);
 return extrudeProfile(g,mat,prof,[ax-ux*ext,y,az-uz*ext],[bx+ux*ext,y,bz+uz*ext],[nx,0,nz]);}
function figure(g,mat,x,y,z,s){cone(g,mat,x,y,z,0.28*s,1.25*s);const hd=new THREE.Mesh(new THREE.SphereGeometry(0.13*s,10,8),mat);hd.position.set(x,y+1.4*s,z);g.add(hd);box(g,mat,x,y+0.9*s,z,0.62*s,0.12*s,0.18*s);}
/* detailed columns */
const colGeo={base:new THREE.LatheGeometry([[0,0],[1.45,0],[1.45,0.18],[1.33,0.24],[1.36,0.4],[1.18,0.5],[1.1,0.6],[1.24,0.74],[1.06,0.9],[1,1],[0,1]].map(p=>new THREE.Vector2(p[0],p[1])),20),
 shaft:new THREE.LatheGeometry([[0,0],[1,0],[1,0.02],[0.99,0.33],[0.95,0.66],[0.86,0.985],[0.92,1],[0,1]].map(p=>new THREE.Vector2(p[0],p[1])),24),
 cap:new THREE.LatheGeometry([[0,0],[0.9,0],[0.92,0.08],[1.02,0.42],[1.2,0.72],[1.38,0.9],[1.38,1],[0,1]].map(p=>new THREE.Vector2(p[0],p[1])),16),abacus:geoBox};
function finalizeColsD(o,c){const n=c.length,mk=(geo,mat)=>{const im=new THREE.InstancedMesh(geo,mat,n);o.add(im);return im;};
 const kinds={};c.forEach(a=>{(kinds[a[6]||'m']||(kinds[a[6]||'m']=[])).push(a);});
 for(const k in kinds){const L=kinds[k],N=L.length;const shaftMat=k==='g'?MD.granS:k==='y'?MD.fluteG:MD.fluteM;
  const b=new THREE.InstancedMesh(colGeo.base,curvedW(MD.marble),N),s=new THREE.InstancedMesh(colGeo.shaft,shaftMat,N),cp=new THREE.InstancedMesh(colGeo.cap,MD.capM,N),ab=new THREE.InstancedMesh(geoBox,MD.marble,N);
  const m4=new THREE.Matrix4();L.forEach((a,i)=>{const[x,y,z,r,h]=a;const hb=Math.min(r,h*0.1),hc=Math.min(2.3*r,h*0.16),ha=Math.min(0.3*r,h*0.03),hs=Math.max(0.1,h-hb-hc-ha);
   m4.makeScale(r,hb,r);m4.setPosition(x,y,z);b.setMatrixAt(i,m4);m4.makeScale(r,hs,r);m4.setPosition(x,y+hb,z);s.setMatrixAt(i,m4);
   m4.makeScale(r,hc,r);m4.setPosition(x,y+hb+hs,z);cp.setMatrixAt(i,m4);m4.makeScale(2.9*r,ha,2.9*r);m4.setPosition(x,y+h-ha/2,z);ab.setMatrixAt(i,m4);});
  [b,s,cp,ab].forEach(im=>{im.instanceMatrix.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;o.add(im);});}}
/* arcade bay (frame + void), cached */
const bayCache=new Map();
function bayGeos(W,H,aw,sh,dep,kind,cr){const key=[W,H,aw,sh,dep,kind,cr].map(v=>typeof v==='number'?v.toFixed(2):v).join('|');if(bayCache.has(key))return bayCache.get(key);
 const s=new THREE.Shape(),vo=new THREE.Shape();
 if(kind==='arch'){s.moveTo(-W/2,0);s.lineTo(-aw/2,0);s.lineTo(-aw/2,sh);s.absarc(0,sh,aw/2,PI,0,true);s.lineTo(aw/2,0);s.lineTo(W/2,0);s.lineTo(W/2,H);s.lineTo(-W/2,H);s.closePath();
  vo.moveTo(-aw/2,0);vo.lineTo(aw/2,0);vo.lineTo(aw/2,sh);vo.absarc(0,sh,aw/2,0,PI,false);vo.closePath();}
 else if(kind==='window'){s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(W/2,H);s.lineTo(-W/2,H);s.closePath();const hp=new THREE.Path();const wy=sh,ww=aw,wh=Math.min(H*0.45,aw*1.6);
  hp.moveTo(-ww/2,wy);hp.lineTo(-ww/2,wy+wh-ww/2);hp.absarc(0,wy+wh-ww/2,ww/2,PI,0,true);hp.lineTo(ww/2,wy);hp.closePath();s.holes.push(hp);
  vo.moveTo(-ww/2,wy);vo.lineTo(ww/2,wy);vo.lineTo(ww/2,wy+wh-ww/2);vo.absarc(0,wy+wh-ww/2,ww/2,0,PI,false);vo.closePath();}
 else{s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(W/2,H);s.lineTo(-W/2,H);s.closePath();}
 const fr=new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false,curveSegments:10});fr.translate(0,0,-dep);
 const parts=[fr];const eh=H*0.12;
 parts.push(tG(geoBox,0,H-eh/2,0.35,W,eh,0.7));parts.push(tG(geoBox,0,H-eh*0.15,0.6,W,eh*0.3,1.2));
 if(kind==='arch'){parts.push(tG(geoBox,-aw/2-0.25,sh-0.15,0.12,0.5,0.3,0.25));parts.push(tG(geoBox,aw/2+0.25,sh-0.15,0.12,0.5,0.3,0.25));}
 if(cr>0){const ch=H-eh-0.1;const hc=new THREE.CylinderGeometry(cr,cr*1.05,ch,12,1,false,-PI/2,PI);parts.push(tG(hc,-W/2,ch/2,0));
  parts.push(tG(geoBox,-W/2,ch-cr*1.2,cr*0.5,cr*2.6,cr*1.6,cr*1.3));parts.push(tG(geoBox,-W/2,cr*0.4,cr*0.4,cr*2.6,cr*0.8,cr*1.2));}
 const frame=mergeGeos(parts);const voidG=new THREE.ShapeGeometry(vo,10);voidG.translate(0,0,-dep*0.6);if(kind==='window'){frame.translate(0,0,0.28);voidG.translate(0,0,dep*0.6+0.14);}const r={frame,voidG};bayCache.set(key,r);return r;}
function bayInstances(g,list,W,H,aw,sh,dep,kind,cr,mat){const b=bayGeos(W,H,aw,sh,dep,kind,cr);const n=list.length;if(!n)return;
 const f=new THREE.InstancedMesh(b.frame,mat||MD.ashlar,n),v=new THREE.InstancedMesh(b.voidG,MD.dark,n);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),yA=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),sc=new THREE.Vector3();
 list.forEach((a,i)=>{p.set(a[0],a[1],a[2]);q.setFromAxisAngle(yA,a[3]);sc.set(a[4]||1,a[5]||1,1);m4.compose(p,q,sc);f.setMatrixAt(i,m4);v.setMatrixAt(i,m4);});
 f.castShadow=true;f.receiveShadow=true;g.add(f);g.add(v);}
function facadeD(g,x,y,z,rx,rz,h,bays,levels,attic,t0,tl){if(t0==null){t0=0;tl=PI*2;}bays=Math.max(3,Math.round(bays));
 const S=bays*12,pts=[];for(let i=0;i<=S;i++){const th=t0+tl*i/S;pts.push([rx*Math.sin(th),rz*Math.cos(th),th]);}
 const cum=[0];for(let i=1;i<=S;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const tot=cum[S],Wb=tot/bays;
 const at=(d)=>{let k=1;while(k<S&&cum[k]<d)k++;const f=(d-cum[k-1])/(cum[k]-cum[k-1]||1);return[lerp(pts[k-1][0],pts[k][0],f),lerp(pts[k-1][1],pts[k][1],f),lerp(pts[k-1][2],pts[k][2],f)];};
 const atticH=attic?h*0.28:0,lh=(h-atticH)/levels;const place=[];
 for(let b=0;b<bays;b++){const m=at((b+0.5)*Wb),th=m[2];let nx=Math.sin(th)/rx,nz=Math.cos(th)/rz;const l=Math.hypot(nx,nz);nx/=l;nz/=l;place.push([x+m[0],z+m[1],Math.atan2(nx,nz)]);}
 for(let lv=0;lv<levels;lv++)bayInstances(g,place.map(p=>[p[0],y+lv*lh,p[1],p[2]]),Wb,lh,Wb*0.6,lh*0.52,2.4,'arch',Wb*0.075,MD.ashlar);
 if(attic)bayInstances(g,place.map(p=>[p[0],y+levels*lh,p[1],p[2]]),Wb,atticH,Wb*0.2,atticH*0.4,2.4,'window',Wb*0.05,MD.ashlar);
 const a0=t0-PI/2;ring(g,M.trav,x,y+h,z,rx+0.7,rz+0.7,rx-2.6,rz-2.6,1.0,tl>=PI*2-1e-6?null:a0,tl>=PI*2-1e-6?null:a0+tl);}
function facadePlaneD(g,x,y,z,len,h,ry,levels,attic){const t=new THREE.Group();t.position.set(x,y,z);t.rotation.y=ry||0;g.add(t);const bays=Math.max(2,Math.round(len/7)),Wb=len/bays;
 const atticH=attic?h*0.28:0,lh=(h-atticH)/levels;const xs=[];for(let b=0;b<bays;b++)xs.push(-len/2+(b+0.5)*Wb);
 for(let lv=0;lv<levels;lv++)bayInstances(t,xs.map(px=>[px,lv*lh,0,0]),Wb,lh,Wb*0.6,lh*0.52,2.4,'arch',Wb*0.075,MD.ashlar);
 if(attic)bayInstances(t,xs.map(px=>[px,levels*lh,0,0]),Wb,atticH,Wb*0.2,atticH*0.4,2.4,'window',Wb*0.05,MD.ashlar);return t;}
function windowWall(g,x,y,z,len,h,ry,levels,mat){const t=new THREE.Group();t.position.set(x,y,z);t.rotation.y=ry||0;g.add(t);const bays=Math.max(1,Math.round(len/9)),Wb=len/bays,lh=h/levels;
 const xs=[];for(let b=0;b<bays;b++)xs.push(-len/2+(b+0.5)*Wb);for(let lv=0;lv<levels;lv++)bayInstances(t,xs.map(px=>[px,lv*lh,0,0]),Wb,lh,Wb*0.42,lh*0.25,1.6,'window',0,mat||MD.brick);return t;}
function caveaD(g,mat,x,y,z,ax,az,bx,bz,h,steps,a0,a1){if(a0==null){a0=0;a1=PI*2;}if(ax-bx>8){ax-=2.3;az-=2.3;}const R=Math.max(6,Math.min(44,Math.round(Math.max(ax-bx,az-bz)/0.85))),hp=h*0.1;
 const prof=[[0,0],[0,hp]];for(let i=0;i<R;i++){const t=(i+1)/R,yb=hp+(h-hp)*i/R,yn=hp+(h-hp)*(i+1)/R;prof.push([t,yb]);prof.push([t,yn]);}prof.push([1,0]);
 const segs=Math.max(16,Math.round((a1-a0)/(PI*2)*112));const pos=[];const Pt=(p,a)=>[x+lerp(bx,ax,p[0])*Math.cos(a),y+p[1],z-lerp(bz,az,p[0])*Math.sin(a)];
 for(let s=0;s<segs;s++){const A=a0+(a1-a0)*s/segs,B=a0+(a1-a0)*(s+1)/segs;for(let j=0;j<prof.length-1;j++){const p1=Pt(prof[j],A),p2=Pt(prof[j+1],A),p3=Pt(prof[j+1],B),p4=Pt(prof[j],B);pos.push(...p1,...p2,...p3,...p1,...p3,...p4);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(pos.length/3*2),2));
 const m=new THREE.Mesh(geo,curvedW(md(mat)));m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function standsD(g,x,len,zOut,side,h,steps){const D=28,R=Math.round(D/0.85),hp=h*0.1,O=2.3;const prof=[[O,0],[O,h]];for(let i=0;i<R;i++){const u=O+(i+1)/R*(D-O),yv=h-(h-hp)*(i+1)/R;prof.push([u,h-(h-hp)*i/R]);prof.push([u,yv]);}prof.push([D,0]);
 const s=new THREE.Shape();prof.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});
 const P=geo.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i),v=P.getY(i),w=P.getZ(i);P.setXYZ(i,x-len/2+w,v,side*(zOut-u));}geo.computeVertexNormals();
 if(!MD.seat){MD.seat=MD.ashlar.clone();MD.seat.color=new THREE.Color(0xd9ccb2);}const m=new THREE.Mesh(geo,curvedW(MD.seat));m.castShadow=true;m.receiveShadow=true;g.add(m);
 const zz=u=>side*(zOut-u),yy=u=>h-(h-hp)*u/D;box(g,M.marble,x,0,zz(D+0.5),len,hp+1.5,1.1);
 for(const f of[1/3,2/3])box(g,M.marble,x,yy(D*f)-0.2,zz(D*f),len,1.3,0.7);
 const nc=Math.round(len/5);for(let i=0;i<nc;i++)col(g,x-len/2+(i+0.5)*len/nc,h,zz(3.2),0.34,5.6,'m');
 box(g,M.marble,x,h+5.6,zz(2.4),len,0.9,5.6);box(g,M.tile,x,h+6.5,zz(2.2),len,0.45,5.2);box(g,M.stucco,x,h,zz(0.6),len,6.5,1.2);}
function templeD(g,o){const t=new THREE.Group();t.position.set(o.x||0,o.y||0,o.z||0);t.rotation.y=o.ry||0;g.add(t);
 const L=o.L,W=o.W,pod=o.pod==null?4:o.pod,ch=o.ch||12,nf=o.nf||6,peri=o.peri!==false,ck=o.ck||'m';
 box(t,M.trav,0,0,0,L,pod,W);extrudeProfile(t,MD.marble,CRN.map(p=>[p[0]*0.7,p[1]*0.7]).concat([[-1,0.7],[-1,0]]),[-L/2-0.3,pod-0.7,W/2],[L/2+0.3,pod-0.7,W/2],[0,0,1]);
 extrudeProfile(t,MD.marble,CRN.map(p=>[p[0]*0.7,p[1]*0.7]).concat([[-1,0.7],[-1,0]]),[L/2+0.3,pod-0.7,-W/2],[-L/2-0.3,pod-0.7,-W/2],[0,0,-1]);
 const ns=Math.max(3,Math.min(18,Math.round(pod/0.32)));for(let i=0;i<ns;i++)box(t,M.marble,L/2+0.3+i*0.42,0,0,0.42,pod*(1-i/ns),W*0.74);
 box(t,M.marble,L/2+ns*0.42+3,0,0,2.2,1.4,3.6);
 const r=Math.max(0.45,Math.min(1.1,W/nf*0.2)),s=(W-2.5*r)/(nf-1),x0=L/2-1.5*r,C_=(x,z)=>col(t,x,pod,z,r,ch,ck);
 for(let i=0;i<nf;i++){const zc=-W/2+1.25*r+i*s;C_(x0,zc);if(!peri)C_(x0-s,zc);}
 let cx,cl,cw;if(peri){for(let x=x0-s;x>-L/2+r;x-=s){C_(x,-W/2+1.25*r);C_(x,W/2-1.25*r);}for(let i=1;i<nf-1;i++)C_(-x0,-W/2+1.25*r+i*s);cl=Math.max(4,L-4*s);cw=Math.max(3,W-2.2*s);cx=-s*0.4;}
 else{cl=L-2.3*s;cw=W-0.4;cx=-L/2+cl/2;}
 box(t,M.marble,cx,pod,0,cl,ch,cw);const pw=0.9;for(const sz of[-1,1])for(let k=0;k<5;k++)box(t,M.marble,cx-cl/2+cl*k/4,pod,sz*(cw/2+0.1),pw,ch,0.3);
 box(t,MD.door,cx+cl/2+0.1,pod,0,0.3,ch*0.62,Math.min(cw*0.35,5));
 const eh=ch*0.22,y1=pod+ch,xe=L/2-0.4*r,ze=W/2-0.2*r;
 entab(t,MD.marble,-xe,ze,xe,ze,y1,eh,2.2*r,-1);entab(t,MD.marble,xe,-ze,-xe,-ze,y1,eh,2.2*r,-1);entab(t,MD.marble,xe,ze,xe,-ze,y1,eh,2.2*r,-1);entab(t,MD.marble,-xe,-ze,-xe,ze,y1,eh,2.2*r,-1);
 box(t,M.marble,0,y1,0,2*xe-2*r,eh,2*ze-2*r);
 const yr=y1+eh,rh=W*0.14;gable(t,M.tile,0,yr,0,L+1.4,W+1.6,rh);
 for(const sx of[1,-1]){gable(t,M.marble,sx*(xe-0.3),yr,0,0.5,W-0.4,rh*0.9);
  const f=sx*(xe+0.25);extrudeProfile(t,MD.marble,CRN.map(p=>[p[0]*eh*0.5,p[1]*eh*0.5]).concat([[-0.6,eh*0.5],[-0.6,0]]),[f,yr,-(W/2+0.8)],[f,yr+rh+0.3,0],[sx,0,0]);
  extrudeProfile(t,MD.marble,CRN.map(p=>[p[0]*eh*0.5,p[1]*eh*0.5]).concat([[-0.6,eh*0.5],[-0.6,0]]),[f,yr+rh+0.3,0],[f,yr,W/2+0.8],[sx,0,0]);
  figure(t,MD.gilt,f,yr+rh+0.4,0,Math.max(1.6,W*0.09));figure(t,MD.bronze,f,yr,-(W/2),W*0.06);figure(t,MD.bronze,f,yr,W/2,W*0.06);}
 return t;}
function stoaD(g,ax,az,bx,bz,depth,side,h,y){y=y||0;const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz*side,nz=ux*side,ry=Math.atan2(-dz,dx);
 const n=Math.max(2,Math.round(L/4.2));for(let i=0;i<=n;i++){const t=i/n;col(g,ax+dx*t,y,az+dz*t,0.48,h);}
 const eh=h*0.18;entab(g,MD.marble,ax,az,bx,bz,y+h,eh,1.6,-side,0.5);
 const rise=Math.max(1.2,depth*0.28);extrudeProfile(g,MD.tile,[[-1.2,0],[depth+0.6,0],[depth+0.6,rise+0.5],[-1.2,0.35]],[side>0?bx:ax,y+h+eh,side>0?bz:az],[side>0?ax:bx,y+h+eh,side>0?az:bz],[nx,0,nz]);
 const mx=(ax+bx)/2,mz=(az+bz)/2;box(g,M.plaster,mx+nx*depth,y,mz+nz*depth,L,h+eh+rise,1.2,ry);box(g,M.pave,mx+nx*depth/2,y,mz+nz*depth/2,L,0.35,depth,ry);}
function basilicaD(g,x,z,L,W,h,ry){const t=new THREE.Group();t.position.set(x,0,z);t.rotation.y=ry||0;g.add(t);const h1=h*0.62;
 box(t,M.plaster,0,0,0,L-2,h1-1,W-2);
 facadePlaneD(t,0,0,W/2,L,h1,0,2,false);facadePlaneD(t,0,0,-W/2,L,h1,PI,2,false);facadePlaneD(t,L/2,0,0,W,h1,PI/2,2,false);facadePlaneD(t,-L/2,0,0,W,h1,-PI/2,2,false);
 box(t,M.brick,0,h1-1,0,L*0.92,h-h1+1,W*0.46);windowWall(t,0,h1,W*0.23+0.05,L*0.92,h-h1,0,1,MD.brick);windowWall(t,0,h1,-W*0.23-0.05,L*0.92,h-h1,PI,1,MD.brick);
 gable(t,M.tile,0,h,0,L*0.94,W*0.5,W*0.1);gable(t,M.tile,0,h1,W*0.37,L,W*0.27,1.8);gable(t,M.tile,0,h1,-W*0.37,L,W*0.27,1.8);return t;}
function archD(g,x,z,ry,W,Ht,D,y,mat){const t=new THREE.Group();t.position.set(x,y||0,z);t.rotation.y=ry||0;g.add(t);const u=W/26,bodyH=Ht*0.72,Mm=md(mat||M.marble);
 const ops=[[-10.5,-7.1,7.4],[-3.25,3.25,11.5],[7.1,10.5,7.4]];const s=new THREE.Shape();s.moveTo(-13*u,0);
 ops.forEach(o=>{const l=o[0]*u,r=o[1]*u,hw=(r-l)/2,top=o[2]*u*(bodyH/15),sp=top-hw;s.lineTo(l,0);s.lineTo(l,sp);s.absarc((l+r)/2,sp,hw,PI,0,true);s.lineTo(r,0);});
 s.lineTo(13*u,0);s.lineTo(13*u,bodyH);s.lineTo(-13*u,bodyH);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:D,bevelEnabled:false,curveSegments:12});geo.translate(0,0,-D/2);
 const m=new THREE.Mesh(geo,Mm);t.add(m);
 const pedH=bodyH*0.26,eh=bodyH*0.1;for(const sz of[-1,1])for(const cx of[-8.8,-5.2,5.2,8.8]){box(t,Mm,cx*u,0,sz*(D/2+0.9*u),1.9*u,pedH,1.9*u);
  col(t,cx*u,pedH,sz*(D/2+0.9*u),0.42*u,bodyH-pedH-eh,'y');box(t,Mm,cx*u,bodyH,sz*(D/2+0.9*u),1.7*u,(Ht-bodyH)*0.62,1.5*u);figure(t,MD.pavo,cx*u,bodyH+(Ht-bodyH)*0.62,sz*(D/2+0.9*u),2.6*u);}
 entab(t,Mm,-13*u,D/2,13*u,D/2,bodyH-eh,eh,1,-1,0.1);entab(t,Mm,13*u,-D/2,-13*u,-D/2,bodyH-eh,eh,1,-1,0.1);
 box(t,Mm,0,bodyH,0,W+0.4,0.8,D+0.4);box(t,Mm,0,bodyH+0.8,0,W,Ht-bodyH-0.8,D);
 const tex=inscr(o=>o.txt,W>20?'SENATVS · POPVLVSQVE · ROMANVS':'S · P · Q · R');for(const sz of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(W*0.42,(Ht-bodyH)*0.55),tex);p.position.set(0,bodyH+(Ht-bodyH)*0.45,sz*(D/2+0.02));p.rotation.y=sz>0?0:PI;t.add(p);
  for(const cx of[-8.8,8.8]){const d=new THREE.Mesh(new THREE.CylinderGeometry(1.15*u,1.15*u,0.3,24),Mm);d.rotation.x=PI/2;d.position.set(cx*u,bodyH*0.66,sz*(D/2+0.1));t.add(d);}}
 box(t,MD.bronze,0,Ht,0,W*0.25,Ht*0.12,D*0.5);return t;}
const inscrCache={};function inscr(_f,txt){if(inscrCache[txt])return inscrCache[txt];const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#e9e2d4';x.fillRect(0,0,1024,256);
 x.strokeStyle='#b9ad96';x.lineWidth=10;x.strokeRect(12,12,1000,232);x.fillStyle='#5a4a30';x.font='bold 70px Georgia, serif';x.textAlign='center';x.textBaseline='middle';
 const words=txt.split(' ');let l1='',l2='';words.forEach(w=>{if((l1+' '+w).length<24&&!l2)l1+=(l1?' ':'')+w;else l2+=(l2?' ':'')+w;});x.fillText(l1,512,l2?90:128);if(l2)x.fillText(l2,512,176);
 const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;const m=new THREE.MeshStandardMaterial({map:tx,roughness:0.6});inscrCache[txt]=m;return m;}
function bridgeD(g,len,w,y,nArch){const pw=Math.max(4,len*0.07),ow=(len-(nArch+1)*pw)/nArch,top=y-2.5,bot=-30;const s=new THREE.Shape();s.moveTo(-len/2,bot);s.lineTo(len/2,bot);s.lineTo(len/2,y);s.lineTo(-len/2,y);s.closePath();
 for(let i=0;i<nArch;i++){const l=-len/2+pw+i*(ow+pw),r=l+ow,sp=top-1.2-ow/2;const hp=new THREE.Path();hp.moveTo(l,bot+0.5);hp.lineTo(r,bot+0.5);hp.lineTo(r,sp);hp.absarc((l+r)/2,sp,ow/2,0,PI,false);hp.closePath();s.holes.push(hp);}
 const geo=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:12});geo.translate(0,0,-w/2);const m=new THREE.Mesh(geo,MD.ashlar);g.add(m);
 box(g,M.stone,0,y,w/2-0.4,len,1.1,0.7);box(g,M.stone,0,y,-w/2+0.4,len,1.1,0.7);box(g,M.pave,0,y-0.05,0,len,0.1,w-1.6);
 for(let i=0;i<=nArch;i++){const cx=-len/2+pw/2+i*(ow+pw);for(const sz of[-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(pw*0.72,top-bot-4,4),MD.ashlar);c.rotation.y=PI/4;c.scale.set(1,1,0.8);c.position.set(cx,(top+bot)/2-2,sz*(w/2+pw*0.25));g.add(c);}}}
function bathsD(g,o){NOWIN=true;bathsS(g,o);NOWIN=false;const ew=o.E[0],ed=o.E[1],bw=o.B[0],bd=o.B[1],bh=o.B[2],bx=o.bx||0;
 windowWall(g,bx,0,bd/2+0.05,bw,bh*0.68,0,2,MD.brick);windowWall(g,bx,0,-bd/2-0.05,bw,bh*0.68,PI,2,MD.brick);
 windowWall(g,bx,bh*0.62,bd*0.23+0.05,bw*0.5,bh*0.38,0,1,MD.brick);windowWall(g,bx,bh*0.62,-bd*0.23-0.05,bw*0.5,bh*0.38,PI,1,MD.brick);
 const cr=o.cr;const cw=new THREE.Group();cw.position.set(bx+bw/2,0,0);g.add(cw);facadeD(cw,0,bh*0.35,0,cr+0.2,cr+0.2,bh*0.6,Math.round(cr*PI*2/9),1,false,0,PI*2);
}


/* ---------- Categories ---------- */
const CATS={
 spettacolo:{n:'Edifici per spettacoli',c:'#b5462f'},culto:{n:'Templi, santuari e basiliche',c:'#bf9022'},terme:{n:'Terme',c:'#2f86a6'},
 fori:{n:'Fori, basiliche e palazzi',c:'#7d5aa6'},memorie:{n:'Mausolei, archi e colonne',c:'#5d7f3a'},difesa:{n:'Mura e caserme',c:'#7a6a5c'},
 infra:{n:'Acquedotti, ponti e strade',c:'#2f7d6d'},ville:{n:'Ville, campagna e centri minori',c:'#a0703a'}};

/* ---------- Monuments ---------- */
const MON=[
{id:'foro',name:'Foro Romano',latin:'Forum Romanum',cat:'fori',lat:41.8923,lon:12.4858,rot:-32,year:-600,
 when:'Dal VII–VI sec. a.C., più volte ricostruito',dims:'Piazza di circa 130 × 50 m',
 desc:'Cuore politico, religioso e commerciale della città. Attorno alla piazza si trovano la Curia, sede del Senato ricostruita da Diocleziano, le basiliche Giulia ed Emilia, i Rostri e i templi di Saturno, dei Castori, di Vesta e del Divo Giulio, eretto dove il corpo di Cesare fu cremato.',
 oggi:'Area archeologica. Molti edifici sopravvivono come colonne e basamenti; la Curia è quasi integra.',ex:150,view:430,tier:1,
 build(g){box(g,M.pave,0,0,0,215,0.5,115);basilica(g,-5,56,100,42,22);basilica(g,8,-54,92,30,19,PI);
  box(g,M.brick,-72,0,-46,26,27,19);gable(g,M.tile,-72,27,-46,26,19,4);box(g,M.marble,-62,0,4,26,3.5,12);
  temple(g,{x:-97,z:30,L:40,W:22,pod:9,ch:12,nf:6,peri:false});temple(g,{x:-108,z:-8,L:33,W:22,pod:6,ch:14,nf:6,peri:false});
  temple(g,{x:42,z:47,L:40,W:28,pod:7,ch:15,nf:8,ry:PI/2});temple(g,{x:80,z:2,L:30,W:26,pod:5,ch:12,nf:6,ry:PI,peri:false});
  temple(g,{x:55,z:-50,L:34,W:22,pod:5,ch:14,nf:6,ry:-PI/2,peri:false});roundTemple(g,92,42,7.5,10);arch(g,-70,-12,PI/2,23,21,11);
  for(let i=0;i<7;i++)col(g,-35+i*12,0,26,1,14);}},
{id:'cesare',name:'Foro di Cesare',latin:'Forum Iulium',cat:'fori',lat:41.8940,lon:12.4845,rot:140,year:-46,
 when:'Dedicato nel 46 a.C., completato da Augusto',dims:'circa 160 × 75 m',
 desc:'Il primo dei fori imperiali, voluto da Giulio Cesare e pagato con il bottino della Gallia. In fondo alla piazza porticata sorgeva il tempio di Venere Genitrice, la dea da cui la famiglia Giulia faceva discendere la propria stirpe; al centro, una statua equestre di Cesare.',
 oggi:'Tre colonne del tempio sono state rialzate; resti visibili da Via dei Fori Imperiali.',ex:95,view:320,tier:2,
 build(g){box(g,M.pave,0,0,0,160,0.5,76);stoa(g,-80,-38,80,-38,11,-1,11);stoa(g,80,38,-80,38,11,-1,11);
  temple(g,{x:58,z:0,L:44,W:30,pod:5,ch:16,nf:8});box(g,M.bronze,-10,0,0,5,4,2);box(g,M.bronze,-10,4,0,2,3,1.2);}},
{id:'augusto',name:'Fori di Augusto, della Pace e di Nerva',short:'Fori imperiali',latin:'Forum Augusti, Templum Pacis, Forum Transitorium',cat:'fori',lat:41.8935,lon:12.4876,rot:0,year:-2,
 when:'2 a.C. (Augusto), 75 d.C. (Pace), 97 d.C. (Nerva)',dims:'Complesso di circa 300 × 200 m',
 desc:'Il Foro di Augusto, chiuso da un alto muro tagliafuoco verso la Suburra, era dominato dal tempio di Marte Ultore. Vespasiano aggiunse il Tempio della Pace, un grande giardino porticato con biblioteca e opere d’arte; Nerva completò il foro stretto e lungo tra i due, detto Transitorio.',
 oggi:'In gran parte sotto Via dei Fori Imperiali, aperta negli anni Trenta; gli scavi sono visibili ai lati della strada.',ex:0,view:420,tier:2,
 build(g,m){const S=(lat,lon,rot)=>{const[x,z]=P(lat,lon);const c=new THREE.Group();c.position.set(x-m.x,minH(x,z,30)-(m.gy!=null?m.gy:g.position.y),z-m.z);c.rotation.y=rot*D2R;g.add(c);return c;};
  let a=S(41.8943,12.4872,50);box(a,M.pave,0,0,0,125,0.5,90);stoa(a,-62,-45,40,-45,10,-1,13);stoa(a,40,45,-62,45,10,-1,13);
  ring(a,M.tufa,-10,0,-45,26,26,18,18,14,0,PI);ring(a,M.tufa,-10,0,45,26,26,18,18,14,-PI,0);temple(a,{x:40,z:0,L:50,W:36,pod:3.5,ch:17,nf:8});box(a,M.tufa,74,0,0,6,33,130);
  let n=S(41.8932,12.4868,50);box(n,M.pave,0,0,0,120,0.5,42);box(n,M.tufa,0,0,-22,120,14,2);box(n,M.tufa,0,0,22,120,14,2);
  for(let i=0;i<12;i++){col(n,-55+i*10,0,-19.5,0.7,12);col(n,-55+i*10,0,19.5,0.7,12);}temple(n,{x:48,z:0,L:28,W:18,pod:4,ch:13,nf:6,peri:false});
  let p=S(41.8930,12.4889,50);box(p,M.pave,0,0,0,110,0.5,120);for(let i=0;i<3;i++)box(p,M.green,-20,0.5,-38+i*38,70,0.6,16);
  stoaRect(p,0,0,110,120,10,12,{e:true});box(p,M.brick,58,0,0,14,18,120);}},
{id:'traiano',name:'Foro e Mercati di Traiano',latin:'Forum Traiani',cat:'fori',lat:41.8955,lon:12.4853,rot:140,year:112,
 when:'Inaugurato nel 112 d.C.',dims:'circa 300 × 185 m',
 desc:'L’ultimo e più grande dei fori imperiali, finanziato con il bottino delle guerre daciche e progettato da Apollodoro di Damasco. Dopo la piazza con la statua equestre dell’imperatore si trovavano la Basilica Ulpia, due biblioteche e la Colonna. Sul fianco del Quirinale, i Mercati a emiciclo su più piani.',
 oggi:'I Mercati ospitano il Museo dei Fori Imperiali; della Basilica Ulpia restano file di colonne rialzate.',ex:170,view:480,tier:1,survives:false,
 build(g){box(g,M.pave,-40,0,0,132,0.5,116);stoa(g,-106,-58,24,-58,11,-1,13);stoa(g,24,58,-106,58,11,-1,13);
  ring(g,M.brick,-40,0,-58,38,38,28,28,14,0,PI);ring(g,M.brick,-40,0,58,38,38,28,28,14,-PI,0);box(g,M.bronze,-40,0,0,6,4.5,2.5);box(g,M.bronze,-40,4.5,0,2,3.5,1.2);
  arch(g,-108,0,PI/2,26,18,6);basilica(g,55,0,170,60,30,PI/2);ring(g,M.trav,55,0,-85,24,24,0.5,0.5,18,0,PI);ring(g,M.trav,55,0,85,24,24,0.5,0.5,18,-PI,0);
  box(g,M.brick,105,0,-20,24,20,18);box(g,M.brick,105,0,20,24,20,18);temple(g,{x:152,z:0,L:44,W:32,pod:5,ch:18,nf:8,ry:PI});
  for(let k=0;k<3;k++)ring(g,k%2?M.brickD:M.brick,-40,k*9,70+k*6,78+k*10,78+k*10,62+k*10,62+k*10,16,-PI,0);box(g,M.brick,-30,0,150,130,34,40);gable(g,M.tile,-30,34,150,130,40,5);}},
{id:'colonnatraiana',name:'Colonna Traiana',latin:'Columna Traiani',cat:'memorie',parent:'traiano',local:[105,0],year:113,survives:true,
 when:'Dedicata nel 113 d.C.',dims:'Fusto di 100 piedi romani (29,5 m); in tutto più di 38 m',
 desc:'Colonna coclide in marmo lunense: un fregio a spirale lungo circa 200 metri racconta le due guerre di Traiano contro i Daci. La scala interna sale fino in cima; nel basamento furono deposte le ceneri dell’imperatore.',
 oggi:'Intatta. Dal 1587 in cima c’è una statua di San Pietro al posto di quella bronzea di Traiano.',ex:0,view:150,tier:2,
 build(g){if(DETAIL){box(g,M.marble,0,0,0,6,5.5,6);ring(g,M.marble,0,5.5,0,2.4,2.4,0.5,0.5,0.8);const sh=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.92,29.8,48,1,false),MD.relief);sh.position.y=6.3+14.9;g.add(sh);box(g,M.marble,0,36.1,0,4.2,1.1,4.2);figure(g,MD.bronze,0,37.2,0,3.4);}
  else{box(g,M.marble,0,0,0,6,5.5,6);cyl(g,M.marble,0,5.5,0,1.9,29.8);box(g,M.marble,0,35.3,0,4.2,1.2,4.2);box(g,M.bronze,0,36.5,0,1.2,4,1.2);}}},
{id:'campidoglio',name:'Tempio di Giove Capitolino',latin:'Aedes Iovis Optimi Maximi Capitolini',cat:'culto',lat:41.8918,lon:12.4817,rot:-80,year:-509,
 when:'509 a.C. secondo la tradizione; ricostruito da Domiziano',dims:'Podio stimato in circa 53 × 62 m',
 desc:'Il tempio più importante della religione di Stato, dedicato alla triade capitolina: Giove, Giunone e Minerva. Bruciò più volte (83 a.C., 69 e 80 d.C.) e fu ricostruito ogni volta; l’ultima versione, di Domiziano, aveva le tegole in bronzo dorato. Qui terminavano i trionfi.',
 oggi:'Restano parti del podio, visibili nei Musei Capitolini e nel giardino di Palazzo Caffarelli.',ex:75,view:300,tier:1,
 build(g){box(g,M.pave,0,0,0,110,0.6,90);temple(g,{L:62,W:53,pod:6,ch:20,nf:6});stoa(g,-55,-45,55,-45,8,-1,10);stoa(g,55,45,-55,45,8,-1,10);}},
{id:'palatino',name:'Palazzi imperiali del Palatino',short:'Palazzi del Palatino',latin:'Domus Flavia et Augustana',cat:'fori',lat:41.8888,lon:12.4870,rot:-24,year:92,
 when:'Completati sotto Domiziano, intorno al 92 d.C.',dims:'Nucleo centrale di circa 300 × 160 m',
 desc:'La residenza ufficiale degli imperatori per oltre tre secoli, costruita da Domiziano. L’architetto è tradizionalmente indicato in Rabirio. Dal nome del colle, Palatium, deriva la parola «palazzo». Il fronte meridionale si affacciava sul Circo Massimo, con un palco per assistere alle corse.',
 oggi:'Area archeologica del Palatino, con resti imponenti di sale, cortili e dello «stadio» del palazzo.',ex:230,view:520,tier:1,
 build(g){box(g,M.brick,20,0,0,150,26,110);box(g,M.green,20,26.05,-10,60,0.4,50);stoaRect(g,20,-10,60,50,5,6,null,26);
  box(g,M.brickD,-105,0,-20,95,22,120);box(g,M.green,-105,22.05,-20,46,0.4,60);stoaRect(g,-105,-20,46,60,5,6,null,22);vault(g,M.tile,-105,22,-72,95,8,3);if(DETAIL)facadeD(g,20,0,55,58.3,58.3,24,20,2,false,-PI/2,PI);
  box(g,M.green,128,0,-10,50,1,160);box(g,M.brick,128,0,-92,56,12,4);box(g,M.brick,128,0,72,56,12,4);box(g,M.brick,102,0,-10,4,12,160);box(g,M.brick,154,0,-10,4,12,160);
  box(g,M.brick,175,0,70,70,34,60);vault(g,M.tile,175,34,70,70,30,6);ring(g,M.brick,20,0,55,58,58,46,46,24,-PI,0);
  temple(g,{x:-190,z:40,L:44,W:24,ch:14,nf:6,ry:PI/2});box(g,M.brick,-170,0,-110,120,20,70);gable(g,M.tile,-170,20,-110,120,70,8);}},
{id:'circo',name:'Circo Massimo',latin:'Circus Maximus',cat:'spettacolo',lat:41.8856,lon:12.4855,rot:-24,year:-600,
 when:'Età regia secondo la tradizione; ampliato da Cesare nel 46 a.C., ricostruito da Traiano',dims:'circa 600 × 140 m',
 desc:'Il più grande edificio per spettacoli di Roma, dedicato alle corse dei carri. La capienza è stimata in circa 150.000 spettatori, ma le stime variano molto. Sulla spina centrale si trovava l’obelisco egizio portato da Augusto; Costantino progettò di aggiungerne un secondo.',
 oggi:'Grande spianata erbosa usata per concerti ed eventi. L’obelisco di Augusto è oggi in Piazza del Popolo.',ex:330,view:650,tier:1,
 build(g){box(g,M.sand,-35,0,0,530,0.6,84);[-1,1].forEach(s=>{stands(g,-35,530,70,s,20,6);facadePlane(g,-35,0,s*70.1,530,21,s>0?0:PI,2,false);});
  cavea(g,M.trav,230,0,0,70,70,42,42,20,6,-PI/2,PI/2);facade(g,230,0,0,70.1,70.1,21,29,2,false,0,PI);
  box(g,M.marble,-305,0,0,12,14,112);for(let i=0;i<12;i++)box(g,M.brickD,-299,0,-50+i*9.1,1,11,6);
  box(g,M.marble,-20,0,0,340,1.6,8);box(g,M.water,-20,1.6,0,300,0.3,5);box(g,M.stone,-20,1.6,0,2.4,23.5,2.4);cone(g,M.bronze,-20,25.1,0,1.6,2.4);
  if(DETAIL){for(const mx of[-192,152]){box(g,M.marble,mx,0,0,9,1.6,7);for(const dz of[-2.2,0,2.2])cone(g,M.bronze,mx,1.6,dz,1.1,8.5);}
   for(const sx of[-150,-110,-70,30,70,110]){box(g,M.marble,sx,1.6,0,5,1.2,4.4);for(const cx of[-1.8,1.8])for(const cz of[-1.5,1.5])col(g,sx+cx,2.8,cz,0.22,4.2,'m');box(g,M.marble,sx,7,0,5,0.7,4.4);gable(g,M.tile,sx,7.7,0,5,4.4,1.2);}
   for(let i=0;i<7;i++){figure(g,MD.bronze,95+i*3.2,3.6,0,1.1);}box(g,M.marble,104,1.6,0,24,2,1.6);}
  else{cone(g,M.bronze,-192,1.6,0,3,9);cone(g,M.bronze,152,1.6,0,3,9);}box(g,M.marble,0,0,-74,34,26,10);}},
{id:'colosseo',name:'Anfiteatro Flavio',short:'Colosseo',latin:'Amphitheatrum Flavium',cat:'spettacolo',lat:41.8903,lon:12.4922,rot:8,year:80,survives:true,
 when:'Iniziato verso il 70–72 d.C., inaugurato da Tito nell’80',dims:'circa 188 × 156 m, alto circa 48 m',
 desc:'Il più grande anfiteatro del mondo romano, costruito dalla dinastia Flavia sul luogo del lago artificiale della Domus Aurea di Nerone. Ospitava combattimenti gladiatori e cacce ad animali; la capienza è stimata fra 50.000 e 80.000 spettatori. Il nome «Colosseo» è medievale e viene forse dalla vicina statua colossale.',
 oggi:'Sopravvive circa due terzi dell’anello esterno; è uno dei monumenti più visitati al mondo.',ex:125,view:430,tier:1,
 build(g){facade(g,0,0,0,94,78,48,80,3,true);ring(g,M.trav,0,44,0,94,78,90,74,4);cavea(g,M.trav,0,0,0,90,74,46,29.5,44,16);
  ring(g,M.marble,0,0,0,46,29.5,43.5,26.5,4.5);cyl(g,M.sand,0,0,0,43.5,1.2,26.5);
  if(!DETAIL){for(let i=0;i<80;i++){const a=i/80*PI*2;col(g,Math.cos(a)*93.5,48,Math.sin(a)*77.5,0.3,9);}}
  else{const ms=[],cb=[];for(let i=0;i<240;i++){const a=i/240*PI*2,cx=Math.cos(a)*94.6,cz=Math.sin(a)*78.6,ry=-a;cb.push([cx,45.5,cz,0.7,0.6,1.2,ry]);if(i%3===0)ms.push([Math.cos(a)*93.8,46,Math.sin(a)*77.8,0.35,11,0.35,ry]);}
   inst(g,geoBox,M.trav,cb);inst(g,geoBox,MD.door,ms);for(let i=0;i<64;i++){const a=i/64*PI*2;col(g,Math.cos(a)*88.5,40,Math.sin(a)*72.5,0.45,7.5);}
   ring(g,M.tile,0,47.5,0,91,75,86,70,0.8);}}},
{id:'arco',name:'Arco di Costantino',latin:'Arcus Constantini',cat:'memorie',lat:41.88978,lon:12.49064,rot:-15,year:315,survives:true,
 when:'315 d.C.',dims:'circa 26 × 7,4 m, alto 21 m',
 desc:'Eretto dal Senato per celebrare i dieci anni di regno di Costantino e la vittoria su Massenzio a Ponte Milvio nel 312. Nel 320 è il monumento più recente della città. Riutilizza rilievi tolti da monumenti di Traiano, Adriano e Marco Aurelio.',
 oggi:'Integro, accanto al Colosseo.',ex:30,clr:120,view:140,tier:2,build(g){arch(g,0,0,0,26,21,7.4);}},
{id:'venere',name:'Tempio di Venere e Roma',latin:'Templum Veneris et Romae',cat:'culto',lat:41.8910,lon:12.4893,rot:-12,year:135,
 when:'Dedicato nel 135 d.C., restaurato da Massenzio dopo il 307',dims:'Recinto di circa 145 × 100 m',
 desc:'Il più grande tempio della città, progettato secondo la tradizione dallo stesso Adriano. Aveva due celle schiena contro schiena, una per Venere e una per la dea Roma. Danneggiato da un incendio nel 307, fu ricostruito da Massenzio con le absidi a volta.',
 oggi:'Restano il podio e le absidi; una parte è inglobata nel convento di Santa Francesca Romana.',ex:90,view:330,tier:2,
 build(g){box(g,M.trav,0,0,0,150,7,100);stoa(g,-70,-48,70,-48,6,-1,10,7);stoa(g,70,48,-70,48,6,-1,10,7);temple(g,{y:7,L:108,W:50,pod:3,ch:18,nf:10});}},
{id:'massenzio',name:'Basilica di Massenzio',latin:'Basilica Nova',cat:'fori',lat:41.8917,lon:12.4883,rot:-22,year:312,
 when:'Iniziata verso il 308 d.C., completata da Costantino dopo il 312',dims:'circa 100 × 65 m, volte alte circa 35 m',
 desc:'L’ultima grande basilica civile di Roma: tre enormi navate coperte da volte in calcestruzzo. Massenzio la iniziò; Costantino, dopo averlo sconfitto, la completò e vi collocò una statua colossale di se stesso.',
 oggi:'Resta in piedi la navata nord con le sue tre grandi arcate. Frammenti del colosso di Costantino sono ai Musei Capitolini.',ex:70,view:280,tier:2,
 build(g){box(g,M.brick,0,0,0,100,24,65);box(g,M.brickD,0,0,0,86,35,26);vault(g,M.tile,0,35,0,86,13,4);for(let i=-1;i<=1;i++)vault(g,M.tile,i*28,24,0,65,12,3,PI/2);
  ring(g,M.brick,-50,0,0,14,14,0.5,0.5,30,PI/2,PI*1.5);}},
{id:'caracalla',name:'Terme di Caracalla',latin:'Thermae Antoninianae',cat:'terme',lat:41.8791,lon:12.4925,rot:-135,year:216,
 when:'Inaugurate nel 216 d.C.',dims:'Recinto di circa 337 × 328 m; edificio centrale circa 214 × 110 m',
 desc:'Terme monumentali con frigidarium, tepidarium e un grande calidarium circolare, palestre, biblioteche e giardini. Si stima che potessero accogliere contemporaneamente circa 1.600 bagnanti. Forni e condotti sotterranei riscaldavano acqua e pavimenti.',
 oggi:'Rovine imponenti; d’estate vi si tiene la stagione lirica del Teatro dell’Opera.',ex:230,view:650,tier:1,build(g){baths(g,{E:[337,328],B:[214,110,38],bx:-20,cr:17.5});}},
{id:'diocleziano',name:'Terme di Diocleziano',latin:'Thermae Diocletiani',cat:'terme',lat:41.9033,lon:12.4983,rot:-130,year:306,
 when:'Circa 298–306 d.C.',dims:'Recinto di circa 376 × 361 m',
 desc:'Le terme più grandi dell’antica Roma, costruite in nome di Diocleziano e Massimiano nel quartiere densamente abitato del Viminale. La capienza è stimata in circa 3.000 persone.',
 oggi:'Michelangelo trasformò la grande aula centrale nella basilica di Santa Maria degli Angeli; Piazza della Repubblica ricalca l’esedra. La vicina stazione Termini prende il nome dalle terme.',ex:255,view:700,tier:1,
 build(g){baths(g,{E:[376,361],B:[250,170,32],bx:0,cr:20,exedra:70});}},
{id:'traianoterme',name:'Terme di Traiano',latin:'Thermae Traiani',cat:'terme',lat:41.8922,lon:12.4955,rot:-125,year:109,
 when:'Inaugurate nel 109 d.C.',dims:'Recinto di circa 340 × 330 m',
 desc:'Costruite sul colle Oppio, in parte sopra i resti della Domus Aurea di Nerone. Furono il modello delle grandi terme imperiali successive; il progetto è di Apollodoro di Damasco.',
 oggi:'Pochi resti sparsi nel parco del Colle Oppio; sotto si visitano le sale della Domus Aurea.',ex:220,view:600,tier:2,build(g){baths(g,{E:[330,320],B:[190,120,30],bx:-10,cr:16});}},
{id:'pantheon',name:'Pantheon',latin:'Pantheum',cat:'culto',lat:41.8986,lon:12.4769,rot:90,year:125,survives:true,
 when:'Ricostruito da Adriano verso il 118–125 d.C.',dims:'Cupola di 43,3 m di diametro e di altezza interna',
 desc:'Tempio dedicato a tutti gli dei, ricostruito da Adriano sul luogo dell’edificio di Agrippa, di cui conserva l’iscrizione sul fregio. La cupola in calcestruzzo non armato, con l’oculo di circa 9 metri, è ancora la più grande del suo genere. Davanti si apriva una piazza porticata.',
 oggi:'Intatto: è chiesa dal 609 d.C. e ospita la tomba di Raffaello.',ex:80,view:260,tier:1,
 build(g){box(g,M.pave,95,0,0,120,0.4,62);stoa(g,35,-31,155,-31,7,-1,10);stoa(g,155,31,35,31,7,-1,10);
  if(DETAIL){cyl(g,M.brick,0,0,0,29,30.5);[8.2,20.3,30.5].forEach(yy=>ring(g,M.marble,0,yy-0.7,0,29.9,29.9,28.4,28.4,1.3));
   for(let i=0;i<6;i++)ring(g,M.plaster,0,30.5+i*1.15,0,28.2-i*0.9,28.2-i*0.9,19,19,1.15);
   const dm=new THREE.Mesh(new THREE.SphereGeometry(23.4,64,22,0,PI*2,0.2,PI/2-0.2),curvedW(MD.bronzeTile));dm.scale.y=0.64;dm.position.y=33.2;g.add(dm);
   ring(g,M.bronze,0,33.2+23.4*0.64*Math.cos(0.2)-0.4,0,5.1,5.1,4.4,4.4,0.7);
   box(g,M.brick,31,0,0,10,33,34);gable(g,M.tile,31,33,0,10.4,34.6,5.4);box(g,MD.door,35.6,1.5,0,0.3,12,7);
   box(g,M.marble,44,0,0,20,1.5,35);for(let i=0;i<8;i++)col(g,52.5,1.5,-15.2+i*30.4/7,0.76,12.6,'g');
   for(let i=0;i<4;i++){col(g,46.3,1.5,-11.2+i*22.4/3,0.76,12.6,'g');col(g,40.2,1.5,-11.2+i*22.4/3,0.76,12.6,'g');}
   const eh=3.1,ye=14.1;entab(g,MD.marble,53.3,-17.2,53.3,17.2,ye,eh,14,-1,0.3);entab(g,MD.marble,53.3,17.2,36,17.2,ye,eh,2,-1,0.3);entab(g,MD.marble,36,-17.2,53.3,-17.2,ye,eh,2,-1,0.3);
   const ins=new THREE.Mesh(new THREE.PlaneGeometry(26,1.05),inscr(0,'M · AGRIPPA · L · F · COS · TERTIVM · FECIT'));ins.rotation.y=PI/2;ins.position.set(53.52,ye+eh*0.55,0);g.add(ins);
   gable(g,MD.bronzeTile,44.6,ye+eh,0,19.5,35.8,6.8);gable(g,M.marble,54,ye+eh,0,0.5,34,6.2);
   extrudeProfile(g,MD.marble,CRN.map(p=>[p[0]*1.4,p[1]*1.4]).concat([[-0.7,1.4],[-0.7,0]]),[54.3,ye+eh,-17.8],[54.3,ye+eh+6.9,0],[1,0,0]);
   extrudeProfile(g,MD.marble,CRN.map(p=>[p[0]*1.4,p[1]*1.4]).concat([[-0.7,1.4],[-0.7,0]]),[54.3,ye+eh+6.9,0],[54.3,ye+eh,17.8],[1,0,0]);}
  else{cyl(g,M.brick,0,0,0,28,29);ring(g,M.plaster,0,29,0,28,28,23,23,3);dome(g,M.bronze,0,29,0,24,15);
  box(g,M.brick,31,0,0,10,31,34);box(g,M.trav,44,0,0,18,1.4,34);
  for(let i=0;i<8;i++)col(g,52,1.4,-15+i*30/7,0.75,12.5);for(let i=0;i<4;i++){col(g,46,1.4,-11+i*22/3,0.75,12.5);col(g,40,1.4,-11+i*22/3,0.75,12.5);}
  box(g,M.marble,44.5,13.9,0,19,2.4,34);gable(g,M.bronze,44.5,16.3,0,19,34,6.5);gable(g,M.marble,53.9,16.3,0,0.6,34,6.5);}}},
{id:'pompeo',name:'Teatro e Portico di Pompeo',latin:'Theatrum Pompeii',cat:'spettacolo',lat:41.8952,lon:12.4738,rot:180,year:-55,
 when:'Inaugurato nel 55 a.C.',dims:'Cavea di circa 150 m di diametro; portico di circa 180 × 135 m',
 desc:'Il primo teatro in muratura di Roma, voluto da Pompeo, con in cima alla cavea il tempio di Venere Vincitrice. Alle spalle della scena, un grande portico con giardini terminava nella Curia di Pompeo: lì si riuniva il Senato alle Idi di marzo del 44 a.C., e lì Giulio Cesare fu assassinato.',
 oggi:'La curva della cavea sopravvive negli edifici di Via di Grotta Pinta; resti della Curia sono nell’Area Sacra di Largo Argentina.',ex:190,view:480,tier:1,
 build(g){theatre(g,{R:78,h:34,levels:3,attic:false});temple(g,{x:70,y:34,L:26,W:20,pod:2,ch:10,nf:6,ry:PI,peri:false});
  box(g,M.green,-112,0,0,180,0.4,135);stoaRect(g,-112,0,180,135,10,12,{e:true});for(let i=0;i<5;i++)box(g,M.cypress,-60-i*30,0.4,0,20,3,70);
  box(g,M.brick,-208,0,0,20,20,30);gable(g,M.tile,-208,20,0,20,30,4);}},
{id:'domiziano',name:'Stadio di Domiziano',latin:'Stadium Domitiani',cat:'spettacolo',lat:41.89897,lon:12.47308,rot:94,year:86,
 when:'Intorno all’86 d.C.',dims:'circa 265–275 × 106 m, secondo le fonti',
 desc:'Stadio per le gare atletiche alla maniera greca, voluto da Domiziano. Le stime sulla capienza vanno da 15.000 a 30.000 spettatori.',
 oggi:'Piazza Navona ne conserva esattamente la forma; resti delle strutture si visitano sotto il livello della piazza.',ex:150,view:430,tier:1,
 build(g){box(g,M.sand,-20,0,0,240,0.5,48);[-1,1].forEach(s=>{stands(g,-26,221,53,s,18,5);facadePlane(g,-26,0,s*53.05,221,19,s>0?0:PI,2,false);});
  cavea(g,M.trav,84,0,0,53,53,24,24,18,5,-PI/2,PI/2);facade(g,84,0,0,53.05,53.05,19,22,2,false,0,PI);box(g,M.trav,-132,0,0,12,18,106);}},
{id:'adriano',name:'Mausoleo di Adriano',latin:'Mausoleum Hadriani',cat:'memorie',lat:41.9031,lon:12.4663,rot:0,year:139,survives:true,
 when:'Completato nel 139 d.C. sotto Antonino Pio',dims:'Tamburo di circa 64 m di diametro su base quadrata di circa 89 m',
 desc:'Tomba di Adriano e dei suoi successori fino a Caracalla, rivestita di marmo e coronata, secondo le ricostruzioni, da una quadriga di bronzo. Collegata al Campo Marzio dal Ponte Elio, costruito apposta.',
 oggi:'Castel Sant’Angelo: fortezza e rifugio dei papi nel Medioevo, oggi museo.',ex:80,view:330,tier:1,
 build(g){box(g,M.marble,0,0,0,89,10,89);cyl(g,M.marble,0,10,0,32,21);cyl(g,M.green,0,31,0,26,2);for(let i=0;i<24;i++){const a=i/24*PI*2;cone(g,M.cypress,Math.cos(a)*22,31,Math.sin(a)*22,1.3,9);}
  cyl(g,M.marble,0,31,0,10,13);box(g,M.bronze,0,44,0,6,4,3);
  if(DETAIL){for(const [sx,sz,ry] of[[0,44.6,0],[0,-44.6,PI],[44.6,0,PI/2],[-44.6,0,-PI/2]]){const t=new THREE.Group();t.position.set(sx,0,sz);t.rotation.y=ry;g.add(t);
    for(let i=0;i<=14;i++)box(t,M.marble,-44.5+i*89/14,0,0.3,1.4,9,0.6);entab(t,M.marble,-44.6,0.5,44.6,0.5,8.2,1.8,1,1,0.3);}
   for(let i=0;i<48;i++){const a=i/48*PI*2;box(g,M.marble,Math.cos(a)*32.4,10,Math.sin(a)*32.4,1.2,19,1.2,-a);}
   ring(g,M.marble,0,28.5,0,33.3,33.3,31.5,31.5,2.5);ring(g,M.marble,0,10,0,33,33,31.5,31.5,1.2);
   for(let i=0;i<24;i++){const a=(i+0.5)/24*PI*2;figure(g,MD.marble,Math.cos(a)*32.3,31,Math.sin(a)*32.3,2.8);}
   for(let i=0;i<4;i++){const a=i/4*PI*2+PI/4;figure(g,MD.bronze,Math.cos(a)*50,10,Math.sin(a)*50,3.2);}
   ring(g,M.marble,0,43.5,0,10.6,10.6,9.4,9.4,1.2);for(let i=0;i<16;i++){const a=i/16*PI*2;col(g,Math.cos(a)*10.3,31,Math.sin(a)*10.3,0.45,11.5,'m');}
   for(let i=-1;i<=1;i+=2)figure(g,MD.bronze,i*1.6,48,0,3);box(g,MD.gilt,0,48,0,1.2,5,1.2);}}},
{id:'elio',name:'Ponte Elio',latin:'Pons Aelius',cat:'infra',lat:41.9012,lon:12.4668,rot:'river',year:134,survives:true,bridge:true,
 when:'134 d.C.',dims:'circa 135 m di lunghezza',
 desc:'Ponte costruito da Adriano per collegare il suo mausoleo alla città. Nel 320 è uno dei ponti che attraversano il Tevere in città.',
 oggi:'Ponte Sant’Angelo: le arcate centrali sono antiche; gli angeli di marmo sono della bottega di Bernini (XVII secolo).',ex:0,view:260,tier:2,build(g){bridge(g,140,11,12,5);}},
{id:'augustomaus',name:'Mausoleo di Augusto',latin:'Mausoleum Augusti',cat:'memorie',lat:41.9060,lon:12.4764,rot:0,year:-28,survives:true,
 when:'Iniziato nel 28 a.C.',dims:'circa 87 m di diametro',
 desc:'Iniziato da Ottaviano dopo la vittoria di Azio, prima ancora di ricevere il titolo di Augusto. Ospitò le ceneri di Augusto e di molti membri della famiglia giulio-claudia. Il tumulo era coperto di sempreverdi e coronato da una statua in bronzo.',
 oggi:'Restaurato e riaperto al pubblico di recente, al centro di Piazza Augusto Imperatore.',ex:75,view:300,tier:1,
 build(g){cyl(g,M.trav,0,0,0,43.5,12);cyl(g,M.green,0,12,0,40,0.4);cyl(g,M.marble,0,12,0,30,11);cyl(g,M.green,0,23,0,27,0.4);
  cone(g,M.green,0,23,0,16,14);box(g,M.bronze,0,37,0,2,5,2);for(let i=0;i<16;i++){const a=i/16*PI*2;cone(g,M.cypress,Math.cos(a)*35,12,Math.sin(a)*35,1.6,11);}}},
{id:'marcello',name:'Teatro di Marcello',latin:'Theatrum Marcelli',cat:'spettacolo',lat:41.8918,lon:12.4797,rot:20,year:-13,survives:true,
 when:'Dedicato fra il 13 e l’11 a.C.',dims:'circa 130 m di diametro, alto circa 32 m',
 desc:'Progettato da Cesare e completato da Augusto, che lo dedicò al nipote Marco Claudio Marcello, morto giovane nel 23 a.C. Si stima potesse accogliere circa 15.000–20.000 spettatori. Il suo doppio ordine di arcate fu un modello per il Colosseo.',
 oggi:'Le arcate sopravvivono; sopra la cavea si trova il cinquecentesco Palazzo Orsini, con appartamenti ancora abitati.',ex:80,view:330,tier:1,build(g){theatre(g,{R:65,h:32,levels:2,attic:true});}},
{id:'ottavia',name:'Portico di Ottavia',latin:'Porticus Octaviae',cat:'culto',lat:41.8928,lon:12.4783,rot:10,year:-23,
 when:'Ricostruito da Augusto fra il 27 e il 23 a.C. circa',dims:'circa 119 × 132 m',
 desc:'Portico quadrangolare dedicato da Augusto alla sorella Ottavia, sul luogo di un portico più antico. Racchiudeva i templi di Giove Statore e di Giunone Regina e ospitava biblioteche e opere d’arte greca.',
 oggi:'Il propileo d’ingresso resta in piedi nel Ghetto, accanto alla chiesa di Sant’Angelo in Pescheria.',ex:80,view:280,tier:2,
 build(g){box(g,M.pave,0,0,0,119,0.4,132);stoaRect(g,0,0,119,132,8,11);box(g,M.marble,0,0,70,26,16,10);gable(g,M.tile,0,16,70,26,10,4,PI/2);
  temple(g,{x:-22,z:-10,L:40,W:22,ch:12,nf:6,ry:-PI/2});temple(g,{x:22,z:-10,L:40,W:22,ch:12,nf:6,ry:-PI/2});}},
{id:'isola',name:'Isola Tiberina',latin:'Insula Tiberina',cat:'culto',lat:41.8906,lon:12.4775,rot:-33,year:-291,survives:true,island:true,
 when:'Santuario dell’inizio del III sec. a.C.; Ponte Fabricio del 62 a.C.',dims:'circa 270 × 70 m',
 desc:'Durante una pestilenza, nel 291 a.C., Roma mandò un’ambasceria a Epidauro, in Grecia. Sull’isola sorse poi il santuario di Esculapio, dio della medicina, dedicato secondo la Treccani nel 289. Una punta dell’isola fu rivestita di travertino a forma di prua di nave. La collegano alla città il Ponte Fabricio e il Ponte Cestio.',
 oggi:'Ospita ancora un ospedale, il Fatebenefratelli, e la basilica di San Bartolomeo sul sito del tempio. Il Ponte Fabricio è il più antico ponte di Roma ancora in uso.',ex:0,view:300,tier:2,
 build(g){cyl(g,M.trav,0,0,0,135,12,33);cyl(g,M.green,0,12,0,128,0.4,29);box(g,M.trav,125,0,0,26,12.5,14);temple(g,{x:-35,y:12,L:30,W:18,pod:3,ch:10,nf:6});box(g,M.stone,25,12,0,1.6,14,1.6);
  const b1=new THREE.Group();b1.position.set(10,0,-75);b1.rotation.y=PI/2;g.add(b1);bridge(b1,90,9,12,2);const b2=new THREE.Group();b2.position.set(-5,0,75);b2.rotation.y=PI/2;g.add(b2);bridge(b2,90,9,12,3);}},
{id:'claudio',name:'Tempio del Divo Claudio',latin:'Templum Divi Claudii',cat:'culto',lat:41.8870,lon:12.4950,rot:0,year:70,
 when:'Iniziato da Agrippina dopo il 54 d.C., quasi distrutto da Nerone, ricostruito da Vespasiano',dims:'Terrazza di circa 180 × 200 m',
 desc:'Grande santuario sul Celio per l’imperatore Claudio divinizzato. Nerone trasformò la terrazza in un ninfeo della Domus Aurea; Vespasiano la restituì al culto. Qui arrivavano gli Arcus Neroniani con l’acqua dell’Aqua Claudia.',
 oggi:'Le sostruzioni si vedono sotto il convento dei Santi Giovanni e Paolo.',ex:120,view:420,tier:2,
 build(g){box(g,M.trav,0,-6,0,180,14,200);box(g,M.green,0,8,0,170,0.4,190);stoaRect(g,0,0,160,180,8,10,{w:true},8);temple(g,{y:8,L:42,W:26,pod:4,ch:15,nf:6,ry:PI});}},
{id:'colonnama',name:'Colonna di Marco Aurelio',latin:'Columna Divi Marci',cat:'memorie',lat:41.9008,lon:12.4798,rot:0,year:193,survives:true,
 when:'Completata entro il 193 d.C.',dims:'Fusto di 100 piedi romani (circa 30 m)',
 desc:'Colonna coclide ispirata a quella di Traiano: il fregio a spirale racconta le guerre di Marco Aurelio contro Marcomanni e Sarmati lungo il Danubio.',
 oggi:'In Piazza Colonna, davanti a Palazzo Chigi; in cima, dal 1589, una statua di San Paolo.',ex:25,view:150,tier:2,
 build(g){if(DETAIL){box(g,M.marble,0,0,0,7,10,7);const sh=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.95,29.6,48,1,false),MD.relief);sh.position.y=10+14.8;g.add(sh);box(g,M.marble,0,39.6,0,4.3,1,4.3);figure(g,MD.bronze,0,40.6,0,3.4);}
  else{box(g,M.marble,0,0,0,7,10,7);cyl(g,M.marble,0,10,0,1.9,29.6);box(g,M.bronze,0,39.6,0,1.2,4,1.2);}}},
{id:'laterano',name:'Basilica del Laterano',latin:'Basilica Constantiniana',cat:'culto',lat:41.8859,lon:12.5057,rot:0,year:324,
 when:'Fondata da Costantino poco dopo il 312; conclusa verso il 324',dims:'circa 100 × 55 m',
 desc:'La prima grande basilica cristiana di Roma, costruita sull’area della caserma degli Equites singulares, la guardia a cavallo che aveva combattuto per Massenzio. Nel 320 è nuova o in via di completamento: un segno del cambiamento religioso in corso.',
 oggi:'San Giovanni in Laterano, cattedrale di Roma; l’edificio attuale deriva dai rifacimenti barocchi di Borromini.',ex:80,view:320,tier:2,
 build(g){box(g,M.brick,0,0,0,100,16,55);box(g,M.brick,0,0,0,100,30,24);gable(g,M.tile,0,30,0,100,24,6);gable(g,M.tile,0,16,19.5,100,15.5,2);gable(g,M.tile,0,16,-19.5,100,15.5,2);
  ring(g,M.brick,-50,0,0,12,12,0.5,0.5,24,PI/2,PI*1.5);box(g,M.pave,72,0,0,44,0.4,55);stoa(g,50,-27,94,-27,6,-1,9);stoa(g,94,27,50,27,6,-1,9);}},
{id:'testaccio',name:'Monte Testaccio',latin:'Mons Testaceus',cat:'infra',lat:41.8762,lon:12.4757,rot:20,year:260,survives:true,
 when:'Accumulato dall’età di Augusto alla metà del III secolo',dims:'Circonferenza di circa 1 km; alto 54 m secondo la Sovrintendenza, circa 35 secondo altre fonti',
 desc:'Collina artificiale fatta di cocci di anfore da olio, soprattutto provenienti dalla Betica, in Spagna. Le anfore venivano svuotate nei magazzini del vicino porto fluviale (Emporium) e poi frantumate e accatastate con ordine.',
 oggi:'Collina alberata al centro del quartiere Testaccio, circondata da locali e officine scavati alla sua base.',ex:110,view:420,tier:2,build(g){cone(g,M.shard,0,0,0,100,35,62);}},
{id:'piramide',name:'Piramide Cestia',latin:'Sepulcrum C. Cestii',cat:'memorie',lat:41.8764,lon:12.4808,rot:45,year:-12,survives:true,
 when:'Costruita fra il 18 e il 12 a.C. circa',dims:'Base di circa 30 m, alta circa 37 m',
 desc:'Tomba del magistrato Gaio Cestio Epulone, in stile egizio, di moda dopo la conquista dell’Egitto nel 30 a.C. Nel 270–275 d.C. fu inglobata nelle Mura Aureliane.',
 oggi:'Ben conservata, accanto a Porta San Paolo e al Cimitero acattolico.',ex:30,view:180,tier:2,
 build(g){const m=new THREE.Mesh(new THREE.ConeGeometry(21,37,4),curved(md(M.marble)));m.position.y=18.5;g.add(m);}},
{id:'castra',name:'Castra Praetoria',latin:'Castra Praetoria',cat:'difesa',lat:41.9055,lon:12.5055,rot:0,year:23,survives:true,
 when:'Intorno al 23 d.C.; smantellati dopo il 312',dims:'circa 440 × 380 m',
 desc:'L’accampamento fortificato della Guardia Pretoriana, costruito sotto Tiberio. Dopo il 312 Costantino sciolse la guardia, che aveva sostenuto Massenzio, e secondo le fonti fece abbattere il lato rivolto verso la città. Nel 320 restano i lati inglobati nelle Mura Aureliane.',
 oggi:'Lunghi tratti del muro sono visibili lungo Viale del Castro Pretorio.',ex:230,view:600,tier:2,
 build(g){box(g,M.wall,0,0,-190,440,12,5);box(g,M.wall,220,0,0,5,12,380);box(g,M.wall,40,0,190,360,5,5);box(g,M.wall,-220,0,-120,5,5,140);}},
{id:'mura',name:'Mura Aureliane',latin:'Murus Aurelianus',cat:'difesa',world:true,lat:41.8737,lon:12.5011,year:275,survives:true,
 when:'Costruite fra il 271 e il 275 d.C.',dims:'circa 19 km di circuito, con torri ogni 30 m circa',
 desc:'Costruite in fretta per ordine di Aureliano contro la minaccia di invasioni, e completate sotto Probo. In origine erano alte circa 6,5 m; Onorio fece alzare torri e camminamenti nel 401–403, dopo l’epoca di questa mappa. Il tracciato è quello rilevato su OpenStreetMap; il tratto lungo il fiume, oggi scomparso, non è disegnato.',
 oggi:'Conservate per gran parte del circuito; Porta San Sebastiano ospita il Museo delle Mura.',ex:0,view:900,tier:1,ah:30,build(g){buildWalls(g);}},
{id:'acquedotto',name:'Acquedotti di Roma',short:'Acquedotti',latin:'Aqua Claudia, Anio Novus, Aqua Marcia',cat:'infra',world:true,lat:41.8600,lon:12.5470,year:52,
 when:'Dal 312 a.C. (Aqua Appia) al 226 d.C. (Aqua Alexandrina)',dims:'Undici acquedotti; l’Aqua Claudia misurava circa 69 km (stima)',
 desc:'Nel 320 Roma è servita da undici acquedotti. Da sud-est arrivano, spesso sulle stesse arcate, l’Aqua Claudia e l’Anio Novus (completati nel 52 d.C.) e il fascio di Marcia, Tepula e Iulia. Entrano in città a Porta Maggiore; Nerone ne derivò un ramo su arcate, gli Arcus Neroniani, fino al Celio. Tracciati ricavati dai dati AWMC: dove l’acquedotto corre sotto terra è disegnato come una traccia al suolo.',
 oggi:'Lunghi tratti di arcate sono ancora in piedi, soprattutto nel Parco degli Acquedotti; Porta Maggiore è quasi intatta.',ex:0,view:1600,tier:1,ah:45,build(g){buildAqueducts(g);}},
/* --- outside the walls --- */
{id:'milvio',name:'Ponte Milvio',latin:'Pons Mulvius',cat:'infra',lat:41.9355,lon:12.4675,rot:'river',year:-109,survives:true,bridge:true,
 when:'In pietra dal 109 a.C.',dims:'circa 136 m di lunghezza (stima)',
 desc:'Il ponte della Via Flaminia. Il 28 ottobre 312, poco più a nord, Costantino sconfisse Massenzio; nella fuga Massenzio annegò nel Tevere. La tradizione cristiana lega la battaglia alla visione del segno della croce.',
 oggi:'Ancora in piedi e pedonale, nel cuore della vita notturna di Roma nord.',ex:0,view:420,tier:1,build(g){bridge(g,136,9,13,6);box(g,M.brick,62,11,0,10,14,10);}},
{id:'circomassenzio',name:'Circo e Villa di Massenzio',short:'Circo di Massenzio',latin:'Circus Maxentii',cat:'spettacolo',lat:41.8557,lon:12.5230,rot:-8,year:309,
 when:'Circa 306–312 d.C.',dims:'Circo di circa 513 × 91 m',
 desc:'Il complesso che Massenzio si fece costruire sulla Via Appia: una villa imperiale, un circo privato con la tribuna collegata al palazzo e il mausoleo del figlio Romolo, morto nel 309. Otto anni dopo la sua caduta, nel 320, è un monumento del sovrano sconfitto.',
 oggi:'È il circo romano meglio conservato: restano le torri dei carceres e la spina. L’obelisco che vi era eretto fu portato da Bernini a Piazza Navona, sulla Fontana dei Quattro Fiumi.',ex:300,view:700,tier:1,
 build(g){box(g,M.sand,0,0,0,470,0.5,70);[-1,1].forEach(s=>{stands(g,0,450,45,s,11,4);});cavea(g,M.trav,225,0,0,45,45,25,25,11,4,-PI/2,PI/2);
  box(g,M.brick,-246,0,0,12,16,92);cyl(g,M.brick,-246,0,-46,6,20);cyl(g,M.brick,-246,0,46,6,20);box(g,M.marble,0,0,0,280,1.5,6);box(g,M.stone,0,1.5,0,2,16,2);
  const mz=new THREE.Group();mz.position.set(-330,0,40);g.add(mz);stoaRect(mz,0,0,110,110,6,8);cyl(mz,M.brick,0,0,0,17,14);dome(mz,M.tile,0,14,0,17,8);
  const vl=new THREE.Group();vl.position.set(40,0,-160);g.add(vl);villaBlock(vl,120,50,14);box(vl,M.brick,70,0,20,40,18,40);vault(vl,M.tile,70,18,20,40,20,6);}},
{id:'cecilia',name:'Tomba di Cecilia Metella',latin:'Sepulcrum Caeciliae Metellae',cat:'memorie',lat:41.8517,lon:12.5205,rot:0,year:-20,survives:true,
 when:'Circa 30–10 a.C.',dims:'Tamburo di circa 29 m di diametro',
 desc:'Il sepolcro di Cecilia Metella, figlia del console Quinto Metello Cretico e probabilmente nuora del triumviro Crasso. Il grande tamburo rivestito di travertino, con un fregio di bucrani, è uno dei simboli della Via Appia.',
 oggi:'Nel Medioevo divenne la torre del castello dei Caetani, con le merlature ancora visibili; fa parte del Parco dell’Appia Antica.',ex:40,view:200,tier:1,
 build(g){box(g,M.stone,0,0,0,34,8,34);cyl(g,M.trav,0,8,0,14.8,11);ring(g,M.marble,0,17,0,15,15,14.6,14.6,1.6);cone(g,M.green,0,19,0,14.5,8);}},
{id:'quintili',name:'Villa dei Quintili',latin:'Villa Quintiliorum',cat:'ville',lat:41.8301,lon:12.5513,rot:30,year:150,survives:true,
 when:'Metà del II secolo d.C.',dims:'Uno dei complessi più vasti del suburbio',
 desc:'La villa dei fratelli Quintili, consoli nel 151 d.C. Commodo li fece uccidere e si prese la villa, che rimase proprietà imperiale. Aveva terme, un ninfeo monumentale lungo la Via Appia, giardini e un piccolo circo.',
 oggi:'Area archeologica del Parco dell’Appia Antica, con le grandi sale termali ancora in piedi.',ex:220,view:520,tier:2,
 build(g){villaBlock(g,120,60,14);box(g,M.brick,90,0,40,60,22,50);vault(g,M.tile,90,22,40,60,25,8);cyl(g,M.brick,90,0,-30,16,18);dome(g,M.tile,90,18,-30,16,8);
  box(g,M.green,-60,0,90,180,0.5,90);stoaRect(g,-60,90,180,90,6,6);ring(g,M.plaster,-200,0,-40,60,25,50,15,3);}},
{id:'elena',name:'Mausoleo di Elena e basilica dei Santi Marcellino e Pietro',short:'Mausoleo di Elena',latin:'Mausoleum Helenae, ad duas lauros',cat:'culto',lat:41.87889,lon:12.54882,rot:0,year:326,
 when:'In costruzione negli anni 320',dims:'Rotonda di circa 27 m di diametro esterno (stima)',
 desc:'Nella tenuta imperiale «ad duas lauros», sulla Via Labicana, Costantino fece costruire una basilica a forma di circo sopra le catacombe dei martiri Marcellino e Pietro, e accanto un mausoleo circolare. Vi fu sepolta la madre, Elena, morta intorno al 329. Nel 320 è un cantiere: la mappa mostra la rotonda senza cupola.',
 oggi:'Tor Pignattara: il quartiere prende il nome dal mausoleo e, secondo la spiegazione più diffusa, dalle anfore (pignatte) inserite nella volta. Il sarcofago di Elena è ai Musei Vaticani.',ex:120,view:360,tier:2,
 build(g){cyl(g,M.brick,0,0,0,13.5,19);ring(g,M.brick,0,19,0,13.5,13.5,11,11,3);box(g,M.brick,-80,0,0,120,14,35);ring(g,M.brick,-140,0,0,17.5,17.5,0.5,0.5,14,PI/2,PI*1.5);
  for(let i=0;i<10;i++)col(g,-8+i*2.4,0,15,0.15,24);}},
{id:'sanpietro',name:'Basilica di San Pietro (costantiniana) e Circo di Nerone',short:'San Pietro costantiniana',latin:'Basilica Sancti Petri',cat:'culto',lat:41.9021,lon:12.4540,rot:0,year:326,
 when:'Iniziata fra il 319 e il 333 (datazione discussa)',dims:'Basilica di circa 120 × 64 m',
 desc:'Costantino fece costruire la basilica sopra la necropoli vaticana, dove si venerava la tomba di Pietro; per farlo spianò parte del colle. Accanto sorgevano i resti del circo di Caligola e Nerone, con il suo obelisco egizio ancora in piedi. Nel 320 è probabilmente un cantiere.',
 oggi:'Sostituita dalla basilica attuale (1506–1626). L’obelisco fu spostato in Piazza San Pietro nel 1586.',ex:220,view:520,tier:1,
 build(g){box(g,M.brick,0,0,0,92,34,24);box(g,M.brick,0,0,0,92,20,64);box(g,M.brick,-52,0,0,16,26,90);ring(g,M.brick,-60,0,0,12,12,0.5,0.5,24,PI/2,PI*1.5);
  box(g,M.pave,78,0,0,62,0.5,64);for(let i=0;i<14;i++)col(g,-40+i*6.4,34,12.5,0.18,9);
  box(g,M.sand,-10,0,150,400,0.4,70);[-1,1].forEach(s=>box(g,M.stone,-10,0,150+s*38,400,5,8));box(g,M.stone,30,0,150,2.6,25.5,2.6);cone(g,M.bronze,30,25.5,0,1.6,2.2);}},
{id:'nomentano',name:'Ponte Nomentano',latin:'Pons Nomentanus',cat:'infra',lat:41.9335,lon:12.5330,rot:'aniene',year:-100,survives:true,bridge:true,
 when:'Età repubblicana; ricostruito nel VI secolo',dims:'Ponte a una arcata principale sull’Aniene',
 desc:'Il ponte della Via Nomentana sull’Aniene, uno dei passaggi per le campagne a nord-est di Roma, verso Nomentum.',
 oggi:'Ancora in piedi, pedonale, con la torre medievale sopra l’arcata; si trova nel parco tra Monte Sacro e Via Nomentana.',ex:0,view:260,tier:2,build(g){bridge(g,60,7,11,2);}},
{id:'faonte',name:'Villa di Faonte (ipotesi)',short:'Villa di Faonte',latin:'Villa Phaontis',cat:'ville',lat:41.95414,lon:12.53783,rot:30,year:-50,survives:true,
 when:'I secolo d.C. (identificazione discussa)',dims:'Resti di una villa suburbana',
 desc:'Secondo Svetonio, Nerone si tolse la vita nel 68 d.C. nella villa del suo liberto Faonte, «tra la Via Salaria e la Via Nomentana, intorno al quarto miglio». Alcuni studiosi la riconoscono nei resti scavati a Vigne Nuove, a circa due chilometri da Porta di Roma; l’identificazione non è certa. Nel 320 è una delle tante ville della campagna a nord-est della città.',
 oggi:'Resti archeologici tra i palazzi di Vigne Nuove, indicati sulle mappe come «Villa di Faonte».',ex:60,view:340,tier:1,
 build(g){villaBlock(g,44,22,9);box(g,M.brick,30,0,14,16,7,16);box(g,M.green,0,0,-30,60,0.4,34);stoaRect(g,0,-30,60,34,4,5);}},
{id:'settebassi',name:'Villa dei Sette Bassi',latin:'Villa Septem Bassi',cat:'ville',lat:41.84384,lon:12.57646,rot:-8,year:150,survives:true,
 when:'Intorno alla metà del II secolo d.C.',dims:'Complesso di circa 200 × 130 m',
 desc:'Una delle più grandi ville del suburbio, sulla Via Latina, costruita in più fasi nel II secolo e rifornita da un proprio ramo di acquedotto. Aveva terme, un grande giardino e un ippodromo.',
 oggi:'Ruderi nel Parco dell’Appia Antica, non lontano dal Parco degli Acquedotti.',ex:140,view:420,tier:2,
 build(g){villaBlock(g,110,45,15);box(g,M.brick,70,0,-30,40,20,40);vault(g,M.tile,70,20,-30,40,20,6);box(g,M.green,-20,0,60,160,0.5,60);stoaRect(g,-20,60,160,60,5,6);}},
{id:'sessorium',name:'Palazzo Sessoriano e Anfiteatro Castrense',short:'Palazzo Sessoriano',latin:'Sessorium, Amphitheatrum Castrense',cat:'fori',lat:41.8882,lon:12.5155,rot:0,year:220,
 when:'Inizio del III secolo d.C. (età dei Severi)',dims:'Anfiteatro di circa 88 × 76 m',
 desc:'Residenza imperiale al margine orientale della città, con un anfiteatro privato e il Circo Variano. Dopo il 312 divenne la residenza di Elena, madre di Costantino: una sala del palazzo fu trasformata nella chiesa che custodiva le reliquie della Croce. Le Mura Aureliane tagliarono il circo e inglobarono l’anfiteatro.',
 oggi:'L’Anfiteatro Castrense sopravvive in parte dentro le Mura; la basilica di Santa Croce in Gerusalemme sorge sulla sala del palazzo.',ex:130,view:420,tier:2,
 build(g){const a=new THREE.Group();a.position.set(-35,0,61);a.rotation.y=0.3;g.add(a);facade(a,0,0,0,44,38,20,30,2,false);cavea(a,M.trav,0,0,0,43,37,24,18,18,6);cyl(a,M.sand,0,0,0,24,0.8,18);
  box(g,M.brick,27,0,0,70,22,30);gable(g,M.tile,27,22,0,70,30,5);box(g,M.brick,-20,0,-50,80,14,50);gable(g,M.tile,-20,14,-50,80,50,6);
  const c=new THREE.Group();c.position.set(372,0,144);c.rotation.y=-27.5*D2R;g.add(c);box(c,M.sand,0,0,0,540,0.5,60);[-1,1].forEach(s=>stands(c,0,540,42,s,10,3));box(c,M.brick,-270,0,0,10,10,80);}},
{id:'argentina',name:'Area Sacra di Largo Argentina',short:'Area Sacra',latin:'Area Sacra',cat:'culto',lat:41.89528,lon:12.47683,rot:0,year:-300,survives:true,
 when:'Templi dal III al II secolo a.C.',dims:'Quattro templi affiancati',
 desc:'Quattro templi di età repubblicana, allineati e rivolti a est, tra i più antichi di Roma ancora visibili; uno è circolare. Alle loro spalle sorgeva la Curia di Pompeo, dove Cesare fu ucciso.',
 oggi:'Area archeologica al centro di Largo di Torre Argentina, nota anche per la colonia felina.',ex:45,view:220,tier:2,
 build(g){box(g,M.pave,0,0,0,40,0.4,90);temple(g,{x:0,z:-33,L:26,W:16,pod:3,ch:10,nf:6,peri:false});roundTemple(g,2,-10,7.5,10);temple(g,{x:0,z:12,L:30,W:18,pod:3,ch:11,nf:6});temple(g,{x:0,z:35,L:26,W:15,pod:3,ch:10,nf:6,peri:false});}},
{id:'boario',name:'Templi del Foro Boario',latin:'Aedes Portuni, Aedes Herculis Victoris',cat:'culto',lat:41.8890,lon:12.4808,rot:0,year:-120,survives:true,
 when:'Ercole: fine del II sec. a.C.; Portuno: edificio attuale dell’80–70 a.C.',dims:'Due templi presso il porto fluviale',
 desc:'Due templi accanto al porto sul Tevere: quello rotondo di Ercole Vincitore, fra i più antichi edifici in marmo di Roma giunti fino a noi, e quello rettangolare di Portuno, dio dei porti. Il tempio di Portuno ne sostituì uno molto più antico, della fine del IV o dell’inizio del III secolo a.C.',
 oggi:'Entrambi integri, accanto alla Bocca della Verità.',ex:40,view:200,tier:2,
 build(g){temple(g,{x:8,z:-30,L:24,W:14,pod:2.5,ch:9,nf:4,peri:false,ry:-65*D2R});roundTemple(g,-3,28,7.4,10);}},
{id:'adrianeo',name:'Tempio di Adriano',latin:'Hadrianeum',cat:'culto',lat:41.8997,lon:12.47935,rot:-8,year:145,survives:true,
 when:'Dedicato nel 145 d.C. da Antonino Pio',dims:'circa 64 × 42 m',
 desc:'Tempio dedicato ad Adriano divinizzato, in un recinto porticato nel Campo Marzio. Aveva otto colonne sulla fronte e tredici sui lati lunghi.',
 oggi:'Undici colonne sono inglobate nella facciata della Borsa di Roma, in Piazza di Pietra.',ex:40,view:220,tier:3,
 build(g){temple(g,{L:45,W:30,pod:4,ch:15,nf:8});}},
{id:'fidenae',name:'Fidenae',latin:'Fidenae',cat:'ville',lat:41.9724,lon:12.5121,rot:0,year:-700,settlement:true,
 when:'Centro latino dell’età arcaica',dims:'Piccolo centro sull’altura sopra il Tevere',
 desc:'Antica città latina sulla Via Salaria, rivale di Roma nei primi secoli: secondo la tradizione fu conquistata definitivamente verso il 426 a.C. Nel 27 d.C. vi crollò un anfiteatro di legno: cinquantamila fra morti e feriti, secondo Tacito. Nel 320 è un piccolo borgo tra ville e campi.',
 oggi:'Il quartiere Fidene; l’altura dell’antico abitato corrisponde all’area di Villa Spada, sopra la Salaria.',ex:0,view:900,tier:1},
{id:'priscilla',name:'Catacombe di Priscilla',latin:'Coemeterium Priscillae',cat:'culto',lat:41.9297,lon:12.5088,rot:0,year:200,survives:true,
 when:'II–IV secolo d.C.',dims:'Gallerie sotterranee su più chilometri',
 desc:'Una delle più antiche aree cimiteriali cristiane, sotto la Via Salaria. In superficie si vedevano solo piccoli edifici funerari e i giardini delle ville vicine.',
 oggi:'Visitabili, accanto a Villa Ada; vi si trova una delle più antiche immagini conosciute della Madonna.',ex:40,view:260,tier:3,build(g){box(g,M.brick,0,0,0,18,7,12);gable(g,M.tile,0,7,0,18,12,2.5);}},
{id:'callisto',name:'Catacombe di San Callisto',latin:'Coemeterium Callisti',cat:'culto',lat:41.8590,lon:12.5115,rot:0,year:200,survives:true,
 when:'Dal III secolo d.C.',dims:'Gallerie sotterranee su più livelli',
 desc:'Il cimitero ufficiale della comunità cristiana di Roma nel III secolo, con la cripta dove furono sepolti diversi papi. In superficie, piccoli edifici a pianta trilobata lungo l’Appia.',
 oggi:'Tra le catacombe più visitate, nel Parco dell’Appia Antica.',ex:40,view:260,tier:3,build(g){box(g,M.brick,0,0,0,14,8,8);ring(g,M.brick,0,0,-4,7,7,0.5,0.5,8,0,PI);}},
{id:'gordiani',name:'Villa dei Gordiani',latin:'Villa Gordianorum',cat:'ville',lat:41.8950,lon:12.5531,rot:10,year:240,survives:true,
 when:'Villa con fasi del III secolo d.C.; mausoleo dell’inizio del IV',dims:'Complesso di villa con mausoleo',
 desc:'Villa sulla Via Prenestina tradizionalmente attribuita alla famiglia degli imperatori Gordiani, con un grande mausoleo circolare e un’aula ottagonale.',
 oggi:'Parco di Tor de’ Schiavi: il mausoleo e l’aula ottagona sono ancora in piedi tra i palazzi.',ex:120,view:320,tier:2,
 build(g){villaBlock(g,90,40,11);cyl(g,M.brick,80,0,40,11,16);dome(g,M.tile,80,16,40,11,7);cyl(g,M.brick,-60,0,50,9,13);}},
{id:'livia',name:'Villa di Livia',latin:'Villa ad Gallinas Albas',cat:'ville',lat:42.0031,lon:12.4926,rot:0,year:-30,survives:true,
 when:'Seconda metà del I secolo a.C.',dims:'Villa sulla collina sopra la Via Flaminia',
 desc:'La villa di Livia, moglie di Augusto, a Prima Porta. Vi furono trovati il celebre affresco del giardino e la statua dell’Augusto di Prima Porta.',
 oggi:'Area archeologica a Prima Porta, vicino al GRA; l’affresco è a Palazzo Massimo, la statua ai Musei Vaticani.',ex:120,view:360,tier:2,
 build(g){villaBlock(g,80,50,12);box(g,M.green,0,0,70,90,0.5,60);stoaRect(g,0,70,90,60,5,6);}}
];

/* places of today */
const PLACES=[
 {id:'portadiroma',name:'Porta di Roma',sub:'Bufalotta, Municipio III',lat:41.97102,lon:12.54036,view:1500,
  then:'Aperta campagna a circa 10 km dal Foro, cioè poco meno di 7 miglia romane, tra la Via Salaria e la Via Nomentana. Poderi, ville rustiche e sepolcri lungo le strade. Poco a ovest, sull’altura sopra il Tevere, c’era Fidenae, antica città latina ormai ridotta a borgo. Circa due chilometri più a sud, a Vigne Nuove, ci sono i resti che alcuni identificano con la villa del liberto Faonte, dove secondo Svetonio Nerone si tolse la vita nel 68 d.C.; l’identificazione non è certa.',
  now:'Quartiere cresciuto dagli anni 2000 attorno al centro commerciale Porta di Roma, a circa un chilometro dal GRA, tra Bufalotta, Talenti, Casal Boccone e il Parco delle Sabine.'},
 {id:'montesacro',name:'Monte Sacro',sub:'Mons Sacer',lat:41.9368,lon:12.5385,view:900,
  then:'Il Mons Sacer, collina oltre l’Aniene raggiunta dal Ponte Nomentano. Secondo la tradizione nel 494 a.C. la plebe vi si ritirò in secessione, finché Menenio Agrippa la convinse a tornare con l’apologo del corpo e delle membra.',
  now:'Quartiere Monte Sacro e Città Giardino, urbanizzati dagli anni Venti del Novecento.'},
 {id:'talenti',name:'Talenti',sub:'Municipio III',lat:41.9480,lon:12.5420,view:900,
  then:'Campagna tra Salaria e Nomentana, attraversata da strade minori e punteggiata di ville.',now:'Quartiere residenziale nato soprattutto tra gli anni Sessanta e Ottanta.'},
 {id:'foroitalico',name:'Foro Italico e Stadio Olimpico',sub:'Municipio XV',lat:41.9340,lon:12.4547,view:900,
  then:'Pianura lungo il Tevere ai piedi di Monte Mario, poco a valle del Ponte Milvio e della Via Flaminia.',now:'Complesso sportivo costruito dagli anni Trenta; lo Stadio Olimpico è degli anni Cinquanta.'},
 {id:'prima',name:'Prima Porta e Saxa Rubra',sub:'Municipio XV',lat:41.9900,lon:12.4880,view:1200,
  then:'Lungo la Via Flaminia, tra rupi di tufo rosso (Saxa Rubra). Le fonti collocano qui l’avanzata di Costantino verso Roma nell’ottobre 312. Sulla collina, la villa di Livia.',
  now:'Quartieri di Prima Porta e Saxa Rubra, con il centro di produzione RAI e il Cimitero Flaminio, a ridosso del GRA.'},
 {id:'termini',name:'Stazione Termini',sub:'Esquilino',lat:41.9009,lon:12.5016,view:700,
  then:'Area tra le Terme di Diocleziano e le mura Serviane, che nel 320 sono un antico relitto dentro la città.',
  now:'La principale stazione di Roma; il nome viene dalle terme. Davanti all’ingresso resta un tratto delle mura Serviane.'},
 {id:'eur',name:'EUR',sub:'Municipio IX',lat:41.8330,lon:12.4680,view:1300,
  then:'Campagna tra la Via Ostiensis e la Via Laurentina. Poco a nord-ovest, alle Aquae Salviae (Tre Fontane), la tradizione colloca il martirio di Paolo.',
  now:'Quartiere progettato per l’Esposizione universale del 1942, mai tenuta, e completato nel dopoguerra.'},
 {id:'cinecitta',name:'Cinecittà e Parco degli Acquedotti',sub:'Municipio VII',lat:41.8530,lon:12.5620,view:1300,
  then:'Campagna attraversata dalle arcate degli acquedotti Claudio, Anio Novus e Marcia, lungo le vie Latina e Labicana.',
  now:'Gli studi di Cinecittà (1937) e, accanto, il Parco degli Acquedotti, dove le arcate antiche sono ancora in piedi.'},
 {id:'centocelle',name:'Centocelle',sub:'Municipio V',lat:41.8780,lon:12.5600,view:1000,
  then:'Tenuta imperiale «ad duas lauros» lungo la Via Labicana, con ville e il cimitero dei cavalieri della guardia imperiale.',
  now:'Quartiere popolare; qui c’era il primo aeroporto d’Italia, dove volò Wilbur Wright nel 1909. Oggi c’è il Parco archeologico di Centocelle.'},
 {id:'montemario',name:'Monte Mario',sub:'Municipio XIV',lat:41.9265,lon:12.4470,view:1300,
  then:'Il colle più alto dell’area, lambito dalla Via Triumphalis. Boschi, ville e sepolcri.',now:'Circa 139 m sul mare: sede dell’Osservatorio e di una riserva naturale.'},
 {id:'magliana',name:'Magliana',sub:'Municipio XI',lat:41.8320,lon:12.4230,view:1200,
  then:'Lungo la Via Campana, sulla riva destra del Tevere. Più o meno qui si trovava il bosco sacro della Dea Dia, sede dei Fratelli Arvali; la posizione sulla mappa è approssimativa.',
  now:'Quartiere della Magliana, attraversato dall’autostrada per Fiumicino.'},
 {id:'garbatella',name:'Ostiense e Garbatella',sub:'Municipio VIII',lat:41.8640,lon:12.4830,view:900,
  then:'Lungo la Via Ostiensis, fuori Porta San Paolo: magazzini, sepolcri e, poco più a sud, la tomba di Paolo, già meta di pellegrini.',
  now:'Il Gasometro, la Garbatella degli anni Venti, e la basilica di San Paolo fuori le Mura.'},
 {id:'villaada',name:'Villa Ada e Antemnae',sub:'Municipio II',lat:41.9368,lon:12.4985,view:900,
  then:'Sul colle sopra la confluenza tra Aniene e Tevere sorgeva Antemnae, città dei Sabini legata alla leggenda del ratto delle Sabine. Nel 320 è solo un ricordo.',
  now:'Villa Ada, uno dei grandi parchi di Roma, accanto alla Salaria.'}
];

/* ---------- Loading pipeline ---------- */
const steps=[];const step=(label,fn)=>steps.push([label,fn]);
const ldBar=$('#ldBar'),ldStep=$('#ldStep');
function runSteps(i,lista,fine){lista=lista||steps;if(i>=lista.length){$('#loading').hidden=true;ridisegna(5);if(fine)fine();return;}ldStep.textContent=lista[i][0];ldBar.style.width=Math.round(i/lista.length*100)+'%';
 setTimeout(()=>{const _t=performance.now();try{lista[i][1]();(window.__T||(window.__T=[])).push(lista[i][0]+' '+Math.round(performance.now()-_t));}catch(e){console.error(e);ldStep.textContent='Errore: '+e.message;return;}runSteps(i+1,lista,fine);},16);}

/* terrain */
let terrainMat;
step('Uso del suolo (OpenStreetMap)',()=>buildMasks());
step('Rilievo e fiumi',()=>{const N=TG.N,N1=N+1;for(let j=0;j<N1;j++)for(let i=0;i<N1;i++){const e=smooth(0.9,1,Math.max(Math.abs(-1+2*i/N),Math.abs(-1+2*j/N)));GH[j*N1+i]=lerp(H(GX[i],GZ[j]),18,e);DTA[0][j*N1+i]=H.dT;DTA[1][j*N1+i]=H.dA;}});
const DTA=[new Float32Array((TG.N+1)*(TG.N+1)),new Float32Array((TG.N+1)*(TG.N+1))];
step('Terreno e campi',()=>{const N=TG.N,N1=N+1,cnt=N1*N1;
 const pos=new Float32Array(cnt*3),colA=new Float32Array(cnt*3),rur=new Float32Array(cnt),urb=new Float32Array(cnt),prk=new Float32Array(cnt),idx=[];
 const rural=C(0x6f8446),city=C(0x8f7f63),orto=C(0x66793f),bank=C(0x7d7659),hill=C(0x5f7640),c=new THREE.Color();
 for(let j=0;j<N1;j++)for(let i=0;i<N1;i++){const k=j*N1+i,x=GX[i],z=GZ[j],h=GH[k];pos[k*3]=x;pos[k*3+1]=h;pos[k*3+2]=z;
  const dT=DTA[0][k],dA=DTA[1][k],ic=inCity(x,z);c.copy(ic?(inHorti(x,z)?orto:city):rural);if(!ic&&h>70)c.lerp(hill,smooth(70,130,h));c.lerp(bank,1-Math.min(smooth(55,160,dT),smooth(20,80,dA)));
  colA[k*3]=c.r;colA[k*3+1]=c.g;colA[k*3+2]=c.b;rur[k]=ic?0:smooth(110,260,dT)*smooth(40,120,dA)*(1-smooth(90,130,h));
  urb[k]=mU?((pip(GRAPOLY,x,z)||mAt(mU,x,z)>127)&&mAt(mU,x,z)>127&&!inPark(x,z)&&dT>60?1:0):(MODPOLY.length&&pip(GRAPOLY,x,z)&&pip(MODPOLY,x,z)&&!inPark(x,z)&&dT>90)?1:0;prk[k]=inPark(x,z)&&dT>55?1:0;
  if(i<N&&j<N){const a=k,b=k+N1,d=k+1,e=k+N1+1;idx.push(a,b,d,d,b,e);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(colA,3));
 geo.setAttribute('aRural',new THREE.BufferAttribute(rur,1));geo.setAttribute('aUrban',new THREE.BufferAttribute(urb,1));geo.setAttribute('aPark',new THREE.BufferAttribute(prk,1));geo.setIndex(idx);geo.computeVertexNormals();
 terrainMat=new THREE.MeshLambertMaterial({vertexColors:true});const uM={value:0};terrainMat.userData.uModern=uM;
 terrainMat.onBeforeCompile=sh=>{sh.uniforms.uModern=uM;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aRural;attribute float aUrban;attribute float aPark;varying float vRural;varying float vUrban;varying float vPark;varying vec3 vTP;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvRural=aRural;vUrban=aUrban;vPark=aPark;vTP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uModern;varying float vRural;varying float vUrban;varying float vPark;varying vec3 vTP;
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
vec2 q=mat2(0.94,-0.34,0.34,0.94)*vTP.xz;vec2 cs=vec2(170.0,115.0);q.y+=floor(q.x/cs.x)*37.0;vec2 cell=floor(q/cs);float h=hsh(cell);vec2 fq=fract(q/cs);
vec3 fc=h<0.2?vec3(0.30,0.26,0.10):h<0.45?vec3(0.13,0.19,0.05):h<0.7?vec3(0.22,0.17,0.08):h<0.85?vec3(0.17,0.22,0.06):vec3(0.26,0.24,0.12);
float edge=smoothstep(0.0,0.025,fq.x)*smoothstep(0.0,0.025,1.0-fq.x)*smoothstep(0.0,0.035,fq.y)*smoothstep(0.0,0.035,1.0-fq.y);
float furrow=0.88+0.12*sin(q.x*(h>0.5?0.9:0.35)+h*30.0);vec3 fields=mix(vec3(0.10,0.15,0.05),fc*furrow,edge);
float n=hsh(floor(vTP.xz/7.0))*0.10+0.95;diffuseColor.rgb*=n;
diffuseColor.rgb=mix(diffuseColor.rgb,fields,vRural*0.5*(1.0-uModern));
vec2 bq=fract(vTP.xz/vec2(95.0,80.0));float blk=step(0.12,bq.x)*step(0.12,bq.y);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(0.16,0.16,0.16),vec3(0.36,0.34,0.31),blk),vUrban*uModern*0.92);\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.10,0.20,0.06)*(0.9+0.2*hsh(floor(vTP.xz/12.0))),vPark*uModern*0.75);`);};
 const t=new THREE.Mesh(geo,terrainMat);t.receiveShadow=true;setMask(t,1);scene.add(t);
 const hzM=new THREE.MeshLambertMaterial({color:rural}),E=TG.S*0.999,BIG=200000;
 [[0,-(E+BIG/2),2*BIG,BIG],[0,E+BIG/2,2*BIG,BIG],[-(E+BIG/2),0,BIG,2*E],[E+BIG/2,0,BIG,2*E]].forEach(q=>{const hz=new THREE.Mesh(new THREE.PlaneGeometry(q[2],q[3]).rotateX(-PI/2),hzM);hz.position.set(TG.cx+q[0],17.9,TG.cz+q[1]);setMask(hz,1);scene.add(hz);});});

/* ribbons */
function ribbon(pts,width,mat,yFn,step_){const R=[];for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/step_));for(let k=0;k<n;k++)R.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n]);}R.push(pts[pts.length-1]);
 const v=[],idx=[];for(let i=0;i<R.length;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  const nx=-tz*width/2,nz=tx*width/2,yc=yFn(R[i][0],R[i][1]);const x1=R[i][0]+nx,z1=R[i][1]+nz,x2=R[i][0]-nx,z2=R[i][1]-nz;
  v.push(x1,yFn(x1,z1,yc),z1,x2,yFn(x2,z2,yc),z2);if(i<R.length-1){const o=i*2;idx.push(o,o+2,o+1,o+1,o+2,o+3);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.receiveShadow=true;return m;}
function ribbonMerge(lines,width,mat,lift,st){const v=[],idx=[];for(const pts of lines){if(pts.length<2)continue;const R=[];
 for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/st));for(let k=0;k<n;k++)R.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n]);}R.push(pts[pts.length-1]);
 const o0=v.length/3;for(let i=0;i<R.length;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  const nx=-tz*width/2,nz=tx*width/2,x1=R[i][0]+nx,z1=R[i][1]+nz,x2=R[i][0]-nx,z2=R[i][1]-nz;v.push(x1,TH(x1,z1)+lift,z1,x2,TH(x2,z2)+lift,z2);
  if(i<R.length-1){const o=o0+i*2;idx.push(o,o+2,o+1,o+1,o+2,o+3);}}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.receiveShadow=true;return m;}
const riverGroup=new THREE.Group();
step('Tevere e Aniene',()=>{const wy=(x,z,yc)=>yc!=null?yc:Math.max(-1.5,TH(x,z)+0.9);
 const t=ribbon(TIBER.p,105,M.water,(x,z,yc)=>yc!=null?yc:(DM?minH(x,z,25)+5:Math.max(-1.5,minH(x,z,40)+0.8)),30);t.material.side=THREE.DoubleSide;riverGroup.add(t);
 riverGroup.add(ribbon(ANIENE.p,30,M.water,(x,z,yc)=>yc!=null?yc:(DM?minH(x,z,10)+3.5:Math.max(-1.5,minH(x,z,20)+0.8)),20));setMask(riverGroup,1);scene.add(riverGroup);});

/* ---------- Monument assembly ---------- */
const catGroups={};Object.keys(CATS).forEach(k=>catGroups[k]=[]);
const pickables=[],byId={};
function finalizeCols(root){const wl=[];root.traverse(o=>{if(o.userData.wins)wl.push(o);});for(const o of wl){const by=new Map();o.userData.wins.forEach(a=>{const k=a[6];if(!by.has(k))by.set(k,[]);by.get(k).push(a);});
 by.forEach((lst,k)=>bayInstances(o,lst,9,7.5,3.1,2.2,1.4,'window',0,md(k)));delete o.userData.wins;}
 const list=[];root.traverse(o=>{if(o.userData.cols)list.push(o);});
 for(const o of list){const all=o.userData.cols;const dc=all.filter(a=>a[5]===1);if(dc.length)finalizeColsD(o,dc);const c=all.filter(a=>a[5]!==1);if(!c.length){delete o.userData.cols;continue;}const im=new THREE.InstancedMesh(geoCol,curved(M.marble),c.length);const mm=new THREE.Matrix4();
  c.forEach((a,i)=>{mm.makeScale(a[3],a[4],a[3]);mm.setPosition(a[0],a[1],a[2]);im.setMatrixAt(i,mm);});im.instanceMatrix.needsUpdate=true;o.add(im);delete o.userData.cols;}}
function extendFoundations(g){g.updateMatrixWorld(true);const v=new THREE.Vector3();const ms=[];g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry===geoBox)ms.push(o);});
 for(const o of ms){let bottom=0,minT=1e9;for(const c of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5],[0,0]]){v.set(c[0],-0.5,c[1]).applyMatrix4(o.matrixWorld);bottom=v.y;const t=TH(v.x,v.z);if(t<minT)minT=t;}
  const d=bottom-minT;if(bottom-g.position.y<0.4&&d>0.6&&d<80){o.scale.y+=d+0.5;o.position.y-=(d+0.5)/2;}}}
function tag(g,id){g.traverse(o=>{if(o.isMesh){o.userData.mid=id;o.castShadow=true;o.receiveShadow=true;pickables.push(o);}});}

function buildWalls(g){const pieces=[],towers=[];
 function run(pts){let acc=0;for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/30)),ry=Math.atan2(-(bz-az),bx-ax);
  for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n;const x0=ax+(bx-ax)*t0,z0=az+(bz-az)*t0,x1=ax+(bx-ax)*t1,z1=az+(bz-az)*t1;const y=Math.min(TH(x0,z0),TH(x1,z1))-3;pieces.push([(x0+x1)/2,y,(z0+z1)/2,L/n+0.6,11,4,ry]);}
  for(let d=(30-acc%30);d<L;d+=30){const x=ax+(bx-ax)*d/L,z=az+(bz-az)*d/L;towers.push([x,TH(x,z)-3,z,7.5,15,7.5,ry]);}acc+=L;}}
 if(XD&&XD.walls.length){XD.walls.forEach(w=>run(LL(decE(w))));}else run(WALL_E);run(WALL_T);
 [[41.8737,12.5011],[41.8757,12.4812],[41.9111,12.4764],[41.8914,12.5153],[41.8765,12.5023],[41.9086,12.4883],[41.8848,12.5078],[41.9098,12.4980],[41.9083,12.5045],[41.8990,12.5117],[41.8818,12.4718],[41.8844,12.4628]].forEach(p=>{
  const[x,z]=P(p[0],p[1]);towers.push([x-9,TH(x,z)-3,z,11,20,11,0]);towers.push([x+9,TH(x,z)-3,z,11,20,11,0]);});
 inst(g,geoBox,M.wall,pieces);inst(g,geoBox,M.wall,towers);
 if(DETAIL){const mer=[];pieces.forEach(p=>{const n=Math.max(1,Math.floor(p[3]/2.6));for(let k=0;k<n;k++){const off=-p[3]/2+(k+0.5)*p[3]/n;mer.push([p[0]+Math.cos(p[6])*off,p[1]+p[4],p[2]-Math.sin(p[6])*off,1.2,1.7,p[5]*0.5,p[6]]);}});
  towers.forEach(t=>{for(const a of[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]]){const ox=a[0]*t[3]*0.38,oz=a[1]*t[5]*0.38;mer.push([t[0]+ox*Math.cos(t[6])+oz*Math.sin(t[6]),t[1]+t[4],t[2]-ox*Math.sin(t[6])+oz*Math.cos(t[6]),1.3,1.7,1.3,t[6]]);}});
  chunks(g,[{d:0,parti:[{geo:geoBox10,mat:M.wall,list:mer}]},{d:leggero?1100:1800,parti:[]}],900);const win=[];towers.forEach(t=>{for(const sz of[-1,1])win.push([t[0]+sz*t[5]*0.51*Math.sin(t[6]),t[1]+t[4]-6,t[2]+sz*t[5]*0.51*Math.cos(t[6]),1.3,2.2,0.3,t[6]]);});const wm=inst(g,geoBox,MD.dark,win);if(wm)wm.castShadow=false;}}
function inst(g,geo,mat,list,colors){if(!list.length)return null;mat=md(mat);if(colors){mat=mat.userData.colored||(mat.userData.colored=mat);}const im=new THREE.InstancedMesh(geo,mat,list.length);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new THREE.Vector3(),p=new THREE.Vector3(),yA=new THREE.Vector3(0,1,0);
 list.forEach((a,i)=>{p.set(a[0],a[1]+(geo===geoBox?a[4]/2:0),a[2]);q.setFromAxisAngle(yA,a[6]||0);s.set(a[3],a[4],a[5]);m4.compose(p,q,s);im.setMatrixAt(i,m4);if(colors)im.setColorAt(i,colors[i]);});
 im.castShadow=true;im.receiveShadow=true;g.add(im);return im;}

function buildAqueducts(g){const[pmx,pmz]=P(41.8914,12.5153),base=TH(pmx,pmz)+24;const piers=[],chan=[],trace=[],arches={};
 const add=(pts,arcaded)=>{for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/8)),ry=Math.atan2(-(bz-az),bx-ax);
  for(let k=0;k<n;k++){const x=ax+(bx-ax)*(k+0.5)/n,z=az+(bz-az)*(k+0.5)/n;if(inCity(x,z))continue;const gr=TH(x,z);const d=Math.hypot(x-pmx,z-pmz),th=Math.atan2(z-pmz,x-pmx)/D2R;
   const se=arcaded&&th>-5&&th<85&&d<12500;const lev=base+d*0.0016,ah=lev-gr;
   if(se&&ah>2.5){if(DETAIL){const Hq=Math.max(4,Math.round(ah+2));(arches[Hq]||(arches[Hq]=[])).push([x,gr-2,z,ry,(L/n+0.3)/8.3,1]);}else piers.push([x,gr-2,z,2.4,ah-1,3.4,ry]);chan.push([x,lev-3,z,L/n+0.3,4.5,4,ry]);}
   else if(se&&ah>0){chan.push([x,gr-1,z,L/n+0.3,ah+3,3.6,ry]);}
   else trace.push([x,gr+0.2,z,L/n+0.3,0.5,2.2,ry]);}}};
 G.aq.forEach(a=>add(LL(a.p),true));
 const nero=LL([[41.8914,12.5153],[41.8900,12.5095],[41.8885,12.5030],[41.8872,12.4975]]);
 for(let i=0;i<nero.length-1;i++){const[ax,az]=nero[i],[bx,bz]=nero[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/7),ry=Math.atan2(-(bz-az),bx-ax);for(let k=0;k<n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n,gr=TH(x,z);
  piers.push([x,gr-2,z,2.6,base-gr-1,3.4,ry]);chan.push([x,base-3,z,L/n+0.4,4.5,4,ry]);}}
 inst(g,geoBox,M.trav,piers);{const W=8.3,vic=[],lon=[];for(const Hq in arches){const L=arches[Hq],b=bayGeos(W,+Hq,W*0.64,+Hq-W*0.32-1.4,3.6,'arch',0);vic.push({geo:b.frame,mat:MD.tufa,list:L.map(a=>[a[0],a[1],a[2],a[4],1,1,a[3]])});vic.push({geo:b.voidG,mat:MD.dark,list:L.map(a=>[a[0],a[1],a[2],a[4],1,1,a[3]]),noOmbra:true});L.forEach(a=>lon.push([a[0]-Math.cos(a[3])*4.1,a[1],a[2]+Math.sin(a[3])*4.1,2.6,+Hq,3.4,a[3]]));}
  const cn={geo:geoBox10,mat:M.trav,list:chan};chunks(g,[{d:0,parti:vic.concat([cn])},{d:leggero?900:1400,parti:[{geo:geoBox10,mat:M.trav,list:lon},cn]}],1500);}chunks(g,[{d:0,parti:[{geo:geoPiano,mat:lam(0xb3a58a),list:trace.map(a=>[a[0],a[1]+a[4],a[2],a[3],1,a[5],a[6]]),noOmbra:true}]}],3500);
 const pm=new THREE.Group();pm.position.set(pmx,TH(pmx,pmz),pmz);pm.rotation.y=-0.35;g.add(pm);arch(pm,0,0,0,32,26,14,0,M.trav);}

/* riduce le chiamate di disegno: unisce le parti ferme con lo stesso materiale e le istanze con la stessa forma */
function fondi(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),sem=new Map(),ist=new Map(),via=[];
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.children.length)return;const rel=inv.clone().multiply(o.matrixWorld);if(rel.determinant()<=0)return;
  if(o.isInstancedMesh){if(o.instanceColor)return;const k=o.geometry.uuid+o.material.uuid;if(!ist.has(k))ist.set(k,[]);ist.get(k).push([o,rel]);}
  else{if(o.material.defines&&o.material.defines.CURVED!=null)return;const k=o.material.uuid;if(!sem.has(k))sem.set(k,[]);sem.get(k).push([o,rel]);}});
 sem.forEach(L=>{if(L.length<2)return;const geo=mergeGeos(L.map(([o,rel])=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();return g.applyMatrix4(rel);}));const m=new THREE.Mesh(geo,L[0][0].material);root.add(m);L.forEach(a=>via.push(a[0]));});
 const m4=new THREE.Matrix4();ist.forEach(L=>{if(L.length<2)return;let n=0;L.forEach(a=>n+=a[0].count);const im=new THREE.InstancedMesh(L[0][0].geometry,L[0][0].material,n);let i=0;L.forEach(([o,rel])=>{for(let k=0;k<o.count;k++){o.getMatrixAt(k,m4);m4.premultiply(rel);im.setMatrixAt(i++,m4);}via.push(o);});root.add(im);});
 via.forEach(o=>{o.parent.remove(o);});
 const vuoti=[];root.traverse(o=>{if(o!==root&&!o.isMesh&&!o.children.length)vuoti.push(o);});vuoti.forEach(o=>o.parent&&o.parent.remove(o));}
step('Monumenti',()=>{const fusi=[];
 for(const m of MON){byId[m.id]=m;const g=new THREE.Group();
  if(m.world){const[ax,az]=P(m.lat,m.lon);m.x=ax;m.z=az;}
  else{let x,z;if(m.parent){const p=byId[m.parent];const th=(p.rot||0)*D2R;x=p.x+m.local[0]*Math.cos(th)+m.local[1]*Math.sin(th);z=p.z-m.local[0]*Math.sin(th)+m.local[1]*Math.cos(th);}
   else[x,z]=P(m.lat,m.lon);m.x=x;m.z=z;let rot=m.rot||0;
   if(rot==='river'||rot==='aniene'){const t=(rot==='river'?TIBER:ANIENE).tangent(x,z);rot=Math.atan2(-t[0],-t[1])/D2R;}m.rotR=rot*D2R;
   let gy=minH(x,z,m.fr||25);
   if(m.bridge){const t=(m.rot==='aniene'?ANIENE:TIBER).tangent(x,z);const nx=-t[1],nz=t[0];const half=(m.id==='nomentano'?30:75);
    gy=Math.max(TH(x+nx*half,z+nz*half),TH(x-nx*half,z-nz*half),-1)-(m.id==='nomentano'?9:10);}
   if(m.island)gy=Math.min(-4,TH(x,z));
   g.position.set(x,gy,z);g.rotation.y=m.rotR;}
  scene.add(g);m.group=g;m.gy=g.position.y;
  if(m.build){if(m.world){DETAIL=true;m.build(g,m);DETAIL=false;finalizeCols(g);}
   else{const simple=new THREE.Group(),det=new THREE.Group();DETAIL=false;m.build(simple,m);finalizeCols(simple);DETAIL=true;m.build(det,m);finalizeCols(det);DETAIL=false;
    const lod=new THREE.LOD();lod.addLevel(det,0);lod.addLevel(simple,(leggero?0.75:1)*(450+(m.ex||60)*3.5));g.add(lod);m.simple=simple;fusi.push(det,simple);}}if(!m.world&&!m.bridge&&!m.island)extendFoundations(g);if(m.simple&&!m.bridge)impronta(m.simple);while(fusi.length)fondi(fusi.pop());tag(g,m.id);catGroups[m.cat].push(g);
  setMask(g,m.survives?MB:MA);
  if(!m.survives&&!m.world){const gh=new THREE.Group();gh.position.copy(g.position);gh.rotation.copy(g.rotation);if(m.simple)gh.add(m.simple.clone());gh.traverse(o=>{if(o.isMesh){o.material=ghostMat;o.castShadow=false;o.receiveShadow=false;pickables.push(o);}});setMask(gh,MM);scene.add(gh);m.ghost=gh;}
  const bb=new THREE.Box3().setFromObject(g);
  if(m.world||m.settlement){const gy=TH(m.x,m.z);m.anchor=new THREE.Vector3(m.x,gy+(m.ah||40),m.z);m.target=new THREE.Vector3(m.x,gy,m.z);}
  else{m.anchor=new THREE.Vector3(m.x,bb.max.y+7,m.z);m.target=new THREE.Vector3(m.x,g.position.y+Math.min(20,(bb.max.y-g.position.y)*0.3),m.z);}}
 setMask(riverGroup,1);});

/* ancient roads, tombs, villas, settlements */
const ancientG=new THREE.Group(),modernG=new THREE.Group();scene.add(ancientG);scene.add(modernG);
const roadLabels=[];
step('Vie consolari',()=>{const rm=new THREE.MeshLambertMaterial({color:C(0x8e8069),polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 const rg=new THREE.Group();const seen=new Set();
 G.roads.forEach(r=>{const pts=LL(r.p);let run=[];const flush=()=>{if(run.length>1)rg.add(ribbon(run,r.m==='1'?8:5,rm,(x,z,yc)=>TH(x,z)+1.2,26));run=[];};
  pts.forEach(p=>{if(inCity(p[0],p[1]))flush();else run.push(p);});flush();
  if(r.n&&!seen.has(r.n)&&!r.n.includes('?')){let best=null,bd=1e9;pts.forEach(p=>{const d=Math.abs(Math.hypot(p[0],p[1])-4200);if(d<bd&&!inCity(p[0],p[1])){bd=d;best=p;}});
   if(best&&bd<1500){seen.add(r.n);roadLabels.push({n:r.n,x:best[0],z:best[1]});}}});
 fondi(rg);rg.traverse(o=>{o.userData.noOmbra=true;});
 rg.userData.cat='infra';catGroups.infra.push(rg);ancientG.add(rg);});
step('Sepolcri lungo le strade',()=>{const r=rng(320),boxes=[],drums=[],drumTops=[];
 G.roads.forEach(rd=>{if(!rd.n)return;const pts=LL(rd.p);const dens=/Appia/.test(rd.n)?0.85:/Latina|Labicana|Salaria|Nomentana|Flaminia|Ostiensis|Praenestina|Tiburtina/.test(rd.n)?0.45:0.25;
  for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/38),ux=(bx-ax)/L,uz=(bz-az)/L,ry=Math.atan2(-uz,ux);
   for(let k=0;k<n;k++){const x0=ax+(bx-ax)*k/n,z0=az+(bz-az)*k/n,dc=Math.hypot(x0,z0);if(dc<2600||dc>10500||inCity(x0,z0))continue;
    for(const side of[-1,1]){if(r()>dens*(1-smooth(4000,10500,dc)*0.7))continue;const off=10+r()*14,x=x0-uz*off*side,z=z0+ux*off*side;if(TIBER.dist(x,z)<90)continue;const gy=minH(x,z,6);
     const t=r();if(t<0.55){const w=4+r()*5,h=4+r()*6;boxes.push([x,gy-1,z,w,h+1,w*(0.8+r()*0.4),ry]);}
     else if(t<0.85){const rr=4+r()*(/Appia/.test(rd.n)?9:5),h=5+r()*6;drums.push([x,gy-1,z,rr,h+1,rr,0]);drumTops.push([x,gy+h,z,rr*0.95,rr*0.5,rr*0.95,0]);}
     else{boxes.push([x,gy-1,z,5,12+r()*8,5,ry]);}}}}});
 const tg=new THREE.Group();const cg=new THREE.CylinderGeometry(1,1,1,14,1,true).translate(0,0.5,0);
 chunks(tg,[{d:0,parti:[{geo:geoBox10,mat:M.trav,list:boxes},{geo:cg,mat:curved(M.trav),list:drums},{geo:new THREE.ConeGeometry(1,1,14,1,true).translate(0,0.5,0),mat:M.green,list:drumTops}]}],2600,'_tombe');catGroups.memorie.push(tg);ancientG.add(tg);});

step('Ville e campagna',()=>{const r=rng(1073),bodies=[],roofs=[],walls=[],cols=[],rcol=[];
 const roadPolys=G.roads.filter(x=>x.m==='1').map(x=>new Poly(LL(x.p)));
 const nearRoad=(x,z)=>{let m=1e9;for(const p of roadPolys){const d=p.dist(x,z);if(d<m)m=d;if(m<300)break;}return m;};
 const wallC=[0xefe4cf,0xe6d3b3,0xf3ead8,0xd9c3a0].map(C),roofC=[0xffffff,0xeadbd2,0xdcc8bd].map(C);
 let tries=0;while(bodies.length<290*3&&tries<9000){tries++;const x=-11000+r()*24000,z=-13500+r()*27000;const dc=Math.hypot(x,z);if(dc<2900||inCity(x,z))continue;
  if(TIBER.dist(x,z)<260||ANIENE.dist(x,z)<120)continue;const nr=nearRoad(x,z);if(nr<40||(nr>1400&&r()<0.75))continue;if(MON.some(m=>m.ex&&Math.hypot(m.x-x,m.z-z)<m.ex+60))continue;
  const s=0.6+r()*0.9,a=r()*PI,ca=Math.cos(a),sa=Math.sin(a),gy=minH(x,z,30*s)-1,cw=wallC[(r()*4)|0],cr=roofC[(r()*3)|0];
  const parts=[[0,0,34*s,9+r()*4,14*s],[-(17*s-5*s),14*s,10*s,7,18*s],[(17*s-5*s),14*s,10*s,7,18*s]];
  parts.forEach(pt=>{const px=x+pt[0]*ca+pt[1]*sa,pz=z-pt[0]*sa+pt[1]*ca;bodies.push([px,gy,pz,pt[2],pt[3],pt[4],a]);roofs.push([px,gy+pt[3],pz,pt[2]+1,pt[4]*0.24,pt[4]+1,a]);cols.push(cw);rcol.push(cr);});
  walls.push([x+34*s*sa,gy,z+34*s*ca,40*s,2.5,1,a]);}
 const vg=new THREE.Group();inst(vg,geoBox,M.insula,bodies,cols);const rg=gableGeo(1,1,1);inst(vg,rg,M.roofI,roofs,rcol);inst(vg,geoBox,M.plaster,walls);
 vg.traverse(o=>{if(o.isMesh)o.userData.mid='_ville';});catGroups.ville.push(vg);ancientG.add(vg);
 /* settlements */
 const sg=new THREE.Group();const sb=[],sr=[],sc=[],src=[];
 G.urb.forEach(u=>{if(u.n==='Rome'||u.n==='Ostia')return;const poly=LL(u.p);let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;poly.forEach(p=>{mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mnz=Math.min(mnz,p[1]);mxz=Math.max(mxz,p[1]);});
  let cnt=0;for(let t=0;t<900&&cnt<(u.n==='Fidenae'?70:45);t++){const x=mnx+r()*(mxx-mnx),z=mnz+r()*(mxz-mnz);if(!pip(poly,x,z))continue;const w=10+r()*12,d=10+r()*12,h=6+r()*6,a=0.3+r()*0.2,gy=minH(x,z,10)-1;
   sb.push([x,gy,z,w,h,d,a]);sr.push([x,gy+h,z,w+1,Math.min(w,d)*0.22,d+1,a]);sc.push(wallC[(r()*4)|0]);src.push(roofC[(r()*3)|0]);cnt++;}
  let cx=0,cz=0;poly.forEach(p=>{cx+=p[0];cz+=p[1];});cx/=poly.length;cz/=poly.length;SETTLE.push({n:u.n,x:cx,z:cz});});
 inst(sg,geoBox,M.insula,sb,sc);inst(sg,gableGeo(1,1,1),M.roofI,sr,src);sg.traverse(o=>{if(o.isMesh)o.userData.mid='fidenae';});catGroups.ville.push(sg);ancientG.add(sg);});
const SETTLE=[];

/* ---------- Tessuto urbano: vie, isolati, insulae, domus, horti (ricostruzione indicativa) ---------- */
/* a blocchi: ogni riquadro ha la sua sfera, così si disegna solo ciò che si vede, e un livello semplice da lontano */
function chunks(g,livelli,size,mid,ombra){const cells=new Map();
 livelli.forEach((L,li)=>L.parti.forEach((p,pi)=>{for(let i=0;i<p.list.length;i++){const a=p.list[i],cx=Math.floor(a[0]/size),cz=Math.floor(a[2]/size),k=cx+'_'+cz;let c=cells.get(k);if(!c){c={x:(cx+.5)*size,z:(cz+.5)*size,l:livelli.map(q=>q.parti.map(()=>[]))};cells.set(k,c);}c.l[li][pi].push(i);}}));
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new THREE.Vector3(),p=new THREE.Vector3(),yA=new THREE.Vector3(0,1,0);
 cells.forEach(c=>{const cy=TH(c.x,c.z),lod=new THREE.LOD();lod.position.set(c.x,cy,c.z);
  livelli.forEach((L,li)=>{const gg=new THREE.Group();L.parti.forEach((pt,pi)=>{const ids=c.l[li][pi];if(!ids.length)return;
   const geo=new THREE.BufferGeometry();geo.index=pt.geo.index;for(const k in pt.geo.attributes)geo.setAttribute(k,pt.geo.attributes[k]);geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),size*0.75+50);
   const im=new THREE.InstancedMesh(geo,pt.mat,ids.length),half=pt.geo===geoBox||pt.geo===geoBox10;
   ids.forEach((id,i)=>{const a=pt.list[id];p.set(a[0]-c.x,a[1]-cy+(half?a[4]/2:0),a[2]-c.z);q.setFromAxisAngle(yA,a[6]||0);s.set(a[3],a[4],a[5]);m4.compose(p,q,s);im.setMatrixAt(i,m4);if(pt.col)im.setColorAt(i,pt.col[id]);});
   im.frustumCulled=true;im.userData.base=pt.geo;im.userData.noOmbra=pt.noOmbra||ombra===false;im.castShadow=!im.userData.noOmbra;im.receiveShadow=true;if(mid)im.userData.mid=mid;im.raycast=raggio;gg.add(im);});
   lod.addLevel(gg,L.d);});g.add(lod);});}
const _sf=new THREE.Sphere();
function raggio(rc,out){_sf.copy(this.geometry.boundingSphere).applyMatrix4(this.matrixWorld);if(!rc.ray.intersectsSphere(_sf))return;const g=this.geometry;this.geometry=this.userData.base;THREE.InstancedMesh.prototype.raycast.call(this,rc,out);this.geometry=g;}
/* scatola senza la faccia di sotto */
const geoBox10=(()=>{const b=new THREE.BoxGeometry(1,1,1),g=b.clone(),ix=Array.from(b.index.array);ix.splice(18,6);g.setIndex(ix);return g;})();
const geoPiano=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);
/* tetto a padiglione: colmo lungo metà lunghezza */
const geoPad=(()=>{const A=[-.5,0,-.5],B=[.5,0,-.5],D=[.5,0,.5],E=[-.5,0,.5],F=[-.27,1,0],G1=[.27,1,0];const v=[];[[E,D,G1],[E,G1,F],[B,A,F],[B,F,G1],[A,E,F],[D,B,G1]].forEach(t=>t.forEach(p=>v.push(...p)));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();return g;})();
const geoTetto=gableGeo(1,1,1);

/* vie principali dentro le mura: tracciati approssimati, [larghezza, punti] */
const VIE=[
 [9,[[41.9111,12.4764],[41.8962,12.4823],[41.8945,12.4838]]],                                                  /* Via Lata */
 [8,[[41.8990,12.4868],[41.9018,12.4908],[41.9048,12.4953],[41.9088,12.5010]]],                               /* Alta Semita */
 [7,[[41.9050,12.4957],[41.9094,12.4978]]],                                                                   /* verso la Salaria */
 [7,[[41.8958,12.4873],[41.8985,12.4908],[41.9010,12.4948]]],                                                 /* Vicus Longus */
 [7,[[41.8947,12.4893],[41.8968,12.4942],[41.8996,12.4985],[41.9015,12.5050]]],                               /* Vicus Patricius */
 [8,[[41.8937,12.4872],[41.8947,12.4893],[41.8950,12.4945],[41.8960,12.5008]]],                               /* Argiletum, Clivus Suburanus */
 [8,[[41.8960,12.5008],[41.8943,12.5070],[41.8914,12.5153]]],                                                 /* Labicana-Praenestina */
 [7,[[41.8960,12.5008],[41.8972,12.5062],[41.8979,12.5112]]],                                                 /* Tiburtina */
 [8,[[41.8902,12.4945],[41.8904,12.4998],[41.8908,12.5050],[41.8914,12.5153]]],
 [7,[[41.8888,12.4938],[41.8874,12.4990],[41.8862,12.5040],[41.8857,12.5088]]],                               /* Celio, verso Porta Asinaria */
 [7,[[41.8870,12.4915],[41.8857,12.4962],[41.8832,12.5008]]],                                                 /* Clivus Scauri */
 [9,[[41.8845,12.4893],[41.8836,12.4905],[41.8812,12.4958],[41.8772,12.4992],[41.8737,12.5011]]],             /* Via Appia */
 [7,[[41.8800,12.4965],[41.8766,12.5022]]],                                                                   /* Via Latina */
 [8,[[41.8843,12.4885],[41.8800,12.4848],[41.8764,12.4811]]],                                                 /* verso la Ostiense */
 [7,[[41.8866,12.4806],[41.8838,12.4790],[41.8806,12.4787],[41.8768,12.4803]]],                               /* Aventino */
 [8,[[41.8902,12.4840],[41.8888,12.4812],[41.8848,12.4779],[41.8808,12.4762],[41.8768,12.4803]]],             /* Velabro, riva, Emporium */
 [8,[[41.8999,12.4802],[41.8999,12.4735],[41.9007,12.4682]]],                                                 /* Via Recta */
 [8,[[41.8934,12.4790],[41.8953,12.4752],[41.8978,12.4700],[41.9003,12.4672]]],                               /* Via Tecta */
 [7,[[41.8962,12.4823],[41.8972,12.4785],[41.8975,12.4735]]],
 [8,[[41.8893,12.4788],[41.8893,12.4722],[41.8887,12.4625]]],                                                 /* Via Aurelia in Trastevere */
 [8,[[41.8887,12.4768],[41.8850,12.4746],[41.8822,12.4722]]],                                                 /* Via Portuense */
 [7,[[41.8893,12.4718],[41.8930,12.4694]]],
 [7,[[41.9000,12.4868],[41.9048,12.4884],[41.9088,12.4884]]],                                                 /* Salaria vetus */
 [9,[[41.8905,12.4905],[41.8912,12.4885],[41.8920,12.4865],[41.8925,12.4845]]]                                /* Via Sacra */
];
/* giardini: [lat, lon, raggio, alberi] */
const HORTI=[[41.9076,12.4937,250,300],[41.9098,12.4815,300,360],[41.8953,12.5045,140,120],[41.8927,12.5090,170,160],[41.8862,12.4655,230,220],[41.8822,12.4690,110,70],[41.8893,12.5128,120,80]].map(h=>{const[x,z]=P(h[0],h[1]);return[x,z,h[2],h[3]];});
const inHorti=(x,z)=>HORTI.some(h=>Math.hypot(x-h[0],z-h[1])<h[2]);
const zc=(lat,lon,r)=>{const[x,z]=P(lat,lon);return[x,z,r];};
const POPOLARI=[zc(41.8955,12.4905,330),zc(41.8900,12.4740,420),zc(41.8955,12.4790,420),zc(41.8890,12.4820,200),zc(41.8985,12.4700,330),zc(41.8990,12.4810,300),zc(41.8800,12.4870,260),zc(41.8975,12.4955,260)];
const RICCHE=[zc(41.9035,12.4915,420),zc(41.8858,12.4975,430),zc(41.8832,12.4800,300),zc(41.8935,12.5065,420),zc(41.9070,12.5000,330)];
const EMPORIO=zc(41.8795,12.4752,330);
function zona(x,z){const d=(q)=>Math.hypot(x-q[0],z-q[1])/q[2];if(d(EMPORIO)<1)return'horrea';let b=9,t='mista';for(const q of POPOLARI){const k=d(q);if(k<1&&k<b){b=k;t='popolare';}}for(const q of RICCHE){const k=d(q);if(k<1&&k<b){b=k;t='ricca';}}return t;}

const GIARDINI=[];          /* alberi dei giardini delle domus */
const IMPRONTE=[];          /* ingombri a terra dei monumenti */
function impronta(root){const v=new THREE.Vector3();root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;
 IMPRONTE.push([[b.min.x,b.min.z],[b.max.x,b.min.z],[b.max.x,b.max.z],[b.min.x,b.max.z]].map(c=>{v.set(c[0],b.min.y,c[1]).applyMatrix4(o.matrixWorld);return[v.x,v.z];}));});}
step('Vie, insulae e domus',()=>{const r=rng(1073),RS=2.5,X0=-1950,Z0=-2300,NW=1800,NH=1840;
 /* mappa degli spazi liberi */
 const cv=document.createElement('canvas');cv.width=NW;cv.height=NH;const c=cv.getContext('2d',{willReadFrequently:true});const px=p=>[(p[0]-X0)/RS,(p[1]-Z0)/RS];
 const traccia=(pts,ch)=>{c.beginPath();pts.forEach((p,i)=>{const q=px(p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});if(ch)c.closePath();};
 c.lineJoin=c.lineCap='round';c.fillStyle='#fff';traccia(EASTPOLY,1);c.fill();traccia(TRASPOLY,1);c.fill();
 c.globalCompositeOperation='destination-out';c.lineWidth=168/RS;traccia(TIBER.p);c.stroke();
 c.lineWidth=20/RS;(XD&&XD.walls.length?XD.walls.map(w=>LL(decE(w))):[WALL_E]).concat([WALL_T]).forEach(w=>{traccia(w);c.stroke();});
 const vie=VIE.map(v=>({w:v[0],p:LL(v[1])}));vie.forEach(v=>{c.lineWidth=(v.w+1)/RS;traccia(v.p);c.stroke();});
 c.lineWidth=14/RS;IMPRONTE.forEach(q=>{traccia(q,1);c.fill();c.stroke();});
 const cerchio=(x,z,R)=>{const q=px([x,z]);c.beginPath();c.arc(q[0],q[1],R/RS,0,7);c.fill();};
 HORTI.forEach(h=>cerchio(h[0],h[1],h[2]));[['foro',115],['palatino',215],['campidoglio',80],['castra',205],['testaccio',100],['arco',70]].forEach(a=>{const m=byId[a[0]];cerchio(m.x,m.z,a[1]);});
 const dd=c.getImageData(0,0,NW,NH).data,lib=new Uint8Array(NW*NH);for(let i=0;i<lib.length;i++)lib[i]=dd[i*4+3]>200?1:0;
 const giro=(x,z,a,L,D,st,f)=>{const ca=Math.cos(a),sa=Math.sin(a),nu=Math.ceil(L/st),nv=Math.ceil(D/st);for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=-L/2+L*i/nu,v=-D/2+D*j/nv;const ix=((x+u*ca+v*sa)-X0)/RS|0,iz=((z-u*sa+v*ca)-Z0)/RS|0;if(f(ix,iz)===false)return false;}return true;};
 const libero=(x,z,a,L,D)=>giro(x,z,a,L-1,D-1,4,(i,j)=>i>=0&&j>=0&&i<NW&&j<NH&&lib[j*NW+i]===1);
 const occupa=(x,z,a,L,D)=>giro(x,z,a,L+2.4,D+2.4,2,(i,j)=>{if(i>=0&&j>=0&&i<NW&&j<NH)lib[j*NW+i]=0;});
 /* materiali e liste */
 const intC=[0xead6b2,0xdcb98c,0xd29a76,0xefe3ca,0xc8896a,0xe2c69b,0xd9b69c,0xf2e9d6,0xcfae88,0xe6cdb4].map(C),tetC=[0xffffff,0xe9d9cd,0xd9c1b2,0xf6e3cd,0xc8b1a4,0xf0cdb8].map(C);
 const N={b:[],bc:[],g:[],gc:[],p:[],pc:[],v:[],bot:[],por:[],pil:[]},F={b:[],bc:[],g:[],gc:[]};
 const pick=a=>a[(r()*a.length)|0];let nIs=0,nCase=0;
 function isolato(x,z,a,L,D,tipo,via){const ca=Math.cos(a),sa=Math.sin(a);occupa(x,z,a,L,D);nIs++;
  const corpo=(u,v,w,d,h,tetto,lont,col)=>{const wx=x+u*ca+v*sa,wz=z-u*sa+v*ca,gy=minH(wx,wz,Math.max(w,d)/2)-1,cw=col||pick(intC),ct=pick(tetC);const riga=[wx,gy,wz,w,h+1,d,a];N.b.push(riga);N.bc.push(cw);nCase++;if(lont){F.b.push(riga);F.bc.push(cw);}
   if(tetto){const gira=d>w,l=gira?d:w,k=gira?w:d;const t=[wx,gy+h+1,wz,l+0.8,k*(0.17+r()*0.06),k+0.9,gira?a+PI/2:a];if(tetto===2){N.p.push(t);N.pc.push(ct);}else{N.g.push(t);N.gc.push(ct);}if(lont){F.g.push(t);F.gc.push(ct);}}return gy;};
  const tt=p=>{const k=r();return k<p?0:k<p+0.22?2:1;};
  if(tipo==='horrea'){const n=Math.max(2,Math.round(D/12)),w=D/n,cm=pick(intC);for(let i=0;i<n;i++)corpo(0,-D/2+(i+0.5)*w,L,w-1.2,6.5+r()*1.5,1,1,cm);return;}
  if(tipo==='domus'){const h0=5+r()*2.5,cm=pick(intC);corpo(0,D/2-5,L,10,h0+1.5,tt(0),1,cm);corpo(0,-D/2+3.5,L,7,h0,1,1,cm);const Lc=D-17;
   corpo(-L/2+3,-1.5,6,Lc,h0-0.6,1,0,cm);corpo(L/2-3,-1.5,6,Lc,h0-0.6,1,0,cm);if(Lc>20)corpo(0,D/2-10-Lc*0.42,L-12,6,h0,1,0,cm);
   const gv=-D/2+7+Lc*0.26,wx=x+gv*sa,wz=z+gv*ca,gy=minH(wx,wz,8)-0.4;N.v.push([wx,gy,wz,L-12,0.9,Lc*0.5,a]);if(L>22){GIARDINI.push([wx+5*ca,wz-5*sa,r()<0.5?0.9:0.2]);if(r()<0.6)GIARDINI.push([wx-5*ca,wz+5*sa,0.9]);}return;}
  /* insula: corpi attorno a un cortile */
  const alta=tipo==='popolare',pmin=alta?4:2,pmax=alta?6:4,alt=()=>3.1*(pmin+((r()*(pmax-pmin+1))|0))+0.8;
  const df=D<20?D*0.52:9.5+r()*2.5,db=D<20?D*0.48:9+r()*2,cort=D-df-db,nf=Math.max(1,Math.round(L/(10+r()*7)));let fy=0;
  for(let i=0;i<nf;i++){const w=L/nf,h=alt();const y=corpo(-L/2+(i+0.5)*w,D/2-df/2,w-0.15,df,h,tt(0.22),1);if(!i)fy=y;
   if(via){const wx=x+(-L/2+(i+0.5)*w)*ca+(D/2)*sa,wz=z-(-L/2+(i+0.5)*w)*sa+(D/2)*ca,y0=TH(wx,wz);const k=Math.max(1,Math.floor(w/4.4));for(let j=0;j<k;j++){const u=-L/2+i*w+(j+0.5)*w/k;N.bot.push([x+u*ca+(D/2+0.06)*sa,y0-0.3,z-u*sa+(D/2+0.06)*ca,2.7,3.1,0.25,a]);}}}
  const nb=Math.max(1,Math.round(L/(13+r()*8)));for(let i=0;i<nb;i++){const w=L/nb;corpo(-L/2+(i+0.5)*w,-D/2+db/2,w-0.15,db,alt()-(alta?1.5:0),tt(0.25),1);}
  if(cort>5&&L>20){corpo(-L/2+3.6,(db-df)/2,7.2,cort,alt()-2.5,tt(0.3),0);corpo(L/2-3.6,(db-df)/2,7.2,cort,alt()-2.5,tt(0.3),0);if(L>40)corpo(0,(db-df)/2,7,cort,alt()-3,tt(0.4),0);}
  else if(cort>1)corpo(0,(db-df)/2,L*0.5,cort,6+r()*3,0,0);
  if(via===2){const o=D/2+1.9,wx=x+o*sa,wz=z+o*ca,y0=TH(wx,wz);N.por.push([wx,y0+3.7,wz,L,0.5,3.8,a]);const k=Math.max(2,Math.round(L/4.2));for(let j=0;j<=k;j++){const u=-L/2+0.4+(L-0.8)*j/k,ov=D/2+3.4;N.pil.push([x+u*ca+ov*sa,y0-1,z-u*sa+ov*ca,0.55,4.8,0.55,a]);}}}
 const scelta=(z0)=>{const t=r();return z0==='horrea'?'horrea':z0==='popolare'?(t<0.05?'domus':'popolare'):z0==='ricca'?(t<0.62?'domus':'mista'):(t<0.2?'domus':t<0.45?'popolare':'mista');};
 /* 1: fronti lungo le vie principali */
 const segs=[];vie.forEach(v=>{for(let i=0;i<v.p.length-1;i++){const[ax,az]=v.p[i],[bx,bz]=v.p[i+1],L=Math.hypot(bx-ax,bz-az),tx=(bx-ax)/L,tz=(bz-az)/L;segs.push([ax,az,bx,bz,Math.atan2(-tz,tx)]);
  for(const sd of[1,-1]){const nx=-tz*sd,nz=tx*sd;let s=2;while(s<L-10){const zn=zona(ax+tx*s,az+tz*s);let bl=26+r()*26;const D=zn==='ricca'?28+r()*8:24+r()*9,por=r()<0.42?2:1;let ok=false;
    for(const k of[1,0.6,0.4]){const l=Math.min(bl*k,L-s);if(l<9)break;const off=v.w/2+(por===2?4.6:1.2)+D/2,x=ax+tx*(s+l/2)+nx*off,z=az+tz*(s+l/2)+nz*off,a=Math.atan2(-nx,-nz);if(libero(x,z,a,l,D)){isolato(x,z,a,l,D,zn==='horrea'?'horrea':zn==='ricca'&&r()<0.4?'domus':zn==='ricca'?'mista':'popolare',por);s+=l+3.8;ok=true;break;}}
    if(!ok)s+=7;}}}});
 const angolo=(x,z)=>{let m=1e9,a=0;for(const s of segs){const dx=s[2]-s[0],dz=s[3]-s[1],l=dx*dx+dz*dz;let t=((x-s[0])*dx+(z-s[1])*dz)/l;t=t<0?0:t>1?1:t;const d=Math.hypot(s[0]+t*dx-x,s[1]+t*dz-z);if(d<m){m=d;a=s[4];}}return a+(m>260?0.12*Math.sin(x/300+z/410):0);};
 /* 2: quartieri, ciascuno con la sua griglia */
 const semi=[];for(let x=X0+150;x<2600;x+=330)for(let z=Z0+150;z<2300;z+=330){const sx=x+(r()-.5)*190,sz=z+(r()-.5)*190;semi.push([sx,sz,angolo(sx,sz)]);}
 const vicino=(x,z)=>{let m=1e9,k=-1;for(let i=0;i<semi.length;i++){const d=(semi[i][0]-x)**2+(semi[i][1]-z)**2;if(d<m){m=d;k=i;}}return k;};
 semi.forEach((S,si)=>{if(!inCity(S[0],S[1])&&Math.hypot(S[0],S[1])>2600)return;const ca=Math.cos(S[2]),sa=Math.sin(S[2]);let v=-340;
  while(v<340){const D=23+r()*13;let u=-340-r()*20;while(u<340){const L=26+r()*30,uc=u+L/2,vc=v+D/2,x=S[0]+uc*ca+vc*sa,z=S[1]-uc*sa+vc*ca;u+=L+3.6;if(vicino(x,z)!==si)continue;const zn=zona(x,z);
    if(libero(x,z,S[2],L,D)){isolato(x,z,S[2]+(r()<0.5?PI:0),L,D,scelta(zn),0);continue;}
    for(const q of[[-L/4,0,L/2-2,D],[L/4,0,L/2-2,D],[-L/4,D/4,L/2-2,D/2-1],[L/4,D/4,L/2-2,D/2-1],[-L/4,-D/4,L/2-2,D/2-1],[L/4,-D/4,L/2-2,D/2-1]]){const X=x+q[0]*ca+q[1]*sa,Z=z-q[0]*sa+q[1]*ca;if(libero(X,Z,S[2],q[2],q[3]))isolato(X,Z,S[2],q[2],q[3],zn==='popolare'?'popolare':'mista',0);}}
   v+=D+3.8;}});
 /* 3: case minute nei vuoti rimasti */
 for(let i=0;i<(leggero?16000:26000);i++){const x=X0+r()*4500,z=Z0+r()*4600,ix=(x-X0)/RS|0,iz=(z-Z0)/RS|0;if(!lib[iz*NW+ix])continue;const a=semi[vicino(x,z)][2],w=8+r()*6,d=8+r()*5;if(libero(x,z,a,w,d)){occupa(x,z,a,w,d);const gy=minH(x,z,w/2)-1,h=4+r()*6,cw=pick(intC),ct=pick(tetC),b=[x,gy,z,w,h+1,d,a],t=[x,gy+h+1,z,w+.7,d*0.2,d+.8,a];N.b.push(b);N.bc.push(cw);N.g.push(t);N.gc.push(ct);F.b.push(b);F.bc.push(cw);F.g.push(t);F.gc.push(ct);nCase++;}}
 const hg=new THREE.Group(),casa=wuv(TEX.insula,6.2,null,{ROOFPLAIN:'',roof:0xc2a888}),tet=M.roofI,verde=lam(0x6a7f42),buio=lam(0x33261d),cotto=lam(0xb98a68),leg=lam(0xd8ccb4);
 const q=leggero?0.62:1;
 const base=[{geo:geoBox10,mat:casa,list:N.b,col:N.bc},{geo:geoTetto,mat:tet,list:N.g,col:N.gc},{geo:geoPad,mat:tet,list:N.p,col:N.pc},{geo:geoBox10,mat:verde,list:N.v,noOmbra:true}];
 chunks(hg,[{d:0,parti:base},{d:2600*q,parti:[{geo:geoBox10,mat:casa,list:F.b,col:F.bc},{geo:geoTetto,mat:tet,list:F.g,col:F.gc},{geo:geoBox10,mat:verde,list:N.v,noOmbra:true}]}],600,'_insulae');
 chunks(hg,[{d:0,parti:[{geo:geoBox10,mat:buio,list:N.bot,noOmbra:true},{geo:geoBox10,mat:cotto,list:N.por},{geo:geoBox10,mat:leg,list:N.pil}]},{d:1000*q,parti:[]}],600,'_insulae');
 ancientG.add(hg);ABITATO.push(hg);
 const lastr=new THREE.MeshLambertMaterial({color:C(0x6f6a62),polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});const vg=new THREE.Group();[7,8,9].forEach(w=>{const L=vie.filter(v=>v.w===w).map(v=>v.p);if(L.length){const m=ribbonMerge(L,w,lastr,0.7,14);m.userData.noOmbra=true;vg.add(m);}});
 catGroups.infra.push(vg);ancientG.add(vg);
 window.__citta={isolati:nIs,corpi:nCase,lontani:F.b.length};});
const ABITATO=[];
/* vegetation */
function trees(list,g){const r=rng(99),trunk=[],round=[],pine=[],cyp=[];const tc=[],pc=[];
 list.forEach(t=>{const gy=TH(t[0],t[1])-0.5,k=t[2]!=null?t[2]:r();if(k<0.45){const h=7+r()*6,s=3+r()*2.5;trunk.push([t[0],gy,t[1],0.5,h*0.5,0.5,0]);round.push([t[0],gy+h*0.62,t[1],s,s*0.85,s,0]);tc.push(new THREE.Color().setHSL(0.24+r()*0.06,0.42,0.13+r()*0.06));}
  else if(k<0.75){const h=11+r()*6,s=5+r()*3;trunk.push([t[0],gy,t[1],0.55,h,0.55,0]);pine.push([t[0],gy+h,t[1],s,s*0.35,s,0]);pc.push(new THREE.Color().setHSL(0.26+r()*0.04,0.4,0.11+r()*0.04));}
  else{const h=9+r()*7;cyp.push([t[0],gy,t[1],1.4,h,1.4,0]);}});
 const tm=lam(0x5b4632),fm=new THREE.MeshLambertMaterial({color:0xffffff});
 const gt=new THREE.CylinderGeometry(1,1,1,5,1,true).translate(0,0.5,0),gc=new THREE.ConeGeometry(1,1,6,1,true).translate(0,0.5,0);
 const lontani=[{geo:new THREE.OctahedronGeometry(1.08,0),mat:fm,list:round,col:tc},{geo:new THREE.SphereGeometry(1,6,3),mat:fm,list:pine,col:pc},{geo:gc,mat:M.cypress,list:cyp}];
 chunks(g,[{d:0,parti:[{geo:gt,mat:tm,list:trunk},{geo:new THREE.IcosahedronGeometry(1,1),mat:fm,list:round,col:tc},{geo:new THREE.SphereGeometry(1,9,5),mat:fm,list:pine,col:pc},{geo:gc,mat:M.cypress,list:cyp}]},{d:leggero?900:1500,parti:lontani}],2400);}
let alberiOggi=[];
step('Alberi e giardini',()=>{const r=rng(5),A=[],Mo=[];
 const hor=[[41.8890,12.4590,330,130],[41.9010,12.4580,420,140],[41.9080,12.4775,150,35],[41.9265,12.4470,700,700],[41.9150,12.4400,500,220]];
 GIARDINI.forEach(t=>A.push(t));HORTI.forEach(h=>{for(let i=0;i<h[3];i++){const a=r()*PI*2,d=Math.sqrt(r())*h[2]*0.97,x=h[0]+Math.cos(a)*d,z=h[1]+Math.sin(a)*d;if(TIBER.dist(x,z)>80&&inCity(x,z))A.push([x,z]);}});
 hor.forEach(hh=>{const[cx,cz]=P(hh[0],hh[1]);for(let i=0;i<hh[3];i++){const a=r()*PI*2,d=Math.sqrt(r())*hh[2];const x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(TIBER.dist(x,z)<80)continue;A.push([x,z]);}});
 for(let i=0;i<4200;i++){const x=-12000+r()*26000,z=-14000+r()*28000;if(inCity(x,z)||TIBER.dist(x,z)<70)continue;A.push([x,z]);}
 for(let i=0;i<900;i++){const t=TIBER.p[(r()*TIBER.p.length)|0],a=r()*PI*2,d=70+r()*140;const x=t[0]+Math.cos(a)*d,z=t[1]+Math.sin(a)*d;if(!inCity(x,z)&&TIBER.dist(x,z)>60)A.push([x,z,0.2]);}
 if(mG){for(let i=0;i<60000&&Mo.length<7000;i++){const x=-10000+r()*22000,z=-12500+r()*24000;if(mAt(mG,x,z)>127&&TIBER.dist(x,z)>60&&pip(GRAPOLY,x,z))Mo.push([x,z]);}}
 else PARKS.forEach(p=>{const n=Math.min(260,Math.round(p[2]*p[3]/4500));for(let i=0;i<n;i++){const a=r()*PI*2,d=Math.sqrt(r());const x=p[0]+Math.cos(a)*d*p[2],z=p[1]+Math.sin(a)*d*p[3];if(TIBER.dist(x,z)<70)continue;Mo.push([x,z]);}});
 const ta=new THREE.Group();trees(A,ta);ancientG.add(ta);alberiOggi=Mo;});

/* ---------- Modern Rome ---------- */
const passiOggi=[];const stepOggi=(label,fn)=>passiOggi.push([label,fn]);
const GRAref=new THREE.Group(),GRAg=new THREE.Group(),modRoadsG=new THREE.Group(),massG=new THREE.Group(),landG=new THREE.Group();
const MOD_ROADS=[
 [[41.9107,12.4765],[41.8962,12.4823]],[[41.8957,12.4830],[41.8932,12.4868],[41.8913,12.4906]],[[41.8963,12.4870],[41.8990,12.4910],[41.9020,12.4955]],
 [[41.8935,12.4877],[41.8960,12.4930],[41.8990,12.4990],[41.9010,12.5003]],[[41.8958,12.4768],[41.8975,12.4720],[41.8990,12.4680],[41.8998,12.4662]],[[41.9022,12.4665],[41.9022,12.4580]],
 [[41.8843,12.4885],[41.8800,12.4845],[41.8765,12.4810]],[[41.8970,12.4985],[41.8865,12.5050]],[[41.9010,12.4880],[41.9040,12.4990],[41.9080,12.5065]],
 [[41.8735,12.4935],[41.8540,12.4880],[41.8350,12.4745],[41.8200,12.4600],[41.7925,12.4490]],
 [[41.9390,12.4700],[41.9330,12.5000],[41.9190,12.5210],[41.9040,12.5300],[41.8950,12.5230],[41.8870,12.5160]],
 [[41.9040,12.5300],[41.9080,12.5600],[41.9118,12.6306]],[[41.8340,12.4380],[41.8300,12.4100],[41.8280,12.3755]],
 [[41.9083,12.5045],[41.9200,12.5180],[41.9335,12.5330],[41.9450,12.5500],[41.9610,12.5700],[41.9787,12.5714]],
 [[41.9350,12.5360],[41.9480,12.5410],[41.9600,12.5430],[41.9716,12.5412],[41.9850,12.5480],[41.9969,12.5482]],
 [[41.9098,12.4980],[41.9280,12.5050],[41.9420,12.5060],[41.9600,12.5070],[41.9800,12.5120],[42.0047,12.5234]],
 [[41.9355,12.4675],[41.9550,12.4780],[41.9750,12.4830],[41.9951,12.4773]],
 [[41.8737,12.5011],[41.8600,12.5150],[41.8400,12.5350],[41.8150,12.5600]],[[41.8848,12.5078],[41.8650,12.5300],[41.8490,12.5500],[41.8300,12.5830]],
 [[41.8880,12.5130],[41.8800,12.5400],[41.8700,12.5800],[41.8700,12.6180]],[[41.8914,12.5153],[41.8900,12.5500],[41.8900,12.6280]],
 [[41.9022,12.4580],[41.9050,12.4300],[41.9113,12.3917]],[[41.8850,12.4600],[41.8780,12.4300],[41.8650,12.3830]]];
const MOD_LAND=[];
stepOggi('GRA e strade di oggi',()=>{const aM=new THREE.MeshLambertMaterial({color:C(0x4d4f52),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const sM=new THREE.MeshLambertMaterial({color:C(0x6a6b6d),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const lineM=new THREE.MeshBasicMaterial({color:C(0xf2f2ec),polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});
 if(O){GRAg.add(ribbonMerge(O.gra.map(LL),15,aM,2.2,25));GRAg.add(ribbonMerge(O.mw.map(LL),15,aM,2,25));}else{GRAg.add(ribbon(GRA,36,aM,(x,z)=>TH(x,z)+2.2,25));GRAg.add(ribbon(GRA,1.6,lineM,(x,z)=>TH(x,z)+2.5,25));}setMask(GRAg,MM);scene.add(GRAg);
 if(O){modRoadsG.add(ribbonMerge(O.trunk.map(LL),13,sM,1.8,20));modRoadsG.add(ribbonMerge(O.primary.map(LL),9,sM,1.6,20));}
 else MOD_ROADS.forEach(r=>modRoadsG.add(ribbon(catmull(LL(r),3),16,sM,(x,z)=>TH(x,z)+1.6,20)));setMask(modRoadsG,MM);scene.add(modRoadsG);});
stepOggi('Palazzi di oggi',()=>{const r=rng(2026),list=[],cols=[];const pal=[0xe8c78f,0xdcae7d,0xe2a784,0xefe2c7,0xd8cbb4,0xc9c4bb,0xb9a48a,0xe9d6a8,0xd99a73].map(C);
 const excl=MON.filter(m=>m.ex>0&&!m.world);const T=TIBER,A=ANIENE;
 let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;GRA.forEach(p=>{mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mnz=Math.min(mnz,p[1]);mxz=Math.max(mxz,p[1]);});
 const eur=P(41.832,12.468);
 for(let z=mnz;z<mxz;){const dz=Math.abs(z)<4000?70:Math.abs(z)<7000?92:115;for(let x=mnx;x<mxx;){const dc=Math.hypot(x,z),cell=dc<4000?70:dc<7000?92:115;
   const jx=x+(r()-0.5)*cell*0.3,jz=z+(r()-0.5)*cell*0.3;x+=cell;
   if(!pip(GRAPOLY,jx,jz)||inZone(jx,jz))continue;if(mU){if(mAt(mU,jx,jz)<128||inPark(jx,jz)||mAt(mR,jx,jz)>90)continue;}else if(!pip(MODPOLY,jx,jz)||inPark(jx,jz))continue;const dT=T.dist(jx,jz);if(dT<(jz<-4500?380:95)||A.dist(jx,jz)<120)continue;
   let bad=false;for(const m of excl){if(Math.hypot(jx-m.x,jz-m.z)<(m.clr||m.ex)*0.9){bad=true;break;}}if(bad)continue;
   if(dc>6500&&r()<0.25)continue;
   const w=cell*(0.42+r()*0.3),d=cell*(0.42+r()*0.3);let h;
   if(dc<2600)h=15+r()*9;else if(dc<6000)h=r()<0.7?18+r()*14:10+r()*8;else{const t=r();h=t<0.5?9+r()*7:t<0.88?18+r()*16:36+r()*26;}
   if(Math.hypot(jx-eur[0],jz-eur[1])<1300&&r()<0.4)h=30+r()*30;
   const a=0.3*Math.sin(jx/900+1)+0.25*Math.cos(jz/700)+(r()<0.15?PI/2:0);list.push([jx,0,jz,w,h,d,a]);cols.push(pal[(r()*pal.length)|0]);}
  z+=dz;}
 const CAP=small?30000:40000;let L2=list,C2=cols;if(list.length>CAP){const keep=CAP/list.length,km=list.map(()=>r()<keep);L2=list.filter((_,i)=>km[i]);C2=cols.filter((_,i)=>km[i]);}
 L2.forEach(b=>{b[1]=minH(b[0],b[2],Math.max(b[3],b[5])/2)-1;});
 inst(massG,geoBox,M.modern,L2,C2);setMask(massG,MM);scene.add(massG);});
const realG=new THREE.Group(),streetG=new THREE.Group();
stepOggi('Edifici reali (centro e Porta di Roma)',()=>{if(!XD)return;const r=rng(77);
 const pal=[0xe8c78f,0xdcae7d,0xe2a784,0xefe2c7,0xd8cbb4,0xe9d6a8,0xd99a73,0xf0e4cc,0xc98f6a].map(C),palP=[0xe6e1d8,0xd8d3ca,0xefe7d6,0xd6c2a4,0xc9c4bb,0xe8c78f].map(C),church=C(0xeee6d2);
 const pos=[],nor=[],col=[];const surv=MON.filter(m=>m.survives&&m.ex>0&&!m.world);
 const defH={yes:0,apartments:20,residentia:18,house:8,detached:8,church:22,chapel:10,roof:4,kiosk:3,garage:3,garages:3,shed:3,greenhouse:3,terrace:3,retail:12,commercial:14,office:20,industrial:10,school:14,university:18,hospital:22,hotel:20,government:20,ruins:5,arch:12,temple:14,service:4,train_station:15};
 XD.b.split('\n').forEach(l=>{const f=l.split('|');if(f.length<3)return;let pts=LL(decE(f[2]));if(pts.length<4)return;if(Math.hypot(pts[0][0]-pts[pts.length-1][0],pts[0][1]-pts[pts.length-1][1])<0.5)pts.pop();if(pts.length<3)return;
  let A=0,cx=0,cz=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];A+=a[0]*b[1]-b[0]*a[1];cx+=a[0];cz+=a[1];}cx/=pts.length;cz/=pts.length;if(Math.abs(A)<30)return;
  if(f[1]==='ruins'||f[1]==='arch')return;if(surv.some(m=>Math.hypot(cx-m.x,cz-m.z)<m.ex*0.75))return;
  if(A<0)pts.reverse();
  const center=Math.hypot(cx,cz)<3500;let h=+f[0];if(!(h>0)){const d=defH[f[1]];h=d!=null&&d>0?d:(center?15+r()*9:(Math.abs(A)/2>600?18+r()*14:9+r()*9));}h=Math.min(h,140);
  let base=1e9,top=-1e9;pts.forEach(p=>{const t=TH(p[0],p[1]);if(t<base)base=t;if(t>top)top=t;});base-=1;const y1=top+h;
  const c=(f[1]==='church'||f[1]==='chapel')?church:(center?pal:palP)[(r()*(center?pal.length:palP.length))|0];
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;const nx=dz/L,nz=-dx/L;
   pos.push(a[0],base,a[1],b[0],base,b[1],b[0],y1,b[1],a[0],base,a[1],b[0],y1,b[1],a[0],y1,a[1]);for(let k=0;k<6;k++){nor.push(nx,0,nz);col.push(c.r,c.g,c.b);}}
  const tri=THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(p[0],p[1])),[]);
  tri.forEach(t=>{for(const k of[t[0],t[2],t[1]]){pos.push(pts[k][0],y1,pts[k][1]);nor.push(0,1,0);col.push(c.r,c.g,c.b);}});});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));
 const mat=wuv(TEX.modern,6,null,{ROOFPLAIN:'',roof:0x9a958c});mat.vertexColors=true;const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;realG.add(m);setMask(realG,MM);scene.add(realG);});
stepOggi('Strade e ferrovie di oggi',()=>{if(!XD)return;const byC={1:[],2:[],3:[],4:[]},rails=[];
 XD.st.split('\n').forEach(l=>{const f=l.split('|');if(f.length<3)return;const c=+f[1];(byC[c]||byC[3]).push(LL(decE(f[2])));});
 XD.lu.split('\n').forEach(l=>{const f=l.split('|');if(f[0]==='L'&&f.length>=4)rails.push(LL(decE(f[3])));});
 const sM=new THREE.MeshLambertMaterial({color:C(0x707174),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const pM=new THREE.MeshLambertMaterial({color:C(0x9a958c),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const rM=new THREE.MeshLambertMaterial({color:C(0x5b5048),polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5});
 streetG.add(ribbonMerge(byC[1],9,sM,1.5,20));streetG.add(ribbonMerge(byC[2],7,sM,1.4,20));streetG.add(ribbonMerge(byC[3],5,sM,1.3,15));streetG.add(ribbonMerge(byC[4],4,pM,1.3,15));
 streetG.add(ribbonMerge(rails,5,rM,1.6,25));setMask(streetG,MM);scene.add(streetG);});
stepOggi('Luoghi simbolo di oggi',()=>{const mk=(lat,lon,rot,fn)=>{const[x,z]=P(lat,lon);const g=new THREE.Group();g.position.set(x,minH(x,z,40),z);g.rotation.y=rot*D2R;fn(g);extendFoundations(g);landG.add(g);};
 const W=M.marble,T=M.trav,Mo=M.modern;
 if(!XD)mk(41.9022,12.4539,0,g=>{box(g,T,-20,0,0,150,46,30);box(g,T,-50,0,0,40,46,140);cyl(g,T,-50,46,0,21,22);dome(g,M.plaster,-50,68,0,21,27);cyl(g,W,-50,95,0,3,12);box(g,T,62,0,0,8,48,115);
  ring(g,T,190,0,0,120,100,108,88,19,-PI*0.95,-PI*0.05);ring(g,T,190,0,0,120,100,108,88,19,PI*0.05,PI*0.95);box(g,M.stone,190,0,0,2.6,25,2.6);});
 if(!XD)mk(41.8946,12.4831,-80,g=>{box(g,W,0,0,0,135,14,70);box(g,W,0,14,-12,120,26,30);for(let i=0;i<16;i++)col(g,-58+i*7.7,14,5,1,15);box(g,M.bronze,-55,40,-12,8,8,6);box(g,M.bronze,55,40,-12,8,8,6);});
 mk(41.9340,12.4547,90,g=>{cavea(g,M.plaster,0,0,0,150,115,80,45,28,6);ring(g,M.plaster,0,28,0,152,117,138,103,3);box(g,M.green,0,0,0,110,0.6,70);});
 if(!XD)mk(41.9716,12.5412,20,g=>{box(g,Mo,0,0,0,360,20,190);box(g,M.plaster,0,20,0,330,1,160);box(g,M.stone,0,0,160,380,0.6,120);});
 if(!XD)mk(41.8363,12.4658,0,g=>{box(g,M.marble,0,0,0,52,6,52);[0,1,2,3].forEach(i=>facadePlane(g,Math.sin(i*PI/2)*26.05,6,Math.cos(i*PI/2)*26.05,52,62,i*PI/2,6,false));box(g,M.marble,0,6,0,51.8,62,51.8);});
 if(!XD)mk(41.9009,12.5016,55,g=>{box(g,Mo,0,0,0,230,17,45);box(g,M.stone,110,0,0,50,1,300);});
 setMask(landG,MM);scene.add(landG);});
step('Tracciato del GRA',()=>{const refM=new THREE.MeshBasicMaterial({color:C(0x3d7bff),transparent:true,opacity:0.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8});
 const ref=ribbon(GRA,26,refM,(x,z)=>TH(x,z)+3,25);ref.renderOrder=3;GRAref.add(ref);setMask(GRAref,MA);scene.add(GRAref);});
const ombreggia=l=>l.forEach(g=>g.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.noOmbra;o.receiveShadow=true;if(o.userData.mid)pickables.push(o);}}));
stepOggi('Parchi di oggi',()=>{trees(alberiOggi,modernG);alberiOggi=null;setMask(modernG,MM);[GRAg,modRoadsG,streetG].forEach(g=>g.traverse(o=>{o.userData.noOmbra=true;}));ombreggia([modernG,GRAg,modRoadsG,massG,landG,streetG]);realG.traverse(o=>{if(o.isMesh)o.castShadow=true;});
 if(XD){XD.b=XD.st=XD.lu=null;}scene.updateMatrixWorld(true);ombreSporche();applyVisibility();});
let oggiPronta=0;function preparaOggi(fatto){if(oggiPronta===2){fatto();return;}if(oggiPronta===1)return;oggiPronta=1;$('#ldTit').textContent='Costruzione della Roma di oggi…';$('#loading').hidden=false;runSteps(0,passiOggi,()=>{oggiPronta=2;fatto();});}
step('Rifiniture',()=>{setMask(ancientG,MA);
 ombreggia([ancientG]);
 buildLabels();buildUI();applyVisibility();applyTheme();resize();scene.updateMatrixWorld(true);scene.autoUpdate=false;started=true;avvioDaIndirizzo();});

/* ---------- Labels ---------- */
const labelsEl=$('#labels'),LBL=[];
function mkLabel(text,cls,anchor,o){const el=document.createElement('div');el.className='lbl '+(cls||'');
 el.innerHTML=(o&&o.color?`<span class="dot" style="background:${o.color}"></span>`:'')+'<span></span>';el.lastChild.textContent=text;labelsEl.appendChild(el);
 const L=Object.assign({el,anchor,far:9000,side:'b',pri:1,w:text.length*6.9+24},o||{});LBL.push(L);return L;}
function buildLabels(){
 MON.forEach(m=>{const L=mkLabel(m.short||m.name,'',m.anchor,{color:CATS[m.cat].c,mon:m,side:m.survives?'b':'a',far:m.tier===1?16000:m.tier===2?5200:2500,pri:m.tier===1?5:3});
  L.el.tabIndex=0;L.el.setAttribute('role','button');L.el.addEventListener('click',e=>{e.stopPropagation();select(m,true);});
  L.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(m,true);}});m.label=L;});
 PLACES.forEach(p=>{const[x,z]=P(p.lat,p.lon);p.x=x;p.z=z;const gy=TH(x,z);p.target=new THREE.Vector3(x,gy,z);
  const L=mkLabel(p.name,'mod',new THREE.Vector3(x,gy+60,z),{place:p,layer:'luoghi',far:14000,pri:4});
  L.el.tabIndex=0;L.el.setAttribute('role','button');L.el.addEventListener('click',e=>{e.stopPropagation();select(p,true);});p.label=L;});
 HILLS.forEach(h=>{if(h.nolabel)return;mkLabel(h.n,'hill',new THREE.Vector3(h.x,TH(h.x,h.z)+12,h.z),{layer:'colli',far:h.A>50?16000:7000,pri:2});});
 roadLabels.forEach(r=>mkLabel(r.n,'road',new THREE.Vector3(r.x,TH(r.x,r.z)+8,r.z),{layer:'strade',side:'a',far:14000,pri:1}));
 SETTLE.forEach(s=>{if(s.n==='Fidenae')return;mkLabel(s.n,'road',new THREE.Vector3(s.x,TH(s.x,s.z)+30,s.z),{layer:'strade',side:'a',far:30000,pri:2});});
 [0,0.25,0.5,0.75].forEach(f=>{const p=GRA[Math.floor(f*(GRA.length-1))];mkLabel('GRA','gra',new THREE.Vector3(p[0],TH(p[0],p[1])+30,p[1]),{layer:'gra',far:60000,pri:3});});}

/* ---------- State, layers, modes ---------- */
const state={cats:{},mode:'ancient',split:0.5,abitato:true,cesare:false,gra:true,massa:true,strademod:true,etichette:true,luoghi:true,colli:true,strade:true};Object.keys(CATS).forEach(k=>state.cats[k]=true);
let started=false;
function addToggle(host,key,name,color,checked,onch){const lab=document.createElement('label');lab.className='lyr';
 lab.innerHTML=`<input type="checkbox" id="lyr-${key}" ${checked?'checked':''}><span class="sw" style="--c:${color}"></span><span></span>`;lab.lastChild.textContent=name;host.appendChild(lab);
 lab.querySelector('input').addEventListener('change',e=>{onch(e.target.checked);applyVisibility();});}
function buildUI(){const A=$('#lyrA'),Mo=$('#lyrM'),N=$('#lyrN');
 Object.entries(CATS).forEach(([k,v])=>addToggle(A,k,v.n,v.c,true,c=>state.cats[k]=c));
 addToggle(A,'abitato','Case e insulae (indicative)','#b9744f',true,c=>state.abitato=c);
 addToggle(A,'gra','Tracciato del GRA sulla mappa antica','var(--modern)',true,c=>state.gra=c);
 addToggle(Mo,'massa','Edifici di oggi (volumi generici)','#9a948a',true,c=>state.massa=c);
 addToggle(Mo,'strademod','GRA e strade principali','#55595e',true,c=>state.strademod=c);
 addToggle(N,'etichette','Monumenti','var(--accent)',true,c=>state.etichette=c);addToggle(N,'luoghi','Luoghi e quartieri di oggi','var(--modern)',true,c=>state.luoghi=c);
 addToggle(N,'colli','Colli','var(--muted)',true,c=>state.colli=c);addToggle(N,'strade','Vie consolari e centri antichi','var(--muted)',true,c=>state.strade=c);
 $('#lyr-cesare').addEventListener('change',e=>{state.cesare=e.target.checked;if(state.cesare&&state.mode!=='ancient')setMode('ancient');applyVisibility();});
 const go=$('#goto');const addOpt=(v,t,grp)=>{const o=document.createElement('option');o.value=v;o.textContent=t;grp.appendChild(o);};
 const g1=document.createElement('optgroup');g1.label='Luoghi di oggi';PLACES.forEach(p=>addOpt('p:'+p.id,p.name,g1));
 const gA=Object.entries(CATS).map(([k,v])=>{const g=document.createElement('optgroup');g.label=v.n;MON.filter(m=>m.cat===k).forEach(m=>addOpt('m:'+m.id,m.short||m.name,g));return g;});
 const g3=document.createElement('optgroup');g3.label='Viste';addOpt('v:wide','Tutta Roma fino al GRA',g3);addOpt('v:home','Il centro antico',g3);go.append(g3,...gA,g1);
 go.addEventListener('change',()=>{const v=go.value;go.value='';if(!v)return;const[t,id]=v.split(':');hideHint();
  if(t==='p')select(PLACES.find(p=>p.id===id),true);else if(t==='m')select(byId[id],true);else if(id==='wide')flyToPos(WIDE.pos.clone(),WIDE.tgt.clone(),2600);else flyToPos(HOME.pos.clone(),HOME.tgt.clone());});}
function monVisible(m){return state.cats[m.cat]&&!(state.cesare&&m.year>-44);}
function applyVisibility(){ombreSporche();ridisegna(4);MON.forEach(m=>{if(m.group)m.group.visible=monVisible(m);if(m.ghost)m.ghost.visible=state.mode!=='ancient'&&state.cats[m.cat];});[realG,streetG,massG,landG,GRAg,modRoadsG,modernG].forEach(g=>g.userData.oggi=true);modernG.visible=state.mode!=='ancient';ancientG.visible=GRAref.visible=state.mode!=='modern';
 Object.entries(catGroups).forEach(([k,arr])=>arr.forEach(g=>{if(!MON.some(m=>m.group===g))g.visible=state.cats[k];}));
 ABITATO.forEach(g=>g.visible=state.abitato);GRAref.visible=state.gra&&state.mode!=='modern';massG.visible=state.massa;landG.visible=state.massa;realG.visible=state.massa;streetG.visible=state.strademod;GRAg.visible=state.strademod;modRoadsG.visible=state.strademod;
 const c=$('#lyr-cesare');c.disabled=state.mode!=='ancient';
 if(state.cesare){$('#eyebrow').textContent='Anno 710 ab Urbe condita · la città vista da Cesare';$('#title').innerHTML='Roma, <em>44 a.C.</em>';}
 else if(state.mode==='modern'){$('#eyebrow').textContent='Dentro il Grande Raccordo Anulare';$('#title').innerHTML='Roma, <em class="m">oggi</em>';}
 else if(state.mode==='split'){$('#eyebrow').textContent='Trascina la tendina per confrontare';$('#title').innerHTML='Roma, <em>320</em> e <em class="m">oggi</em>';}
 else{$('#eyebrow').textContent='Anno 1073 ab Urbe condita · età di Costantino';$('#title').innerHTML='Roma, <em>320 d.C.</em>';}
 if(current&&current.group&&!monVisible(current)&&state.mode==='ancient')closeCard();}
function setMode(m){if(m!=='ancient'&&oggiPronta!==2){preparaOggi(()=>setMode(m));return;}state.mode=m;uiSporca=true;document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));
 $('#split').hidden=m!=='split';if(m!=='ancient'&&state.cesare){state.cesare=false;$('#lyr-cesare').checked=false;}applyVisibility();placeSplit();}
document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{setMode(b.dataset.mode);hideHint();}));
function placeSplit(){$('#split').style.left=(state.split*100)+'%';}
(function(){const k=$('#knob');let drag=false;k.addEventListener('pointerdown',e=>{drag=true;k.setPointerCapture(e.pointerId);e.preventDefault();});
 k.addEventListener('pointermove',e=>{if(!drag)return;const r=app.getBoundingClientRect();state.split=Math.min(0.95,Math.max(0.05,(e.clientX-r.left)/r.width));placeSplit();uiSporca=true;ridisegna();});
 k.addEventListener('pointerup',()=>drag=false);k.addEventListener('pointercancel',()=>drag=false);
 k.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){state.split=Math.max(0.05,state.split-0.05);placeSplit();uiSporca=true;ridisegna();}if(e.key==='ArrowRight'){state.split=Math.min(0.95,state.split+0.05);placeSplit();uiSporca=true;ridisegna();}});})();

/* ---------- Card ---------- */
let current=null;const card=$('#card');
function riquadroLezione(m){const q=$('#cLez'),L=(window.LEZIONI&&LEZIONI.luoghi[m.id])||[];q.innerHTML='';
 const metti=(id,frase)=>{const d=document.createElement('div');d.className='lez';if(!q.children.length){const h=document.createElement('div');h.className='lab';h.textContent='La lezione';q.append(h);}if(frase){const p=document.createElement('p');p.textContent=frase;d.append(p);}
  const a=document.createElement('a');a.className='btn lezb';a.href=LEZIONE_URL.replace('{id}',encodeURIComponent(id));a.dataset.lezione=id;a.textContent='Apri «'+LEZIONI.titoli[id]+'»';d.append(a);q.append(d);};
 const tp=tour.on&&tour.p;if(tp){metti(tp.lezione,'');q.hidden=false;return;}
 L.forEach(x=>metti(x[0],x[1]));q.hidden=!L.length;}
const selRing=new THREE.Mesh(new THREE.RingGeometry(0.965,1,96).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x9b2d20,transparent:true,opacity:0.9,depthTest:false}));
selRing.renderOrder=12;selRing.visible=false;selRing.layers.mask=7;scene.add(selRing);
function select(m,fly){hideHint();current=m;card.hidden=false;document.body.classList.add('con-scheda');$('#layers').hidden=true;$('#bLayers').setAttribute('aria-pressed','false');mostraPercorsi(false);const isP=!!m.then,tp=tour.on&&tour.p,tap=tp&&tp.tappe[tour.i];
 $('#cCaesar').innerHTML='';$('#cCert').hidden=true;$('#cCat').innerHTML=isP?'<i style="background:var(--modern)"></i>':`<i style="background:${CATS[m.cat].c}"></i>`;
 if(tap){$('#cCat').append('Percorso · '+tp.titolo);$('#cName').textContent=tap.t;$('#cLatin').textContent=m.name;$('#cFacts').hidden=true;
  $('#cLab1').textContent='All’epoca · '+tp.epoca;$('#cDesc').textContent=tap.allora;$('#cLab2').textContent='Che cosa venne dopo';$('#cOggi').textContent=tap.poi;}
 else{$('#cName').textContent=m.name;$('#cLab2').textContent='Oggi';
  if(isP){$('#cCat').append('Luoghi di oggi');$('#cLatin').textContent=m.sub||'';$('#cFacts').hidden=true;$('#cLab1').textContent='Nel 320 d.C.';$('#cDesc').textContent=m.then;$('#cOggi').textContent=m.now;}
  else{$('#cCat').append(CATS[m.cat].n);$('#cLatin').textContent=m.latin;$('#cFacts').hidden=false;$('#cDate').textContent=m.when;$('#cDims').textContent=m.dims;$('#cLab1').textContent='Storia';$('#cDesc').textContent=m.desc;$('#cOggi').textContent=m.oggi;
   $('#cCaesar').innerHTML=m.year<=-44?'<span class="pill y">44 a.C.</span><span>Esisteva già alla morte di <b>Giulio Cesare</b>.</span>':'<span class="pill n">dopo il 44 a.C.</span><span>Costruito dopo la morte di <b>Giulio Cesare</b>.</span>';
   const ce=window.CERTEZZE&&CERTEZZE[m.id];if(ce){$('#cCertT').textContent=ce;$('#cCert').hidden=false;}}}
 riquadroLezione(m);card.scrollTop=0;
 LBL.forEach(L=>L.el.classList.toggle('sel',L.mon===m||L.place===m));
 const R=isP?Math.max(120,(m.view||900)*0.18):Math.max(40,m.ex||60);selRing.scale.set(R,1,R);selRing.position.set(m.x,m.target.y+3,m.z);selRing.visible=true;
 updateTourUI();uiSporca=true;ridisegna(4);if(fly)flyTo(m);}
function closeCard(){current=null;card.hidden=true;document.body.classList.remove('con-scheda');selRing.visible=false;LBL.forEach(L=>L.el.classList.remove('sel'));if(tour.on)stopTour();uiSporca=true;ridisegna(4);}
$('#cClose').addEventListener('click',closeCard);$('#cFly').addEventListener('click',()=>current&&flyTo(current));

/* ---------- Camera ---------- */
let tween=null;
function flyToPos(pos,tgt,dur){if(calmo.matches){tween=null;camera.position.copy(pos);controls.target.copy(tgt);ridisegna(4);return;}
 tween={t0:performance.now(),dur:dur||2200,fp:camera.position.clone(),ft:controls.target.clone(),tp:pos,tt:tgt};}
function flyTo(m){const d=(m.view||400)*Math.pow(Math.max(1,1.3/camera.aspect),0.6),az=controls.getAzimuthalAngle()+(tour.on?0.3:0),el=0.62,t=m.target.clone();
 flyToPos(new THREE.Vector3(t.x+Math.sin(az)*Math.cos(el)*d,t.y+Math.sin(el)*d,t.z+Math.cos(az)*Math.cos(el)*d),t,Math.min(4200,1800+camera.position.distanceTo(t)*0.12));}
const ease=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
/* con la scheda aperta il luogo scelto resta al centro della parte libera dello schermo */
let vox=0,voy=0;
function inquadra(){let tx=0,ty=0;if(current&&!card.hidden&&state.mode!=='split'){if(W<=760)ty=card.offsetHeight*0.42;else tx=-(card.offsetWidth+16)*0.42;}
 const dx=tx-vox,dy=ty-voy;if(Math.abs(dx)<0.5&&Math.abs(dy)<0.5){if(!dx&&!dy)return false;vox=tx;voy=ty;}else{const k=calmo.matches?1:0.14;vox+=dx*k;voy+=dy*k;}
 if(vox||voy)camera.setViewOffset(W,Hh,Math.round(vox),Math.round(voy),W,Hh);else camera.clearViewOffset();return true;}
controls.addEventListener('start',()=>{tween=null;hideHint();});
$('#bReset').addEventListener('click',()=>flyToPos(HOME.pos.clone(),HOME.tgt.clone()));
$('#compass').addEventListener('click',()=>{const t=controls.target.clone(),off=camera.position.clone().sub(t);const r=Math.hypot(off.x,off.z);flyToPos(new THREE.Vector3(t.x,camera.position.y,t.z+r),t,900);});

/* ---------- Tour ---------- */
const GIRO=[['foro'],['cesare'],['traiano'],['campidoglio'],['palatino'],['circo'],['colosseo'],['arco'],['massenzio'],['pompeo'],['pantheon'],['domiziano'],['adriano'],['diocleziano'],['caracalla'],['mura'],
 ['laterano'],['elena'],['acquedotto'],['circomassenzio'],['cecilia'],['sanpietro'],['milvio'],['fidenae'],['faonte'],['p:portadiroma','split']];
const tour={on:false,i:0,p:null};
const tappe=()=>tour.p?tour.p.tappe.map(t=>[t.l,t.modo,t.cesare]):GIRO;
const stopObj=s=>s[0].startsWith('p:')?PLACES.find(p=>p.id===s[0].slice(2)):byId[s[0]];
function metticesare(v){v=!!v;if(state.cesare===v)return;state.cesare=v;$('#lyr-cesare').checked=v;applyVisibility();}
function startTour(p){tour.p=p||null;tour.on=true;tour.i=0;$('#bTour').textContent='Esci';$('#bTour').setAttribute('aria-pressed','true');gotoStop();}
function percorso(id){const p=(window.PERCORSI||[]).find(q=>q.id===id);if(p)startTour(p);return!!p;}
function stopTour(){tour.on=false;tour.p=null;metticesare(false);$('#bTour').textContent='Percorsi';$('#bTour').setAttribute('aria-pressed','false');updateTourUI();}
function gotoStop(){const s=tappe()[tour.i],m=stopObj(s),vai=()=>{if(!tour.on||tappe()[tour.i]!==s&&tappe()[tour.i][0]!==s[0])return;metticesare(s[2]);if(m.cat&&!state.cats[m.cat]){state.cats[m.cat]=true;const cb=$('#lyr-'+m.cat);if(cb)cb.checked=true;applyVisibility();}select(m,true);};
 const modo=s[1]||'ancient';if(modo!=='ancient'&&oggiPronta!==2){preparaOggi(()=>{setMode(modo);vai();});return;}if(state.mode!==modo)setMode(modo);vai();}
function updateTourUI(){const n=tappe().length;$('#tourCtl').hidden=!tour.on;$('#tN').textContent=(tour.i+1)+' / '+n;$('#tPrev').disabled=tour.i===0;$('#tNext').textContent=tour.i===n-1?'Fine':'Avanti ›';$('#cFly').hidden=tour.on;}
function mostraPercorsi(v){const p=$('#percorsi');if(p.hidden===!v)return;p.hidden=!v;$('#bTour').setAttribute('aria-expanded',String(v));if(v){$('#layers').hidden=true;$('#bLayers').setAttribute('aria-pressed','false');if(current)closeCard();}uiSporca=true;ridisegna();}
(function(){const h=$('#elencoPercorsi');const voce=(tit,sot,fn)=>{const b=document.createElement('button');b.className='perc';const t=document.createElement('b'),s=document.createElement('span');t.textContent=tit;s.textContent=sot;b.append(t,s);b.addEventListener('click',()=>{mostraPercorsi(false);fn();});h.append(b);return b;};
 (window.PERCORSI||[]).forEach(p=>{voce(p.titolo,p.epoca+' · '+p.tappe.length+' tappe · '+p.sotto,()=>startTour(p)).dataset.percorso=p.id;});voce('Giro completo','320 d.C. · '+GIRO.length+' tappe · Dai fori alla campagna',()=>startTour(null)).dataset.percorso='giro';})();
$('#pClose').addEventListener('click',()=>mostraPercorsi(false));
$('#bTour').addEventListener('click',()=>{if(tour.on){stopTour();closeCard();}else mostraPercorsi($('#percorsi').hidden);hideHint();});
$('#tNext').addEventListener('click',()=>{if(tour.i<tappe().length-1){tour.i++;gotoStop();}else{const g=!tour.p;stopTour();closeCard();const v=g?WIDE:HOME;flyToPos(v.pos.clone(),v.tgt.clone(),3000);}});
$('#tPrev').addEventListener('click',()=>{if(tour.i>0){tour.i--;gotoStop();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#percorsi').hidden)mostraPercorsi(false);else if(!$('#layers').hidden)$('#bLayers').click();else if(current)closeCard();}});
/* ?luogo=<id> apre la mappa su un luogo; ?percorso=<id> avvia un percorso */
function avvioDaIndirizzo(){const q=new URLSearchParams(location.search),l=q.get('luogo'),p=q.get('percorso');if(p){if(p==='giro')startTour(null);else percorso(p);return;}
 if(!l)return;const m=(Object.prototype.hasOwnProperty.call(byId,l)&&byId[l])||PLACES.find(k=>k.id===l);if(!m)return;select(m,true);if(tween){camera.position.copy(tween.tp);controls.target.copy(tween.tt);tween=null;}ridisegna(5);}
$('#bLayers').addEventListener('click',()=>{const p=$('#layers');p.hidden=!p.hidden;$('#bLayers').setAttribute('aria-pressed',String(!p.hidden));mostraPercorsi(false);uiSporca=true;ridisegna();hideHint();});

/* ---------- Picking ---------- */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null;
function visibleChain(o){while(o){if(!o.visible)return false;o=o.parent;}return true;}
function sideAt(cx){if(state.mode==='split'){const r=app.getBoundingClientRect();return(cx-r.left)<r.width*state.split?'a':'m';}return state.mode==='modern'?'m':'a';}
function pickAt(cx,cy){const r=canvas.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);ray.layers.mask=sideAt(cx)==='a'?3:5;
 const hits=ray.intersectObjects(pickables.filter(visibleChain),false);for(const h of hits){const id=h.object.userData.mid;if(!id)continue;
  if(id==='_insulae')return INFO.insulae;if(id==='_ville')return INFO.ville;if(id==='_tombe')return INFO.tombe;if(byId[id])return byId[id];}return null;}
const INFO={
 insulae:{id:'_insulae',name:'Case e insulae',latin:'Insulae et domus',cat:'fori',year:-600,when:'Tutta la storia della città',dims:'Case di 2–6 piani',
  desc:'La maggior parte dei romani viveva in insulae, caseggiati d’affitto con botteghe (tabernae) al piano terra e appartamenti sopra; i più ricchi in domus a un piano con atrio e giardino. I cataloghi regionari del IV secolo elencano circa 46.000 insulae e 1.790 domus, ma il significato esatto di questi numeri è discusso. La popolazione è stimata spesso tra 500.000 e un milione di abitanti, con grande incertezza. Nella mappa le vie principali seguono all’incirca tracciati noti; isolati, case e giardini sono inventati e servono a dare l’idea di una città fitta.',
  oggi:'Restano poche insulae visibili, come quella dell’Ara Coeli ai piedi del Campidoglio; molti edifici del centro poggiano su fondazioni romane.'},
 ville:{id:'_ville',name:'Ville rustiche',latin:'Villae rusticae',cat:'ville',year:-300,when:'Dall’età repubblicana',dims:'Complessi agricoli di varia grandezza',
  desc:'Fuori dalle mura la campagna era punteggiata di ville: fattorie con parte padronale, magazzini, frantoi, vigne e orti che rifornivano la città. Le più ricche avevano terme e giardini. Le ville della mappa sono disposte a caso lungo le strade, per dare l’idea del paesaggio.',
  oggi:'Resti di ville emergono spesso durante i lavori edilizi nei quartieri periferici, anche entro il GRA.'},
 tombe:{id:'_tombe',name:'Sepolcri lungo le vie',latin:'Sepulcra',cat:'memorie',year:-300,when:'Dall’età repubblicana',dims:'Dai piccoli recinti ai grandi mausolei',
  desc:'La legge vietava di seppellire i morti dentro la città, così le strade in uscita erano fiancheggiate da tombe per chilometri: recinti, altari, torri e grandi tamburi come quello di Cecilia Metella. La Via Appia ne era la più ricca. I sepolcri della mappa sono indicativi.',
  oggi:'Il tratto più suggestivo sopravvive lungo l’Appia Antica, dentro il parco regionale.'}};
Object.values(INFO).forEach(o=>{o.x=0;o.z=0;o.target=new THREE.Vector3();o.view=500;});
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()};});
canvas.addEventListener('pointerup',e=>{if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);if(moved<6&&performance.now()-down.t<600){const m=pickAt(e.clientX,e.clientY);
 if(m){if(m.id&&m.id[0]==='_'){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
   const h=ray.intersectObjects(pickables.filter(visibleChain),false)[0];if(h){m.x=h.point.x;m.z=h.point.z;m.target.copy(h.point);}}select(m,false);}}down=null;});
let lastHover=0;canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons||!started)return;const now=performance.now();if(now-lastHover<200)return;lastHover=now;canvas.style.cursor=pickAt(e.clientX,e.clientY)?'pointer':'';});

/* ---------- Theme & resize ---------- */
let hintGone=false;function hideHint(){if(!hintGone){hintGone=true;$('#hint').classList.add('gone');}}
function isDark(){const t=document.documentElement.getAttribute('data-theme');if(t)return t==='dark';return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches;}
function applyTheme(){const d=isDark();paintSky(d?0x1c2740:0x6f9fc8,d?0x6a5a58:0xdfe6e2);scene.fog.color.copy(C(d?0x55505a:0xd6dedb));
 hemi.color.copy(C(d?0x8090b8:0xdfeaf2));hemi.groundColor.copy(C(d?0x3a3026:0x8a7a5a));hemi.intensity=d?0.5:0.8;
 SOLI.forEach(l=>{l.color.copy(C(d?0xffa066:0xfff0da));l.intensity=d?1.4:1.75;});ombreSporche();ridisegna(4);SUNDIR.set(d?-0.8:-0.55,d?0.32:0.7,d?0.35:0.45).normalize();renderer.toneMappingExposure=d?0.95:1.0;
 selRing.material.color.copy(C(d?0xe2674f:0x9b2d20));}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);}catch(e){}
new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
let W=1,Hh=1;function resize(){W=app.clientWidth||1;Hh=app.clientHeight||1;renderer.setSize(W,Hh,false);camera.aspect=W/Hh;camera.updateProjectionMatrix();uiSporca=true;ridisegna(3);}
new ResizeObserver(resize).observe(app);resize();

/* ---------- HUD ---------- */
const sBar=$('#sBar'),sTxt=$('#sTxt'),needle=$('#needle');const vA=new THREE.Vector3(),vB=new THREE.Vector3(),vR=new THREE.Vector3();
function updateHud(){const t=controls.target;vR.setFromMatrixColumn(camera.matrixWorld,0);vA.copy(t).project(camera);vB.copy(t).addScaledVector(vR,100).project(camera);
 const px=Math.abs(vB.x-vA.x)*W/2;if(px>0){const mpp=100/px;const opts=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000];let p=opts[0];for(const o of opts)if(o*1.48/mpp<=140)p=o;
  sBar.style.width=Math.min(150,Math.round(p*1.48/mpp))+'px';const m=Math.round(p*1.48);
  sTxt.textContent=p===1000?'1 miglio romano ≈ 1,48 km':p>1000?(p/1000)+' miglia romane ≈ '+(m/1000).toLocaleString('it-IT',{maximumFractionDigits:1})+' km':p.toLocaleString('it-IT')+' passus ≈ '+m.toLocaleString('it-IT')+' m';}
 needle.style.transform=`rotate(${controls.getAzimuthalAngle()}rad)`;}

/* ---------- Loop ---------- */
const tmp=new THREE.Vector3();let frame=0;const placed=[];
function labelVisible(L){if(L.mon)return state.etichette&&monVisible(L.mon);if(L.place)return state.luoghi;if(L.layer==='colli')return state.colli;if(L.layer==='strade')return state.strade;
 if(L.layer==='gra')return state.mode==='ancient'?state.gra:state.strademod||state.gra;return true;}
/* etichette: non si coprono fra loro e non finiscono sotto i pannelli */
let uiRett=[],ordine=null,ordPer=null;
function rettUI(){uiSporca=false;const r0=app.getBoundingClientRect();uiRett=[];document.querySelectorAll('.brand,.seg,.barra>*,#layers,#percorsi,#card,.scale,.compass,#split .knob,#split .tag,#hint').forEach(e=>{if(e.id==='hint'&&hintGone)return;const r=e.getBoundingClientRect();if(r.width&&r.height)uiRett.push([r.left-r0.left-5,r.top-r0.top-5,r.right-r0.left+5,r.bottom-r0.top+5]);});}
function updateLabels(){if(uiSporca)rettUI();placed.length=0;const sx=W*state.split,cl=current&&current.label;if(!ordine||ordPer!==cl){ordPer=cl;ordine=LBL.slice().sort((a,b)=>(b===cl?99:b.pri)-(a===cl?99:a.pri));}
 const agg=[];
 for(const L of ordine){let show=labelVisible(L),x=0,y=0,d=0;
  if(show){d=camera.position.distanceTo(L.anchor);if(d>L.far)show=false;else{tmp.copy(L.anchor).project(camera);if(tmp.z>1||tmp.x<-1.1||tmp.x>1.1||tmp.y<-1.1||tmp.y>1.1)show=false;else{x=(tmp.x+1)/2*W;y=(1-tmp.y)/2*Hh;}}}
  if(show){const side=state.mode==='split'?(x<sx?'a':'m'):state.mode==='modern'?'m':'a';if(L.side!=='b'&&L.side!==side)show=false;}
  if(show){if(!L.mis){if(L.shown===false)L.el.style.display='';L.mis=[L.el.offsetWidth||L.w,L.el.offsetHeight||22];L.shown=undefined;}
   const w=L.mis[0]+6,h=L.mis[1]+4,x0=x-w/2,y0=y-h;if(x0<-4||x0+w>W+4)show=false;
   if(show)for(const l of[uiRett,placed]){for(const r of l)if(x0<r[2]&&x0+w>r[0]&&y0<r[3]&&y0+h>r[1]){show=false;break;}if(!show)break;}
   if(show)placed.push([x0,y0,x0+w,y0+h]);}
  if(show)agg.push(L,x,y,d);else if(L.shown!==false){L.el.style.display='none';L.shown=false;}}
 for(let i=0;i<agg.length;i+=4){const L=agg[i];L.el.style.transform=`translate(-50%,-100%) translate(${agg[i+1]|0}px,${agg[i+2]|0}px)`;L.el.style.zIndex=String(L.pri);if(L.shown!==true){L.el.style.display='';L.shown=true;}}}
function ombra(l,S,now){const u=l.userData,T=controls.target;if(!u.sporca&&Math.abs(u.S-S)<S*0.07&&u.t.distanceTo(T)<S*0.05)return;if(!u.sporca&&(tween||leggero)&&now-u.n<(leggero?220:90)&&u.S){ridisegna(2);return;}
 u.sporca=false;u.S=S;u.t.copy(T);u.n=now;const sc=l.shadow.camera,K=S*1.12;sc.left=-K;sc.right=K;sc.top=K;sc.bottom=-K;sc.near=10;sc.far=S*6+4000;sc.updateProjectionMatrix();l.target.position.copy(T);l.position.copy(T).addScaledVector(SUNDIR,S*2.5+1500);l.target.updateMatrixWorld();l.updateMatrixWorld();l.shadow.needsUpdate=true;}
function renderSide(mask,modern,x,w){camera.layers.mask=mask;if(terrainMat)terrainMat.userData.uModern.value=modern?1:0;renderer.setScissor(x,0,w,Hh);renderer.render(scene,camera);}
/* si ridisegna solo quando qualcosa cambia; se i fotogrammi rallentano, cala la risoluzione */
let prima=0,media=16,nLenti=0,nFr=0;
function adatta(now,attivo){const d=now-prima;prima=now;if(!attivo||d>400||window.__forza){nLenti=0;return;}media+=(d-media)*0.08;if(media>34&&++nLenti>24&&dpr>1){dpr=Math.max(1,dpr*0.82);renderer.setPixelRatio(dpr);renderer.setSize(W,Hh,false);nLenti=0;media=22;}}
function loop(now){requestAnimationFrame(loop);if(!started)return;
 if(tween){const k=Math.min(1,(now-tween.t0)/tween.dur),e=ease(k);camera.position.lerpVectors(tween.fp,tween.tp,e);camera.position.y+=Math.sin(PI*e)*tween.fp.distanceTo(tween.tp)*0.1;
  controls.target.lerpVectors(tween.ft,tween.tt,e);if(k>=1)tween=null;ridisegna(3);}
 const mosso=controls.update(),spost=inquadra();if(mosso||spost)ridisegna(2);
 const attivo=sporco>0||window.__forza;adatta(now,attivo);if(!attivo)return;sporco--;
 const dist=camera.position.distanceTo(controls.target);
 const alt=Math.max(2,camera.position.y-TH(camera.position.x,camera.position.z)),near=Math.max(1,Math.min(90,dist*0.035,alt*0.4));if(Math.abs(near-camera.near)>camera.near*0.08){camera.near=near;camera.updateProjectionMatrix();}
 const S=Math.min(9000,Math.max(350,dist*1.1));
 scene.fog.near=Math.max(4000,dist*1.1);scene.fog.far=Math.max(24000,dist*2.4);sky.position.copy(camera.position);sky.updateMatrixWorld();selRing.updateMatrixWorld();
 if(state.mode!=='modern')ombra(sun,S,now);if(state.mode!=='ancient')ombra(sunM,S,now);
 if(state.mode==='split'){const sx=Math.round(W*state.split);renderSide(3,false,0,sx);renderSide(5,true,sx,W-sx);}
 else renderSide(state.mode==='modern'?5:3,state.mode==='modern',0,W);
 if(!leggero||(nFr++&1)===0||sporco<=0)updateLabels();if((frame++&3)===0||sporco<=0)updateHud();}
requestAnimationFrame(loop);runSteps(0);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{LBL.forEach(L=>L.mis=null);uiSporca=true;ridisegna(3);});
window.__roma={MON,PLACES,camera,controls,select,setMode,state,flyToPos,WIDE,LBL,percorso,startTour,pickAt,scene,renderer,info:()=>({dpr,ms:+media.toFixed(1),fermo:sporco<=0,forza:window.__forza}),oggi:()=>oggiPronta};
})();
