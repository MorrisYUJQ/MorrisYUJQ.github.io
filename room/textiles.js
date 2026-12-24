import * as T from './lib/three.js';
const {sin,cos,PI,abs,pow,exp,max,min,sign}=Math;
const sq=x=>x*x, peak=x=>exp(-x*x), edge=(x,k)=>sign(x)*pow(abs(x),k);
export function textiles({group,box,mesh,egg,ao,fabric,linen,check,rnd}){
 // All fabrics share a triangle grid with independent weave coordinates.
 function cloth(parent,mat,n,m,fn){
  const geo=new T.BufferGeometry(),xyz=[],uv=[],indices=[],color=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/m,[x,y,z,k=1,a=u,b=v]=fn(u,v);
   xyz.push(x,y,z);uv.push(a,1-b);color.push(k,k,k);
   const p=j*(n+1)+i;
   if(i<n&&j<m)indices.push(p,p+n+1,p+1,p+1,p+n+1,p+n+2);
  }
  for(const [name,data,size] of [['position',xyz,3],['uv',uv,2],['color',color,3]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geo.setIndex(indices);geo.computeVertexNormals();
  const surface=mat.clone();surface.side=T.DoubleSide;surface.vertexColors=true;surface.roughness=.96;
  return mesh(parent,geo,surface,0,0,0)
 }
 function trim(parent,mat,r,fn,n=72,closed=false){
  const path=Array.from({length:n+(closed?0:1)},(_,i)=>new T.Vector3(...fn(i/n).slice(0,3)));
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(path,closed),n*2,r,7,closed),mat,0,0,0)
 }
 function yarn(c,w,h){
  for(let i=0;i<w;i+=3){c.fillStyle='#fff5d818';c.fillRect(i,0,1,h)}
  for(let i=0;i<h;i+=3){c.fillStyle='#38132416';c.fillRect(0,i,w,1)}
  for(let i=0;i<w*h/5;i++){c.fillStyle=rnd()<.5?'#260b2919':'#ffefd820';c.fillRect(rnd()*w,rnd()*h,1,1)}
 }
 const news=fabric(768,448,(c,w,h)=>{
  c.fillStyle='#f5efe3';c.fillRect(0,0,w,h);
  c.fillStyle='#736261';c.textAlign='center';c.font='italic bold 57px Georgia';c.fillText('The Evening Post',384,78);
  c.font='18px Georgia';c.fillText('D E C E M B E R     ✦     T H E   W I N T E R   E D I T I O N     ✦     N º   1 2',384,112);
  for(let y of [21,26,127,133,395,401])c.fillRect(39,y,690,2);
  for(let col=0;col<3;col++){
   let x=49+230*col;
   c.font='bold 26px Georgia';c.fillText(['A SNOWY DAY','THE CAT','GOOD NIGHT'][col],x+101,172);
   for(let j=0;j<25;j++){c.fillStyle='#70555299';for(let a=0;a<186;a+=29)c.fillRect(x+a,j*8+189,15+rnd()*13,4)}
  }
  yarn(c,w,h)
 });
 function pillow(p,x,y,z,w,h,d,tilt){
  const q=group(x,y,z,x>0?.09:-.07,p);q.rotation.x=tilt;
  const pos=(u,v,s=1)=>{
   const a=2*u-1,b=2*v-1,t=max(0,(1-a*a)*(1-b*b)),f=pow(t,.48);
   const tuck=(sin(22*a+4*b)+.52*sin(39*b+8*a))*pow(1-t,4);
   return [a*w*(.94+.06*b*b),s*(.35+f*h)+tuck*.95,b*d*(.95+.05*a*a),.77+.23*f]
  };
  for(let s of [-1,1])cloth(q,news,44,32,(u,v)=>pos(u,v,s));
  for(let a of [0,1]){trim(q,0xd9c5b4,.39,t=>pos(t,a));trim(q,0xd9c5b4,.39,t=>pos(a,t))}
 }
 const binding=new T.MeshStandardMaterial({color:0x443848});
 function bedding(p){
  for(let s of [-1,1])pillow(p,s*34,66,-82,35,10,23,.66);
  for(let s of [-1,1])for(let z of [-97,97])box(p,0xb98d74,66*s,6,z,7,12,7,1);
  box(p,0xaa867c,0,14,106,143,3,2,.6);
  for(let s of [-1,1])box(p,0xb99280,72*s,14,0,3,3,210,.6);
  // Smoothly wrap a sheet around the mattress, preserving the fabric length at the turn.
  function drop(a,b,r){
   const l=max(0,abs(a)-b),q=min(PI/2,l/r);
   return [sign(a)*(min(b,abs(a))+r*sin(q)),r*(1-cos(q))+max(0,l-PI*r/2)]
  }
  function duvet(u,v,kind){
   const tartan=kind>0,a=(u-.5)*(tartan?224:211),b=tartan?47+v*101:-67+v*164;
   const [X,l]=drop(a,68,tartan?13:10),[Z,f]=drop(b,96,15);
   const corner=min(l,f),y=max(l,f)+corner*.034,hang=min(1,y/24),side=min(1,l/22);
   const crease=sin(b*.32+a*.07)+.48*cos(b*.56-a*.15)+.4*sin(1.12*b+.11*a);
   const roll=cos(a*.2+.03*b)+.3*sin(a*.44+.26*b);
   const lap=peak((a-8)/24)*peak((b-65)/19);
   let height=(tartan?62:58)-1.6*lap-y+1.3*sin(a*.083+b*.045)+.67*cos(.138*b-.038*a);
   height+=1.25*crease*peak((abs(a)-58)/25)+roll*peak((b+61)/32)+.62*sin(.27*a+.13*b)*sin(b*.19);
   height+=tartan?0:2.4*peak((b+60)/6)-1.6*peak((b+46)/5);
   if(kind===2)height+=2.4+5.3*sin(PI*v/.145)+.48*cos(a*.31+v*20);
   if(!tartan)height+=.74*sin(.34*a+.07*b)*peak((abs(a)-43)/20)+.8*sin(.19*b+.09*a)*peak((b+23)/30);
   const x=X+side*(crease+1.5*sin(.2*b)+corner*.21)*sign(a);
   const z=Z+corner*.16+min(1,f/21)*roll*1.8+(1-v)*2.6*cos(a*.094);
   const shade=(1-hang*.27)*(1-.32*lap)*(1-.21*peak((b-45)/9));
   return [x,height,z,shade,u,tartan?v*.45:v*.84]
  }
  for(let i=0;i<3;i++){
   const pos=(u,v)=>duvet(u,i===2?v*.145:v,i);
   cloth(p,[linen,check,binding][i],156,[104,72,25][i],pos);
   if(i===0)for(let v of [.034,.057])trim(p,0x8493af,.22,u=>pos(u,v),145);
   if(i===1)for(let v of [.184,.203,.935])trim(p,0x6d3343,.23,u=>pos(u,v),144);
   if(i===2)for(let v of [.12,.83])trim(p,0x766372,.18,u=>pos(u,v),144);
   for(let a of [0,1]){
    trim(p,[0x7588ac,0x511932,0x604e5b][i],i===2?1.15:.65,u=>pos(u,a),105);
    trim(p,[0x73829e,0x511932,0x564450][i],.7,v=>pos(a,v))
   }
  }
 }
 const tweed=fabric(512,512,(c,w,h)=>{
  c.fillStyle='#e4c7a2';c.fillRect(0,0,w,h);
  for(let i=0;i<2;i++){
   for(let [x,a,k] of [[0,115,'#89201cc9'],[136,21,'#371624cc'],[196,9,'#76523d'],[245,125,'#37232d99'],[317,16,'#f6efe4bb'],[442,17,'#852328'],[456,5,'#321022'],[55,6,'#ffe2c5']]){
    c.fillStyle=k;c.fillRect(x,0,a,h)
   }
   c.translate(w,0);c.rotate(PI/2)
  }
  yarn(c,w,h)
 },15,2);
 function kotatsu(p){
  // Radial rays through a rounded rectangle keep the checks evenly spaced along all four sides.
  function hem(u,v){
   const angle=u*2*PI,a=cos(angle),b=sin(angle),s=1/pow(a**12+b**12,1/12);
   const fold=(sin(24*angle+.86*v)+.47*cos(37*angle-2*v)+.25*sin(52*angle+v*3));
   const r=21*pow(v,1.45)+v*(1.5*fold+sin(9*angle)) +2*sin(v*PI);
   const gather=.65*cos(19*v+angle*12)+.31*sin(34*v+angle*8);
   return [(49+r+gather)*a*s,40.7-38.5*sin(1.37*v)+v*.77*fold,(44+r+gather)*b*s,.71+.24*sin(v*PI)+.07*fold,u,v]
  }
  tweed.bumpMap=tweed.map;tweed.bumpScale=.09;
  cloth(p,tweed,320,54,hem);
  for(let v of [.075,.108,.86,.927])trim(p,0xf3d7ab,.23,t=>hem(t,v),264,true);
  for(let i=0;i<16;i++)trim(p,0x865046,.24,v=>hem((i+.5)/16,.12+.74*v),36);
  for(let i=0;i<2;i++)trim(p,i?0xdfbb95:0xffe4c4,.74,t=>{
   const [x,y,z]=hem(t,.978);return [x*1.022,y+.52*sin(t*PI*210+i*PI),z*1.022]
  },560,true);
  trim(p,0xffead2,2.95,t=>hem(t,1),210,true);
  trim(p,0x853f3a,.38,t=>hem(t,.88),225,true);
  box(p,0xb88767,0,40.25,0,102,1.8,93,1);
 }
 function cushion(scene,x,z,tone){
  const p=group(x,7.4,z,x*.014,scene);
  ao(p,0,-6.54,0,78,71,.78);
  const mat=fabric(256,256,(c,w,h)=>{c.fillStyle='#'+tone.toString(16);c.fillRect(0,0,w,h);yarn(c,w,h)},5,2);
  mat.bumpMap=mat.map;mat.bumpScale=.067;
  const pos=(u,v,s=1)=>{
   const a=u*2*PI, f=sin(v*PI/2),h=cos(v*PI/2),dr=sin(6*a+.5*f)+.4*sin(13*a+f);
   return [31*f*cos(a),s*(h*(7+dr*.45)-4.3*peak(f*4))+f*f*.4*dr,28*f*sin(a),.87+.1*dr-.42*peak(f*4)]
  };
  for(let s of [-1,1])cloth(p,mat,90,24,(u,v)=>pos(u,v,s));
  for(let i=0;i<8;i++)trim(p,tone,.22,v=>pos(i/8,.12+.86*v),26);
  trim(p,0xcf9aa4,.38,u=>pos(u,1),90,true);egg(p,0x755371,0,3.2,0,1.65,.8,1.65)
 }
 function cover(p){
  const flag=fabric(512,640,(c,w,h)=>{
   c.fillStyle='#19244a';c.fillRect(0,0,w,h);
   for(let [k,l,d] of [['#eee8e3',91,148],['#ac182b',37,96]]){
    c.strokeStyle=k;c.lineWidth=l;c.beginPath();c.moveTo(0,0);c.lineTo(w,h);c.moveTo(w,0);c.lineTo(0,h);c.stroke();
    c.fillStyle=k;c.fillRect((w-d)/2,0,d,h);c.fillRect(0,(h-d)/2,w,d)
   }
   yarn(c,w,h)
  });
  const pos=(u,v)=>{let x=u*54-27,f=sin(.44*x+.95*v)+.36*cos(.87*x-v);
   return [x,106.7-65*v+.55*f*v,30+f*(.6+.87*v)+3.4*(1-v)-5*peak(v*26),.89+.09*f]};
  cloth(p,flag,64,56,pos);trim(p,0xb78480,.4,u=>pos(u,1));
  const fall=(u,v)=>{
    const [x,y,z]=pos(u,0);
    return [x,y+2.45*sin(v*PI)-10*pow(v,5),z-13*v,.95-.14*v,u,.001+.23*v]
  };
  cloth(p,flag,64,26,fall);
  for(const u of [.013,.987]){
    trim(p,0xddb99f,.13,t=>pos(u,t),48);
    trim(p,0xddb99f,.13,t=>fall(u,t),24)
  }
 }
 return {bedding,kotatsu,cushion,cover,cloth,trim}
}
