import test from 'node:test';
import assert from 'node:assert/strict';
import {ports,createFlight,fresh,gate,service,payout,remainingSeats,over,step,buy,safe,enterCabin,balance,prices} from './flight.js';
import {pack,unpack} from './save.js';
import {location} from './flight.js';
test('Every standing-room party has a separate position and stays within capacity',()=>{
 for(const m of ports){
  const d=fresh(1);d.profile.unlockedUpgrades=[5,9];const s=createFlight(m.id,d,100);
  while(s.phase==='gate')gate(s,remainingSeats(s)?'board':'voucher');
  assert.equal(s.passengers,s.cap,m.code);
  assert.equal(s.manifest.length,s.seats.length,m.code);
  enterCabin(s);
  assert.equal(new Set(s.seats.map((p,i)=>JSON.stringify(location(s,i)))).size,s.seats.length);
  assert.ok(s.seats.every(Boolean))
 }
});
test('Water follows a passenger through swaps, including a move into an empty seat',()=>{
 const s=createFlight(0,fresh(1),100);
 for(let i=0;i<5;i++)gate(s,'board');enterCabin(s);s.phase='air';s.time=4;
 step(s,1/60);const thirsty=s.seats[s.thirst],empty=s.seats.indexOf(null);
 service(s,'swap',s.thirst);service(s,'swap',empty);
 assert.equal(s.thirst,empty);assert.equal(s.seats[s.thirst],thirsty);
 const fees=s.fees;service(s,'water',empty);service(s,'water',empty);
 assert.equal(s.fees,fees+18);assert.equal(thirsty.state,'seated')
});
test('Gate bouncer prevents exactly one riot',()=>{
 const d=fresh(1);d.profile.unlockedUpgrades=[9];
 const s=createFlight(0,d,35);s.riot=99;gate(s,'board');
 assert.equal(s.riot,45);assert.equal(s.phase,'gate');s.riot=99;gate(s,'fee0');gate(s,'board');assert.equal(s.loss,'riot')
});
const tick=(s,t)=>{for(let i=0;i<Math.ceil(t*60);i++)step(s,1/60)};
test('Crush, release, burst and upgraded safety stop',()=>{
 for(const [time,mk,fit] of [[2,false,true],[4,false,false],[6,true,true]]){
  const d=fresh(1);if(mk)d.profile.unlockedUpgrades=[0];
  const s=createFlight(0,d,15);gate(s,'press');tick(s,time);gate(s,'release');
  assert.equal(s.fit,fit);assert.equal(s.claims,fit?0:75)
 }
});
test('All routes have a feasible passenger manifest, a stable takeoff and a working payout',()=>{
 for(const m of ports){
  let ok=false;
  for(let trial=0;trial<12&&!ok;trial++){
   const d=fresh(1),s=createFlight(m.id,d,100+trial);
   while(s.phase==='gate'){
    if(remainingSeats(s)){
     if(s.queue[0].big){gate(s,'press');tick(s,2);gate(s,'release')}
     gate(s,'fee1');gate(s,'board')
    }else gate(s,'sticker')
   }
   tick(s,2);
   if(s.phase!=='load')continue;
   assert.equal(s.passengers,m.seats);assert.equal(s.manifest.length,m.blocks);
   let attempts=0;
   while((s.ice||s.seats.some(over))&&attempts++<32)service(s,'tape');
   tick(s,1);
   for(let i=0;i<50&&!safe(s);i++){
    service(s,'swap',i%m.blocks);service(s,'swap',(Math.floor(i/m.blocks)+i*3+1)%m.blocks);tick(s,.9)
   }
   if(!safe(s))continue;
   service(s,'launch');
   for(let i=0;i<60*60&&s.phase==='air';i++){
    if(s.door)service(s,'tape');if(s.thirst>=0)service(s,'water',s.thirst);
    step(s,1/60)
   }
   if(s.loss)continue;
   assert.equal(s.phase,'receipt');assert.equal(payout(s,d),true);assert.equal(payout(s,d),false);
   assert.equal(d.profile.stats.flightsCompleted,1);assert.ok(s.earned.net>0);ok=true
  }
  assert.ok(ok,m.code)
 }
});
test('Cabin failure and timeout settle once',()=>{
 const d=fresh(2),s=createFlight(0,d,2);tick(s,100);assert.ok(s.loss);payout(s,d);
 assert.equal(d.profile.cash,0);assert.equal(d.profile.stats.flightsCompleted,0)
});
test('Map and equipment purchases enforce cost and prerequisites',()=>{
 const d=fresh(1);assert.equal(buy(d,0),false);d.profile.cash=500000;
 assert.equal(buy(d,1,true),false);d.profile.mapBestGrades[0]=4;
 assert.equal(buy(d,1,true),true);
 prices.forEach((x,i)=>{const cash=d.profile.cash;assert.equal(buy(d,i),true);assert.equal(cash-d.profile.cash,x);assert.equal(buy(d,i),false)})
});
test('Save slot transfer and corruption handling',()=>{
 const d=fresh(1,'hi');d.profile.cash=1031;const file=pack(d);let parsed=unpack(file,3);
 assert.equal(parsed.slotId,3);assert.equal(parsed.profile.cash,1031);assert.equal(parsed.settings.language,'hi');
 assert.equal(unpack(file.replace('1031','9999'),1),undefined);assert.equal(unpack('{',1),undefined)
});
