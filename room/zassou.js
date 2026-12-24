// Coordinates follow the standing pose on the supplied Zassou sheet.
// The drawn contour is the equator of a closed, rounded cushion-like mesh.
import * as T from './lib/three.js';
const v=T.Vector3,pi=Math.PI;
const path=new T.Path();
path.moveTo(-118,37);
const q=(cx,cy,x,y)=>path.quadraticCurveTo(cx-284,440-cy,x-284,440-y);
const c=(a,b,d,e,x,y)=>path.bezierCurveTo(a-284,440-b,d-284,440-e,x-284,440-y);
c(145,354,111,305,75,268);
q(57,246,95,251);q(117,252,134,256);
c(133,217,133,175,145,181);
q(181,201,201,204);
c(207,180,182,145,192,139);
c(207,129,256,166,275,180);
c(287,157,260,104,267,98);
c(283,88,358,138,381,206);
c(405,185,405,144,417,161);
q(445,200,439,270);
c(464,261,516,243,489,280);
q(447,330,420,398);
q(416,407,401,406);
q(319,403,166,403);
path.closePath();
function cushion(){
 const outline=path.getSpacedPoints(224);outline.pop();
 const n=outline.length,coords=[],indices=[],rings=30;
 // Round each section independently. Keeping the outer notches all the
 // way to the poles would create overlapping triangles across the eyes.
 const edge=outline.map(p=>new T.Vector2(p.x,p.y-172)),sections=[edge];
 for(let k=1;k<=rings;k++){
  const width=.55+.049*k*k,filter=Math.ceil(width*3);
  const weights=Array.from({length:filter+1},(_,j)=>Math.exp(-.5*(j/width)**2));
  const scale=1/(2*weights.reduce((a,b)=>a+b)-1);
  sections.push(edge.map((p,j)=>{
   const v=p.clone();
   for(let l=1;l<=filter;l++){
    v.addScaledVector(edge[(j+l)%n],weights[l]);
    v.addScaledVector(edge[(j-l+n)%n],weights[l])
   }
   return v.multiplyScalar(scale)
  }))
 }
 for(let i=0;i<=rings*2;i++){
  const theta=(i-rings)*pi/(2*(rings+1)),r=Math.cos(theta);
  for(let j=0;j<n;j++){
   const {x,y}=sections[Math.abs(i-rings)][j];
   const depth=76*Math.sin(theta)*(1+.20*r*r);
   coords.push(r*x,172+r*y,depth);
   if(i){
    const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
    indices.push(a,a+n,b,b,a+n,b+n)
   }
  }
 }
 for(let s of [-1,1]){
  const pole=coords.length/3,base=s>0?2*rings*n:0;coords.push(0,172,76*s);
  for(let j=0;j<n;j++){
   const a=base+j,b=base+(j+1)%n;
   if(s>0)indices.push(b,a,pole);else indices.push(a,b,pole)
  }
 }
 const mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 mesh.setIndex(indices);mesh.computeVertexNormals();return mesh
}
const shell=cushion(),border=shell.clone();
const normal=new v(),position=new v();
for(let i=0;i<border.attributes.position.count;i++){
 position.fromBufferAttribute(shell.attributes.position,i);
 normal.fromBufferAttribute(shell.attributes.normal,i);
 position.addScaledVector(normal,5.9);
 border.attributes.position.setXYZ(i,position.x,position.y,position.z)
}
const green=new T.MeshStandardMaterial({color:0x91af70,emissive:0xd5e598,emissiveIntensity:.72,roughness:.98});
const brown=new T.MeshStandardMaterial({color:0x573e32,emissive:0x77553b,emissiveIntensity:.62,roughness:1});
const outlineInk=new T.MeshBasicMaterial({color:0x76563e,side:T.BackSide});
const meshTarget=new T.Mesh(shell,green);
const ray=new T.Raycaster(new v(),new v(0,0,-1));
function depthAt(x,y){
 ray.ray.origin.set(x,y,150);
 const hit=ray.intersectObject(meshTarget,false)[0];
 if(!hit)throw new Error('Zassou: feature outside the body at '+[x,y]);
 return hit.point.z
}
export function zassou(parent,{group,shape,egg,tube},panorama,reduced){
 const root=group(parent),body=group(root,0,0,0),eyes=[];
 root.scale.setScalar(.429);
 root.rotation.y=panorama?.08:.17;
 shape(body,shell,green);
 shape(body,border,outlineInk);
 function mark(g,r,...points){
  tube(g,brown,r,...points);
  for(const p of [points[0],points.at(-1)])egg(g,brown,...p,r,r,r)
 }
 // Short bent roots carry the weight. They stay planted during the sway.
 for(const x of [-40,39])mark(root,7.8,[x,48,0],[x+6,28,7],[x+19,12,17],[x+32,9,23]);
 for(const x of [-46,63]){
  const eye=group(body,x,188,depthAt(x,188)+1);
  egg(eye,brown,0,0,0,10.7,10.2,5.4);eyes.push(eye)
 }
 const onFace=(x,y)=>[x,y,depthAt(x,y)+1.6];
 const lips=group(body);
 mark(lips,6,...[[-26,157],[-14,152],[9,150],[32,152],[46,158]].map(([x,y])=>onFace(x,y)));
 const smile=group(body,10,157,depthAt(10,157)+1.8);
 const grin=new T.Shape();
 grin.moveTo(-34,0);grin.quadraticCurveTo(0,-4,34,0);grin.bezierCurveTo(25,-40,-25,-40,-34,0);
 const inner=shape(smile,new T.ShapeGeometry(grin),new T.MeshBasicMaterial({color:0xffc6bf}),0,0,2);
 inner.rotation.x=.08;
 mark(smile,5.5,[-34,0,2],[0,-1,2],[34,0,2],[24,-19,2],[0,-29,2],[-24,-19,2],[-34,0,2]);
 const arms=[];
 for(const [cx,dir] of [[-60,1],[83,-1]]){
  const cy=105,cz=depthAt(cx,cy),hand=group(body,cx,cy,cz);
  const points=[[-21,7],[-9,-11],[5,-18],[17,-15],[22,-2],[21,17]];
  mark(hand,6.3,...points.map(([a,b])=>[dir*a,b,depthAt(cx+dir*a,cy+b)-cz+3]));
  arms.push(hand)
 }
 const depthAtRest=arms[0].position.z;
 let greeting=0,last=0;
 return (t,talk)=>{
  const dt=Math.min(.1,Math.max(0,t-last));last=t;
  const time=reduced?0:t;
  greeting+=((talk?1:0)-greeting)*(1-Math.exp(-dt*5));
  const wave=reduced?0:greeting;
  body.rotation.set(-.155+.018*Math.sin(1.76*time),-.47*wave+.026*Math.sin(.86*time),.022*Math.sin(1.6*time)-wave*.047);
  body.scale.y=1+.009*Math.sin(1.86*time)+.016*wave*Math.sin(time*3.72);
  body.position.y=2.1*Math.sin(1.86*time);
  const blink=reduced?1:1-.92*Math.pow(Math.max(0,Math.cos(time*1.11+1.7)),260);
  for(const eye of eyes)eye.scale.y=blink;
  const arm=arms[0];
  arm.rotation.z=wave*(2.35+.24*Math.sin(5.2*time));arm.position.y=105+19*wave;arm.position.z=depthAtRest+9*wave;
  arms[1].rotation.z=-.14*wave;
  smile.visible=greeting>.63;lips.visible=!smile.visible
 }
}
