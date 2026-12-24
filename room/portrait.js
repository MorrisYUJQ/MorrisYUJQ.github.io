// S coordinates are the common registration space. M supplies the animated head.
export function portrait(images,pose,sheet){
 const front=pose==='front', id='so'+(front?'01':pose==='side'?'05':'06')+'pc_';
 const c=sheet(1340,2364);
 c.imageSmoothingQuality='high';
 c.drawImage(images[id+'m'],front?30:-19,-44);
 c.clearRect(0,960,1340,1404);
 c.scale(2,2);c.translate(-55,0);
 const seam=front?673:818;
 c.drawImage(images[id+'s'],55,480,670,seam-480,55,480,670,seam-480);
 c.beginPath();c.rect(55,seam,670,1182-seam);c.clip();
 if(front){
   // The manual's winter outfit matches 01pc, including the two skirt garters.
   let img=images['manual-coat'];
   c.filter='saturate(0.78) sepia(0.17)';
   c.drawImage(img,170.26/1.26,68.2/1.26,img.width/1.26,img.height/1.26);
 }else{
   // The other views end at the socks. Continue each silhouette in the same
   // portrait plane so its hem cannot shift independently of the character.
   for(let i=0;i<2;i++){
     const x=[322,418][i];
     c.save();c.translate(x,818);
     c.transform(1,0,i?.13:-.085,1,0,0);
     stocking(c,pose,i);
     c.restore()
   }
 }
 return c.canvas
}
function stocking(c,pose,i){
 const [ink,mid,hi,lo]=['#241e2e','#584c59','#504652','#342e3a'];
 const fill=(d,col,line=ink,w=1)=>{let p=new Path2D(d);c.fillStyle=col;c.fill(p);if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}};
 const grad=(a,b,stops)=>{let g=c.createLinearGradient(a,0,b,0);stops.forEach((k,j)=>g.addColorStop(j/(stops.length-1),k));return g};
 const extent=26.5;
 const d='M-'+extent+' -3 C-28 35 -37 51 -31 94 S-20 173 -19 213 L-22 242 Q-24 257 -18 268 L19 270 Q21 259 19 237 C17 192 26 127 27 94 Q32 65 '+extent+' -3 Z';
 fill(d,grad(-34,33,[lo,mid,hi,mid,mid,lo,ink]));
 c.save();c.clip(new Path2D(d));
 for(let y of [9,172,201,213,230,238]){
  c.save();c.translate(0,y);fill('M-28 -5 Q-19 1 7 2 Q-15 3 -29 0Z M23 -6 Q22 -2 7 3 L24 -1Z','#41203e38',null);c.restore()
 }
 c.restore();
 {
   c.scale(i?.92:1,1);
   const side=pose==='side';
   fill('M-24 179 Q2 189 24 177 Q20 200 26 210 L20 264 Q20 291 '+(side?'63 306 Q84 312 79 335 Q76 346 14 349':'26 307 Q38 360 2 361')+' Q-32 368 -30 334 L-26 284 L-28 234Z',grad(-29,33,['#17131d','#433b48','#292432','#211b29','#4d4350']),'#170f1e',1.7);
   fill('M-26 193 Q-1 206 24 188 L26 216 Q6 234 -27 215Z','#28212c');
   fill('M-27 197 L-15 202 L-13 218 L-27 214Z','#cd9756','#231a26');
   fill('M-26 201 L-18 204 L-17 215 L-25 212Z','#352532',null);
   fill('M-27 221 Q-5 226 24 216 L25 224 Q-6 235 -26 227Z','#191425');
   fill('M-7 233 L-5 301 L-13 327 L-9 346 L-2 328 L-2 232Z','#16111c');
   fill(side?'M-30 328 Q26 348 80 329 L80 339 Q59 351 10 349 L3 358 L-27 359Z':'M-29 321 Q0 333 28 319 L25 354 Q0 369 -26 354Z','#19141e','#100d18');
   fill('M-25 303 Q-22 278 -20 273 L-18 303Z','#8b758765',null);
 }
}
