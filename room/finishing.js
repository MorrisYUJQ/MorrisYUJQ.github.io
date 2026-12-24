import * as T from './lib/three.js';
const pi=Math.PI;
export function finishRoom({scene,rear,west,east,entry,bed,desk,table,shelf,chair,tv,wardrobe,lib,sideTable,
  box,mesh,face,egg,rod,group,trim,ao,fabric,bronze,walnut,ring,book,kitten,rnd}){
 const ebony=0x261d2b,ivory=0xf5e2ce;
 // Smooth contact shading on the floor and four walls. Fixed to world geometry, not the camera.
 const feather=fabric(256,256,(c,w,h)=>{
  for(let j=0;j<4;j++){
   const gr=c.createLinearGradient(0,0,0,66);
   gr.addColorStop(0,'#1c0f26bd');gr.addColorStop(.17,'#1c0f2666');gr.addColorStop(.54,'#1c0f2621');gr.addColorStop(1,'#1c0f2600');
   c.fillStyle=gr;c.fillRect(0,0,256,66);c.translate(256,0);c.rotate(pi/2)
  }
 });
 const veil=new T.MeshBasicMaterial({map:feather.map,transparent:true,depthWrite:false,opacity:.69});
 face(scene,veil,0,.12,0,620,570).rotation.x=-pi/2;
 for(let [p,w] of [[rear,620],[west,570],[east,570],[entry,620]]){
  face(p,veil,0,144,p===rear?2.2:.19,w,263);
  for(let [dy,d,h,col] of [[13,3,.7,bronze],[8,2.3,1.2,0x5d3940],[273,6,.75,bronze],[278,4.5,1,0xb09b96]]){
   box(p,col,0,dy,d*.5,w,h,d)
  }
 }
 function occlude(p,x,y,z,w,h,opacity){
  const a=ao(p,x,y,z,w,h,opacity);a.rotation.x=0
 }
 for(let [x,y,w,h,o] of [[112,141,183,33,.58],[112,50,211,208,.53],[236,99,102,275,.78],
   [112,213,59,77,.7],[-52,61,194,181,.55],[-180,60,110,180,.65]]){
   occlude(west,x,y,1.6,w,h,o)
 }
 for(let [x,y,w,h,o] of [[-164,134,231,280,.55],[16,134,158,42,.65],[110,213,120,82,.59],[6,48,235,190,.72]]){
   occlude(rear,x,y,2.42,w,h,o)
 }
 for(let p of [wardrobe,lib,sideTable])ao(p,0,.3,0,222,113,.8);
 for(let x of [-22,22])for(let z of [-20,20])ao(chair,x,.55,z,20,17,.81);
 for(let x of [-69,69])ao(desk,x,.29,0,34,106,.72);
 for(let x of [-65,65])ao(tv,x,48.08,6,35,30,.68);
 for(let [x,z,r,d] of [[-25,4,46,17],[47,19,21,19],[-46,-12,29,25],[24,6,38,30],[0,15,35,27],[-60,-7,31,32],[60,-7,31,32]])ao(desk,x,77.59,z,r,d,.68);
 for(let x of [-56,0,56])box(shelf,walnut,x,130,-6,2,10,17,.77).rotation.x=.46;
 // Fluted molding, inset upholstery and nail heads on the headboard.
 box(bed,0xa47777,0,77,-101.8,143,46,2,1);
 for(let j=0;j<6;j++){
   const x=(j-2.5)*23.4;
   box(bed,0xe2c9bb,x,77,-100,23.3,44,6,2.8);
   for(let h of [68,89])egg(bed,bronze,x,h,-96.9,.7,.7,.3)
 }
 box(bed,walnut,0,101,-104,152,3.5,9,1.5);box(bed,bronze,0,99,-99.2,149,.55,.55);
 // A layered gallery frame. The full fountain CG replaces a tiny, cut-off part of the original wall.
 const park=new T.TextureLoader().load('park.webp');park.colorSpace=T.SRGBColorSpace;park.anisotropy=8;
 function framed(p,x,y,z,w,h){
   for(let [d,b,c] of [[0,0,walnut],[1.4,1.6,bronze],[1.7,3,ebony],[1.95,4.15,ivory]]){
    box(p,c,x,y,z+d,w-b*2,h-b*2,1,.38)
   }
   face(p,new T.MeshStandardMaterial({map:park,emissiveMap:park,emissive:0xffffff,emissiveIntensity:.36}),x,y,z+2.55,w-12,h-12)
 }
 framed(rear,110,217,4,81,53);
 // Slim monochrome wall print in the gap between the curtain and the bedside shelf.
 const print=fabric(256,416,(ctx,w,h)=>{
   ctx.fillStyle='#f5ecd8';ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#2b2432';ctx.fillRect(44,40,168,302);
   ctx.fillStyle='#f3dfac';ctx.beginPath();ctx.arc(122,132,60,0,2*pi);ctx.fill();
   ctx.fillStyle='#2b2432';ctx.beginPath();ctx.arc(143,118,53,0,2*pi);ctx.fill();
   ctx.fillStyle='#f5ecd8';
   for(let i=0;i<28;i++)ctx.fillRect(55+((61*i)%148),52+((i*71)%154),2+i%3,2+i%3);
   ctx.beginPath();ctx.moveTo(85,311);ctx.quadraticCurveTo(74,278,102,257);ctx.lineTo(99,219);ctx.lineTo(116,235);
   ctx.lineTo(139,235);ctx.lineTo(154,219);ctx.lineTo(153,257);ctx.quadraticCurveTo(173,286,161,311);ctx.fill();
   ctx.strokeStyle='#f5ecd8';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(142,307);ctx.bezierCurveTo(200,323,200,260,185,277);ctx.stroke();
   ctx.fillRect(44,309,168,3);ctx.font='17px Georgia';ctx.textAlign='center';ctx.fillStyle='#2b2432';ctx.fillText('N O C T U R N E',128,379)
 });
 occlude(rear,8,202,2.61,54,77,.65);
 box(rear,ebony,8,202,4,30,48,2,.45);box(rear,bronze,8,202,5,29,47,.55);
 face(rear,print,8,202,5.35,27.9,45.6);
 // Deep panel reveals and a transom on the reverse wall.
 for(let x of [67,183])box(entry,walnut,x,112,6,5,224,6,.85);
 box(entry,walnut,125,224,6,122,7,6,1.1);
 for(let y of [24,111,199])rod(entry,bronze,177,y,10,.92,11);
 for(let y of [6,230,239])box(wardrobe,walnut,0,y,1,156,3.8,66,1.36);
 for(let y of [28,118,209])for(let s of [-1,1])rod(wardrobe,bronze,s*73,y,33,.76,9);
 // An ash frame, leather ribbon and stitched spine on the diary.
 const journal=group(-31,47.03,-28,-.18,table);
 for(let s of [-1,1]){
  box(journal,bronze,s*10.24,0,0,.14,.06,14.84);
  box(journal,bronze,0,0,7.4*s,20.5,.06,.14)
 }
 box(journal,0x953948,7,.08,1.1,1.1,.11,19.3);
 ring(journal,bronze,0,.1,0,3.8,.17);
 for(let i=0;i<4;i++)egg(journal,bronze,(i-1.5)*.95,.12,-.65+Math.abs(i-1.5)*.46,.37,.08,.5);
 egg(journal,bronze,0,.12,1,1.16,.1,.92);
 // Flying V with bound beveled edges, pickguard, frets, six saddles, strings and tuning machines.
 const guitar=group(125,4,-222,-.64);guitar.rotation.z=-.117;
 function cut(points,col,depth,z,r){
  const outline=new T.Shape(points.map(a=>new T.Vector2(...a)));
  const geo=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelSegments:5,bevelSize:r,bevelThickness:r,curveSegments:12});
  return mesh(guitar,geo,col,0,0,z)
 }
 cut([[-25,0],[-7,52],[7,52],[25,0],[0,19]],0xc28343,5,-4,1.4);
 cut([[-24,1],[-6.6,52],[6.6,52],[24,1],[0,20]],ivory,.86,2.2,.6);
 cut([[-12,20],[-5.4,49],[6.2,49],[19,9],[1,22]],0x5d4243,.22,3.72,.25);
 box(guitar,walnut,0,84,0,7,76,6,1);
 box(guitar,ebony,0,83,3.3,7.4,76,.96,.42);
 cut([[-3.4,120],[-6,128],[0,144],[6,128],[3.4,120]],ivory,4,-1.2,.6);
 for(let j=0;j<20;j++){
  const y=120-111*(1-Math.pow(2,-j/12));
  box(guitar,bronze,0,y,3.91,7.4,.28,.14);
  if([3,5,7,9,12,15,17].includes(j))egg(guitar,ivory,0,y+1.47,4,.54,.54,.1)
 }
 for(let i=0;i<2;i++){
  let y=30+i*10;
  box(guitar,ebony,0,y,4.5,13,5,.9,.4);
  for(let j=0;j<6;j++)egg(guitar,bronze,(j-2.5)*1.36,y,5.1,.37,.37,.28)
 }
 for(let s of [-1,1])for(let j=0;j<3;j++){
  const x=s*(5.7-j*.84),y=125+5.1*j;
  rod(guitar,bronze,x,y,2,.9,4).rotation.z=pi/2;egg(guitar,ebony,x+2*s,y,2,1.2,1.9,.88)
 }
 for(let i=0;i<6;i++)box(guitar,0xe9d6be,(i-2.5)*.91,72,5.3,.11,100,.13);
 box(guitar,bronze,0,23,4.55,12,2.75,1.4,.5);
 for(let i=0;i<3;i++)rod(guitar,ebony,11+2.5*i,30-6*i,4.6,1.55,2).rotation.x=pi/2;
 ao(guitar,0,-3.4,0,85,41,.72);
 // A latched tweed guitar case against the far wall.
 const trunk=group(148,0,-113,-pi/2);
 ao(trunk,0,.4,0,151,64,.88);
 const cloth=fabric(256,256,(c,w,h)=>{
  c.fillStyle='#27273e';c.fillRect(0,0,w,h);
  for(let a=0;a<2;a++){
   for(let [x,b,k] of [[23,49,'#ab254896'],[86,6,'#b9bac4'],[12,4,'#eab687'],[133,80,'#070f20b0'],[172,3,'#992f38']]){c.fillStyle=k;c.fillRect(x,0,b,h)}
   c.translate(256,0);c.rotate(pi/2)
  }
 },5,1);
 for(let [y,h] of [[8,12],[18,8]])box(trunk,cloth,0,y,0,116,h,39,3);
 for(let y of [2,14,15.7,22])box(trunk,ebony,0,y,0,116.3,1,39.1,.49);
 for(let x of [-49,-28,28,49]){box(trunk,bronze,x,14,19.7,4,6,.9,.3);box(trunk,ebony,x,14,20.2,1,2,.3)}
 trim(trunk,ebony,1.15,t=>[22*t-11,12,20+5*Math.sin(t*pi)**.34],22);
 // Table inlay, a diary, and a pair of framed bookends.
 for(let x of [-48.6,48.6])box(table,bronze,x,44.51,0,.15,.06,88);
 for(let z of [-44,44])box(table,bronze,0,44.51,z,97,.06,.15);
 book(table,-31,44.55,-28,23,2.4,17,0x375360,-.18);
 ao(table,-31,44.64,-28,36,29,.5);
 kitten(lib,47,186,3,1.35,0xf8d5ae);
 for(let j=0;j<3;j++)book(lib,-49,186+j*4,7,39,4,24,[0x593143,0xbc8262,0x3e5a65][j],j*.1)
}
