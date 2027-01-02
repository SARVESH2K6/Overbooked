import {world} from './world.js';
import {createFlight,ports,prices,fees,grades,buy,keys,here,risk,choice,remainingSeats,large,gate,service,safe,step,payout,clamp,approach,over,location as seatAt,balance} from './flight.js';
import {pack,unpack,restore,persist,download} from './save.js';
import {langs,names,language,t,upgrade,captions,airports} from './strings.js';
import {story,duration} from './story.js';
import {speaker} from './sound.js';
import {cinema} from './cinema.js';
const $=s=>document.querySelector(s),ui=$('#ui'),canvas=$('#fx'),fx=canvas.getContext('2d'),danger=$('#danger');
let w;
try{w=world($('#view'))}catch(e){ui.innerHTML='<div class="center layer">WebGL 2 • GPU required</div>';throw e}
let d,slots,route=0,screen='',prev='title',s,avatar,held={},rebind='',pad=false,buttons=[],pointer,particles=[],movieStart=0,destination='',frozen=0,clock=0,fast=false,last=0,acc=0,dirty=true,fromMenu='title',cool=0,screenAt=0,hudLast='',nav=-1,film;
const sound=speaker(),money=x=>(x<0?'−':'')+'$'+Math.abs(Math.round(x)).toLocaleString('en-US'),code=()=>d.settings.keys,game=()=>screen==='play',profile=()=>d.profile;
const keyboard=k=>({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ShiftLeft:'Shift',Escape:'Esc',Space:'Space'})[code()[k]]||code()[k]?.replace(/^(Key|Digit)/,'')||'';
const gamepad={pause:'☰',board:'Y',grab:'X',use:'B',bump:'LB',tape:'RT',fee0:'↑',fee1:'→',fee2:'↓',fee3:'←',dash:'A',sprint:'LT',left:'L←',right:'L→',up:'L↑',down:'L↓',cw:'R→',ccw:'R←'};
const key=k=>k?'<kbd>'+(pad?gamepad[k]||'':keyboard(k))+'</kbd>':'';
const btn=(a,text,cls='',hot='',attr='')=>'<button data-a="'+a+'" class="'+cls+'" '+attr+'>'+key(hot)+text+'</button>';
const b=(k,cls='',hot='')=>btn(k,t(k),cls,hot);
const el=(id,value)=>{const n=document.getElementById(id);if(n&&n.textContent!==String(value))n.textContent=value};
function notify(text,id='toast'){
 const n=$('#'+id);n.textContent=text;n.getAnimations().forEach(a=>a.cancel());n.animate([{opacity:0},{opacity:1,offset:.09},{opacity:1,offset:.78},{opacity:0}],{duration:id==='toast'?1460:900})
}
function save(){notify(persist(d)?'✓':'⚠','autosave')}
function spark(x,y,k=0){
 for(let i=0;i<15;i++)particles.push({x:x*innerWidth,y:y*innerHeight,vx:(Math.random()-.5)*301,vy:-Math.random()*219-38,life:.52+Math.random()*.38,color:['#ffce25','#fff5d6','#00ecab','#ff654d'][(i+k)%4],angle:Math.random()*3})
}
function resize(){
 const q=['low','medium','high'].indexOf(window.patch?.quality);
 w.resize(Math.min(d?.settings.graphicsQuality??1,q<0?2:q));canvas.width=innerWidth;canvas.height=innerHeight;dirty=true
}
function sync(){language(d.settings.language);sound.volume(d.settings);resize()}
function resetPerson(cabin=false){
 avatar={x:cabin?0:-1.86,z:cabin?-.35:-.4,vx:0,vz:0,walk:0,angle:cabin?0:.41,toss:0,dash:0,cd:0,buffer:0}
}
function setScreen(name){
 if(screen==='movie'&&name!=='movie'){sound.stop();sound.volume(d.settings);fx.clearRect(0,0,canvas.width,canvas.height)}
 screen=name;ui.dataset.screen=name;screenAt=performance.now();rebind='';nav=-1;held={};pointer=null;particles=[];dirty=true;hudLast='';danger.style.opacity=0;
 if(name!=='play'&&s)s.pressing=false;
 if(name==='title'){s=createFlight(route,d,53);w.reset();resetPerson()}
 renderUI()
}
function title(){
 const p=profile();
 return '<section class="layer title"><h1 class="logo"><span>OVER</span>BOOKED<em>!</em></h1><div class="menu stack">'+b('play','go yellow')+'<div class="row">'+b('routes')+b('shop')+'</div>'+btn('movie','▶ &nbsp;'+t('movie'),'movie')+'</div><div class="corner row">'+btn('config','⚙ &nbsp;'+t('config'))+'</div>'+btn('slots','▤ &nbsp;'+t('slots')+' &nbsp; '+d.slotId,'slot corner bottom')+'<div class="corner bottom pill"><span class="gold">'+money(p.cash)+'</span> ✦ '+p.reputation+' <small>✈ '+ports[route].code+'</small></div></section>'
}
function panel(name,content,wide=false){
 return '<section class="layer shade center"><div class="stack panel '+(wide?'wide':'')+'"><div class="spread head"><h2>'+t(name)+'</h2>'+b('back')+'</div>'+content+'</div></section>'
}
function receipt(){
 const m=s.earned;
 const lines=[['sales',s.sales],['fees',s.fees],['fuel',-m.fuel],['fines',-s.fines],['claims',-s.claims],['refunds',-s.refunds-m.adjustment]];
 return '<section class="layer shade center"><div class="panel stack receipt"><div class="spread"><div><small>CHEAPSKY ✈ '+s.port.code+'</small><h2>'+t(s.loss||'land')+'</h2></div><span class="stamp" style="color:'+(s.loss?'#e03719':'#009974')+'">'+grades[m.grade]+'</span></div>'+lines.map(([k,x],i)=>'<div class="spread line" style="animation-delay:'+i*.068+'s"><span>'+t(k)+'</span><b>'+money(x)+'</b></div>').join('')+'<div class="spread total"><span>'+t('net')+'</span><span>'+money(m.net)+'</span></div><div class="spread"><span>'+t('rep')+' ✦ '+profile().reputation+'</span><span>'+money(profile().cash)+'</span></div>'+b('restart','yellow')+'<div class="spread">'+b('shop')+b('routes')+b('home')+'</div></div></section>'
}
function renderUI(){
 const p=profile(),v=d.settings;
 let html='';
 switch(screen){
  case 'title':html=title();break;
  case 'movie':html=btn('skip',t('skip')+'  ›','corner bottom','pause');break;
  case 'pause':html=panel('pause',b('resume','yellow','pause')+b('restart')+b('keys')+b('config')+b('home'));break;
  case 'keys':html=panel('keys','<div class="controls">'+Object.keys(keys).map(k=>btn('bind-'+k,t(k)+'<kbd>'+(rebind===k?'…':keyboard(k))+' / '+gamepad[k]+'</kbd>',rebind===k?'yellow':'')).join('')+'</div><p>'+t('help1')+'</p><p>'+t('help2')+'</p><p>'+t('help3')+'</p>',true);break;
  case 'config':html=panel('config','<div class="spread">文 &nbsp; A <select id="lang">'+names.map((x,i)=>'<option value="'+langs[i]+'" '+(v.language===langs[i]?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'+['master','music','sfx'].map(k=>'<label class="spread">'+t(k)+'<input type="range" data-vol="'+k+'Vol" min="0" max="100" value="'+Math.round(v[k+'Vol']*100)+'"></label>').join('')+btn('quality',t('graphics')+' &nbsp; '+['●○○','●●○','●●●'][v.graphicsQuality])+b('keys'));break;
  case 'slots':html=panel('slots',slots.map((o,i)=>{const a=o.profile,j=a.unlockedMaps.at(-1);return btn('slot-'+i,'<b>#'+(i+1)+'</b> <span>'+airports[j]+' &nbsp; '+money(a.cash)+' ✈ '+a.stats.flightsCompleted+' '+(grades[a.mapBestGrades[j]]||'–')+'<small class="details">'+(o.timestamp?new Date(o.timestamp).toLocaleString(v.language):'—')+'</small></span>',o===d?'yellow':'')}).join('')+'<div class="spread">'+b('export')+b('import')+'</div><input hidden type="file" accept=".json,application/json" id="file">');break;
  case 'routes':case 'shop':{
   const routes=screen==='routes',owned=routes?p.unlockedMaps:p.unlockedUpgrades;
   html=panel(screen,'<div class="spread"><strong>'+money(p.cash)+'</strong><span>'+t('rep')+' ✦ '+p.reputation+'</span></div><div class="grid">'+ports.map((m,i)=>{
    const ok=owned.includes(i),cost=routes?m.cost:prices[i];
    const unlocked=ok||p.cash>=cost&&(!routes||!!p.mapBestGrades[i-1]&&p.reputation>=m.rep);
    let text=routes?'<span>'+airports[i]+'<small class="details">✈ '+m.seats+' · '+(grades[p.mapBestGrades[i]]||'–')+(ok?'':' · ✦ '+m.rep)+'</small></span>':upgrade(i);
    return btn((routes?'route-':'buy-')+i,text+'<b>'+(ok?routes?'▶':'✓':money(cost))+'</b>',ok?'green':unlocked?'yellow':'', '',(!unlocked||!routes&&ok)?'disabled':'')
   }).join('')+'</div>',true);break
  }
  case 'receipt':html=receipt();break;
  case 'play':html=hud();break
 }
 ui.innerHTML=html;
 if(!game()&&(pad||screen==='pause'||screen==='receipt'))focusMenu(0)
}
function hud(){
 hudLast=layout();
 if(s.phase==='bridge')return '<div class="layer center"><div class="pill"><h2>✈ &nbsp; '+t('bridge')+'</h2></div></div>';
 const desk=s.phase==='gate',air=s.phase==='air';
 let html='<div class="top"><div class="pill"><span class="gold">'+s.port.code+'</span>'+t(s.phase)+'</div><div class="pill"><span id="time" class="time"></span></div><div class="pill">'+t('seats')+' <b id="count"></b></div>'+(desk?'<div class="pill">'+t('queue')+' <b id="queue"></b></div>':'')+'<div class="pill"><span class="gold" id="money"></span></div><div class="pill">'+t('riot')+' <div class="meter"><i id="riot"></i></div><b id="heat"></b></div>'+btn('pause','Ⅱ','','pause')+'</div>';
 if(desk){
  const extras=(s.has(2)?b('delay'):'')+(s.has(3)?b('snack'):'')+([4,9].includes(s.id)?b('lane'):'');
  html+='<div class="fees stack"><div class="row"><span>'+t('fees')+'</span><span class="gold" id="fee"></span></div>'+fees.map((n,i)=>btn('fee'+i,t('fee'+i)+' <span class="price">+$'+n+'</span>','','fee'+i)).join('')+'<div class="row"><small>'+t('riot')+'</small><b class="warn" id="risk"></b></div></div><div id="sizer" class="sizer"><span id="weight"></span><div class="meter"><i id="gauge"></i></div></div><div class="stack side">'+extras+'</div>';
  html+='<div class="help" id="hint"></div><div class="action">'+btn('press',t('press'),'yellow','use')+b('board','green','board')+btn('bump',t('bump')+' $3','red','bump')+btn('sticker',t('sticker')+' $9','minor')+btn('voucher',t('voucher')+' $17','minor')+'</div>'
 }else{
  html+='<div class="balance stack"><span>'+t('balance')+'</span><div class="dial"><i style="height:'+s.port.limit*6.25+'%"></i><b id="dot"></b></div><b id="angles" dir="ltr"></b><small>'+(air?'O₂ <b id="oxygen"></b>':'±6° / ±'+s.port.limit+'°')+'</small></div>';
  html+=s.seats.map((p,i)=>btn('seat-'+i,'','seat','','id="seat'+i+'"')).join('');
  html+='<div class="help" id="hint"></div><div class="action">'+b('swap','','grab')+btn('tape',t('tape'),'yellow','tape')+(s.has(6)?b('ballast'):'')+(air?btn('water',t('water')+' $18','green','use'):b('launch','green','board'))+'</div>'
 }
 return html
}
function layout(){return [s.phase,s.queue.length,pad].join('/')}
const button=k=>ui.querySelector('[data-a="'+k+'"]');
function update(){
 if(hudLast!==layout())renderUI();
 if(s.phase==='bridge')return;
 const n=Math.max(0,Math.ceil(s.remaining));
 el('time',Math.floor(n/60)+':'+String(n%60).padStart(2,'0'));$('#time').classList.toggle('warn',n<=20);
 el('count',s.passengers+'/'+s.cap);el('heat',Math.round(s.riot)+'%');$('#riot').style.width=s.riot+'%';el('money',money(s.sales+s.fees-s.refunds));
 const h=innerHeight/innerWidth>1;
 if(s.phase==='gate'){
  el('queue',s.queue.length*s.port.per);
  const p=here(s),full=remainingSeats(s)<=0;
  el('fee','+'+money(choice(s)+(large(s)?48:0)+(s.fit&&p.type===1?16:0)+(s.has(1)&&!p.big?15:0)));
  for(let i=0;i<4;i++)button('fee'+i).classList.toggle('checked',!!(s.fee&(1<<i)));
  el('risk','+'+risk(s)+'%');
  el('weight',(s.exploded?'✕':s.fit?t('fit'):p.bag+' kg '+(large(s)?' +$48':' ✓'))+(s.port.per>1?' · ×'+s.port.per:''));
  $('#sizer').className='sizer '+(s.exploded?'red':!large(s)?'green':'');$('#gauge').style.left=100*clamp(s.squeeze)+'%';
  button('press').disabled=!large(s)&&!s.pressing||full;button('press').classList.toggle('held',s.pressing);
  button('board').disabled=full;
  $('#hint').hidden=h&&!full;el('hint',full?t('full'):s.film?t('filming'):t('help1'));
  if(h&&full)$('#hint').style.bottom='36%';
  for(const [k,v] of [['delay',s.delayCD],['snack',s.calmCD]])if(button(k)){button(k).disabled=v>0;button(k).textContent=t(k)+(v?' '+Math.ceil(v):'')}
 }else{
  const air=s.phase==='air',sum=s.seats.filter(over).length;
  const dot=$('#dot');dot.style.left=clamp(50+s.roll*3.125,1,99)+'%';dot.style.top=clamp(50+s.pitch*3.125,1,99)+'%';
  el('angles',s.roll.toFixed(1)+'° / '+s.pitch.toFixed(1)+'°');el('oxygen',Math.ceil(s.pressure)+'%');
  for(let i=0;i<s.seats.length;i++){
   const p=s.seats[i],m=$('#seat'+i),[x,y]=w.seat(i);
   m.style.left=x+'px';m.style.top=(y-2)+'px';
   m.className='seat '+(s.thirst===i?'yellow':s.carry===i?'green':over(p)?'red':'')+(s.focus===i?' nav':'');
   el('seat'+i,(s.thirst===i?'💧 ':over(p)?'! ':p?.tape?'✓ ':'')+(p?Math.round(p.kg+p.bag*.45)+'kg':'＋'))
  }
  el('hint',s.door?t('door')+'  '+Math.ceil(s.pressure)+'%':s.unsafe>.6?t('tilt'):s.thirst>=0?t('water')+'  +$18':t(air?'help3':'help2'));
  const tape=button('tape');tape.classList.toggle('red',!!s.door);const label=key('tape')+t(s.ice?'ice':s.door?'door':'tape')+' '+(s.ice||sum||'');if(tape.innerHTML!==label)tape.innerHTML=label;
  if(!air)button('launch').disabled=!safe(s)||s.ice>0||s.time<.75;
  else button('water').disabled=s.thirst<0
 }
 danger.style.opacity=clamp(Math.max((s.riot-70)/30,s.unsafe/3,s.door?.39:0))*.82
}
function start(i=route){
 route=i;s=createFlight(i,d);resetPerson();w.reset();setScreen('play');sound.cue('chime')
}
function intro(startAfter){
 frozenMovie=0;if(!film)film=story();destination=startAfter?'play':'title';setScreen('movie');sound.movie();movieStart=performance.now()
}
function finishMovie(){if(screen!=='movie')return;d.settings.seen=true;save();if(destination==='play')start();else setScreen('title')}
function endShift(){
 if(payout(s,d))save();setScreen('receipt')
}
function action(k){
 if(!k||!d)return;
 const [a,arg]=k.split('-'),i=Number(arg);
 if(game()){
  if(k==='pause'){setScreen('pause');return}
  if(k==='dash'){avatar.buffer=.08;return}
  if(s.phase==='gate'){
   if(k==='grab'){if(!s.pressed){s.grip=true;avatar.toss=0;sound.cue('pop')}return}
   if(k==='drop'){if(s.grip){s.grip=false;avatar.toss=1;sound.cue('clang')}return}
   if(k==='use')k='press';
   if(k==='press'&&s.grip)action('drop');
   gate(s,k)
  }else if(s.phase==='load'||s.phase==='air'){
   if(a==='seat'){service(s,i===s.thirst&&s.carry<0?'water':'swap',i);return}
   if(k==='grab')k='swap';
   if(k==='board')k=s.phase==='load'?'launch':'water';
   if(k==='use')k=s.door||s.ice||s.thirst<0?'tape':'water';
   if(k==='launch'&&s.time<.75)return;
   if(k==='water'){if(s.thirst>=0)service(s,'water',s.thirst);return}
   service(s,k)
  }
  if(s.phase==='receipt'){events();endShift()}
  return
 }
 sound.cue('tick');
 if(k==='skip'||screen==='movie'){finishMovie();return}
 if(k==='back'){
  if(screen==='pause')setScreen('play');
  else if(screen==='keys')setScreen(fromMenu);
  else if(screen==='receipt')setScreen('title');
  else setScreen(prev);return
 }
 if(['routes','shop','config','slots'].includes(k)){prev=screen;setScreen(k);return}
 if(k==='keys'){fromMenu=screen;setScreen(k);return}
 if(a==='bind'){rebind=arg;renderUI();return}
 if(k==='resume')setScreen('play');
 if(k==='home')setScreen('title');
 if(k==='play'){if(!d.settings.seen)intro(true);else start()}
 if(k==='restart')start();
 if(k==='movie')intro(false);
 if(a==='slot'){d=slots[i];route=profile().unlockedMaps.at(-1);sync();save();setScreen('title')}
 if(k==='quality'){d.settings.graphicsQuality=(d.settings.graphicsQuality+1)%3;sync();save();renderUI()}
 if(a==='buy'||a==='route'){
  if(a==='route'&&profile().unlockedMaps.includes(i)){route=i;action('play');return}
  if(buy(d,i,a==='route')){save();sound.cue('cash');renderUI()}
 }
 if(k==='export')download(d);
 if(k==='import')$('#file').click()
}
function menuButtons(){return [...ui.querySelectorAll('button:not(:disabled),select,input:not([hidden])')]}
function focusMenu(j){
 const nodes=menuButtons();if(!nodes.length)return;
 for(const n of nodes)n.classList.remove('nav');
 nav=(j+nodes.length)%nodes.length;
 if(screen==='pause'&&j===0&&document.activeElement===document.body)nav=nodes.findIndex(n=>n.dataset.a==='resume');
 nodes[nav].classList.add('nav');nodes[nav].focus({preventScroll:true});nodes[nav].scrollIntoView({block:'nearest'})
}
function menu(k){
 if(screen==='movie'){finishMovie();return}
 if(k==='pause'||k==='back'){if(screen!=='title')action('back');return}
 const q=document.activeElement;
 if(k==='left'||k==='right'){
  const dir=k==='left'?-1:1;
  if(q?.id==='lang'){q.selectedIndex=(q.selectedIndex+dir+langs.length)%langs.length;q.dispatchEvent(new Event('change',{bubbles:true}));return}
  if(q?.dataset.vol){q.value=Number(q.value)+dir*5;q.dispatchEvent(new Event('input',{bubbles:true}));return}
 }
 if(['up','down','left','right'].includes(k)){focusMenu(nav+(['up','left'].includes(k)?-1:1));return}
 if(k==='board'||k==='dash'){const n=menuButtons();let v=n.includes(q)?q:n[screen==='pause'?1:0];if(v?.dataset.a)action(v.dataset.a)}
}
function input(k,down){
 if(!k||!d)return;
 if(!down){
  delete held[k];
  if(game()&&k==='use')action('release');
  if(game()&&k==='grab'){if(s.phase==='gate')action('drop');else if(s.carry>=0&&s.carry!==s.focus&&performance.now()-frozen>249)action('swap')}
  return
 }
 if(!game()){menu(k);return}
 if(held[k])return;held[k]=true;
 if(k==='grab')frozen=performance.now();
 if(['up','down','left','right'].includes(k)&&['load','air'].includes(s.phase)){
  const next=s.focus+({left:-1,right:1,up:-2,down:2})[k];
  s.focus=clamp(next,0,s.seats.length-1);
  s.manual=true;cool=.24;return
 }
 action(k)
}
const findKey=codeKey=>Object.keys(code()).find(k=>code()[k]===codeKey)||({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Escape:'pause'})[codeKey];
function unlock(){if(!d)return;sound.init();sound.volume(d.settings)}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||!d)return;
 unlock();pad=false;
 if(rebind){
  e.preventDefault();
  if(e.code!=='Escape'&&/^[A-Za-z0-9]{1,22}$/.test(e.code)){
   const other=findKey(e.code);if(other)code()[other]=code()[rebind];code()[rebind]=e.code;save()
  }
  rebind='';renderUI();return
 }
 if((e.target.tagName==='SELECT'||e.target.tagName==='INPUT')&&e.code!=='Escape')return;
 const k=findKey(e.code);if(!k)return;
 e.preventDefault();input(k,true)
});
addEventListener('keyup',e=>{if(d)input(findKey(e.code),false)});
function nearest(x,y){
 if(!['load','air'].includes(s.phase))return -1;let j=-1,dist=Math.min(innerHeight,innerWidth)*.14;
 for(let i=0;i<s.seats.length;i++){const [a,b]=w.seat(i),l=Math.hypot(x-a,y-b);if(l<dist){j=i;dist=l}}return j
}
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerdown',e=>{
 unlock();pad=false;
 if(!game())return;
 const k=e.target.closest('button')?.dataset.a;
 if(e.button===2||k==='press'){pointer={k:'use'};input('use',true);return}
 if(e.button!==0||k&&!k.startsWith('seat-'))return;
 if(s.phase==='gate'){pointer={k:'grab'};input('grab',true)}
 else{
  const i=k?Number(k.split('-')[1]):nearest(e.clientX,e.clientY);
  if(i>=0)pointer={k:'seat',i,x:e.clientX,y:e.clientY}
 }
});
addEventListener('pointermove',e=>{
 if(!game()||pointer?.k!=='seat')return;
 if(!pointer.drag&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>9){
  pointer.drag=true;if(s.carry<0)service(s,'swap',pointer.i)
 }
 const i=nearest(e.clientX,e.clientY);if(pointer.drag&&i>=0)s.focus=i
});
function releasePointer(e){
 if(!pointer)return;
 if(pointer.k==='seat'&&game()){
  let i=nearest(e.clientX,e.clientY);
  if(e.type!=='pointercancel')action('seat-'+(pointer.drag&&i>=0?i:pointer.i))
 }else input(pointer.k,false);
 pointer=null
}
addEventListener('pointerup',releasePointer);addEventListener('pointercancel',releasePointer);
addEventListener('wheel',e=>{if(game())w.turn(0,e.deltaY*.00061)},{passive:true});
ui.addEventListener('click',e=>{
 const k=e.target.closest('button')?.dataset.a;
 if(k&&k!=='press'&&!k.startsWith('seat-'))action(k)
});
ui.addEventListener('input',e=>{if(e.target.dataset.vol){d.settings[e.target.dataset.vol]=+e.target.value/100;sound.volume(d.settings);save()}});
ui.addEventListener('change',async e=>{
 const m=e.target;
 if(m.id==='lang'){d.settings.language=m.value;sync();save();renderUI()}
 if(m.id==='file'&&m.files[0]){
  const file=m.files[0],o=file.size<65536&&unpack(await file.text(),d.slotId);
  if(!o){notify(t('invalid'));return}
  d=slots[d.slotId-1]=o;route=profile().unlockedMaps.at(-1);sync();save();setScreen('title')
 }
});
let axisX=0,axisY=0;
function controller(dt){
 let g;try{g=Array.from(navigator.getGamepads?.()||[]).find(Boolean)}catch{}
 if(!g){axisX=axisY=0;return}
 const v=g.axes.map(x=>Math.abs(x)<.19?0:x);axisX=v[0]||0;axisY=v[1]||0;
 const map=game()?['dash','use','grab','board','bump','grab','sprint','use','voucher','pause','snack','delay','fee0','fee1','fee2','fee3']:['board','back','','','','','','','','pause','','','up','right','down','left'];
 if(game()&&s.phase!=='gate'){map[7]='tape';map[4]='ballast';map.splice(12,4,'up','right','down','left')}
 if(game()&&s.phase==='gate'){if(g.buttons[6]?.pressed){map[4]='sticker';map[3]='lane'}}
 const current=g.buttons.map(b=>b.pressed);
 if(!game())current.push(axisY<-.6,axisX>.6,axisY>.6,axisX<-.6);
 map.push('up','right','down','left');
 for(let j=0;j<current.length;j++){
  if(current[j]&&!buttons[j]){unlock();pad=true;buttons[j]=map[j];input(map[j],true)}
  else if(!current[j]&&buttons[j]){input(buttons[j],false);buttons[j]=false}
 }
 if(game())w.turn((v[2]||0)*dt*1.72,(v[3]||0)*dt*.82)
}
function motion(dt){
 let a=avatar;
 const cabin=s.phase!=='gate',x=(held.right?1:0)-(held.left?1:0)+axisX,z=(held.down?1:0)-(held.up?1:0)+axisY;
 const mag=Math.hypot(x,z),dx=x/Math.max(1,mag),dz=z/Math.max(1,mag),slip=s.id===8?.53:1;
 a.cd-=dt;a.buffer-=dt;a.dash-=dt;cool-=dt;
 if(a.buffer>0&&a.cd<=0){a.dash=.12;a.cd=.6;a.buffer=0;spark(.5,.57,1);sound.cue('pop')}
 const speed=a.dash>0?13:held.sprint?6.7:3.62,accel=dt*(mag?18:24)*slip;
 a.vx=approach(a.vx,dx*speed,accel);a.vz=approach(a.vz,dz*speed,accel);
 if(a.dash>0){a.vx=mag?dx*speed:Math.sin(a.angle)*speed;a.vz=mag?dz*speed:Math.cos(a.angle)*speed}
 a.walk=clamp(Math.hypot(a.vx,a.vz)/3);
 if(mag>.12){const r=Math.atan2(dx,dz)-a.angle;a.angle+=Math.atan2(Math.sin(r),Math.cos(r))*Math.min(1,14*dt)}
 a.x=clamp(a.x+a.vx*dt,cabin?-.78:-5,cabin?.78:3.4);
 a.z=clamp(a.z+a.vz*dt,cabin?-s.port.rows:-2.9,cabin?s.port.rows:3.6);
 if(!cabin&&a.x>-3.82&&a.x<1.67&&a.z>-.51&&a.z<1.5)a.z=a.z<.67?-.51:1.5;
 if(cabin&&mag>.2&&cool<0){
  let row=clamp(Math.round(a.z/2.04+(s.port.rows-1)/2),0,s.port.rows-1);s.focus=Math.min(s.seats.length-1,row*2+(a.x>0?1:0))
 }
 w.turn(((held.cw?1:0)-(held.ccw?1:0))*dt*1.6);
 a.toss=Math.max(0,a.toss-dt*2.4);
}
function events(){
 while(s.events.length){
  let {k,v}=s.events.shift();sound.cue(k,v);
  if(['cash','crush','pop','tape','bang','win'].includes(k))spark(.54,.51,k==='bang'?3:0);
  if(['full','balance','jam','filming','bang','ice','crush','door','trip'].includes(k))notify(t(k))
 }
}
function ticks(dt){
 let phase=s.phase;motion(dt);step(s,dt);
 if(phase!==s.phase){
  w.reset();
  if(s.phase==='load'){resetPerson(true);for(let i=0;i<70;i++)balance(s,1/60);s.unsafe=0}
  if(s.phase==='receipt')endShift()
 }
 events()
}
function animate(now){
 requestAnimationFrame(animate);
 const dt=clamp((now-last)/1000,0,.05);last=now;
 if(document.hidden||screen==='movie'&&frozenMovie)return;
 controller(dt);
 if(screen==='movie'){
  const t=(now-movieStart)/1000;
  if(t>=duration){finishMovie();return}
  film(w,fx,t,captions());return
 }
 const running=game(),titleScreen=screen==='title';
 if(!running&&!titleScreen&&!dirty)return;
 if(running){
  acc+=dt;while(acc>=1/60&&game()){ticks(1/60);acc-=1/60}
  if(!game())return;
  sound.tick(s.remaining<20||s.riot>75)
 }else if(titleScreen)sound.tick(false);
 if(running||titleScreen)clock+=dt;
 w.draw(s,clock,titleScreen?'title':'play',avatar);
 if(running)update();dirty=false;
 fx.clearRect(0,0,canvas.width,canvas.height);
 particles=particles.filter(a=>a.life>0);
 for(const a of particles){
  a.life-=dt;a.x+=dt*a.vx;a.y+=dt*a.vy;a.vy+=dt*473;
  fx.save();fx.translate(a.x,a.y);fx.rotate(a.angle+=dt*7);fx.fillStyle=a.color;fx.globalAlpha=clamp(a.life*3);fx.fillRect(-3,-5,6,11);fx.restore()
 }
}
function leave(){
 if(game())setScreen('pause');if(screen==='movie'&&!frozenMovie)frozenMovie=performance.now();sound.focus(false)
}
let frozenMovie=0;
function resume(){if(frozenMovie){movieStart+=performance.now()-frozenMovie;frozenMovie=0}sound.focus(true);last=performance.now()}
addEventListener('blur',leave);addEventListener('focus',resume);
document.addEventListener('visibilitychange',()=>document.hidden?leave():resume());
addEventListener('resize',resize);window.patch?.addEventListener?.('qualitychange',resize);
async function boot(){
 const lang=langs.find(x=>navigator.language.startsWith(x.split('-')[0]))||'en';
 slots=await restore(lang);d=slots.reduce((a,b)=>a.timestamp>=b.timestamp?a:b);
 route=profile().unlockedMaps.at(-1);sync();setScreen('title');requestAnimationFrame(animate)
}
if(location.protocol==='file:'&&new URLSearchParams(location.search).has('patch-shot')){
 w.resize(2);const frame=createFlight(0,{profile:{unlockedUpgrades:[]}},31);frame.age=2;frame.squeeze=.394;
 w.draw(frame,10.58,'film',{}, {cam:[2.36,3.56,7.931,.821,2.235,.21,34],face:1})
}else if(location.protocol==='file:'&&new URLSearchParams(location.search).has('record')){w.resize(1);cinema(w,story())}else boot();
