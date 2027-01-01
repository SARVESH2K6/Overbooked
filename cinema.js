import {world} from './world.js';
import {story,duration} from './story.js';
import {recordAudio} from './sound.js';
export const english=['CheapSky bought a plane with six seats.','Sales sold nine tickets.','Management hired you.','Make the bags fit.','Keep the plane level.','Oh, and you’re also the flight crew.','Your first shift starts now.'];
export function cinema(w,film){
 const out=document.createElement('canvas');out.width=innerWidth;out.height=innerHeight;
 const c=out.getContext('2d'),sub=document.querySelector('#fx');sub.width=innerWidth;sub.height=innerHeight;
 window.audio=recordAudio;window.capture=t=>{film(w,sub.getContext('2d'),t,english);c.drawImage(document.querySelector('#view'),0,0);c.drawImage(sub,0,0);return out.toDataURL('image/jpeg',.946).split(',')[1]}
}
