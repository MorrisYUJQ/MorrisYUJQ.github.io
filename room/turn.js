// Clockwise around Sora. Both profiles share the same artwork, never the
// same mirror flag. The rear view is identical across the +/- pi seam.
export const angles = [
 {pose:'front', flip:1}, {pose:'side', flip:-1},
 {pose:'back', flip:1}, {pose:'side', flip:1}
];

export function viewAt(phi, previous){
 const a=Math.abs(phi);
 const front=previous===0?1.025:.915, back=previous===2?2.155:2.305;
 if(a<front)return 0;
 if(a>back)return 2;
 return phi>0?1:3;
}

// Keep one adjacent pair live. Reversing a step plays the same turn
// backwards from its current frame, without restarting either layer.
export function createTurn(){
 let from=-1,to=-1,p=1,speed=0;
 const result={};
 return function update(target,dt,snap=false){
  if(from<0||snap){
   from=to=target;p=1;speed=0
  }
  if(from===to&&to!==target){
   const distance=(target-to+4)%4;
   to=(from+(distance===3?3:1))%4;
   p=0
  }
  if(from!==to){
   const reverse=target===from||(target+2)%4===to;
   const rate=target!==from&&target!==to?4.6:2.85;
   // Exact integral of a damped velocity, independent of display refresh.
   const goal=reverse?-rate:rate,decay=Math.exp(-dt*27);
   p+=goal*dt+(speed-goal)*(1-decay)/27;
   speed=goal+(speed-goal)*decay;
   if(p>=1||p<=0&&reverse){
    if(p<=0)to=from;
    from=to;p=1;speed=0
   }else p=Math.max(0,p)
  }
  // The shader always goes from front to profile or profile to rear.
  const swap=to===0||from===2;
  result.a=angles[swap?to:from];result.b=angles[swap?from:to];
  result.progress=from===to?1:swap?1-p:p;
  return result
 }
}
