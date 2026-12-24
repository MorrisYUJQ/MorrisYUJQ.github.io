import * as T from './lib/three.js';
import {furnish} from './interior.js';
import {viewAt} from './turn.js';
import {valid,route,views,anchors,soraPlan,mySeat} from './route.js';
const V=T.Vector3,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function makeWalk(renderer,night,day,body){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,1.5,1440);
 const room=furnish(scene,night),ray=new T.Raycaster(),probe=new V(),head=new T.Vector2();
 const {floor,marker,solids}=room;
 const sora=new T.Group(),sprite=body.clone();
 sprite.scale.set(90.17,159,1);sprite.position.y=79.5;sora.add(sprite);scene.add(sora);sora.position.set(soraPlan[0],0,soraPlan[1]);
 const pickBox=new T.Mesh(new T.BoxGeometry(43,152,13),new T.MeshBasicMaterial({visible:false}));pickBox.position.y=76;pickBox.userData.pick=7;sora.add(pickBox);
 const keys=new Set(),pos=views[0].slice(0,2),stick=[0,0],vel=[0,0];
 let yaw=0,pitch=0,aimYaw=0,aimPitch=0,step=0,travel=[],look=null,turn=0,walkTime=0,relocated=true;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resetInput(){keys.clear();stick.fill(0);vel.fill(0)}
 function cancel(){travel=[];marker.visible=false;look=null}
 function eyeLevel(){
  const f=clamp(1-Math.hypot(pos[0]-views[1][0],pos[1]-views[1][1])/66,0,1);
  return 143-49*f*f*(3-2*f)
 }
 function face(x,y,z){
   let dx=x-pos[0],dz=z-pos[1];aimYaw=Math.atan2(dx,-dz);aimPitch=clamp(Math.atan2(y-eyeLevel(),Math.hypot(dx,dz)),-1.26,1.18)
 }
 function home(i=0){
   relocated=true;
   resetInput();cancel();const [x,z,...view]=views[i];pos[0]=x;pos[1]=z;face(...view);pitch=aimPitch;yaw=aimYaw;
   if(!i){pitch=aimPitch=innerWidth/innerHeight<.76?-.121:-.005;yaw=aimYaw=innerWidth/innerHeight<.76?-.746:-.83}
 }
 home();
 function routeTo(dest){
   let way=route(pos,dest);cancel();resetInput();
   if(!way.length)return false;
   travel=way;const goal=way.at(-1);marker.position.set(goal[0],1.18,goal[1]);marker.visible=true;return true
 }
 function go(i){
   if(!i){home();return}
   const [x,z,...view]=views[i];
   if(!routeTo([x,z]))return;
   look=view;
 }
 function keyboard(code,on){
  if(on){cancel();keys.add(code)}else keys.delete(code)
 }
 function joystick(x,z){if(x||z)cancel();stick[0]=x;stick[1]=z}
 function rotate(dx,dy){look=null;aimYaw-=dx*2.5/Math.max(innerWidth,550);aimPitch=clamp(aimPitch+dy*2.15/innerHeight,-1.31,1.19)}
 function project(i){
  probe.set(...anchors[i]);
  if(i===7&&pos[0]<soraPlan[0])probe.x=soraPlan[0]+31;
  if(i===1&&pos[0]<mySeat[0])probe.x=mySeat[0]-30;
  const dist=cam.position.distanceTo(probe);
  if(dist<27)return null;
  ray.set(cam.position,probe.clone().sub(cam.position).normalize());ray.far=dist-10;
  probe.project(cam);
  if(probe.z>1||probe.z< -1||Math.abs(probe.x)>1||Math.abs(probe.y)>1)return null;
  if(ray.intersectObjects(blockers,false).length)return null;
  return [(probe.x+1)*innerWidth/2,(1-probe.y)*innerHeight/2,dist]
 }
 const blockers=solids.filter(m=>m.geometry.type==='BoxGeometry'&&Math.max(...m.scale.toArray())>43);
 function pick(x,y){
  head.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(head,cam);ray.far=1200;
  const hit=ray.intersectObjects([pickBox,floor,...solids],false).find(({object})=>{
   for(let o=object;o;o=o.parent)if(!o.visible)return false;
   return true
  });
  if(!hit)return;
  for(let a=hit.object;a;a=a.parent)if(a.userData.pick)return a.userData.pick;
  const {point:p,object:m}=hit;
  if(m===floor||p.y<2)return routeTo([p.x,p.z])?0:-1;
  return -1
 }
 const down=k=>Number(keys.has(k));
 function update(t,dt,dayValue,talk,freeze){
  if(freeze){resetInput();aimYaw=yaw;aimPitch=pitch;dt=0}
  let f=down('KeyW')-down('KeyS')+down('ArrowUp')-down('ArrowDown')-stick[1],s=down('KeyD')-down('KeyA')+stick[0];
  aimYaw+=(down('ArrowRight')-down('ArrowLeft'))*dt*1.83;
  const norm=Math.max(1,Math.hypot(f,s)),speed=down('ShiftLeft')?195:126;
  let vx=(f*Math.sin(yaw)+s*Math.cos(yaw))*speed/norm,vz=(-f*Math.cos(yaw)+s*Math.sin(yaw))*speed/norm;
  const smooth=1-Math.exp(-dt*22);
  vel[0]+=(vx-vel[0])*smooth;vel[1]+=(vz-vel[1])*smooth;
  const oldX=pos[0],oldZ=pos[1];
  if(travel.length){
    let [x,z]=travel[0],dx=x-pos[0],dz=z-pos[1],len=Math.hypot(dx,dz),ratio=Math.min(1,dt*139/Math.max(.001,len));
    pos[0]+=dx*ratio;pos[1]+=dz*ratio;
    if(ratio===1||len<.01){travel.shift();if(!travel.length){if(look)face(...look);cancel()}}
    if(look&&travel.length)face(...look)
  }else{
    const n=Math.ceil(dt*speed/2);
    for(let i=0;i<n;i++){
     let x=pos[0]+vel[0]*dt/n,z=pos[1]+vel[1]*dt/n;
     if(valid(x,pos[1]))pos[0]=x;
     if(valid(pos[0],z))pos[1]=z;
    }
  }
  let dist=Math.hypot(pos[0]-oldX,pos[1]-oldZ);
  walkTime+=dist*.082;step+=(Math.min(1,dist/Math.max(.01,dt*100))-step)*Math.min(1,dt*13);
  const ease=reduced?1:1-Math.exp(-dt*15);
  yaw+=wrap(aimYaw-yaw)*ease;pitch+=(aimPitch-pitch)*ease;
  cam.aspect=innerWidth/innerHeight;cam.fov=clamp(67+Math.max(0,1.2-cam.aspect)*25-Math.max(0,cam.aspect-1.32)*20,53,87);
  const entryWeight=clamp(1-Math.hypot(pos[0]-views[0][0],pos[1]-views[0][1])/138,0,1);
  cam.fov+=(clamp(2*Math.atan(.746/cam.aspect)*180/Math.PI,46,81)-cam.fov)*entryWeight;
  const cabinetDistance=Math.hypot(pos[0]-views[7][0],pos[1]-views[7][1]);
  cam.fov+=Math.max(0,68-cam.fov)*clamp(1-cabinetDistance/55,0,1);
  cam.position.set(pos[0],eyeLevel()+(reduced?0:Math.sin(walkTime)*.75*step),pos[1]);
  cam.rotation.set(pitch,-yaw,0,'YXZ');cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const phi=Math.atan2(pos[0]-soraPlan[0],pos[1]-soraPlan[1]);
  sora.rotation.y=phi;
  turn=viewAt(phi,relocated?undefined:turn);
  sprite.scale.y=159+(reduced?0:Math.sin(t*1.5)*.18);sprite.position.y=sprite.scale.y*.5;
  room.update(t,dayValue,talk);
  const snap=relocated||reduced;relocated=false;
  return {turn,snap}
 }
 function liftNotebook(open){
  const q=room.fieldbook;
  q.visible=!open;

 }

 return {liftNotebook,update,render(){renderer.shadowMap.enabled=true;renderer.render(scene,cam);renderer.shadowMap.enabled=false},pick,project,go,keyboard,joystick,rotate,resetInput,home,cancel,
  get guided(){return !!look},
  get place(){
   const names=['房间入口','暖桌','电视柜','书桌','床边','书架','照片','展柜'];
   let d=28,name='自由行走';
   views.forEach(([x,z],i)=>{const b=Math.hypot(x-pos[0],z-pos[1]);if(b<d){name=names[i];d=b}});
   return name
  },get moving(){return travel.length>0||keys.size||Math.hypot(...stick)>.03},
  pet:room.cast.pet}
}
