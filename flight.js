export const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v));
export const approach=(a,b,v)=>a+clamp(b-a,-v,v);
export const rnd=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
export const ports=[
 // Code, seats, buy-in, reputation, livery, pressure limit, main party count
 ['RRG',6,0,0,0xe74436,6,6],['SUB',18,500,42,0x158796,6,9],
 ['SUN',36,1200,46,0xf4566f,6,9],['ICE',48,2200,49,0x3973eb,3,12],
 ['99Z',72,3600,53,0x6847c5,6,12],['SEA',60,5400,57,0x04a897,6,10],
 ['GLD',96,7900,61,0xe98515,6,12],['ACE',120,10800,65,0xbe429d,6,12],
 ['ARC',140,14100,70,0x1386b3,6,14],['ORB',180,18500,76,0x7252ea,6,12]
].map(([code,seats,cost,rep,color,limit,blocks],id)=>({id,code,seats,cost,rep,color,limit,blocks,per:seats/blocks,rows:Math.ceil(blocks/2)}));
export const prices=[1200,2800,4500,6000,900,3500,7500,5000,4000,8500];
export const fees=[25,15,20,30],grades=['F','D','C','B','A','S','S+'];
export const keys={left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',sprint:'ShiftLeft',dash:'Space',grab:'KeyE',use:'KeyF',ccw:'KeyQ',cw:'KeyR',fee0:'Digit1',fee1:'Digit2',fee2:'Digit3',fee3:'Digit4',board:'Enter',bump:'KeyB',tape:'KeyT',pause:'Escape'};
export function fresh(id,language='en'){
 return {schemaVersion:1,slotId:id,timestamp:0,profile:{airlineName:'CheapSky',cash:0,reputation:45,unlockedMaps:[0],mapBestGrades:{},unlockedUpgrades:[],stats:{flightsCompleted:0,bagsCrushed:0,passengersBumped:0}},settings:{language,masterVol:.65,musicVol:.5,sfxVol:.9,graphicsQuality:1,keys:{...keys},seen:false}}
}
export function buy(save,id,map=false){
 const p=save.profile,list=map?p.unlockedMaps:p.unlockedUpgrades,cost=map?ports[id]?.cost:prices[id];
 if(list.includes(id)||!Number.isFinite(cost)||cost>p.cash)return false;
 if(map&&(!list.includes(id-1)||!p.mapBestGrades[id-1]||p.reputation<ports[id].rep))return false;
 list.push(id);p.cash-=cost;return true
}
export function createFlight(id,save,seed=Date.now()){
 const port=ports[id],random=rnd(seed),has=n=>save.profile.unlockedUpgrades.includes(n);
 const count=Math.ceil(port.blocks*(1.4+.08*id)),people=[];
 for(let i=0;i<count;i++){
  const type=i===0?1:i===1?0:i===2?2:i===Math.ceil(count*.68)?5:Math.floor(random()*5);
  const kg=[48,88,140,64,71,78][type];
  const big=type===1||random()<(id===2?.7:.31);
  people.push({i,type,kg,bag:id===6&&i%3===0?150:big?60+Math.floor(random()*35):9+Math.floor(random()*13),big,
   style:big?(i===0?0:1+Math.floor(random()*3)):0,skin:Math.floor(random()*5),look:Math.floor(random()*7),
   state:'queued',rage:0,paid:0,group:port.per,count:type===1?3:1,bin:0,moved:0,secured:false})
 }
 people[0].state='desk';
 const bonus=has(5)?Math.max(1,Math.floor(port.seats*.15)):0;
 const extra=Math.ceil(bonus/port.per);
 return {id,port,has,people,seed,queue:people.slice(),manifest:[],seats:Array(port.blocks+extra).fill(null),
  cap:port.seats+(has(5)?Math.max(1,Math.floor(port.seats*.15)):0),phase:'gate',time:0,remaining:port.blocks*5.5+30,age:0,fee:0,fees:0,sales:0,claims:0,fines:0,refunds:0,crushed:0,bumped:0,passengers:0,combo:0,riot:7,
  squeeze:0,pressed:false,exploded:false,pressing:false,fit:false,grip:false,delay:0,delayCD:0,calmCD:0,freeze:0,shake:0,cart:0,cartV:0,ballast:0,pitch:0,roll:0,vr:0,vp:0,aimX:0,aimZ:0,peak:0,unsafe:0,pressure:100,door:0,thirst:-1,nextDrink:4,inspected:false,taped:0,focus:0,carry:-1,manual:false,events:[],loss:'',earned:null,partyTimer:0,sliding:0,auto:false,flash:0,film:0,service:0,ice:id===8||id===9?2:0,timer:0}
}
export const here=s=>s.queue[0];
export const remainingSeats=s=>s.cap-s.passengers;
export const passes=s=>s.manifest.length;
export const large=s=>here(s)?.big&&!s.fit&&!s.exploded;
export const choice=s=>fees.reduce((v,f,i)=>v+((s.fee>>i)&1)*f,0);
export const risk=s=>{let p=here(s);return Math.round((choice(s)*.146+(large(s)?6:0))*(p?.type===0?1.65:p?.type===3?2:1)*(s.id===1||s.id===9?1.62:1))};
export function emit(s,k,v=0){s.events.push({k,v})}
export function slam(s,n=1){s.shake=n;s.freeze=.042}
function advance(s){
 const p=s.queue.shift();s.fee=0;s.fit=s.pressed=s.pressing=s.grip=s.exploded=false;s.squeeze=0;s.age=0;
 if(here(s))here(s).state='desk';
 if(!s.queue.length){
  if(!s.manifest.length){finish(s,'empty');return}
  s.phase='bridge';s.time=0;s.timer=0;emit(s,'chime')
 }
}
export function gate(s,k){
 if(s.phase!=='gate'||!here(s))return;
 const p=here(s);
 if(k.startsWith('fee')){
  if((s.id===6||s.id===9)&&s.age>2&&s.age<4){emit(s,'jam');return}
  s.fee^=1<<Number(k.at(-1));emit(s,'tick');return
 }
 if(k==='lane'&&(s.id===4||s.id===9)&&s.queue.length>1&&!s.pressed){
  [s.queue[0],s.queue[1]]=[s.queue[1],s.queue[0]];s.fee=0;s.age=0;s.grip=false;emit(s,'tick');return
 }
 if(k==='delay'&&s.has(2)&&!s.delayCD){s.delay=12;s.delayCD=45;emit(s,'delay');return}
 if(k==='snack'&&s.has(3)&&!s.calmCD){s.riot=Math.max(0,s.riot-22);s.calmCD=14;emit(s,'snack');slam(s);return}
 if(k==='press'){
  if(!p.big||s.exploded||s.fit)return;
  s.pressed=true;s.pressing=true;s.squeeze+=.056;emit(s,'hiss');return
 }
 if(k==='release'){
  s.pressing=false;if(!s.fit&&!s.exploded&&s.squeeze>.57)crush(s);return
 }
 if(k==='board'){
  if(!remainingSeats(s)){emit(s,'full');return}
  p.group=Math.min(remainingSeats(s),s.port.per);
  const surcharge=choice(s)+(large(s)?48:0)+(s.fit&&p.type===1?16:0)+(s.has(1)&&!p.big?15:0);
  p.paid=surcharge;p.rage=risk(s);
  if(p.type===3&&s.fee.toString(2).split('1').length>3){s.film=7;emit(s,'filming')}
  if(p.type===5&&surcharge>35){s.inspected=true;s.fines+=100}
  if((s.id===0||s.id===9)&&large(s))s.fines+=38*p.group;
  s.riot=clamp(s.riot+p.rage-(s.fit?4:1),0,100);s.fees+=surcharge*p.group;s.sales+=128*p.group;
  p.state='boarding';p.bin=s.fit||s.exploded?1:p.count;
  if(s.has(8)&&p.bin>1){if(p.i%5===0){s.claims+=32;emit(s,'trip')}else p.bin=1}
  s.passengers+=p.group;s.manifest.push(p);s.combo++;emit(s,'cash',s.combo);advance(s)
 }else if(['bump','voucher','sticker'].includes(k)){
  s.combo=0;p.state='bumped';s.bumped+=p.group;
  const delta=k==='voucher'?-13:k==='sticker'?-5:p.type===0?-5:5;
  s.riot=clamp(s.riot+delta,0,100);
  s.refunds+=(k==='voucher'?17:k==='sticker'?9:3)*p.group;
  emit(s,'pop');advance(s)
 }
 checkRiot(s)
}
function checkRiot(s){
 if(s.riot<100||s.earned)return;
 if(s.has(9)&&!s.bounced){s.bounced=true;s.riot=45;slam(s);emit(s,'pop')}
 else finish(s,'riot')
}
function crush(s){
 if(s.exploded||s.fit)return;
 s.fit=true;s.crushed+=here(s).group;slam(s,.7);emit(s,'crush')
}
export function enterCabin(s){
 s.phase='load';s.time=0;s.remaining=55+s.port.blocks*1.45;s.focus=0;s.carry=-1;
 const order=Array.from({length:s.port.blocks},(_,i)=>i).sort((a,b)=>Math.abs(a-(s.port.blocks-1)/2)-Math.abs(b-(s.port.blocks-1)/2));
 for(let i=0;i<s.manifest.length;i++){
  const p=s.manifest[i];p.state='seated';p.secured=p.type!==4||s.has(9);
  s.seats[order[i]??i]=p
 }
 emit(s,'chime')
}
export function location(s,i){
 const n=s.port.blocks,rows=s.port.rows;
 if(i>=n){
  const count=s.seats.length-n;
  return {x:0,z:count===1?1:1-2*(i-n)/(count-1)}
 }
 return {x:i%2?1:-1,z:((i>>1)/(rows-1)-.5)*2}
}
export function moveSeat(s,i){
 if(i<0||i>=s.seats.length)return;
 s.focus=i;
 if(s.carry===-1){
  if(s.seats[i]){s.carry=i;emit(s,'pop')}
  return
 }
 const j=s.carry;s.carry=-1;
 if(i!==j){
  const p=s.seats[j];if(!p)return;
  exchange(s,i,j);p.moved++;p.secured=true;
  if(p.type===2&&p.moved>1)s.riot+=6;
  slam(s,.25)
 }
 emit(s,'tick')
}
function exchange(s,i,j){
 [s.seats[i],s.seats[j]]=[s.seats[j],s.seats[i]];
 if(s.thirst===i)s.thirst=j;
 else if(s.thirst===j)s.thirst=i
}
export const over=p=>!!(p&&(!p.secured||p.bin>1&&!p.tape));
export const safe=s=>Math.abs(s.pitch)<s.port.limit&&Math.abs(s.roll)<6;
export function service(s,k,i=s.focus){
 if(!['load','air'].includes(s.phase))return;
 const p=s.seats[i];s.focus=i;
 if(k==='swap'){moveSeat(s,i);return}
 if(k==='ballast'&&s.has(6)){s.ballast=s.ballast===0?-1:s.ballast===-1?1:0;emit(s,'clang');return}
 if(k==='tape'){
  if(s.door){s.door=0;s.pressure=Math.min(100,s.pressure+18)}
  else if(s.ice)s.ice--;
  else if(p&&over(p)){p.secured=true;p.tape=s.has(4)?69:23;s.taped++}
  else{const next=s.seats.findIndex(over);if(next!==-1){s.focus=next;return service(s,k,next)}else if(s.phase==='air')s.cartV=-1.4;else return}
  emit(s,'tape');slam(s,.45)
 }else if(k==='water'&&s.phase==='air'&&s.thirst===i&&p){
  s.thirst=-1;s.fees+=18*p.group;s.riot=Math.max(0,s.riot-12);p.rage=0;p.state='seated';emit(s,'cash',2)
 }else if(k==='launch'&&s.phase==='load'){
  if(s.ice){emit(s,'ice');return}
  if(!safe(s)){emit(s,'balance');return}
  s.carry=-1;s.phase='air';s.time=0;s.remaining=32+s.id*1.5;s.peak=0;s.timer=0;s.unsafe=0;
  for(const a of s.seats)if(a&&over(a)){s.fines+=25*a.group;s.inspected=true}
  if(s.passengers>s.port.seats)s.fines+=(s.passengers-s.port.seats)*72;
  if((s.id===4||s.id===9)&&s.taped){s.fines+=120;s.inspected=true}
  emit(s,'engine')
 }
}
export function balance(s,dt){
 let mx=s.ballast*300,mz=s.cart*94,total=130+Math.max(0,s.port.seats-s.passengers)*170;
 for(let i=0;i<s.seats.length;i++){
  const p=s.seats[i];if(!p)continue;
  const a=location(s,i),mass=(p.kg+p.bag*.45)*p.group;
  total+=mass;mx+=mass*a.x;mz+=mass*a.z
 }
 const air=s.phase==='air',t=s.time;
 const wave=s.id===5||s.id===9?Math.sin(t*1.3)*2.2:0;
 const intensity=(s.id===2||s.id===9?1.52:1)*(s.id===7?1.32:1);
 const gust=air?(Math.sin(t*1.08)*3.9+Math.cos(t*2.6)*2.3)*intensity:0;
 s.aimX=mx/total*36+wave+gust;s.aimZ=mz/total*32+(air?Math.sin(t*1.55)*3.5:0);
 s.vr+=((s.aimX-s.roll)*32-s.vr*8.8)*dt;s.roll+=s.vr*dt;
 s.vp+=((s.aimZ-s.pitch)*32-s.vp*8.8)*dt;s.pitch+=s.vp*dt;
 const angle=Math.max(Math.abs(s.roll),Math.abs(s.pitch));if(air)s.peak=Math.max(s.peak,angle);
 s.unsafe=clamp(s.unsafe+(angle>13?1:-2)*dt,0,5);
 if(air&&s.unsafe>=4)finish(s,'tilt')
}
export function finish(s,cause=''){
 if(s.earned)return;
 s.loss=cause;s.phase='receipt';s.time=0;s.pressing=false;
 const fuel=Math.round(s.port.seats*77+42),net=s.sales+s.fees-s.refunds-s.claims-s.fines-fuel;
 const q=net/s.port.seats;
 let grade=cause?0:q>95?6:q>76?5:q>48?4:q>25?3:q>=0?2:1;
 if(s.inspected||s.peak>12||s.riot>80||s.passengers>s.port.seats)grade=Math.min(3,grade);
 s.earned={net:cause?Math.min(-50,net):net,grade,fuel,adjustment:cause?Math.max(0,net+50):0};emit(s,cause?'fail':'win')
}
export function payout(s,d){
 if(!s.earned||s.paid)return false;
 const p=d.profile,e=s.earned;s.paid=true;
 p.cash=Math.max(0,p.cash+e.net);p.reputation=clamp(p.reputation+(s.loss?-3:Math.max(1,e.grade-1)),0,100);
 if(!s.loss){p.stats.flightsCompleted++;p.mapBestGrades[s.id]=Math.max(e.grade,p.mapBestGrades[s.id]||0)}
 p.stats.bagsCrushed+=s.crushed;p.stats.passengersBumped+=s.bumped;return true
}
export function step(s,dt){
 s.shake=Math.max(0,s.shake-4*dt);
 if(s.freeze>0){s.freeze-=dt;return}
 s.time+=dt;s.timer+=dt;
 if(s.phase==='receipt')return;
 if(s.phase==='bridge'){if(s.time>1.45)enterCabin(s);return}
 if(s.delay<=0)s.remaining-=dt;
 for(const k of ['delay','delayCD','calmCD','film'])s[k]=Math.max(0,s[k]-dt);
 if(s.phase==='gate'){
  s.age+=dt;
  const p=here(s);
  if(s.age>3)s.riot+=dt*(s.film?2.5:1)*(s.id===1||s.id===9?1.5:.67);
  if((s.id===3||s.id===9)&&s.time>15&&s.time<25)s.riot+=dt*1.5;
  if(s.pressing&&p.big&&!s.exploded){
   s.squeeze+=dt*(s.has(0)?.46:.32);
   if(s.squeeze>=.61&&!s.fit)crush(s);
   if(s.squeeze>=1&&!s.has(0)){s.exploded=true;s.fit=false;s.crushed-=p.group;s.claims+=75*p.group;s.riot+=13;s.pressing=false;emit(s,'bang');slam(s,1.8)}
   if(s.has(0)&&s.fit)s.pressing=false
  }else if(!s.fit&&!s.exploded)s.squeeze=Math.max(0,s.squeeze-dt*.12);
  if(s.id===8&&s.remaining<15)s.remaining-=dt*.65
 }else{
  balance(s,dt);
  if(s.phase==='air'){
   const zero=s.id===9;
   s.cartV+=(zero?Math.sin(s.time*2.3):.55+s.pitch*.032)*dt;
   s.cart=clamp(s.cart+s.cartV*dt,-1,1);if(Math.abs(s.cart)>=1)s.cartV*=-.24;
   if(s.time>=s.nextDrink){
    if(s.thirst>=0){s.riot+=8;s.seats[s.thirst].state='seated'}
    const choices=s.seats.map((p,i)=>p?i:-1).filter(i=>i>=0);
    s.thirst=choices[(Math.floor(s.nextDrink)*7+3)%choices.length];s.nextDrink+=7;
    s.seats[s.thirst].state='angry';emit(s,'water');
    if(s.has(7))s.fees+=15;
    if((s.id===7||zero)&&choices.length>=2)exchange(s,choices[0],choices.at(-1))
   }
   if(s.time>9&&s.service===0||s.time>23&&s.service===1||s.time>36&&s.service===2){
    s.service++;s.door=1;emit(s,'door')
   }
   if(s.door)s.pressure-=dt*(s.id===5||zero?10:6.3);
   for(const p of s.manifest){
    if(p.tape)p.tape=Math.max(0,p.tape-dt);
    if(over(p)){p.loose=(p.loose||0)+dt;if(p.loose>5){p.bin=1;p.secured=true;s.claims+=48*p.group;s.riot+=7;emit(s,'bang');slam(s)}}
   }
   if(s.pressure<=0)finish(s,'door')
  }
 }
 checkRiot(s);
 if(s.remaining<=0)finish(s,s.phase==='air'?'':'late')
}
