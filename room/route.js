// Positions are centimetres in the horizontal x,z plane.
// Left wall local +X points toward the window corner, local +Z into the room.
export const westWall = {
  chest:[-180,34,84,67], tv:[-52,30,160,58], desk:[112,38,154,70],
  chair:[113,99,74,73,-.19], cabinet:[236,29,83,55]
};
export function westPose([u,v,,,angle=0]){
 return [-310+v,0,-u,Math.PI/2+angle]
}
// Shared world coordinates for furniture, actors, picking and route planning.
export const bedPlan=[6,-137,152,242], tablePlan=[-123,86,100,90], soraPlan=[-110,-143,39,39];
export const mySeat=[bedPlan[0]+8,55,bedPlan[1]+73];
export const objects=[
 tablePlan,...Object.values(westWall).map(([u,v,w,d])=>[-310+v,-u,d,w]),
 bedPlan,soraPlan,[139,251,152,62],[284,145,51,161],
 [125,-222,62,58],[148,-113,44,118],[6,258,104,44]
];
export const bounds=[-310,-285,310,285],radius=17;
export const views=[
 [184,194,-126,141,-90],[-54,159,-123,51,86],[-158,-13,-280,88,52],
 [-148,-92,-260,98,-114],[24,115,-42,97,-105],[39,33,16,146,-279],
 [-153,-39,-266,95,-80],[-92,-233,-275,108,-236]
];
export const anchors=[null,[mySeat[0]+30,105,mySeat[2]],[-251,103,52],[-252,85,-112],[16,152,-254],
 [-263,95,-79],[tablePlan[0]-12,73,tablePlan[1]],[soraPlan[0]-31,117,soraPlan[1]],null,null,[-251,146,-236]];
export function valid(x,z){
 if(x<bounds[0]+radius||x>bounds[2]-radius||z<bounds[1]+radius||z>bounds[3]-radius)return false;
 return objects.every(([a,b,w,d])=>Math.max(0,Math.abs(x-a)-w/2)**2+Math.max(0,Math.abs(z-b)-d/2)**2>=radius**2)
}
export function clear(a,b){
 const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4);
 for(let k=1;k<=n;k++)if(!valid(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;
 return true
}
// Connect the nearest walkable cells, then skip waypoints when the line is clear.
export function route(start,goal){
 if(valid(...goal)&&clear(start,goal))return [goal];
 const xy=(i,j)=>[i*10,j*10],id=(i,j)=>(i+31)*64+j+29;
 let queue=[],prev=new Map(),closest=Infinity,end;
 for(let i=Math.round(start[0]/10)-1;i<=Math.round(start[0]/10)+1;i++)
 for(let j=Math.round(start[1]/10)-1;j<=Math.round(start[1]/10)+1;j++){
  const p=xy(i,j);if(valid(...p)&&clear(start,p)){prev.set(id(i,j),null);queue.push([i,j])}
 }
 for(let k=0;k<queue.length;k++){
  const [i,j]=queue[k],p=xy(i,j),dist=Math.hypot(p[0]-goal[0],p[1]-goal[1]);
  if(dist<closest){end=[i,j];closest=dist}
  if(dist<7)break;
  for(let [a,b] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
   if(!prev.has(id(a,b))&&valid(...xy(a,b))&&clear(p,xy(a,b))){
    prev.set(id(a,b),[i,j]);queue.push([a,b])
   }
  }
 }
 if(!end||closest>41)return [];
 const path=[];for(let e=end;e;e=prev.get(id(...e)))path.unshift(xy(...e));
 if(valid(...goal)&&clear(path.at(-1),goal))path.push(goal);
 let pos=start,short=[];
 while(path.length){
  let k=path.length-1;while(k&&!clear(pos,path[k]))k--;
  pos=path[k];short.push(pos);path.splice(0,k+1);
 }
 return short
}
