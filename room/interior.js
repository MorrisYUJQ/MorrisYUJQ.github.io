import {westWall,westPose,bedPlan,tablePlan,soraPlan,mySeat} from './route.js';
import {atelier} from './atelier.js';
import {finishRoom} from './finishing.js';
import {joinery} from './details.js';
import {textiles} from './textiles.js';
import * as T from './lib/three.js';
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js';
import {companions} from './models.js';
const pi=Math.PI;
export function furnish(scene,cg){
 let seed=1239;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const mats=new Map(),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,28,16),targets=[];
 function material(c){
  if(c.isMaterial)return c;
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.76}));
  return mats.get(c)
 }
 function group(x,y,z,rot=0,parent=scene){let m=new T.Group();parent.add(m);m.position.set(x,y,z);m.rotation.y=rot;return m}
 function mesh(p,g,c,x,y,z){const m=new T.Mesh(g,material(c));p.add(m);m.position.set(x,y,z);m.receiveShadow=true;return m}
 function box(p,c,x,y,z,w,h,d,r=0){
  let m=mesh(p,r?new RoundedBoxGeometry(w,h,d,3,r):cube,c,x,y,z);
  if(!r)m.scale.set(w,h,d);return m
 }
 function egg(p,c,x,y,z,w,h,d){let m=mesh(p,ball,c,x,y,z);m.scale.set(w,h,d);return m}
 function rod(p,c,x,y,z,r,h,r2=r){return mesh(p,new T.CylinderGeometry(r,r2,h,32),c,x,y,z)}
 function face(p,c,x,y,z,w,h){return mesh(p,new T.PlaneGeometry(w,h),c,x,y,z)}
 function active(p,k){p.userData.pick=k;targets.push(p);return p}
 function fabric(w,h,paint,rx=1,ry=1){
   let a=document.createElement('canvas');a.width=w;a.height=h;
   paint(a.getContext('2d'),w,h);
   const map=new T.CanvasTexture(a);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(rx,ry);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace;
   return new T.MeshStandardMaterial({map,roughness:.85})
 }
 const lightMat=(color,intensity=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity)});
 const glow=lightMat(0xffe4af),gold=0xe6b272,black=0x241c2b,ink=0x332431,cream=0xf5e6d4,red=0x922034,wood=0x723842;
 function pic(p,x,y,z,w,h,u,v,sw,sh,lit=.14){
  const tile=cg.clone();tile.repeat.set(sw/1380,sh/820);tile.offset.set(u/1380,1-(v+sh)/820);tile.needsUpdate=true;
  return face(p,new T.MeshStandardMaterial({map:tile,emissiveMap:tile,emissive:0xffffff,emissiveIntensity:lit}),x,y,z,w,h)
 }
 function frame(p,x,y,z,w,h,uv,c=ink){
  box(p,c,x,y,z,w,h,2,1);box(p,cream,x,y,z+1,w-2,h-2,.3);
  return pic(p,x,y,z+1.2,w-5,h-5,...uv)
 }
 const shade=fabric(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#291527');g.addColorStop(.52,'#291527aa');g.addColorStop(1,'#29152700');c.fillStyle=g;c.fillRect(0,0,128,128)});
 function ao(p,x,y,z,w,d,opacity=.68){
  const m=face(p,new T.MeshBasicMaterial({map:shade.map,transparent:true,opacity,depthWrite:false}),x,y,z,w,d);m.rotation.x=-pi/2;return m
 }
 const plank=fabric(1024,1024,(c,w,h)=>{
  c.fillStyle='#997256';c.fillRect(0,0,w,h);
  for(let j=0;j<16;j++)for(let i=-1;i<=2;i++){
   let x=i*512+(j%3)*171,y=j*64;
   c.fillStyle='hsl('+(25+rnd()*6)+' 43% '+(58+rnd()*11)+'%)';c.fillRect(x+1,y+1,510,62.8);
   for(let k=0;k<100;k++){
    const t=y+1+rnd()*61;c.strokeStyle=rnd()<.6?'#50211613':'#fff6cb22';c.lineWidth=.3+rnd();c.beginPath();c.moveTo(x,t);
    c.bezierCurveTo(x+200,t+rnd()*6,x+360,t-rnd()*6,x+512,t);c.stroke()
   }
  }
 },3,3);
 const check=fabric(384,384,(c,w,h)=>{
  c.fillStyle='#96283f';c.fillRect(0,0,w,h);
  for(let i=0;i<2;i++){
   c.fillStyle='#16132d83';c.fillRect(54,0,112,h);c.fillRect(248,0,43,h);
   c.fillStyle='#1b182fa8';for(let x of [35,181,207,227,303])c.fillRect(x,0,6,h);
   c.fillStyle='#ffc78e90';for(let x of [101,110,340])c.fillRect(x,0,3,h);
   c.translate(w,0);c.rotate(pi/2)
  }
  for(let k=0;k<384;k+=3){c.fillStyle='#ffffff0b';c.fillRect(k,0,1,h);c.fillRect(0,k,w,1)}
 },3,3);
 const wall=fabric(256,256,c=>{c.fillStyle='#992137';c.fillRect(0,0,256,256);for(let i=0;i<512;i++){c.fillStyle=rnd()<.45?'#210f2114':'#f98f830a';c.fillRect(rnd()*256,0,rnd()*3,256)}},9,1);
 const linen=fabric(256,256,c=>{c.fillStyle='#596584';c.fillRect(0,0,256,256);for(let i=0;i<256;i+=2){c.fillStyle='#eddbee0f';c.fillRect(i,0,1,256);c.fillRect(0,i,256,1)}
 for(let j=0;j<9;j++){let x=rnd()*256,y=rnd()*256;c.fillStyle='#b8c4db25';for(let [dx,dy,r] of [[0,0,9],[-10,-8,3],[-3,-13,4],[6,-12,4],[11,-5,3]]){c.beginPath();c.arc(x+dx,y+dy,r,0,pi*2);c.fill()}}},3,4);
 const {bedding,kotatsu,cushion,cover,cloth,trim}=textiles({group,box,mesh,egg,ao,fabric,linen,check,rnd});
 plank.roughness=.71;plank.bumpMap=plank.map;plank.bumpScale=.21;
 const floor=face(scene,plank,0,0,0,620,570);floor.rotation.x=-pi/2;
 box(scene,0xe6d9d0,0,292,0,630,4,580);
 const rear=group(0,0,-285),west=group(-310,0,0,pi/2),east=group(310,0,0,-pi/2),entry=group(0,0,285,pi);
 for(let [p,w,c] of [[rear,620,0x2c2130],[west,570,wall],[east,570,0x372b3d],[entry,620,0xe1c5b6]]){
  box(p,c,0,145,-3,w,290,6);
  box(p,ink,0,6,1,w,12,2);box(p,0xcfac95,0,12,1.5,w,1,2);
  box(p,0xe7cec3,0,283,2,w,14,4);box(p,wood,0,275,3,w,2,6);
  for(let j=0;j<3;j++){let sh=face(p,new T.MeshBasicMaterial({color:0x23162b,opacity:.043,transparent:true,depthWrite:false}),0,15+j*2,.35,w,6-j*2)}
 }
 const leftFurniture=name=>group(...westPose(westWall[name]));
 pic(west,-52,149,1,162,248,75,124,254,346);
 for(const x of [-134,30])box(west,wood,x,149,1,2,249,2);
 // Window: two hanging panels with curved pleats and gold hem.
 const glass=lightMat(0x655974);
 const windowWall=group(-158,0,0,0,rear);windowWall.scale.x=.81;
 box(windowWall,cream,0,143,3,218,206,6,2);box(windowWall,glass,0,143,6,212,198,1);
 for(const x of [-104,0,104])box(windowWall,cream,x,143,7,3,198,2);
 const curtain=fabric(384,512,(c,w,h)=>{c.fillStyle="#dbd5db";c.fillRect(0,0,w,h);c.fillStyle="#625972";c.fillRect(0,0,w,49);for(let y of [47,51,492,495,504]){c.fillStyle="#a4917f";c.fillRect(0,y,w,1.5)}for(let i=0;i<384;i+=2){c.fillStyle="#4739530e";c.fillRect(i,0,1,h)}});
 const drape=new T.MeshStandardMaterial({map:curtain.map,color:0xfff9ff,side:T.DoubleSide,roughness:.93,emissive:0xeaddde,emissiveIntensity:.08});
 for(let j=0;j<2;j++){
  const g=new T.PlaneGeometry(114,232,160,34),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),f=(116-y)/232;
   a.setXYZ(i,x*(1+.03*f)+(j?1:-1)*f*2,y+f*1.4*Math.cos(x*.63),Math.cos(x*.636+f*f*.55)*3.25+f*1.8*Math.sin(x*.66)+Math.sin(.12*x+f*3)*1.24)
  }
  g.computeVertexNormals();mesh(windowWall,g,drape,-56+j*112,131,13)
 }
 box(windowWall,0x62586b,0,254,9,241,17,22,2);box(windowWall,gold,0,246,20,239,1.4,1);
 const palette=[0xdcb879,0x51668a,0xb74c53,0xd19a98,0xeee1c8,0x85a3a3,0x57445c,0xbbc7db];
 const {books,walnut,cabinet:display,deskSet,book,handle,bronze,kitten,ring,lathe}=joinery({box,face,egg,mesh,rod,ao,group,fabric,trim,rnd,scene});
 function speaker(p,x,y,z){
  box(p,0x543541,x,y,z,15,26,15,1.2);box(p,0x232234,x,y,z+7.55,14,25,1);
  for(let [dy,r] of [[-4,5.8],[7,3.2]]){
   for(let [v,k,c] of [[8.2,1,gold],[8.6,.89,black],[9,.5,0x555463],[9.45,.22,ink]])rod(p,c,x,y+dy,z+v,r*k,.65).rotation.x=pi/2;
  }
 }
 // Low television and matching plaid drawer fronts.
 const tv=active(leftFurniture('tv'),2);
 ao(tv,0,.5,0,202,97);
 box(tv,walnut,0,24,0,155,42,51,2);box(tv,cream,0,46,0,159,4,54,1);
 const plaid=check.clone();plaid.map=check.map.clone();plaid.map.repeat.set(4.6,.54);plaid.map.center.set(.5,.5);
 const diagonal=new T.PlaneGeometry(151,17.2);
 const uv=diagonal.attributes.uv;
 for(let i=0;i<uv.count;i++){
   const x=uv.getX(i)-.5,y=uv.getY(i)-.5;
   uv.setXY(i,.5+.8*x+.071*y,.5-5.15*x+.8*y)
 }
 for(const y of [14.6,34.1]){
   box(tv,wood,0,y,26,153,18.7,2.4,.75);mesh(tv,diagonal,plaid,0,y,27.26);
   for(let s of [-1,1]){
     rod(tv,bronze,s*39,y,27.8,2.85,.88).rotation.x=pi/2;
     egg(tv,0x301b24,s*39,y,29.3,3.37,2.72,2.85)
   }
   egg(tv,bronze,0,y,27.39,6.3,3.24,.45);
   egg(tv,0x7b3938,0,y,27.76,4.5,1.95,.24);
   egg(tv,bronze,0,y,28,1.56,1.43,.23)
 }
 for(const x of [-71,71])for(const z of [-21,21])rod(tv,walnut,x,2,z,3.8,4,2.6);
 box(tv,black,0,50,0,48,3,24,1);box(tv,ink,0,57,0,10,14,8);
 box(tv,0x151420,0,87,0,100,61,6,2);
 const blackGlass=fabric(512,288,(ctx,w,h)=>{
   const g=ctx.createLinearGradient(50,0,110,h);g.addColorStop(0,'#45405b');g.addColorStop(.63,'#211f32');g.addColorStop(1,'#181723');
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#ede5ff09';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(0,129);ctx.fill();
   for(let j=0;j<8;j++){ctx.fillStyle='#eacfff06';ctx.fillRect(388+j*16,41-j*2,9,180)}
 });
 blackGlass.roughness=.21;blackGlass.metalness=.17;
 face(tv,blackGlass,0,87,3.2,95,55);egg(tv,glow,45,58,3.3,.65,.65,.3);
 for(let s of [-1,1])speaker(tv,s*65,61,6);
 const controller=group(43,51.2,17,-.23,tv);
 box(controller,ink,0,0,0,14,3,6,1.48);
 for(const s of [-1,1]){
  egg(controller,black,s*5,0,2,2.8,2,5).rotation.y=s*.28;
  rod(controller,ink,s*2.4,1.89,1.25,1.15,1.36);
  rod(controller,0x655263,s*2.4,2.63,1.25,1.24,.26)
 }
 for(let j=0;j<4;j++)rod(controller,[0x89ccba,0xb88dd6,0xd66080,0x87afe8][j],5.3+1.12*Math.cos(j*pi/2),1.89,-.74+1.12*Math.sin(j*pi/2),.42,.5);
 for(const w of [1,3.4])box(controller,0x786070,-5,1.94,-.87,w,.45,4.4-w,.17);
 ao(tv,43,48.13,17,23,14,.77);
 const desk=leftFurniture('desk');
 ao(desk,0,.5,8,205,104);box(desk,walnut,0,39,-28,146,66,6);
 for(let s of [-1,1]){box(desk,walnut,s*69,37,0,6,74,62);speaker(desk,s*60,91,-7)}
 box(desk,cream,0,75,0,153,5,68,1.8);
 box(desk,walnut,0,66,18,137,12,28,1);
 let study=active(group(0,0,0,0,desk),3);
 box(study,walnut,0,146,-22,148,4,27,1);
 books(study,-66,148,-23,74,22);
 frame(study,22,161,-20,23,25,[501,348,40,28]);
 let vase=group(54,148,-22,0,desk);
 egg(vase,0x307675,0,11,0,7,11,7);rod(vase,0x387774,0,23,0,2.6,14);rod(vase,gold,0,30,0,3.2,1);
 const photo=active(group(-25,78,4,-.08,desk),5);
 const ph=group(0,12,0,0,photo);ph.rotation.x=-.15;frame(ph,0,0,0,29,23,[466,465,32,21],gold);
 for(let j=0;j<3;j++)book(study,24,77.6+j*2.7,6,23,2.7,19,palette[j+1],.11*j);
 const lamp=group(-46,78,-12,0,desk);
 rod(lamp,gold,0,1,0,9,2);rod(lamp,ink,0,16,0,1,31);
 rod(lamp,check,0,33,0,10,17,13);rod(lamp,glow,0,24.6,0,12.6,.6);
 const muslin=fabric(256,128,(ctx,w,h)=>{
  ctx.fillStyle='#ffedc4';ctx.fillRect(0,0,w,h);
  for(let j=0;j<4;j++){
   ctx.fillStyle='#252034b0';ctx.fillRect(64*j,0,22,h);ctx.fillRect(0,j*64+24,w,21);
   ctx.fillStyle='#96233a99';ctx.fillRect(j*64+30,0,6,h);ctx.fillRect(0,j*64+4,w,5);
   ctx.fillStyle='#fffaf4';ctx.fillRect(j*64+49,0,3,h);ctx.fillRect(0,j*64+13,w,3)
  }
 },2,1);
 muslin.emissiveMap=muslin.map;muslin.emissive.setHex(0xffdfa5);muslin.emissiveIntensity=.52;
 rod(lamp,muslin,0,33,0,10.09,16.95,13.09);
 const fieldbook=deskSet(desk,lamp);
 const woofer=group(-52,0,9,0,desk);
 box(woofer,0x294873,0,21,0,26,41,35,1.34);
 box(woofer,0x182642,0,35,17.6,24,7,.74,.35);
 for(let s of [-1,1])rod(woofer,bronze,s*9,35,18.12,1.65,1.07).rotation.x=pi/2;
 for(let [rad,z,col] of [[11,17.65,black],[9.7,18,bronze],[9.35,18.35,0x312a35],[7.5,18.69,0x514049],[4.9,19,0x211d29]])rod(woofer,col,0,16.5,z,rad,.65).rotation.x=pi/2;
 egg(woofer,bronze,0,16.5,19.28,3.88,3.88,1.57);
 ao(woofer,0,.48,4,49,56,.85);
 const glowDesk=new T.PointLight(0xffbb82,4200,118,1.85);glowDesk.position.set(0,23,1);lamp.add(glowDesk);
 active(desk,3);
 const chair=leftFurniture('chair');
 ao(chair,0,.4,0,94,94);
 for(let s of [-1,1])for(let f of [-1,1])box(chair,wood,s*22,21,f*20,5,40,5,1);
 box(chair,check,0,45,0,59,15,55,6);box(chair,check,0,73,22,57,66,11,4).rotation.x=.08;
 cover(chair);
 for(let s of [-1,1])box(chair,check,s*26,57,-1,9,20,46,4);
 const cabinet=active(leftFurniture('cabinet'),10);
 cabinet.scale.x=1.18;display(cabinet);
 const shelf=active(group(16,0,-269),4);
 for(let y of [135,167])box(shelf,0xb39fa9,0,y,0,123,3,30,1);
 for(let x of [-54,0,54])box(shelf,0xcbb8b2,x,151,0,3,32,26);
 books(shelf,-51,136.5,5,48,25);books(shelf,4,136.5,5,48,24);
 // Upholstered bed with rounded edges and layered bedding.
 const bed=group(bedPlan[0],0,bedPlan[1]);
 bed.scale.set(bedPlan[2]/149,.89,bedPlan[3]/218);
 ao(bed,0,.25,0,223,298,.9);
 box(bed,walnut,0,21,0,145,28,214,4);box(bed,0xe0cbd0,0,52,-106,149,101,7,3);
 box(bed,cream,0,40,0,147,20,209,8);
 bedding(bed);
 const rug=fabric(512,512,(c,w,h)=>{c.fillStyle='#975b55';c.fillRect(0,0,w,h);for(let i of [8,14,27,32,51]){c.strokeStyle=i===27?'#461e3e':'#e7b997';c.lineWidth=i===27?17:2;c.strokeRect(i,i,512-i*2,512-i*2)}
 for(let i=0;i<52;i++){c.fillStyle='#ebbd86';c.fillRect(i*10,24,4,4);c.fillRect(24,i*10,4,4);c.fillRect(484,i*10,4,4);c.fillRect(i*10,484,4,4)}
 for(let i=0;i<38000;i++){c.fillStyle=rnd()<.5?'#24182d14':'#ffdccc15';c.fillRect(rnd()*512,rnd()*512,2,1)}
 });
 const mat=face(scene,rug,tablePlan[0]+5,.4,tablePlan[1],185,166);mat.rotation.x=-pi/2;
 const table=group(tablePlan[0],0,tablePlan[1]);table.scale.set(.76,1,.76);ao(table,0,.7,0,185,176);
 kotatsu(table);
 const maple=fabric(768,512,(ctx,w,h)=>{
   ctx.fillStyle='#f7e7ce';ctx.fillRect(0,0,w,h);
   for(let j=0;j<530;j++){
    const y=j+.75*Math.sin(j*.21);ctx.beginPath();ctx.moveTo(0,y);
    ctx.bezierCurveTo(w*.38,y+6*Math.sin(j*.24),w*.67,y-5*Math.cos(j*.115),w,y+2);
    ctx.strokeStyle=j%5?'#aa6a340e':'#fff8de55';ctx.lineWidth=j%9===0?1.4:.64;ctx.stroke()
   }
   for(let j of [16,21]){ctx.strokeStyle='#b99b6d88';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(j,j,w-2*j,h-2*j,14);ctx.stroke()}
 });
 maple.roughness=.48;box(table,cream,0,42,0,101,5,92,2);
 face(table,maple,0,44.515,0,97.1,88.2).rotation.x=-pi/2;box(table,wood,0,39,0,102,2,93,1);
 for(let [x,z] of [[-122,168],[-42,85],[82,28]]){
  cushion(scene,x,z,x===-122?0xcb8272:x===-42?0x857cb0:0x834982);egg(scene,0x715779,x,12,z,2,1,2)
 }

 // The reverse angle continues the room's materials beyond the original camera.
 const chest=leftFurniture('chest');
 box(chest,cream,0,59,0,83,118,63,2);
 for(let j=0;j<6;j++){
  let y=12+j*19,c=[0x456080,0xe4cdbd,walnut,0xa43b3c,0xf3ded0,0xb14547][j];
  box(chest,c,0,y,32,79,17,2,1);handle(chest,0,y+1,33.2);
  for(let x of [-36,36])egg(chest,bronze,x,y,33.1,.48,.48,.3);
 }
 kitten(chest,-22,118,2,1.32,0x493842);
 for(let j=0;j<3;j++)book(chest,10,118+j*3,0,30,3,25,palette[j],.1*j);
 ao(chest,0,.25,0,129,93);
 const wardrobe=group(139,0,251,pi);
 box(wardrobe,walnut,0,119,0,152,238,61,3);
 for(let s of [-1,1]){
  box(wardrobe,0xb77561,37*s,118,31,72,228,4,2);
  box(wardrobe,0x85494a,37*s,123,33,60,191,1);
  box(wardrobe,gold,8*s,113,36,2,22,3,1);
  for(let d of [-1,1]){box(wardrobe,walnut,37*s+30*d,123,34,1.8,194,1.5,.6);box(wardrobe,walnut,37*s,123+d*96,34,62,2,1.6,.6)}
 }
 box(entry,wood,125,110,2,111,222,5);box(entry,0x994f43,125,105,6,96,210,5,2);
 for(let y of [58,155]){box(entry,0x70373a,125,y,9,77,81,2);box(entry,0xa9634c,125,y,11,70,74,2)}
 rod(entry,gold,87,100,14,3,9).rotation.x=pi/2;box(entry,gold,95,100,19,19,2.5,3,1);
 const sideTable=group(-6,0,258,pi);
 box(sideTable,walnut,0,72,0,105,6,43,2);
 for(let x of [-47,47])for(let z of [-17,17])box(sideTable,ink,x,35,z,5,70,5);
 for(let i=0;i<3;i++)frame(sideTable,-29+29*i,87,i,23,23,[[432,473,30,14],[502,348,38,27],[465,464,37,23]][i]);
 active(frame(entry,-12,155,4,91,61,[0,0,1380,820]),9);
 active(sideTable,5);
 const lib=active(group(284,0,145,-pi/2),4);
 box(lib,ink,0,94,-15,158,188,12);
 for(let x of [-78,0,78])box(lib,walnut,x,93,0,4,186,49);
 for(let i=0;i<6;i++){
  box(lib,walnut,0,4+36*i,0,160,4,49);
  if(i<5)for(let x of [-74,5]){
   if(i===2&&x>0)frame(lib,x+33,91,11,50,26,[455,463,46,20]);
   else books(lib,x,6+36*i,11,55+rnd()*12,27);
  }
 }
 frame(east,-8,166,3,104,76,[78,104,250,371],gold);
 finishRoom({scene,rear,west,east,entry,bed,desk,table,shelf,chair,tv,wardrobe,lib,sideTable,
  box,mesh,face,egg,rod,group,trim,ao,fabric,bronze,walnut,ring,book,kitten,rnd});
 function cat(p,x,y,z,r){
  const clock=group(x,y,z,0,p);
  rod(clock,ink,0,0,0,r,4).rotation.x=pi/2;
  for(let s of [-1,1])rod(clock,ink,s*r*.58,r*.88,0,.1,r*.58,r*.3).rotation.z=s*-.41;
  for(let i=0;i<12;i++){let a=i*pi/6;box(clock,gold,Math.sin(a)*r*.8,Math.cos(a)*r*.8,2.1,1,i%3===0?4:2,.6).rotation.z=-a}
  const hand=group(0,0,2.7,0,clock),minute=group(0,0,3,0,clock);
  box(hand,cream,0,r*.21,0,1.2,r*.42,.7);box(minute,cream,0,r*.32,0,.8,r*.64,.6);
  const swing=group(0,-r+1,0,0,clock);
  const curve=new T.CatmullRomCurve3([[0,0,0],[2,-10,0],[-3,-21,0],[3,-25,0],[9,-21,0]].map(v=>new T.Vector3(...v)));
  mesh(swing,new T.TubeGeometry(curve,25,2,8),ink,0,0,0);
  return t=>{let d=new Date();swing.rotation.z=Math.cos(t*3.14)*.25;hand.rotation.z=-(d.getHours()+d.getMinutes()/60)*pi/6;minute.rotation.z=-d.getMinutes()*pi/30}
 }
 const clock=cat(west,112,213,6,17);
 egg(west,black,112,230,6,9,7,3);
 for(let s of [-1,1])rod(west,black,112+s*6.36,235,6,.12,8,4.1).rotation.z=-s*.46;
 atelier({desk,chair,west,windowWall,cabinet,scene,box,face,mesh,rod,egg,ao,fabric,trim,group,bronze,walnut,ring,lathe,check,cream});
 const numerals=fabric(512,512,(c,w,h)=>{
  c.fillStyle='#19121b';c.fillRect(0,0,w,h);c.fillStyle='#ecd8b2';c.font='53px Georgia';c.textAlign='center';c.textBaseline='middle';
  for(let j=1;j<=60;j++){const a=j*pi/30;
   if(j%5===0)c.fillText(String(j/5),256+176*Math.sin(a),256-176*Math.cos(a));
   else c.fillRect(254+220*Math.sin(a),254-220*Math.cos(a),4,4)
  }
 });
 mesh(west,new T.CircleGeometry(16.65,64),numerals,112,213,8.52);
 ring(west,bronze,112,213,8.47,16.8,.4).rotation.x=0;
 egg(west,bronze,112,213,9.8,.95,.95,.6);
 const shadeLamp=active(group(-168,248,-46),8);
 rod(shadeLamp,black,0,29,0,.7,26);
 lathe(shadeLamp,bronze,0,39.6,0,[[0,0],[3,0],[5,1],[7,1.8],[8,2.45],[0,2.45]]);
 const bulb=lightMat(0xffe1a1);egg(shadeLamp,bulb,0,0,0,13,13,13);
 lathe(shadeLamp,bronze,0,14,0,[[0,0],[11,0],[11,2],[9,4],[4,5],[3,7],[0,7]]);
 for(let j=0;j<5;j++){
   const chain=ring(shadeLamp,bronze,0,23+j*4.8,0,1.8,.36);chain.rotation.set(0,j*pi/2,0);chain.scale.y=1.7;
 }
 for(let i=0;i<29;i++){
  const hoop=mesh(shadeLamp,new T.TorusGeometry(19,.38,6,48),bronze,0,0,0);
  hoop.rotation.set(i*.41,i*.67,i*.7)
 }
 // Faceted amber drops catch the light around the pendant.
 const prism=new T.OctahedronGeometry(1),crystal=new T.MeshStandardMaterial({color:0xffdeb0,roughness:.16,metalness:.28,emissive:0xffb745,emissiveIntensity:.83,flatShading:true});
 const drops=new T.InstancedMesh(prism,crystal,126),gem=new T.Object3D();
 for(let j=0;j<7;j++)for(let i=0;i<18;i++){
  const a=i*pi/9+(j%2)*.16,b=j*.34-1.02,r=19.55*Math.cos(b);
  gem.position.set(r*Math.sin(a),19.55*Math.sin(b),r*Math.cos(a));
  gem.rotation.set(-b,a,.3);gem.scale.set(2.24,3.91,1.45);gem.updateMatrix();drops.setMatrixAt(j*18+i,gem.matrix)
 }
 shadeLamp.add(drops);
 const amb=new T.HemisphereLight(0xfff2f4,0xdab7c5,1.31);scene.add(amb);
 const light=new T.PointLight(0xffd3a4,60000,688,1.86);light.position.set(-168,209,-46);scene.add(light);
 const key=new T.DirectionalLight(0xffede0,.90);key.position.set(-90,280,113);scene.add(key);
 key.castShadow=true;
 key.shadow.mapSize.set(2048,2048);
 Object.assign(key.shadow.camera,{left:-435,right:435,top:440,bottom:-440,near:2,far:1410});
 key.position.set(248,818,275);key.shadow.normalBias=.42;key.shadow.bias=-.00017;
 key.shadow.autoUpdate=false;key.shadow.needsUpdate=true;
 const cool=new T.PointLight(0xc3d4ff,21500,520,1.92);cool.position.set(-164,169,-236);scene.add(cool);
 const cast=companions(scene,null);
 const [sx,sz]=soraPlan;
 ao(scene,sx,.45,sz,72,41,.38);
 ao(scene,sx-5.6,.5,sz+1,17,16,.82);ao(scene,sx+5.7,.5,sz-6,17,15,.65);
 ao(scene,mySeat[0],mySeat[1]-.34,mySeat[2],77,41,.82);ao(scene,tablePlan[0],44.6,tablePlan[1],78,26,.56);
 ao(scene,sx-6,1,sz-23,67,104,.21);
 ao(scene,-271,.6,10,109,393,.54);
 const haze=new T.Sprite(new T.SpriteMaterial({color:0xffc083,transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending}));

 const corona=document.createElement('canvas');corona.width=corona.height=128;
 const g=corona.getContext('2d'),gl=g.createRadialGradient(64,64,8,64,64,64);
 gl.addColorStop(0,'#ffffff');gl.addColorStop(.31,'#ffe2a866');gl.addColorStop(1,'#ffb67500');g.fillStyle=gl;g.fillRect(0,0,128,128);
 haze.material.map=new T.CanvasTexture(corona);haze.scale.set(104,104,1);haze.position.set(0,0,24);shadeLamp.add(haze);

 for(let child of scene.children)if(child.userData.pick&&!targets.includes(child))targets.push(child);
 // A landing ring stays on the floor, and vanishes when the visitor arrives.
 const marker=group(0,1.1,0);
 mesh(marker,new T.RingGeometry(9,10,48),new T.MeshBasicMaterial({color:0xffe0ac,transparent:true,opacity:.9}),0,0,0).rotation.x=-pi/2;
 mesh(marker,new T.CircleGeometry(4,32),glow,0,0,0).rotation.x=-pi/2;
 marker.visible=false;
 const solids=[];
 scene.traverse(m=>{
  if(!m.isMesh||m.material.transparent||m===floor||m.parent===marker)return;
  solids.push(m);
  // Only static furniture belongs in the cached directional shadow map.
  let root=m;while(root.parent!==scene)root=root.parent;
  m.castShadow=m.parent!==fieldbook&&m.parent.parent!==fieldbook&&root!==shadeLamp&&root!==marker&&![1,6].includes(root.userData.pick)&&
    !(m.parent===scene&&m.position.y>270)&&m.geometry.type!=='PlaneGeometry'&&m.geometry.type!=='TorusGeometry';
 });
 // Batch the many stationary book spines while keeping interactive props separate.
 const batches=new Map();
 for(let parent of [lib,study,shelf]){
  batches.clear();
  for(let m of parent.children){
   if(m.geometry!==cube||m.scale.x>8)continue;
   if(!batches.has(m.material))batches.set(m.material,[]);
   batches.get(m.material).push(m)
  }
  for(let [mat,children] of batches){
   if(children.length<2)continue;
   const bundle=new T.InstancedMesh(cube,mat,children.length);
   children.forEach((m,i)=>{m.updateMatrix();bundle.setMatrixAt(i,m.matrix);parent.remove(m);solids.splice(solids.indexOf(m),1)});
   bundle.receiveShadow=true;bundle.castShadow=children[0].castShadow;parent.add(bundle);solids.push(bundle)
  }
 }
 return {cast,marker,floor,targets,solids,fieldbook,update(t,day,talk){
  cast.update(t,talk,0);clock(t);
  amb.intensity=.86+day*.65;light.intensity=42500-day*34400;cool.intensity=3700+day*20100;haze.material.opacity=.83-day*.77;glowDesk.intensity=3900-day*3600;
  muslin.emissiveIntensity=.52-.44*day;
  drape.emissiveIntensity=.045+day*.28;bulb.color.setRGB(1-.4*day,.8-.28*day,.45-.06*day);
  glass.color.setRGB(.17+day*.83,.19+day*.81,.28+day*.69);
  marker.scale.setScalar(1+Math.sin(t*5)*.08)
 }}
}
