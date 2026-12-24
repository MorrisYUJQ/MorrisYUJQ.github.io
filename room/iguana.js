import {tablePlan} from './route.js';
import * as T from './lib/three.js';
const {sin,cos,PI,exp,max,min}=Math;
const V=T.Vector3, tau=2*PI;
const skinMap=()=>{
 const c=document.createElement('canvas');c.width=c.height=256;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#4b4b4b';ctx.fillRect(0,0,256,256);
 for(let j=-1;j<=16;j++)for(let i=-1;i<=16;i++){
  const x=i*16+8*(j&1),y=j*16;
  const g=ctx.createRadialGradient(x-1,y-2,1,x,y,9);
  g.addColorStop(0,'#fafafa');g.addColorStop(.67,'#cecece');g.addColorStop(1,'#5a5a5a');
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,7.9,8.8,0,0,tau);ctx.fill()
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map
};
let scales;
export function iguana(scene,point,{group,egg,tube,shape,shadow}){
 const ig=group(scene);
 if(!point){ig.position.set(tablePlan[0]+3,45,tablePlan[1]);ig.scale.setScalar(.299);ig.rotation.y=.26;ig.userData.pick=6}
 else{ig.position.copy(point(336,690,416));ig.scale.setScalar(.62)}
 if(point){shadow(ig,202,24,-14,0,1,.78);shadow(ig,113,13,-5,-1,5,.75)}
 else for(const [x,z,w,d,o] of [[-7,0,128,54,.78],[-76,5,82,28,.56],[-93,36,74,22,.43],[35,2,53,57,.4]]){
  shadow(ig,w,d,x,-1.01,z,o).rotation.x=-PI/2
 }
 if(!point)for(let x of [-29,22])for(let s of [-1,1])shadow(ig,24,14,x,-.82,s*29,.78).rotation.x=-PI/2;
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,bumpMap:scales??=skinMap(),bumpScale:.25,side:T.DoubleSide});
 const leaf=0x74ad52,fern=0x478458,olive=0x255747,lime=0xb8d775,cream=0xe4e6a3;
 const trunk=group(ig),neck=group(trunk,29,21,0),tail=group(trunk,-39,14,0);
 // Centreline sections carry lateral and vertical radii. A horizontal normal follows the curl of the tail.
 function loft(parent,stations,n,m,repeats,colour){
  const path=new T.CatmullRomCurve3(stations.map(([x,y,z])=>new V(x,y,z)),false,'catmullrom',.44);
  const radii=new T.CatmullRomCurve3(stations.map((a,i)=>new V(a[3],a[4],i)),false,'catmullrom',.44);
  const geo=new T.BufferGeometry(),xyz=[],uv=[],rgb=[],tri=[];
  for(let i=0;i<=n;i++){
   const u=i/n,p=path.getPoint(u),dir=path.getTangent(u),r=radii.getPoint(u);
   const side=new V(-dir.z,0,dir.x).normalize();
   for(let j=0;j<=m;j++){
    const a=tau*j/m-PI/2,v=sin(a),b=cos(a),idx=xyz.length/3;
    xyz.push(p.x+side.x*r.x*b,p.y+r.y*v,p.z+side.z*r.x*b);
    uv.push(u*repeats,j/m*3);
    const col=colour(u,v,a,p.x);rgb.push(col.r,col.g,col.b);
    if(i<n&&j<m)tri.push(idx,idx+m+1,idx+1,idx+1,idx+m+1,idx+m+2)
   }
  }
  for(const [k,d,a] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(d,a));
  geo.setIndex(tri);geo.computeVertexNormals();shape(parent,geo,skin)
 }
 const sat=x=>max(0,min(1,x)),C=h=>new T.Color(h);
 loft(trunk,[[-55,14,0,6,6],[-40,15,0,14,12],[-23,17,0,20,16],[-4,19,0,22,18],[14,20,0,20,17],[31,23,0,15,14],[47,26,0,10,10],[51,28,0,.2,.2]],84,48,3.6,(u,v,a,x)=>{
  const bar=sat((cos(x*.365+1.6*v+sin(7*v)*.34)-.28)*1.8)*sat(v*2+.65);
  return C(leaf).lerp(C(fern),bar*.74).lerp(C(lime),sat((.2-v)*2)).lerp(C(cream),sat(-v-.4))
 });
 loft(tail,[[6,1,0,13,11],[-14,-1,-3,11,10],[-40,-5,-7,8.8,8],[-69,-8,-4,6.4,5.8],[-84,-9,9,5,4.7],[-84,-10,24,4,3.8],[-68,-10.9,34,3,3],[-45,-11.6,36,2.1,2.2],[-23,-12.4,30,1.3,1.3],[-12,-13,24,.1,.1]],126,24,6,(u,v)=>C(leaf).lerp(C(olive),.8*sat((sin(48*u+u*u*18)-.18)*4)).lerp(C(lime),sat(-v-.26)));
 // Keratin crest with a distinct curved leading edge and lighter tips.
 const fins=[],hues=[],indices=[];
 function spike(x,y,len,w){
  const b=fins.length/3;
  for(const [dx,dy,z,c] of [[-w,-2,0,fern],[0,0,1.3,fern],[w,-1,0,leaf],[0,0,-1.3,fern],[-w*.38,len*.55,0,0xa6c556],[-len*.49,len,0,0xdfd684]]){
   fins.push(x+dx,y+dy,z);hues.push(...C(c).toArray())
  }
  for(const t of [[0,1,4],[1,2,4],[2,3,4],[3,0,4],[0,4,5],[4,2,5]])indices.push(...t.map(i=>b+i))
 }
 for(let i=0;i<23;i++){
  const x=-53+i*4.25;
  const y=x< -40?21+(x+53)*.47:x< -22?27+(x+40)*.35:x<0?33.3+(x+22)*.18:37.3-.003*(x-9)**2;
  spike(x,y,3+10*exp(-(((x-27)/21)**2))+i%3*.8,2.36)
 }
 const ridge=new T.BufferGeometry();ridge.setAttribute('position',new T.Float32BufferAttribute(fins,3));ridge.setAttribute('color',new T.Float32BufferAttribute(hues,3));ridge.setIndex(indices);ridge.computeVertexNormals();
 shape(trunk,ridge,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
 // Tapered snout, broad cheeks and a folded amber dewlap.
 loft(neck,[[-6,2,0,8,11],[4,8,0,16,16],[15,12,0,20,19],[26,13,0,19.6,18],[36,12,0,17.5,14.2],[47,11,0,13,10.5],[52,11,0,8,7],[53,11,0,.4,.4]],56,40,2.5,(u,v,a,x)=>C(0x81ba57).lerp(C(fern),sat(v)*.32).lerp(C(0xd8de83),sat((-v-.14)*4)));
 const jaw=group(neck,11,5,0);
 egg(jaw,0xc5d977,17,-1.4,0,23,6.8,16);
 const fan=new T.Shape();fan.moveTo(1,3);fan.bezierCurveTo(6,-26,17,-25,33,2);fan.lineTo(1,3);
 shape(jaw,new T.ExtrudeGeometry(fan,{depth:1.4,bevelSegments:3,bevelSize:.7,bevelThickness:.8}),0xe69b48,0,0,-.7);
 const iris=new T.MeshStandardMaterial({color:0xf0a736,roughness:.23}),eyes=[];
 for(const s of [-1,1]){
  for(let i=0;i<5;i++)tube(jaw,0xfec968,.39,[4+i*2,0,s*1.57],[8+i*2,-7,s*1.66],[10+i*2,-12+Math.abs(i-2),s*1.58]);
  egg(neck,olive,7,14,s*16.2,3.3,4.1,2.1);
  egg(neck,0x83a567,7,14,s*17,2.5,3.15,1.6);
  egg(neck,fern,15,6,s*18.35,7.8,7.3,2.52);
  egg(neck,0xd5e89c,15,6,s*19.3,6.6,6.3,2.26);
  egg(neck,0xa5ca70,15,6,s*20,5.4,5.1,1.8);
  const eye=group(neck,28,18,s*17.75);eyes.push(eye);
  egg(eye,olive,0,0,0,6.9,6.5,3.42);egg(eye,iris,.35,0,s*1.25,5.65,5.44,3);
  egg(eye,0x211e23,1.1,.1,s*3.5,3.15,4.35,1.37);
  egg(eye,0xffffec,2,2.1,s*4.7,1.28,1.28,.65);egg(eye,cream,-.35,-2,s*4.68,.52,.52,.3);
  tube(neck,0x54844b,1.45,[20,20,s*17.4],[24,24,s*17.7],[30,25,s*16.6],[35,21,s*15.6]);
  egg(neck,lime,46,15.8,s*11.7,2.9,1.95,1.85);egg(neck,olive,46.7,16.3,s*12.7,1.78,.99,1.15);
  tube(neck,0x485633,.65,[22,6.7,s*18.8],[29,5.9,s*18.36],[38,6.1,s*16.5],[47,7.4,s*12.61],[52,8.1,s*7],[52.86,8.1,0]);
 }
 // Instance the small cheek scutes and the flank highlights, including the far side.
 function scutes(parent,coords){
  const dots=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({roughness:.6}),coords.length);
  const pose=new T.Object3D();
  coords.forEach(([x,y,z,r,a,b,c],i)=>{
   pose.position.set(x,y,z);pose.rotation.set(a,b,.13);pose.scale.set(1.12*r,r,.46*r);pose.updateMatrix();dots.setMatrixAt(i,pose.matrix);dots.setColorAt(i,C(c))
  });parent.add(dots)
 }
 const cheeks=[],sides=[];
 for(let s of [-1,1]){
  for(let i=0;i<10;i++){
   const a=i*.56-.93;cheeks.push([15+8.85*cos(a),6+8.4*sin(a),s*(18.35+sin(a)*.68),1.24,0,0,i%2?lime:0x90bd65])
  }
  for(let i=0;i<8;i++)cheeks.push([24+2.76*i,9.22+.34*sin(i),s*(19.62-.028*(i*2.76)**2*.54),1.28,0,s*.22,0xb4d76c]);
  for(let j=0;j<5;j++)for(let i=0;i<21;i++){
   const x=i*3.3-37+j%2*1.5,a=.03+j*.17,k=1-((x+5)/56)**2*.76;
   sides.push([x,19+x*.09+18*k*sin(a),s*22.1*k*cos(a),1.12,-s*a,s*x*.012,[0x91bd54,0x6ea950,0x99c866,0x54894d][(i*i+3*j+i)%4]])
  }
 }
 scutes(neck,cheeks);scutes(trunk,sides);
 for(let s of [-1,1])for(let front of [true,false]){
  const x=front?20:-27,k=front?1:-1;
  const upper=egg(trunk,leaf,x-5*k,14,s*16,front?8:12,8,9);upper.rotation.z=k*.4;
  tube(trunk,0x6eac55,4.4,[x,18,s*13],[x-k*10,11,s*23],[x-k*8,7,s*26],[x+k*1,3,s*29]);
  egg(trunk,0x91bf66,x+k*2,2.7,s*29,5.4,2.4,4);
  for(let j=-2;j<=2;j++){
   const dx=(front?4:1)+x,tip=dx+10-Math.abs(j)*1.48,z=29+4*j;
   tube(trunk,0xa2ca6a,.91,[dx,2.6,s*(29+j*1.4)],[(dx+tip)*.5,1.46,s*(29+j*3)],[tip,.76,s*z]);
   tube(trunk,0x5e5743,.4,[tip-.52,.88,s*z],[tip+1,.57,s*(z+j*.2)],[tip+2.1,.02,s*(z+j*.34)])
  }
 }
 let touch=-10;
 return {pet(t){touch=t},update(t){
  const dt=t-touch,v=Math.max(0,1-dt/2.3)*Math.min(1,dt*9),blink=Math.max(0,1-Math.abs(t%7.31-4.72)/.15);
  for(const eye of eyes)eye.scale.y=1-blink*.935;
  neck.rotation.z=.035+.034*sin(t*1.7)+v*.34;neck.rotation.y=-.22-.085*sin(t*.82)-v*.32;
  jaw.rotation.z=-v*.13*(.5+.5*sin(dt*19));tail.rotation.y=sin(t*1.9)*.028+v*.106*sin(6*dt);
  trunk.scale.y=1+.013*sin(t*2.5)
 }}
}
