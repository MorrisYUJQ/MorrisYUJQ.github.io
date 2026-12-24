import * as T from './lib/three.js';
const pi=Math.PI;
export function joinery({box,face,egg,mesh,rod,ao,group,fabric,trim,rnd,scene}){
 const bronze=new T.MeshStandardMaterial({color:0xd8a060,metalness:.44,roughness:.28});
 const china=new T.MeshStandardMaterial({color:0xffedd9,roughness:.24});
 const dark=0x281a26;
 const walnut=fabric(768,384,(c,w,h)=>{
  c.fillStyle='#69323a';c.fillRect(0,0,w,h);
  for(let j=0;j<1650;j++){
   let y=rnd()*h;c.strokeStyle=rnd()<.56?'#34182320':'#ffa65e17';c.lineWidth=rnd()*2.4;c.beginPath();c.moveTo(0,y);
   c.bezierCurveTo(120,y+5*Math.sin(y*.14),410,y+12*Math.sin(y*.043),w,y);c.stroke()
  }
 });
 const page=fabric(128,128,(c,w,h)=>{
  c.fillStyle='#f8ead5';c.fillRect(0,0,w,h);for(let j=0;j<80;j++){c.fillStyle='#76574b33';c.fillRect(0,Math.floor(rnd()*128),w,1)}
 });
 function lathe(p,c,x,y,z,data){
   return mesh(p,new T.LatheGeometry(data.map(v=>new T.Vector2(...v)),36),c,x,y,z)
 }
 function ring(p,col,x,y,z,r,t=.25){
  const q=mesh(p,new T.TorusGeometry(r,t,8,44),col,x,y,z);q.rotation.x=pi/2;return q
 }
 function handle(p,x,y,z,r=2.5){
  rod(p,bronze,x,y,z,1.5,1.1).rotation.x=pi/2;
  egg(p,bronze,x,y,z+1,1,1,1);
  ring(p,bronze,x,y-r+.4,z+1.5,r,.39).rotation.x=.18;
 }
 function book(p,x,y,z,l,h,d,col,rot=0){
  const q=group(x,y,z,rot,p);
  box(q,page,.25,h/2,0,l-.87,h-.49,d-.56);
  for(let b of [.15,h-.15])box(q,col,0,b,0,l,.3,d);
  box(q,col,-l*.5+.25,h/2,0,.65,h,d,.3);return q
 }
 const hues=['#354466','#84344c','#3e766f','#e1d0ac','#494863','#9e7464','#cdc7cf','#e8c578','#962842','#332334','#638497','#c9818d'];
 const titles=['冬の記憶','星を読む','夜と猫','珈琲日和','旅の手帖','海のむこう','図と文字','言葉の庭','明日の空','喫茶店巡り','光の街','十二月'];
 const spines=hues.map((hue,i)=>fabric(96,512,(c,w,h)=>{
  c.fillStyle=hue;c.fillRect(0,0,w,h);
  let g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#130826bb');g.addColorStop(.15,'#ffffff22');g.addColorStop(.46,'#ffe8ce04');g.addColorStop(1,'#11081c77');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle=[3,6,7].includes(i)?'#483034':'#ffefd4';c.textAlign='center';c.font='bold 43px SimSun';
  for(let [j,a] of [...titles[i]].entries())c.fillText(a,48,105+j*54);
  c.font='bold 38px Georgia';c.fillText(('0'+(i+1)).slice(-2),48,419);
  for(let a of [24,35,368,443,451,485])c.fillRect(6,a,84,a%2?3:5)
 }));
 // Merge the printed fronts of a row by binding, leaving the book solids pickable.
 function books(p,x,y,z,length,height=21){
  let end=x+length,rows=spines.map(()=>[]);
  while(x<end-2){
   const w=2+rnd()*2.2,h=height-4+rnd()*5,d=13+rnd()*3,i=Math.floor(rnd()*spines.length);
   box(p,hues[i],x+w/2,y+h/2,z,w-.12,h,d);
   const a=x+.05,b=x+w-.05,c=z+d/2+.03,e=y+h;
   rows[i].push(a,y,c,b,y,c,b,e,c,a,y,c,b,e,c,a,e,c);
   box(p,0xead7c2,x+w/2,e+.015,z,w-.61,.035,d-.85);x+=w
  }
  for(let [i,v] of rows.entries())if(v.length){
   const g=new T.BufferGeometry(),uv=[];for(let k=0;k<v.length;k+=18)uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
   g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();mesh(p,g,spines[i],0,0,0)
  }
 }
 function kitten(p,x,y,z,size,c){
  const q=group(x,y,z,-.16,p);q.scale.setScalar(size);
  egg(q,c,0,5,0,4.6,5.4,3.9);egg(q,c,0,12,0,6.25,5.6,5);
  for(let s of [-1,1]){
   rod(q,c,s*3.98,16,0,.12,6,2.4).rotation.z=-s*.4;
   egg(q,dark,s*2.3,12,4.62,.67,1,.44);egg(q,0xffffff,s*2.22,12.4,5,.19,.23,.13);
   egg(q,c,2.7*s,1.6,2.6,1.83,1.54,2);
   egg(q,0xe39885,4.42*s,16.82,1.19,.88,1.85,.43).rotation.z=-s*.4;
   egg(q,0xd89081,3.72*s,10.73,3.97,1,.44,.28);
   trim(q,dark,.087,t=>[s*t*1.2,10.5-.57*Math.sin(t*pi)-.29*t,4.91-.19*t],12);
   for(let j of [-1,1])trim(q,0x72514c,.064,t=>[s*(3.5+3.77*t),10.44+j*(.37+.36*t),4.24-1.6*t],8);
  }
  egg(q,0xd68f85,0,10.8,4.97,.66,.45,.32);ring(q,0xc92439,0,7.2,0,3.94,.52);
  egg(q,bronze,0,6.6,4.3,.89,.89,.89);ring(q,bronze,0,6.55,4.3,.9,.1);egg(q,dark,0,6.39,5.16,.17,.21,.1);trim(q,c,.97,t=>[3+5*Math.sin(t*2.5),2+7*t,1-2*t],12)
 }
 function cup(p,x,y,z,c=china){
  lathe(p,c,x,y,z,[[0,0],[3.6,0],[4,1],[5.4,8],[5.25,9],[4.8,9],[4.4,1],[0,1]]);
  ring(p,bronze,x,y+8.66,z,5.21,.17);ring(p,c,x+5,y+5,z,2.5,.62).rotation.x=0;
  rod(p,0x5b2c20,x,y+7.4,z,4.87,.13);
  rod(p,china,x,y+.15,z,7,.44);ring(p,bronze,x,y+.4,z,6.4,.11)
 }
 function cabinet(p){
  ao(p,0,.4,0,105,79);
  for(let s of [-1,1])for(let f of [-1,1])box(p,walnut,s*31.4,99,f*22.2,3.3,188,3.6,.55);
  box(p,walnut,0,6,0,68,12,49,1.2);box(p,walnut,0,192,0,67,5,49,1);
  box(p,bronze,0,10,0,68.2,.68,49.2);box(p,bronze,0,190.6,0,67.3,.52,49.4);
  const back=fabric(256,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   for(let [v,col] of [[0,'#798495'],[.09,'#fff9df'],[.5,'#c1cddd'],[1,'#6b6480']])g.addColorStop(v,col);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   const v=c.createLinearGradient(0,0,w,0);v.addColorStop(0,'#38283e89');v.addColorStop(.5,'#cfdfff00');v.addColorStop(1,'#38283e89');c.fillStyle=v;c.fillRect(0,0,w,h)
  },1,4);
  back.emissiveMap=back.map;back.emissive.setHex(0xc9e7ff);back.emissiveIntensity=.38;
  face(p,back,0,101,-21,62,178);
  const pane=fabric(256,512,(c,w,h)=>{
   let g=c.createLinearGradient(0,0,280,86);
   for(let [v,a] of [[0,.5],[.12,.22],[.38,.08],[.4,.38],[.51,.27],[.53,.1],[.58,.12],[.59,.38],[.6,.1],[.92,.25],[1,.45]])g.addColorStop(v,'rgba(200,229,255,'+a+')');
   c.fillStyle=g;c.fillRect(0,0,w,h)
  });
  const glass=new T.MeshBasicMaterial({map:pane.map,transparent:true,depthWrite:false,opacity:.48,side:T.DoubleSide});
  for(let s of [-1,1]){
   face(p,glass,s*15,101,23,30,177);face(p,glass,s*31,101,0,43,177).rotation.y=pi/2;
   box(p,bronze,.49*s,101,23,.46,177,.9);
   for(let y of [91,101])rod(p,bronze,s*3,y,24,.55,3.6).rotation.x=pi/2;
   rod(p,bronze,s*3,96,25.7,.61,11);
  }
  for(let y of [12,56,101,145,189]){
   box(p,0x97a2ad,0,y,-.4,61,.91,44);
   box(p,0xdcecec,0,y,21.68,61,.7,.55);
   box(p,new T.MeshBasicMaterial({color:0xffecc4}),0,y-.7,-14,54,.44,1);
  }
  kitten(p,21,194.56,4,1.04,china);kitten(p,-21,194.56,4,.92,0x4d3641);
 }
 function deskSet(p,lamp){
  const q=group(0,77.6,15,-.18,p);
  ao(q,0,.15,0,39,21);q.userData.pick=3;
  book(q,0,.2,0,24,1.8,17,0x2d5355);
  const cover=fabric(512,356,(c,w,h)=>{
   c.fillStyle='#294a4b';c.fillRect(0,0,w,h);
   c.strokeStyle='#ebcd92';c.fillStyle='#edd39d';c.lineWidth=2;
   for(let n of [17,23])c.strokeRect(n,n,w-n*2,h-n*2);
   c.beginPath();c.arc(260,152,68,0,2*pi);c.stroke();
   c.textAlign='center';c.font='italic 61px Georgia';c.fillText('MY',260,171);
   c.font='22px Georgia';c.fillText('R E S E A R C H   N O T E S',260,282)
  });
  face(q,cover,0,2.025,0,23.85,16.92).rotation.x=-pi/2;
  for(let i=0;i<10;i++)box(q,bronze,-10.8,2.1,-7+i*1.53,.5,.35,.21);
  const pen=group(9,2.42,0,.09,q);
  rod(pen,0x574459,0,0,0,.37,14).rotation.x=pi/2;rod(pen,bronze,0,0,7.75,.1,1.5,.37).rotation.x=pi/2;
  const pot=group(-12,77.6,-10,0,p);
  lathe(pot,0x9daaa6,0,0,0,[[0,0],[3,0],[4.4,9],[4,9],[3,1],[0,1]]);
  for(let j=0;j<7;j++)rod(pot,hues[j],(j-3)*.9,8,(j%3)-1,.34,14+rnd()*6).rotation.z=(3-j)*.105;
  for(let s of [-1,1])box(p,walnut,s*45,66,32.2,42,10,.64,.26);
  for(let j=-1;j<=1;j++)handle(p,j*45,66,32.8,1.65);
  cup(p,47,77.7,19);return q;
  for(let [y,r] of [[24.6,13],[41.5,10],[25.8,12.8]])ring(lamp,bronze,0,y,0,r,.34);
  lathe(lamp,bronze,0,0,0,[[0,0],[9,0],[9,1],[6,2],[3,3],[2,6],[1.3,13],[.7,21],[2,23],[1.5,25]]);
 }
 return {books,walnut,cabinet,deskSet,book,handle,bronze,kitten,ring,lathe}
}
