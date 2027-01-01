import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rnd,clamp} from './flight.js';
export const pi=Math.PI, navy=0x12294c,ink=0x101b32,orange=0xff552d,gold=0xffbc20,mint=0x00b5b1,cream=0xfff4db,white=0xfafafa;
const geo=new Map(),mats=new Map();
export function paint(c,rough=.52,metal=0){
 if(typeof c==='object')return c;
 const k=c+'/'+rough+'/'+metal;
 if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal}));
 return mats.get(k)
}
export const metal=paint(0x94a8bf,.31,.61),tyre=paint(0x162130,.89);
export const lit=c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.25});
export function add(g,m,x,y,z){m.position.set(x,y,z);g.add(m);return m}
export const group=(g,x=0,y=0,z=0)=>add(g,new T.Group(),x,y,z);
function shape(g,key,create,c,x,y,z,w,h,d){
 if(!geo.has(key))geo.set(key,create());
 const m=add(g,new T.Mesh(geo.get(key),paint(c)),x,y,z);
 m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;return m
}
export function box(g,c,x,y,z,w,h,d,r=0){
 if(!r)return shape(g,'cube',()=>new T.BoxGeometry(),c,x,y,z,w,h,d);
 const key=[w,h,d,r].join(',');
 return shape(g,key,()=>new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z,1,1,1);
}
export const ball=(g,c,x,y,z,w,h=w,d=w)=>shape(g,'ball',()=>new T.SphereGeometry(.5,20,14),c,x,y,z,w,h,d);
export function tube(g,c,x,y,z,w,h,axis='y',n=24,ratio=1){
 const m=shape(g,'tube'+n+'|'+ratio,()=>new T.CylinderGeometry(.5*ratio,.5,1,n),c,x,y,z,w,h,w);
 if(axis==='x')m.rotation.z=-pi/2;if(axis==='z')m.rotation.x=pi/2;return m
}
export function ring(g,c,x,y,z,r,t){
 return shape(g,'ring'+r+'/'+t,()=>new T.TorusGeometry(r,t,8,32),c,x,y,z,1,1,1)
}
export function canvas(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);
 const tx=new T.CanvasTexture(el);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx
}
export function decal(g,x,y,z,w,h,draw){
 const map=canvas(768,256,draw);
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
 const face=shape(g,'plane',()=>new T.PlaneGeometry(),mat,x,y,z,w,h,1);face.castShadow=face.receiveShadow=false;return face
}
export function label(g,x,y,z,w,h,str,bg='#112848',fg='#fff7e0'){
 return decal(g,x,y,z,w,h,(c,W,H)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
 c.fillStyle=fg;c.font='1000 174px Arial Black,Segoe UI,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(str,W/2,H*.53,W*.95)})
}
const surfaceCache={};
export function surface(kind){
 if(surfaceCache[kind])return surfaceCache[kind];
 const rand=rnd(58),caution=kind==='warning',carpet=kind==='carpet';
 const albedo=canvas(512,512,(c,w,h)=>{
  c.fillStyle=({asphalt:'#778291',warning:'#ffbd17',carpet:'#367e94',metal:'#dae4e8'})[kind];c.fillRect(0,0,w,h);
  if(caution){c.fillStyle='#20273f';for(let i=-512;i<800;i+=128){c.beginPath();c.moveTo(i,0);c.lineTo(i+64,0);c.lineTo(i-448,h);c.lineTo(i-512,h);c.fill()}}
  if(carpet)for(let j=0;j<512;j+=6){c.fillStyle='#061b3b33';c.fillRect(0,j,w,2)}
  if(kind==='metal')for(let i=0;i<512;i+=128){c.fillStyle='#24385f39';c.fillRect(i,0,2,h);for(let j=12;j<512;j+=32){c.beginPath();c.arc(i+9,j,3,0,pi*2);c.fill()}}
  for(let i=0;i<30000;i++){c.fillStyle=rand()>.45?'#fff2':'#06112423';c.fillRect(rand()*w,rand()*h,rand()*3,1)}
 });
 const normal=canvas(512,512,(c,w,h)=>{const pix=c.createImageData(w,h);for(let i=0;i<pix.data.length;i+=4){
  pix.data[i]=123+rand()*10;pix.data[i+1]=carpet?128+Math.sin(i/2048)*22:121+rand()*14;pix.data[i+2]=pix.data[i+3]=255
 }c.putImageData(pix,0,0)});
 const rough=canvas(512,512,(c,w,h)=>{c.fillStyle='#ddd';c.fillRect(0,0,w,h);for(let i=0;i<16000;i++){c.fillStyle='#28303028';c.fillRect(rand()*w,rand()*h,rand()*8,3)}});
 normal.colorSpace=rough.colorSpace=T.NoColorSpace;
 for(const tx of [normal,albedo,rough]){tx.wrapS=tx.wrapT=T.RepeatWrapping;if(!caution)tx.repeat.set(4,4)}
 return surfaceCache[kind]=new T.MeshStandardMaterial({map:albedo,normalMap:normal,roughnessMap:rough,roughness:kind==='metal'?.45:.88})
}
// Batch stationary parts with a shared material. Moving pivots remain independent.
export function bake(root){
 root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),batches=new Map();
 root.traverse(m=>{
  if(!m.isMesh||m.material.transparent||m.isInstancedMesh)return;
  const key=m.material;
  if(!batches.has(key))batches.set(key,[]);batches.get(key).push(m)
 });
 for(const [mat,list] of batches){
  if(list.length<2)continue;
  const objects=list.map(m=>{
   const part=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
   part.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));m.removeFromParent();return part
  });
  const mesh=new T.Mesh(mergeGeometries(objects),mat);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.merged=true;root.add(mesh);
  objects.forEach(g=>g.dispose())
 }
}
let shadow;
export function shade(g,x,z,w=1,d=.7,y=.012){
 if(!shadow)shadow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvas(128,128,c=>{let v=c.createRadialGradient(64,64,0,64,64,64);v.addColorStop(0,'rgba(10,20,51,.52)');v.addColorStop(.58,'rgba(10,20,51,.24)');v.addColorStop(1,'rgba(10,20,51,0)');c.fillStyle=v;c.fillRect(0,0,128,128)})});
 const m=shape(g,'plane',()=>new T.PlaneGeometry(),shadow,x,y,z,w,d,1);m.rotation.x=-pi/2;m.castShadow=m.receiveShadow=false;return m
}
const colors=[0xff7835,0x834493,0x1888dd,0xf35381,0x078c80,0xf6ae17,0xe43a35],skins=[0xf5ae75,0x9e4e31,0xf3c8a2,0xc67f4d,0x6c3828],hair=[0x462236,0x211932,0xdf8c20,0x5e2e20,0x261c2f,0x472c21,0x1d2431];
export function figure(parent,look=0,skin=0,type=0,agent=false){
 const root=group(parent),body=group(root),head=group(body,0,1.76,0),coat=agent?navy:colors[look],flesh=skins[skin],h=type===4?0xdedbd6:hair[look],legs=[],arms=[],brows=[];
 const size=type===2?1.21:1;
 box(body,coat,0,.92,0,.85*size,.96,.64,.24);
 box(body,agent?gold:cream,0,1.25,.244,.31,.22,.078,.04);
 box(body,agent?orange:coat,0,1.14,.327,.087,.28,.045,.02);
 box(body,ink,0,.604,0,.85*size,.106,.655,.05);
 box(body,gold,0,.604,.341,.16,.09,.029,.01);
 box(head,flesh,0,0,0,1.06,.99,.9,.295);
 ball(head,flesh,0,-.072,.47,.17,.147,.135);
 const mouth=ball(head,0x492237,0,-.242,.445,.245,.13,.032);
 const lips=ball(head,white,0,-.228,.46,.18,.052,.022);
 for(const sign of [-1,1]){
  ball(head,flesh,sign*.532,-.053,-.012,.205,.29,.19);
  ball(head,white,sign*.22,.008,.411,.248,.313,.116);
  ball(head,ink,sign*.216,.007,.466,.124,.19,.047);
  ball(head,white,sign*.216-.021,.045,.493,.041);
  ball(head,0xed7461,sign*.356,-.115,.421,.129,.058,.028);
  brows.push(box(head,h,sign*.234,.204,.439,.245,.066,.06,.03));
  const leg=group(body,sign*.225,.54,0);legs.push(leg);
  box(leg,agent?ink:0x283c66,0,-.2,0,.34,.5,.36,.112);box(leg,type===5?metal:ink,0,-.416,.061,.39,.247,.54,.105);
  const arm=group(body,sign*.45*size,1.21,0);arms.push(arm);
  box(arm,coat,sign*.067,-.218,0,.32,.55,.36,.15);ball(arm,flesh,sign*.086,-.532,.012,.315,.34,.338);
  if(agent){box(arm,gold,sign*.067,-.35,0,.33,.075,.36,.033)}
  if(type===4||type===5)ring(head,ink,sign*.22,0,.488,.166,.019);
 }
 box(head,h,0,.378,-.06,1.13,.37,.959,.18);box(head,h,0,.147,-.31,1.075,.646,.43,.18);
 if(agent||look===0||type===2){
  tube(head,agent?navy:coat,0,.523,-.02,1.14,.28,'y',32,1.05);
  ball(head,agent?navy:coat,0,.418,.385,1.104,.087,.616);
  if(agent){tube(head,gold,0,.519,.56,.192,.034,'z');box(head,gold,0,.514,.56,.51,.046,.035,.014)}
 }else if(look%2===0){
  for(let j=-2;j<=2;j++)ball(head,h,j*.21,.435-.022*j*j,.17,.456,.462,.59);
  if(type===3)ball(head,h,0,.62,-.21,.55)
 }else{box(head,h,-.109,.37,.317,.83,.29,.35,.12).rotation.z=.16;ball(head,h,.425,.264,.228,.29,.39,.405)}
 if(type===5){box(arms[0],0x975528,-.1,-.45,.249,.48,.66,.065,.03);box(arms[0],white,-.1,-.45,.29,.4,.54,.025);box(arms[0],metal,-.1,-.166,.313,.174,.077,.05)}
 if(type===3){box(arms[1],ink,.056,-.42,.16,.201,.4,.074,.026);ring(arms[1],lit(0xffe8c9),.056,-.42,.25,.282,.035)}
 const feet=shade(root,0,0,1.7,1);
 return {root,head,body,legs,arms,pose(t,anger=0,walk=0,seated=false,surprise=0){
  body.position.y=(seated?-.36:0)+Math.sin(t*3.6+look)*.022+Math.abs(Math.sin(t*10))*.064*walk;
  head.rotation.y=.095*Math.sin(t*2+look);head.rotation.z=.032*Math.sin(t*3.27+skin)-.12*surprise;
  body.rotation.x=walk*.12-surprise*.16;mouth.scale.y=.075+anger*.11+surprise*.23;mouth.scale.x=.23-surprise*.064;lips.visible=surprise<.22&&anger<.44;
  feet.visible=!seated;
  for(let i=0;i<2;i++){
   const d=i?1:-1,a=d*Math.sin(10*t)*walk*.7;
   legs[i].rotation.x=seated?-1.18:a;arms[i].rotation.x=-a-(seated?.81:.13)-surprise*1.95;
   arms[i].rotation.z=d*(.16+anger*.38+surprise*.74);brows[i].rotation.z=d*(anger*.65-surprise*.37);brows[i].position.y=.204+surprise*.081
  }
 }}
}
export function luggage(parent,index=0,style=0){
 const g=group(parent),c=[0xef392e,0x079c95,0xfda20d,0xbc4bc0,0x4473ea][index%5];
 box(g,c,0,.67,0,1.5,1.21,.83,.15);box(g,ink,0,.67,0,1.517,1.224,.095,.044);
 for(let i=-2;i<3;i++)box(g,c,i*.221,.67,.423,.087,.93,.056,.024);
 for(let s of [-1,1]){
  for(let k of [-1,1]){tube(g,tyre,s*.55,.073,k*.28,.163,.12,'x');box(g,ink,s*.597,1.2,k*.306,.275,.164,.233,.067)}
  box(g,navy,s*.427,.67,.003,.116,1.228,.868,.055);
  box(g,metal,s*.427,.53,.451,.135,.121,.042,.02);
  tube(g,metal,s*.202,1.35,0,.062,.213)
 }
 box(g,ink,0,1.452,0,.486,.084,.116,.034);
 box(g,cream,.165,.853,.483,.417,.285,.028,.014).rotation.z=-.244;
 box(g,mint,.16,.829,.506,.322,.064,.01).rotation.z=-.244;
 if(style===1){ball(g,gold,0,1.63,0,2.3,.445,.443).rotation.z=-.32;box(g,mint,.94,1.366,.04,.186,.31,.063,.028)}
 if(style===2){box(g,ink,0,1.333,0,1.83,.41,.734,.098);for(let i=-7;i<8;i++)box(g,white,i*.103,1.326,.371,.087,.185,.131,.007)}
 if(style===3){ball(g,0xac5e28,0,1.602,.008,.947);for(const s of [-1,1]){ball(g,0xac5e28,s*.36,1.933,0,.349);ball(g,ink,s*.145,1.635,.43,.075)}ball(g,cream,0,1.476,.448,.379,.257,.163);ball(g,ink,0,1.509,.527,.123)}
 bake(g);return g
}
export function plane(parent,port){
 const g=group(parent),f=group(g),red=port.color,body=new T.MeshPhysicalMaterial({color:0xf8f6e8,roughness:.33,clearcoat:.48}),rotors=[];
 const L=8+port.id*.35;
 tube(f,body,0,0,0,2.63,L,'x',48);ball(f,body,-L/2,-.085,0,4.52,2.465,2.62);
 tube(f,body,L/2+1.69,.229,0,2.61,3.77,'x',40,.4).rotation.z+=.124;
 for(const s of [-1,1]){
  box(f,0x163754,-L/2-1.083,.424,s*.865,1.515,.55,.249,.11).rotation.y=-s*.54;
  box(f,0x1c4265,-L/2-1.893,.395,s*.34,.47,.527,.754,.121).rotation.z=-.22;
  for(let i=0;i<6+port.id;i++){
   const x=-L*.29+i*L*.714/(5+port.id);
   box(f,navy,x,.392,s*1.237,.311,.45,.146,.122)
  }
  box(f,red,0,-.56,s*1.184,L+.04,.283,.102,.049);
  box(f,red,L/2+2.94,1.536,0,1.52,3.3,.32,.14).rotation.z=-.414;
  box(f,cream,L/2+2.95,1.9,s*.17,1.09,.27,.035,.017).rotation.z=.28;
  box(f,white,1,-.528,s*3.81,2.31,.259,7.71,.124).rotation.y=s*.29;
  box(f,red,2.13,-.278,s*7.43,1.7,.646,.239,.1);
  box(f,red,L/2+2.64,.637,s*1.79,1.37,.159,3.55,.061).rotation.y=s*.29;
  tube(f,red,-.82,-.723,s*2.963,1.429,2.27,'x',32,.86);
  tube(f,metal,-1.976,-.723,s*2.963,1.47,.167,'x');tube(f,ink,-2.08,-.723,s*2.963,1.217,.057,'x');
  const rotor=group(g,-2.16,-.723,s*2.963);rotors.push(rotor);
  for(let j=0;j<(port.id<2?2:8);j++)box(rotor,navy,0,0,0,.116,port.id<2?3.04:1.191,.108,.052).rotation.x=j*pi/(port.id<2?2:8);
  ball(rotor,metal,-.12,0,0,.68,.405,.405);
  for(const x of [-L/2+.31,1.8]){
   const z=s*(x<0?.18:1.04);tube(f,metal,x,-1.729,z,.135,1.234);
   tube(f,tyre,x,-2.249,z,.686,.317,'z');tube(f,metal,x,-2.249,z,.312,.361,'z')
  }
  if(port.id===5)ball(f,red,.1,-2.344,s*1.35,10,.931,.852);
  if(port.id===9)tube(f,red,3.56,-.45,s*1.873,1.02,6.252,'x',24,1.44)
 }
 label(f,-.422,-.039,1.336,4.951,.67,'CheapSky',null,'#13345b');bake(f);
 return {g,rotors}
}
