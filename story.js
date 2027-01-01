import {fresh,createFlight,gate,enterCabin,clamp} from './flight.js';
export const duration=21,marks=[0,3.2,6.1,9,12.4,15.8,18.5,21];
const pop=u=>1-Math.pow(1-clamp(u),3);
const ink='#102642',cream='#fff6df',gold='#ffcd26';
function type(c,text,x,y,size,width,color=cream,stroke=0){
 c.font='1000 '+size+'px "Arial Black","Segoe UI",Arial,sans-serif';c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
 if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(text,x,y,width)}
 c.fillStyle=color;c.fillText(text,x,y,width)
}
export function story(){
 const desk=createFlight(0,fresh(1),84),flight=createFlight(0,fresh(1),169);
 for(let i=0;i<6;i++)gate(flight,'board');
 enterCabin(flight);flight.phase='air';flight.time=.55;
 desk.age=2;
 return function render(w,c,t,language){
  t=clamp(t,0,20.999);const cut=marks.findLastIndex(x=>x<=t),u=t-marks[cut],p=u/(marks[cut+1]-marks[cut]);
  const shake=clamp(1-Math.abs(t-10.95)*5)*Math.sin(t*64),press=pop((t-9.55)/1.45);
  let shot={},subject=desk,person={};
  desk.squeeze=0;desk.pressing=false;desk.fee=0;
  switch(cut){
   case 0:shot={outside:true,angle:-.43,cam:[-11+p*4,5.7-p*1.23,17-p*2,0,2.83,0,33]};break;
   case 1:shot.cam=[3.1+p*1.4,3.5,8.1-p*1.18,3.67,2.06,-.7,36];shot.face=pop((u-.74)*3);break;
   case 2:shot.cam=[-2.694+1.67*p,2.59,4.12-p*.67,-1.893,2.166,-.15,34];desk.fee=Math.floor(p*15);break;
   case 3:
    desk.squeeze=press*.707+.04*Math.sin(t*24)*press*(1-press);
    desk.pressing=press>0&&press<.99;shot.face=pop((u-.68)*3);
    shot.cam=[2.85-.93*p,3.45-.65*p+.055*shake,6.773-p*.712,1.13,2.34+.063*shake,.21,36];break;
   case 4:
    subject=flight;flight.roll=13*Math.sin(2.36*u);flight.pitch=5*Math.cos(3*u);flight.cart=Math.sin(u*2.4);flight.door=u>=2.18;flight.thirst=3;flight.focus=3;
    person={x:-.27,z:2.2*Math.cos(u*2.5),walk:.89,angle:Math.sin(u*2.5)*1.4};
    shot.cam=[-3+p*6,8+p*2.12,8.57+p,.14,.617,0,39];break;
   default:
    shot={outside:true,flying:true,angle:-.55+Math.sin(u*.8)*.313,roll:cut===5?.334*Math.sin(u*3):-.135,bank:-.128,cam:cut===5?[-12+6*p,1.21+p,11.7+p*3,-.4,0,0,36]:[-7,1.2,19+2*p,-.42,1.04,0,35]};
  }
  const W=c.canvas.width,H=c.canvas.height,aspect=W/H;
  if(aspect<1.42)shot.cam[6]*=Math.min(2.3,1.42/aspect);
  w.draw(subject,t,'film',person,shot);
  c.clearRect(0,0,W,H);c.save();c.scale(W/1280,H/720);
  c.fillStyle='#0b1a30';c.fillRect(0,0,1280,39);c.fillRect(0,681,1280,39);
  if(cut<6){
   const text=language[cut];
   const q=pop(u*6);c.save();c.translate(640,605+38*(1-q));c.globalAlpha=q;
   c.font='bold 38px "Segoe UI", sans-serif';const size=Math.min(1176,c.measureText(text).width+106);
   c.fillStyle=ink;c.beginPath();c.roundRect(-size/2,-39,size,78,18);c.fill();
   c.fillStyle=gold;c.fillRect(24-size/2,-13,6,26);type(c,text,9,-1,36,size-81);c.restore()
  }
  if(cut<2){
   let a=pop(u*5);c.save();c.translate(175,144-(1-a)*130);c.rotate(-.063);
   c.fillStyle=ink;c.fillRect(-112,-59,224,121);c.fillStyle=cut===0?gold:'#ff583d';c.fillRect(-112,-70,224,121);
   type(c,cut===0?'06':'0'+(6+Math.min(3,Math.floor(u*4))),0,-8,101,197,ink);c.restore()
  }else if(cut===3&&u>1.386){
   c.save();c.translate(422,381);c.rotate(-.206);c.scale(pop((u-1.386)*5),pop((u-1.386)*5));
   type(c,'✓',0,0,141,203,'#28ed9c',18);c.restore()
  }else if(cut===6){
   c.fillStyle='#10264252';c.fillRect(0,39,1280,642);c.save();c.translate(640,338);c.rotate(-.078);
   let a=pop(u*3.2);c.scale(a,a);
   type(c,'OVER',0,-76,194,681,gold,34);type(c,'BOOKED!',0,87,186,1005,cream,34);c.restore();
   type(c,language[6],640,591,44,1051,cream,12)
  }
  const wipe=(p-.94)/.06;
  if(cut<6&&wipe>0){c.fillStyle=gold;c.beginPath();c.moveTo(1510-1790*wipe,0);c.lineTo(1740-1790*wipe,0);c.lineTo(1510-1790*wipe,720);c.lineTo(1280-1790*wipe,720);c.fill()}
  c.fillStyle='#ffd040';c.fillRect(0,716,1280*t/duration,4);
  c.restore();
 }
}
