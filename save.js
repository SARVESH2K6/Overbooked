import {fresh,keys} from './flight.js';
const prefix='CheapSky.v1.';
function hash(s){
 let n=2166136261;for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);
 return (n>>>0).toString(16).padStart(8,'0')
}
export function pack(save){
 const {checksum,...data}=save;return JSON.stringify({...data,checksum:hash(JSON.stringify(data))})
}
export function unpack(raw,id){
 try{
  if(typeof raw!=='string'||raw.length>65536)return;
  const {checksum,...d}=JSON.parse(raw);
  if(d.schemaVersion!==1||checksum!==hash(JSON.stringify(d)))return;
  const p=d.profile,s=d.settings,ok=(x,m=1e12)=>Number.isSafeInteger(x)&&x>=0&&x<=m;
  if(!ok(d.timestamp,9e15)||!ok(p.cash)||!ok(p.reputation,100)||!ok(s.graphicsQuality,2))return;
  if(!['en','es','fr','de','pt','ja','ko','zh-CN','hi','ar'].includes(s.language))return;
  if(![s.masterVol,s.sfxVol,s.musicVol].every(x=>Number.isFinite(x)&&x>=0&&x<=1))return;
  if(!p.unlockedMaps.length||![p.unlockedMaps,p.unlockedUpgrades].every(arr=>Array.isArray(arr)&&arr.length<=10&&arr.every(x=>ok(x,9))&&new Set(arr).size===arr.length))return;
  if(!p.unlockedMaps.every((m,i)=>m===i)||!Object.entries(p.mapBestGrades).every(([k,g])=>/^\d$/.test(k)&&ok(g,6)))return;
  if(!['bagsCrushed','passengersBumped','flightsCompleted'].every(k=>ok(p.stats[k])))return;
  if(!Object.keys(keys).every(k=>typeof s.keys[k]==='string'&&/^[A-Za-z0-9]{1,22}$/.test(s.keys[k])))return;
  d.slotId=id;return d
 }catch{return}
}
const read=k=>{try{return localStorage.getItem(prefix+k)}catch{return null}};
let db;
async function open(){
 try{db=await new Promise((res,rej)=>{let req=indexedDB.open('CheapSky.air',1);req.onupgradeneeded=()=>req.result.createObjectStore('slots');req.onsuccess=()=>res(req.result);req.onerror=req.onblocked=rej})}catch{}
}
function fromDB(key){
 return new Promise(resolve=>{try{const r=db.transaction('slots').objectStore('slots').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null)}catch{resolve(null)}})
}
const cache={};
export async function restore(lang){
 await Promise.race([open(),new Promise(r=>setTimeout(r,1000))]);
 const list=await Promise.all([1,2,3].map(async i=>{
  const key='slot_'+i;
  const versions=await Promise.all([key,key+'_backup'].map(k=>fromDB(k)));
  const save=[read(key),read(key+'_backup'),...versions].map(s=>unpack(s,i)).filter(Boolean).sort((a,b)=>b.timestamp-a.timestamp)[0]||fresh(i,lang);
  cache[i]=pack(save);return save
 }));
 return list
}
export function persist(d){
 const id=d.slotId,k='slot_'+id;d.timestamp=Date.now();
 const data=pack(d),old=cache[id]||data;
 let success=false;
 try{localStorage.setItem(prefix+k+'_backup',old);localStorage.setItem(prefix+k,data);success=true}catch{}
 try{let store=db.transaction('slots','readwrite').objectStore('slots');store.put(old,k+'_backup');store.put(data,k);success=true}catch{}
 cache[id]=data;return success
}
export function download(save){
 let el=document.createElement('a');el.href=URL.createObjectURL(new Blob([pack(save)],{type:'application/json'}));el.download='CheapSky-'+save.slotId+'.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),2500)
}
