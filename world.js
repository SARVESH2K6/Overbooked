import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {pi,group,box,ball,tube,ring,metal,navy,ink,orange,gold,mint,cream,white,tyre,lit,paint,canvas,label,surface,bake,shade,figure,luggage,plane} from './art.js';
import {ports,clamp,rnd,over,location,here,approach} from './flight.js';
const pos=(o,x,y,z,k=1,a=0)=>{o.position.set(x,y,z);o.scale.setScalar(k);o.rotation.y=a;return o};
const skies=[0x56c9fe,0x9cddf5,0x27dbff,0xbbe6f6,0x74a8ef,0x6cd9fd,0xffb66d,0x493767,0xc2ddfa,0x201642];
function landscape(scene,id){
 const set=group(scene),fixed=group(set),far=group(fixed),rand=rnd(32),air=plane(set,ports[id]);
 const ice=id===3||id===8,sea=id===2||id===5,space=id===9,night=id===7||space,city=id===1||id===4||id===7;
 scene.background=new T.Color(skies[id]);scene.fog=new T.Fog(skies[id],20,88);
 box(far,space?0x705a99:ice?white:sea?0x19bcca:id===6?0xe8a14e:0x8bbb55,0,-.52,-20,170,.8,160);
 box(far,surface('asphalt'),0,-.097,-13,124,.165,18);
 for(let i=-12;i<=12;i++){
  box(far,white,i*4,.01,-6,2,.03,.23);box(far,gold,i*4,.01,-18,3.06,.03,.14);
  tube(far,lit(gold),i*4,.16,-21,.155,.3);
  const x=i*3.5,z=-33-rand()*6;
  if(city){
   let h=4+rand()*18;box(far,0x48587e,x,h/2,z,3.1,h,5);
   for(let j=0;j<h-1;j+=1.4)box(far,night?gold:0x8bd0ec,x,j+.76,z+2.52,2.64,.55,.046)
  }else if(!space){
   const h=4+rand()*12,b=ice?0x6890aa:sea?0x259891:id===6?0xe77a43:0x329e9a;
   ball(far,b,x,-h*.29,z,12,h*2,14);
   if(ice)ball(far,cream,x,h*.49,z,8,h*.48,10);
   if(id!==6){tube(far,0x5e4539,x,1,z+8,.37,2.2);tube(far,0x207e69,x,2.3,z+8,2.74,4,'y',8,.061)}
  }
 }
 const tower=group(far,-13,0,-21);
 tube(tower,cream,0,4,0,1.64,8);tube(tower,navy,0,8,0,3.23,1.85,'y',12,1.43);
 tube(tower,orange,0,9.08,0,4.89,.33);tube(tower,metal,0,10,0,.085,2);ball(tower,lit(orange),0,11,0,.34);
 if(space)ball(far,0xa88df6,14,16,-48,18);
 const clouds=group(set);
 for(let i=0;i<26;i++){
  let x=rand()*100-50,z=-29-rand()*27,y=6+rand()*16;
  for(let j=-1;j<=1;j++)ball(clouds,night?0xc0aaff:white,x+j*3.4,y,z,space?.19:7,space?.19:j?3:6,space?.2:4)
 }
 bake(clouds);bake(far);far.traverse(m=>m.castShadow=false);
 shade(fixed,2.5,-12,19,8,.048);pos(air.g,2.5,2.63,-12,1,-.29);
 return {set,air,far,fixed,clouds}
}
function terminal(scene){
 const gate=group(scene),f=group(gate),press=group(f);
 box(f,surface('carpet'),0,-.163,2,37,.326,12);
 box(f,cream,0,.287,-3.77,36,.58,.33);box(f,metal,0,.617,-3.77,36,.082,.413);
 const glass=new T.MeshPhysicalMaterial({color:0x99efef,transparent:true,opacity:.065,depthWrite:false,roughness:.02});
 for(let i=-3;i<=3;i++){box(f,navy,i*6.5-2,4.5,-3.77,.13,9,.176);box(f,glass,i*6.5+1.25,4.6,-3.81,6.46,8,.03)}
 box(f,navy,0,6,-3.77,45,.11,.13);
 for(let s of [-1,1]){
  for(let i=0;i<5;i++){tube(f,metal,s*(3.55+i*1.8),.525,-.94,.093,1.05);tube(f,navy,s*(3.55+i*1.8),.063,-.94,.52,.094);ball(f,metal,s*(3.55+i*1.8),1.055,-.94,.165);box(f,orange,s*(4.45+i*1.8),.973,-.94,1.8,.142,.067)}
 }
 const board=group(gate,-5.15,3.52,-2.42);board.rotation.y=.2;
 box(board,ink,0,0,0,4.6,2.45,.263,.108);label(board,0,.811,.141,4.39,.56,'✈   CheapSky    /    06','#ffbc17','#132441');
 for(let i=0;i<3;i++)label(board,0,.249-i*.487,.144,4.29,.438,['06 20     CS 404       RRG','08 15     CS 105       SUB','09 30     CS 066       SUN'][i],'#162746','#ffef87');
 for(const x of [-1.8,1.8])tube(board,metal,x,2.6,0,.068,3.36);
 box(f,0xff662f,-1.15,.554,.22,5.19,1.105,1.87,.132);box(f,navy,-1.15,1.107,.22,5.33,.201,1.974,.086);
 box(f,0xe44622,-1.125,.424,1.151,4.74,.077,.061,.027);
 label(f,-2.21,.747,1.164,1.98,.45,'CheapSky',null,'#fff7de');
 box(f,tyre,-1.062,1.216,.208,4.87,.1,1.65,.026);
 for(let j=-10;j<=10;j++)tube(f,0x33445a,-1.06+j*.23,1.263,.207,.193,1.532,'z',12);
 for(const s of [-1,1]){
  box(press,gold,s*1.085,2.593,-.344,.233,2.876,.378,.046);
  tube(press,metal,s*1.068,2.595,.059,.115,2.74);
  box(press,navy,s*1.073,1.495,.307,.195,.353,1.3,.055);
  box(press,gold,s*1.077,1.466,.955,.233,.21,.076,.034);
 }
 box(press,gold,0,3.934,-.039,2.64,.415,1.024,.093);
 box(press,ink,0,3.919,.481,1.651,.329,.056,.026);label(press,0,3.921,.514,1.6,.311,'▼  23 KG  ▼');
 for(const s of [-1,1])tube(press,metal,s*1.063,3.936,.471,.143,.056,'z',8);
 box(press,gold,0,1.291,1.188,2.438,.277,.165,.035);
 const stripes=surface('warning').clone();stripes.map=stripes.map.clone();stripes.map.repeat.set(3,.4);stripes.map.needsUpdate=true;
 box(press,stripes,0,1.287,1.276,2.322,.198,.016);
 const ram=group(gate);
 box(ram,metal,0,.152,.313,2.009,.271,1.189,.051);box(ram,stripes,0,.15,.913,1.956,.182,.014);
 for(const s of [-1,1])tube(ram,metal,s*.565,.549,.053,.296,.65);
 const shaft=tube(gate,navy,0,3.43,0,.501,.56);
 const bulb=ball(gate,lit(orange),.908,4.185,-.069,.264,.325,.264);
 tube(f,ink,.908,4.098,-.069,.312,.094);
 box(f,mint,-2.77,.698,-.39,1.83,1.37,1.08,.096);
 const monitor=group(f,-2.998,1.873,.142);monitor.rotation.y=-.22;
 box(monitor,ink,0,0,0,1.05,.74,.162,.065);label(monitor,0,0,.093,.93,.58,'$','#133052','#00edbd');
 tube(monitor,metal,0,-.431,0,.136,.392);
 const paper=box(gate,white,-2.215,1.477,.781,.398,.397,.044);
 bake(f);bake(ram);
 const bags=[0,1,2,3,4].map((n)=>luggage(gate,n,n===4?0:n));
 const agent=figure(gate,1,3,0,true),passengers=[];
 for(let i=0;i<7;i++)passengers.push(figure(gate,i,[0,2,0,3,4,1,2][i],[0,1,1,3,2,4,5][i]));
 const arc=[];for(let i=0;i<11;i++)arc.push(ball(gate,lit(cream),0,0,0,.061));
 return {gate,board,ram,bulb,shaft,paper,agent,passengers,bags,arc}
}
function cabin(scene,s){
 const root=group(scene),floor=group(root),rows=s.port.rows,L=rows*2.04+1.2,seats=[],icons=[];
 const color=s.port.color;
 box(floor,navy,0,-.33,0,6.11,.7,L,.33);box(floor,surface('carpet'),0,.029,0,5.83,.103,L-.23);
 for(const k of [-1,1]){
  box(floor,surface('metal'),k*2.953,.399,0,.25,1.08,L-.2,.109);box(floor,color,k*2.936,.959,0,.286,.146,L-.19,.06);
  box(floor,cream,k*.793,.094,0,.052,.021,L-.21);box(floor,0xdceafa,k*4.19,-.48,.14,5.31,.276,2.59,.123).rotation.y=k*.22;
  box(floor,color,k*6.61,-.301,.754,.57,.634,2.23,.164);
  tube(floor,color,k*4.88,-.81,-.672,1.35,2.64,'z');tube(floor,metal,k*4.88,-.81,.627,1.36,.16,'z');
  for(let j=0;j<rows;j++)box(floor,0x5dccef,k*3.08,.504,(j-(rows-1)/2)*2.04,.105,.54,.768,.052)
 }
 ball(floor,cream,0,-.343,-L/2,5.89,.84,3.78);
 box(floor,navy,0,.102,-L/2-.434,2.046,.122,1.327,.061);
 box(floor,gold,0,.197,-L/2-.486,.791,.091,.22);
 for(let i=0;i<s.seats.length;i++){
  const loc=location(s,i),x=loc.x*1.61,z=loc.z*(rows-1)*1.02,chair=group(floor,x,.086,z);
  box(chair,ink,0,.198,0,1.32,.425,1.45,.176);
  box(chair,0x2b6397,0,.447,0,1.347,.248,1.372,.12);
  box(chair,0x235284,0,.78,-.614,1.394,1.405,.293,.129);
  box(chair,cream,0,1.349,-.614,.875,.296,.31,.066);
  for(const k of [-1,1])box(chair,navy,.688*k,.57,.08,.125,.386,1.151,.05);
  const bin=group(root,loc.x*2.638,.963,z);
  box(bin,cream,0,0,0,.626,.596,1.71,.149);box(bin,metal,0,.313,0,.17,.08,.441,.024);
  const belt=box(bin,gold,0,.054,0,.672,.63,.311,.081);
  const highlight=ring(root,lit(0x58ffd7),x,.166,z,.972,.051);highlight.rotation.x=-pi/2;
  seats.push({x,z,bin,belt,highlight})
 }
 bake(floor);
 const figures=s.manifest.map(p=>{const a=figure(root,p.look,p.skin,p.type);a.root.scale.setScalar(.76);return a});
 const agent=figure(root,1,3,0,true);agent.root.scale.setScalar(.687);
 const cart=group(root);box(cart,metal,0,.609,0,.741,1.01,.698,.084);box(cart,orange,0,1.129,0,.791,.112,.78,.041);
 for(let i=-1;i<=1;i++)box(cart,navy,0,.618+i*.26,.354,.405,.082,.046,.019);
 const door=box(root,lit(orange),-2.97,1.102,-L*.36,.427,.36,1.825,.078);
 const line=group(root);for(let i=0;i<9;i++)ball(line,lit(cream),0,0,0,.086);
 return {root,agent,cart,figures,seats,door,line,L,icons}
}
function clear(g){g.traverse(m=>{if(m.userData.merged)m.geometry.dispose();if(m.material?.map?.image?.width===768){m.material.map.dispose();m.material.dispose()}});g.removeFromParent()}
export function world(el){
 const renderer=new T.WebGLRenderer({canvas:el,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:locationSearch()});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,16/9,.08,145),sun=new T.DirectionalLight(0xffeed1,2.28);
 function locationSearch(){return new URLSearchParams(window.location.search).has('record')}
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 scene.add(sun);sun.position.set(-7,11,6);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.2,far:34});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.024;sun.shadow.bias=-.00028;
 scene.add(new T.HemisphereLight(0xfffbef,0x99c0df,1.25));
 const pm=new T.PMREMGenerator(renderer),studio=new RoomEnvironment();
 scene.environment=pm.fromScene(studio,.04).texture;scene.environmentIntensity=.36;studio.dispose();pm.dispose();
 let id=0,O=landscape(scene,0),G=terminal(scene),C,session,quality=1;
 let yaw=0,zoom=1,cy=0,cz=1;
 const vec=new T.Vector3();
 function resize(q=quality){
  quality=q;const w=innerWidth,h=innerHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min([1,1.45,2][q],devicePixelRatio,[900,1450,2300][q]/Math.max(w,h)));
  renderer.setSize(w,h,false);
  if(renderer.shadowMap.enabled!==(q>0))scene.traverse(m=>{if(m.material)m.material.needsUpdate=true});
  renderer.shadowMap.enabled=q>0;const size=[512,1024,2048][q];
  if(sun.shadow.mapSize.width!==size){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(size,size)}
 }
 function aim(x,y,z,a,b,c,fov=36,game=false,shake=0){
  const view=new T.Vector3(x-a,y-b,z-c);
  if(game)view.applyAxisAngle(new T.Vector3(0,1,0),cy).multiplyScalar(cz);
  camera.position.set(a,b,c).add(view);camera.lookAt(a,b,c);
  camera.rotation.z+=shake*.015*Math.sin(performance.now()*.18);
  camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function draw(s,t,mode='play',person={},shot=null){
  const hero=mode==='title',film=mode==='film',external=shot?.outside;
  const cabinView=!hero&&!external&&(['load','air'].includes(s.phase)||s.phase==='receipt'&&C&&session===s);
  if(s.id!==id){id=s.id;clear(O.set);O=landscape(scene,id)}
  const air=O.air;
  if(cabinView&&s!==session){if(C)clear(C.root);session=s;C=cabin(scene,s)}
  if(C)C.root.visible=!!cabinView;
  G.board.visible=!hero;G.gate.visible=!cabinView&&!external;O.set.visible=true;
  O.far.visible=O.fixed.visible=!cabinView&&!shot?.flying;
  air.g.visible=!cabinView;
  pos(air.g,2.5,2.63,-12,1,-.29);
  air.g.rotation.x=air.g.rotation.z=0;
  if(external){pos(air.g,0,0,0,1,shot.angle??-.42);air.g.rotation.z=shot.bank||0;air.g.rotation.x=shot.roll||0;if(!shot.flying)air.g.position.y=2.63}
  for(const m of air.rotors)m.rotation.x=t*19;
  O.clouds.position.set(Math.sin(t*.21)*8,cabinView?-33:shot?.flying?-11:0,cabinView?20:0);
  cy+=(yaw-cy)*.16;cz+=(zoom-cz)*.16;
  const aspect=camera.aspect,portrait=aspect<1.03,scale=Math.max(1,1.57/aspect);
  if(G.gate.visible){
   const p=here(s)||s.people[0],v=hero?.28+.068*Math.sin(t*3):s.squeeze;
   const style=hero?0:p.big?p.style:4,b=G.bags[style];
   G.bags.forEach(item=>item.visible=item===b&&!s.exploded);
   const a=s.grip?1:person.toss||0;
   const off=hero?0:a*1.65+(s.id===0&&!s.pressed?.095*Math.sin(t*4):0);
   pos(b,-off,1.361+a*.35+Math.sin(a*pi)*1.13,.399,1,-.15+.1*a);
   const h=[1.49,2.14,1.56,2.105,1.49][style];
   const big=p.big||hero,sz=big?1:.677,sy=sz*(1-v*.67)*(big?1.766/h:1);
   b.scale.set(sz*(1+v*.17),sy,sz*(1+v*.34));b.rotation.z=a*.38+(s.pressing?.023*Math.sin(t*57):0);
   const y=s.exploded?1.71:big&&!a?1.387+sy*h+(v===0?.151:0):3.327;
   G.ram.position.y=y;G.shaft.position.y=(y+3.883)/2;G.shaft.scale.y=3.887-y;
   G.bulb.material.emissiveIntensity=1+Math.sin(t*8)*.86;
   G.paper.position.y=1.431+s.fee*.021;
   G.arc.forEach((m,i)=>{m.visible=!!s.grip;let w=i/10;m.position.set(-1.65*(1-w),2.01+1.09*Math.sin(w*pi),.879)});
   const actor=G.agent;
   pos(actor.root,hero?-1.864:person.x??-1.86,0,hero?-.38:person.z??-.35,1.216,hero?.45:person.angle??.42);
   actor.pose(t,.08,person.walk||0,false,s.grip?.7:hero?.29:0);
   if(s.pressing)actor.arms[1].rotation.x=-1.54;
   const order=[hero?2:p.type===5?6:p.type===4?5:p.type===3?3:p.type===2?4:p.type===1?2:0];
   for(let i=0;i<7;i++)if(!order.includes(i))order.push(i);
   order.forEach((n,i)=>{
    const m=G.passengers[n],enter=i===0&&!hero&&!film?clamp(1-s.age*4):0;
    m.root.visible=i<Math.min(5,s.queue.length);
    if(!i){pos(m.root,2.381+enter*.882,.018,.86-enter*.588,1.378,-.31);
     m.pose(t,s.fee?.84:.12,enter,false,hero?.82+.129*Math.sin(t*4):shot?.face??(s.pressing||s.exploded?1:v*.56))}
    else{pos(m.root,2.808+i*1.382-.55*enter,0,-.978-.344*i,1.094,-.71);m.pose(t+i,s.riot/104,enter)}
   });
   if(hero){
    if(portrait)aim(1.6,4.1,11*scale*.88,0,1.85,0,42);
    else aim(1.29+.21*Math.sin(t*.51),4.15,10.28*scale,-1.23,2.126,.132,34)
   }else aim(1.4,4.98,11.61*scale,-.796,1.944,.24,36,true,s.shake);
  }else if(cabinView){
   const {root,seats,figures,agent,cart,door,line,L}=C,airborne=s.phase==='air',lev=airborne?clamp(s.time/2):0;
   root.rotation.z=-s.roll*pi/180;root.rotation.x=(s.pitch+15*lev)*pi/180;
   root.position.y=Math.sin(t*3)*lev*.084;
   for(let i=0;i<seats.length;i++){
    const slot=seats[i],p=s.seats[i],loose=over(p);
    slot.highlight.visible=i===s.focus||i===s.carry;
    slot.bin.scale.y=loose?1.41+.244*Math.sin(32*t):1;
    slot.belt.visible=!!p?.tape;
    if(p){
     const m=figures[s.manifest.indexOf(p)];
     pos(m.root,slot.x,.451+(s.carry===i?.91:0)+(id===9&&airborne&&!p.tape?.24*Math.sin(t*3+i):0),slot.z,.768,.046*Math.sin(i));
     m.pose(t+i,p.rage*.036,0,true,i===s.thirst?1:clamp(Math.abs(s.roll)*.046))
    }
   }
   pos(agent.root,person.x??0,.101,person.z??0,.697,person.angle||0);agent.pose(t,.05,person.walk||0,false,s.carry>=0?.61:0);
   pos(cart,.434,.1,s.cart*(L/2-.71),.89);
   door.visible=!!s.door&&Math.sin(t*19)>-.55;
   line.visible=s.carry>=0&&s.carry!==s.focus;
   if(line.visible){const a=seats[s.carry],b=seats[s.focus];line.children.forEach((m,i)=>{const w=i/8;m.position.set(a.x+(b.x-a.x)*w,2.24+Math.sin(w*pi)*1.53,a.z+(b.z-a.z)*w)})}
   const dist=(L+4.81)*Math.max(1,1.28/aspect);
   aim(0,dist*1.11,dist*.669,0,.81,.051,34.8,true,s.shake)
  }
  if(shot)aim(...shot.cam);
  renderer.render(scene,camera)
 }
 function project(p){vec.copy(p).project(camera);return [(vec.x+1)*innerWidth/2,(1-vec.y)*innerHeight/2]}
 function seat(i){const v=C.seats[i];return project(C.root.localToWorld(new T.Vector3(v.x*1.575,1.47,v.z+.08)))}
 return {draw,resize,seat,renderer,project,turn(d,z=0){yaw=clamp(yaw+d,-.67,.67);zoom=clamp(zoom+z,.81,1.46)},reset(){cy=yaw=0;cz=zoom=1}}
}
