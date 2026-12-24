import * as T from './lib/three.js';
import {games} from './collection.js';
const {sin,cos,PI}=Math;
export function atelier({desk,chair,west,windowWall,cabinet,scene,box,face,mesh,rod,egg,ao,fabric,trim,group,bronze,walnut,ring,lathe,check,cream}){
 const satin=new T.MeshStandardMaterial({color:0x243e69,roughness:.26,metalness:.16});
 const milk=new T.MeshStandardMaterial({color:0xf8ece0,roughness:.36});
 const loader=new T.TextureLoader();
 // The wider glass cabinet has two bays. Undo its X scale for the cases so covers keep their true aspect.
 const rack=group(0,0,0,0,cabinet);rack.scale.x=1/cabinet.scale.x;
 function cartridge(n,x,y,z,turn){
  const g=games[n], [a,b,w,h0]=g.crop,[W,H]=g.size;
  const vita=g.platform==='PS Vita', pc=g.platform==='PC';
  const h=pc?(w>h0?29*h0/w:31):vita?27:33.5, width=h*w/h0, depth=pc?4.1:vita?2.1:2.7;
  const base=group(x,y,z,turn,rack);base.userData.pick=20+n;
  const jewel=group(0,1.85,0,0,base);jewel.rotation.x=-.107;
  const map=loader.load('covers/'+g.file);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  map.repeat.set(w/W,h0/H);map.offset.set(a/W,1-(b+h0)/H);
  const art=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,color:0xd7d7d7,emissiveIntensity:.42,roughness:.7});
  const front=face(jewel,art,0,h/2,depth/2+.07,width,h);
  front.castShadow=false;front.receiveShadow=false;
  box(jewel,pc?0x5b3943:satin,0,h/2,0,width+.7,h+.72,depth,.33);
  box(jewel,0x116599,0,h/2,-depth/2-.02,width+.28,h+.17,.14);
  for(const s of [-1,1]){
   box(jewel,pc?0xebd6bc:0x3583aa,s*(width/2+.25),h/2,depth/2-.01,.17,h+.14,.18,.08);
   box(base,bronze,s*width*.32,.53,0,.54,1,11,.24);
   box(base,bronze,s*width*.32,1.58,2.06,.64,2.65,.62,.2);
   box(base,bronze,s*width*.32,6,-3,.46,11,.56,.2).rotation.x=-.12;
  }
  box(base,bronze,0,1,0,width*.72,.45,2,.16);
  ao(base,0,.08,0,width*1.5,20,.7);
  const spine=fabric(512,64,c=>{
   c.fillStyle='#f8f3eb';c.fillRect(0,0,512,64);c.fillStyle='#225186';c.fillRect(0,0,91,64);
   c.fillStyle='white';c.font='bold 20px Arial';c.fillText(g.platform,10,39);
   c.fillStyle='#332035';c.font='bold 28px Meiryo, sans-serif';c.fillText(g.name,106,42,383)
  });
  for(let s of [-1,1]){
   const label=face(jewel,spine,s*(width/2+.37),h/2,0,h-.4,depth-.45);
   label.rotation.order='YXZ';label.rotation.y=s*PI/2;label.rotateZ(-PI/2);
  }
 }
 cartridge(0,-17.4,145.52,9,.11);cartridge(1,17.4,145.52,9,-.12);
 cartridge(2,-17.4,101.52,8,.085);
 cartridge(3,-17.4,56.52,10,.12);cartridge(4,17.4,56.52,10,-.12);
 cartridge(5,17.4,101.52,9,-.12);
 cartridge(6,-17.1,12.52,10,.08);cartridge(7,17.1,12.52,10,-.08);
 cartridge(8,0,195,4,-.09);
 // Smoked brass latches, hinge leaves, rubber shelf pads, warm under-shelf strips.
 const strip=new T.MeshBasicMaterial({color:0xffefcd});
 for(let s of [-1,1]){
  for(let y of [26,94,177]){
   box(rack,bronze,s*34,y,23.24,3.8,6,.52,.24);
   rod(rack,bronze,s*35,y,23.8,.63,6.8);
   for(let dy of [-1.7,1.7])egg(rack,0x4d3c34,s*33.4,y+dy,23.62,.32,.32,.19)
  }
  for(let y of [56,101,145])for(let z of [-17,17])box(rack,bronze,s*34,y-1.15,z,2.8,1.24,3.6,.35);
 }
 for(let y of [55,100,144,188]){
  box(rack,0x364452,0,y,17,70,1,3,.26);
  box(rack,strip,0,y-.57,17,67,.2,1.1);
  box(rack,bronze,0,y+.83,22.06,71,.45,.34)
 }
 const nameplate=fabric(768,92,(c,w,h)=>{
  c.fillStyle='#302436';c.fillRect(0,0,w,h);c.strokeStyle='#e8c78a';c.lineWidth=3;c.strokeRect(5,5,w-10,h-10);
  c.fillStyle='#ffe4a8';c.font='italic bold 46px Georgia';c.textAlign='center';c.fillText('SMEE   ·   Collection',w/2,63)
 });
 face(rack,nameplate,0,6.2,24.63,44,5.4);
 // Piped chair seat and rolled arms. Welt line follows a rounded rectangle.
 const cord=0x4e2025;
 function piping(y,w,d,r){
  const path=new T.Shape();path.moveTo(-w+r,-d);path.lineTo(w-r,-d);path.quadraticCurveTo(w,-d,w,-d+r);
  path.lineTo(w,d-r);path.quadraticCurveTo(w,d,w-r,d);path.lineTo(-w+r,d);
  path.quadraticCurveTo(-w,d,-w,d-r);path.lineTo(-w,-d+r);path.quadraticCurveTo(-w,-d,-w+r,-d);
  trim(chair,cord,.45,t=>{const v=path.getPointAt(t);return [v.x,y,v.y]},96,true)
 }
 piping(45,29.65,27.55,6);
 box(chair,check,0,52,-4,46,6.5,42,3.2);
 for(let s of [-1,1]){
  rod(chair,check,s*26,66,-1,5.6,48).rotation.x=PI/2;
  for(let j of [-1,1]){
   ring(chair,cord,s*26,66,-1+j*23.91,5.4,.49).rotation.x=0;
   for(let i=0;i<10;i++)egg(chair,bronze,s*26+3.67*cos(i*PI/5),66+3.67*sin(i*PI/5),-1+j*24.16,.33,.33,.28);
   box(chair,bronze,s*22,2.6,20*j,5.3,3,5.3,.6);
  }
  box(chair,walnut,s*22,29,0,3.5,4,40,.65);
  trim(chair,cord,.48,t=>[s*28.28,47+55*t,20+5*t],32);
  box(desk,bronze,s*57,140,-27,1.45,12,14,.36).rotation.x=.62;
 }
 // A white ceramic pencil bunny, envelope stack and a bent wire photograph stand.
 const rabbit=group(-39,77.6,5,.19,desk);
 egg(rabbit,milk,0,4,0,3.85,4.16,3.65);egg(rabbit,milk,0,8.8,0,4.06,3.71,3.71);
 for(let s of [-1,1]){
  egg(rabbit,milk,s*1.7,14,0,1.24,4.28,1.3).rotation.z=-s*.14;
  egg(rabbit,0xe3a7a5,s*1.73,14,1.08,.56,3.08,.27).rotation.z=-s*.14;
  egg(rabbit,0x241526,s*1.55,9,3.43,.29,.46,.29)
 }
 egg(rabbit,0xb78475,0,8.32,3.7,.43,.29,.21);ao(rabbit,0,.1,0,13,10,.62);
 for(let i=0;i<4;i++)box(desk,i%2?0xe1c597:cream,-24,77.84+.3*i,19,15.7,.27,10,.12).rotation.y=.06*i;
 trim(desk,bronze,.24,u=>[-25+9*sin(u*2*PI),78+15*sin(u*PI),-2-8*sin(u*PI)],18);
 // Drapery track: separate scalloped pelmet, doubled hem and shadowed recess.
 box(windowWall,walnut,0,262,9,245,3.3,21,.75);
 box(windowWall,0xe7d8ca,0,266,9,250,7,22,1.3);
 for(let y of [249.5,260.1])box(windowWall,bronze,0,y,20.28,240,.45,.48,.14);
 for(let s of [-1,1])for(let i=0;i<12;i++){
   const x=s*(4.7+i*9.4);
   rod(windowWall,bronze,x,247,12,.39,5);
   ring(windowWall,bronze,x,244,13,1.52,.33).rotation.x=PI/2
 }
}
