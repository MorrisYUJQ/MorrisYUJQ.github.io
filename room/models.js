import {mySeat} from './route.js';
import {iguana} from './iguana.js';
import * as T from './lib/three.js';
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js';
const V=T.Vector3,pi=Math.PI;
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const mats=new Map(),sphere=new T.SphereGeometry(1,32,22);
function mat(color){if(color.isMaterial)return color;if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.74}));return mats.get(color)}
function shape(g,geo,c,x=0,y=0,z=0){
 let o=new T.Mesh(geo,mat(c));o.position.set(x,y,z);g.add(o);return o
}
function egg(g,c,x,y,z,a,b,d){let m=shape(g,sphere,c,x,y,z);m.scale.set(a,b,d);return m}
function box(g,c,x,y,z,w,h,d,r=2){return shape(g,new RoundedBoxGeometry(w,h,d,5,r),c,x,y,z)}
function tube(g,c,r,...path){return shape(g,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new V(...p))),Math.max(10,path.length*4),r,9),c)}
function disk(g,c,x,y,z,r,h){return shape(g,new T.CylinderGeometry(r,r,h,48),c,x,y,z)}
function texture(w,h,paint){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'),w,h);
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function shadow(g,w,h,x,y,z,strength){
 let map=texture(128,128,ctx=>{let grad=ctx.createRadialGradient(64,64,2,64,64,64);grad.addColorStop(0,'#1a0d23');grad.addColorStop(.45,'#21102bb8');grad.addColorStop(1,'#25132500');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)});
 let m=shape(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:strength}),x,y,z);m.renderOrder=1;return m
}
function robot(seat,point){
 let torso=group(seat),head=group(torso,0,159,0);
 const shell=0xffe9c3,trim=0xac734e,navy=0x34354c,denim=0x424960,cuff=0x525673,rust=0xc4573c,leather=0x3a2933,gold=0xf6b66b;
 egg(torso,navy,0,55,0,53,62,37);egg(torso,denim,0,64,3,51,51,37);
 egg(torso,navy,0,95,-9,66,23,44);
 box(torso,navy,0,35,36,53,23,7,5);
 for(let side of [-1,1]){
  let leg=group(seat,side*25,16,3);leg.rotation.y=side*.25;
  egg(leg,0x282536,0,1,18,26,21,40);
  let foot=group(leg,side*8,-3,49);foot.rotation.z=side*.25;
  if(point)shadow(leg,59,17,side*8,-22,59,.68);
  egg(foot,leather,0,0,0,20,18,25);egg(foot,shell,0,2,12,18,15,17);
  egg(foot,0xae7557,0,-6,20,18,12,8);
  for(let j=-1;j<=1;j++)egg(foot,0x714c44,0,j*4-5,27,10,1.1,1.2);
  let sleeve=group(torso,side*45,68,6);sleeve.rotation.z=side*.35;
  egg(sleeve,denim,0,-7,4,19,34,20);
  tube(torso,denim,16,[side*56,50,14],[side*53,42,35],[side*35,42,49]);
  egg(torso,cuff,side*36,43,48,13,16,15);
  tube(torso,shell,1.5,[side*16,83,37],[side*18,71,41],[side*15,58,43]);
  egg(torso,gold,side*15,57,43,2.5,3,2.5)
 }
 // A sleeping, rounded CRT with a glazed inset and padded headphones.
 box(head,trim,0,-2,-3,137,107,91,27);box(head,shell,0,2,2,139,108,88,26);
 box(head,leather,0,1,37,123,91,30,15);
 box(head,0x182132,0,1,39,117,85,29,14);
 const screen=texture(600,420,(ctx,w,h)=>{
   let gr=ctx.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#343852');gr.addColorStop(1,'#172532');
   ctx.fillStyle=gr;ctx.beginPath();ctx.roundRect(0,0,w,h,64);ctx.fill();ctx.clip();
   ctx.fillStyle='#ffffff0c';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(0,180);ctx.fill();
   ctx.fillStyle='#ffdfa7';ctx.font='bold 212px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowBlur=20;ctx.shadowColor='#ffc78896';ctx.fillText('MY',300,221);
   ctx.shadowBlur=0;ctx.fillStyle='#f78370';ctx.beginPath();ctx.arc(513,342,11,0,2*pi);ctx.fill();
   for(let y=0;y<h;y+=5){ctx.fillStyle='#090a130d';ctx.fillRect(0,y,w,2)}
 });
 shape(head,new T.PlaneGeometry(105,74),new T.MeshBasicMaterial({map:screen,transparent:true}),0,1,54.1);
 tube(head,leather,6,[-74,-2,-3],[-74,36,-4],[-49,58,-4],[0,65,-4],[49,58,-4],[74,36,-4],[74,-2,-3]);
 for(let s of [-1,1]){
  egg(head,leather,s*72,-3,-3,14,32,29);
  egg(head,rust,s*80,-2,-3,12,28,25);
  egg(head,trim,s*88,-2,-3,6,19,17);egg(head,gold,s*92,-2,-3,3,13,12);
  for(let j=0;j<3;j++)box(head,trim,s*69,26,8-j*9,2,8,3,1);
  shape(head,new T.TorusGeometry(16.25,1.41,8,36),gold,s*91,-2,-3).rotation.y=pi/2;
  for(let j=-1;j<=1;j++)box(head,leather,s*95,-2,-3+j*4,1.55,12-4*Math.abs(j),1.76,.74);
  for(let dy of [-1,1])egg(head,gold,s*54,dy*36+1,50,1.45,1.45,.89)
 }
 egg(torso,rust,0,95,2,60,17,47);tube(torso,0xe17647,5,[-52,90,19],[-28,87,41],[2,88,47],[35,95,35],[51,98,22]);
 // A stitched cuff and subtle knit at the neck, down to the seam of the cup.
 for(let i=-4;i<=4;i++){
  const u=i/5, z=44*Math.sqrt(1-u*u);
  tube(torso,0x9b3d31,.68,[u*58,103,z+2],[u*58+2,100,z+4],[u*58+3,96,z+5]);
 }
 for(let s of [-1,1]){
  tube(head,trim,1.43,[s*18,53,-27],[s*40,48,-38],[s*54,30,-45],[s*56,0,-45],[s*55,-28,-41]);
  for(let i=0;i<6;i++)box(head,leather,s*(5+6*i),3,-48,2.5,25,1.6,1);
  for(let i=0;i<4;i++)egg(torso,0x767c97,s*(32+i*2.5),42,62-i*.33,.74,8,1.2).rotation.z=s*.26
 }
 tube(head,0xb5754c,1.3,[-64,29,2],[-64,51,0],[-29,63,0],[29,63,0],[64,51,0],[64,29,2]);
 let mug=group(torso,0,49,63);
 const vapor=texture(48,112,(ctx,w,h)=>{
   let fade=ctx.createLinearGradient(0,0,0,h);
   fade.addColorStop(0,'#fff0dd00');fade.addColorStop(.65,'#fffdedb0');fade.addColorStop(1,'#fffded00');
   ctx.lineWidth=6;ctx.strokeStyle=fade;ctx.filter='blur(3px)';ctx.beginPath();ctx.moveTo(25,112);
   ctx.bezierCurveTo(60,80,-7,62,29,5);ctx.stroke()
 });
 const steam=[-1,1].map(s=>shape(mug,new T.PlaneGeometry(17,39),new T.MeshBasicMaterial({map:vapor,depthWrite:false,transparent:true}),s*5,38,3));

 disk(mug,0x527981,0,0,0,20,36);disk(mug,shell,0,18,0,20.5,3);disk(mug,0x5b2e21,0,19.7,0,17,.8);
 shape(mug,new T.TorusGeometry(16.7,.54,8,56),0xb36d48,0,20.1,0).rotation.x=pi/2;
 disk(mug,0x90b5af,0,-15,0,20.15,1.2);
 disk(mug,0xf7c48f,0,-12.5,0,20.15,.75);
 for(let p of [[-5,2,1.5],[-2,4,1.8],[2,4,1.8],[5,2,1.5],[0,-1,3.4]])egg(mug,0xf5dfb5,...p.slice(0,2),19.7,p[2],p[2],.9);
 shape(mug,new T.TorusGeometry(10,3,12,24),0x72979c,20,0,0);
 for(let s of [-1,1]){egg(torso,shell,s*22,46,60,11,12,11);egg(torso,shell,s*19,51,66,5,5,6)}
 return(t,talk,compact)=>{
   steam.forEach((m,i)=>{let k=(t*.57+i*.48)%1;m.material.opacity=.6*Math.sin(k*pi);m.position.y=32+k*14;m.rotation.z=.16*Math.sin(t*2+i)});
   head.rotation.y=-.08+.09*Math.sin(t*.46)-(talk?.25:0);head.rotation.x=.035*Math.sin(t*1.35)+(talk?.06*Math.sin(3*t):.08);head.rotation.z=.056*Math.sin(t*.63)+.038;torso.position.y=1.25*Math.sin(t*1.6)}
}
import {zassou} from './zassou.js';
let sprout=true;
const preference='room.my.zassou';
try{sprout=localStorage.getItem(preference)!=='crt'}catch{}
export const isSprout=()=>sprout;
export function swapAvatar(){
 sprout=!sprout;
 try{localStorage.setItem(preference,sprout?'sprout':'crt')}catch{}
}
export function companions(scene,point){
 const seat=group(scene),crt=group(seat),garden=group(seat);
 if(!point){seat.position.set(...mySeat);seat.scale.setScalar(.285);seat.userData.pick=1}
 else{shadow(seat,305,74,16,-4,-18,.76);shadow(seat,182,32,-4,-3,5,.78)}
 seat.rotation.y=point?-.32:.29;
 const my=robot(crt,point),plant=zassou(garden,{group,shape,egg,tube},!!point,matchMedia('(prefers-reduced-motion: reduce)').matches),igu=iguana(scene,point,{group,egg,tube,shape,shadow});
 return {pet:igu.pet,update(t,talk,compact){
  if(point){seat.position.copy(point(965-compact*23,660-compact*12,328));seat.scale.setScalar(.636-compact*.046)}
  crt.visible=!sprout;garden.visible=sprout;
  (sprout?plant:my)(t,talk,compact);igu.update(t)
 }}
}
