import {portrait} from './portrait.js';
import {makeWalk} from './walk.js';
import {createTurn,angles} from './turn.js';
import * as T from './lib/three.js';
import {companions} from './models.js';
const V=T.Vector3, F=1120, W=1380,H=820;
export const point=(x,y,z)=>new V((x-690)*(1-z/F),(410-y)*(1-z/F),z);
const load=async path=>{let img=new Image();img.src=path;await img.decode();return img};
function tex(img){let t=new T.Texture(img);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return t}
const limit=(x,a,b)=>Math.min(Math.max(a,x),b);
export async function create(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,10,3500);
 const [night,day]=await Promise.all(['c','a'].map(async s=>tex(await load('pc_bg_19'+s+'.webp'))));
 const sun={value:0}, surface=new T.ShaderMaterial({
   uniforms:{night:{value:night},day:{value:day},sun},side:T.DoubleSide,
   vertexShader:`varying vec3 proj;
   void main(){proj=vec3(position.x/1380.,position.y/820.,1.-position.z/1120.);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D day,night;uniform float sun; varying vec3 proj;
   void main(){vec2 st=proj.xy/proj.z+.5;
   gl_FragColor=mix(texture2D(night,st),texture2D(day,st),sun);
   #include <colorspace_fragment>
   }`
 });
 // Reconstruct the visible planes along the rays of the original perspective.
 function poly(name,verts,material=surface){
  const g=new T.BufferGeometry(),v=verts.map(p=>point(...p));
  g.setFromPoints(v);g.setIndex(T.ShapeUtils.triangulateShape(verts.map(([x,y])=>new T.Vector2(x,y)),[]).flat());
  g.computeVertexNormals();let m=new T.Mesh(g,material);m.name=name;scene.add(m);return m
 }
 const patch=(name,...vs)=>poly(name,vs);
 patch('Backing',[-150,-150,-520],[1530,-150,-520],[1530,970,-520],[-150,970,-520]);
 patch('Left wall',[-70,-60,10],[716,-60,-390],[716,635,-390],[-70,753,10]);
 patch('Window wall',[710,-60,-390],[1450,-60,-30],[1450,732,-30],[710,635,-390]);
 patch('Ceiling',[-70,-60,130],[1450,-60,130],[1450,45,-30],[714,172,-388],[-70,62,10]);
 patch('Floor',[-70,740,15],[710,617,-385],[1450,700,-20],[1450,890,440],[-70,890,440]);
 patch('Wall clock',[451,204,-200],[491,208,-202],[507,232,-204],[490,318,-195],[461,321,-190],[445,256,-192]);
 patch('Curtains',[785,225,-303],[1076,190,-143],[1076,615,-143],[786,633,-303]);
 patch('Reading shelf',[352,374,-125],[589,374,-233],[589,381,-233],[352,381,-125]);
 patch('Shelf',[1054,404,-86],[1324,404,25],[1324,471,25],[1054,466,-86]);
 patch('Guitar',[1280,724,190],[1293,667,151],[1345,619,112],[1363,515,86],[1380,508,83],[1382,719,177]);
 patch('TV cabinet',[0,475,190],[64,475,185],[90,493,170],[90,620,150],[126,618,147],[123,519,137],[277,510,52],[277,557,52],[331,555,40],[352,610,59],[353,686,59],[92,722,196],[0,716,215]);
 patch('Desk',[314,493,-35],[572,474,-153],[656,512,-170],[616,652,-107],[352,684,40],[350,607,37],[314,607,37]);
 patch('Display cabinet L',[576,297,-211],[618,294,-156],[618,654,-156],[576,644,-211]);
 patch('Display cabinet R',[618,294,-156],[769,303,-220],[769,628,-220],[618,654,-156]);
 patch('Armchair',[437,552,63],[504,559,23],[515,484,58],[621,481,75],[603,646,90],[595,673,90],[511,685,93],[440,668,39]);
 patch('Bed head',[1038,523,-80],[1322,543,36],[1321,652,40],[1038,637,-80]);
 patch('Pillows',[1040,600,-31],[1058,537,-30],[1285,552,58],[1264,638,77],[1100,635,43]);
 // Five strips model the reverse perspective of the duvet, the roll and footboard.
 const rows=[
 [[605,668,221],[627,656,208],[726,649,157],[785,637,123],[838,627,92],[872,626,77],[911,617,63],[960,613,50],[1006,606,34],[1042,599,20]],
 [[766,699,260],[798,675,235],[861,653,203],[897,643,182],[924,636,172],[965,632,157],[1015,626,143],[1066,620,117],[1115,617,101],[1211,620,82]],
 [[974,721,314],[1024,700,279],[1060,687,256],[1111,679,245],[1163,670,225],[1198,663,200],[1229,654,176],[1254,646,151],[1277,638,132],[1312,631,120]],
 [[990,801,320],[1051,777,290],[1061,762,267],[1115,745,244],[1166,727,220],[1202,717,199],[1234,707,177],[1256,701,159],[1278,693,147],[1312,677,123]]];
 for(let i=1;i<rows.length;i++)for(let j=1;j<rows[0].length;j++)
   patch('Duvet',rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1]);
 patch('Plaid throw',[605,668,222],[710,648,169],[800,658,200],[984,717,314],[1060,810,326],[1027,837,340],[828,841,303],[599,748,230],[594,720,226]);
 patch('Kotatsu top',[214,686,310],[328,668,268],[433,690,322],[325,715,368]);
 patch('Kotatsu quilt',[214,685,310],[325,710,369],[433,689,322],[562,796,405],[498,849,458],[84,847,457],[144,780,397]);
 patch('Pendant',[516,93,146],[574,93,146],[603,117,161],[613,159,174],[598,189,157],[569,209,147],[527,207,147],[498,177,160],[492,131,155]);
 // Low-contrast motes pick up the light in front of the lamp and window.
 const dots=new T.BufferGeometry(),dust=new Float32Array(66*3),seeds=[];
 for(let i=0;i<66;i++)seeds.push([375+((i*731)%700),108+(i*353)%501,52+(i*179)%309]);
 dots.setAttribute('position',new T.BufferAttribute(dust,3));
 const glint=new T.Points(dots,new T.ShaderMaterial({
   uniforms:{sun,size:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`uniform float size;varying float brightness;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   brightness=.42+.58*sin(position.x*.016+position.y*.006);
   gl_PointSize=size*2200./-p.z;}`,
   fragmentShader:`varying float brightness;uniform float sun;
   void main(){float f=1.-smoothstep(0.,.5,length(gl_PointCoord-.5));
   gl_FragColor=vec4(1.,.82,.56,f*max(0.,brightness)*(.33-.16*sun));}`
 }));glint.frustumCulled=false;glint.renderOrder=3;scene.add(glint);
 const sky=new T.HemisphereLight(0xfff1f2,0x90647b,1.48);scene.add(sky);
 const key=new T.DirectionalLight(0xffdfbd,2.25);key.position.set(-500,780,550);scene.add(key);
 const rim=new T.DirectionalLight(0xa8d4ff,1.55);rim.position.set(200,280,-400);scene.add(rim);
 const cast=companions(scene,point);
 const sheets={},sprites=new Map(),faces=new Map();
 const keys=['manual-coat',...['01pc','05pc','06pc'].flatMap(k=>['so'+k+'_s','so'+k+'_m'])];
 for(let [id,ids] of [['01',['02','05','06','10']],['05',['03','06','12']]]){
   let p='so'+id+'_m_',f=id==='01'?'a':'b';keys.push(p+'h',p+'r_01',p+'r_00');
   for(let n of ids)for(let part of ['d','m','s'])keys.push(p+part+'_'+f+n)
 }
 keys.push('so05_m_m_b01','so05_m_m_b04','so01_m_m_a14','so01_m_e_a01','so01_m_s_a01','so01_m_m_a01');
 await Promise.all(keys.map(async k=>sheets[k]=await load('sora/'+k+'.webp')));
 // Register the close-up (2x) against each original full-length pose.
 const sheet=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
 function outfit(key){
   if(!sprites.has(key))sprites.set(key,tex(portrait(sheets,key,sheet)));
   return sprites.get(key)
 }
 // Keep the moving face separate. Only a 360 x 224 patch changes during speech.
 const blank=tex(sheet(1,1).canvas);
 function frame(pose,mood,blink,mouth){
  if(pose==='back')return blank;
  let side=pose==='side',pre=side?'so05_m_':'so01_m_',family=side?'b':'a';
  let n=side?(mood==='worried'?'12':mood==='soft'?'06':'03'):({smile:'05',cat:'02',soft:'06',worried:'10',calm:'01'}[mood]||'02');
  if(n==='01')blink=0;
  let key=[pose,mood,blink,mouth].join('.');if(faces.has(key))return faces.get(key);
  // UV window in the aligned portrait, x=490..850, y=260..484.
  const ctx=sheet(360,224);ctx.translate(side?-509:-460,-304);
  const eye=sheets[pre+(n==='01'?'e':'d')+'_'+family+n],h=sheets[pre+'h'].height;
  ctx.drawImage(sheets[pre+'r_'+(mood==='soft'||mood==='smile'?'01':'00')],0,0);
  ctx.drawImage(eye,0,blink*h,eye.width,h,0,0,eye.width,h);
  let lip=side?(mouth===2?'01':mouth===1?'06':mood==='worried'?'04':'03'):
    (mouth===2?'02':mouth===1?'05':mood==='cat'?'14':mood==='worried'?'10':'01');
  ctx.drawImage(sheets[pre+'m_'+family+lip],0,0);
  ctx.drawImage(sheets[pre+'s_'+family+n],0,0);ctx.drawImage(sheets[pre+'h'],0,0);
  let map=tex(ctx.canvas);faces.set(key,map);return map;
 }
 const turnView=createTurn();
 const uniforms={a:{value:blank},b:{value:blank},fa:{value:blank},fb:{value:blank},mixPose:{value:1},
  flip:{value:new T.Vector2(1,1)},profile:{value:0},rear:{value:0},sun};
 const body=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,
   vertexShader:`varying vec2 vUv;
   void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 vUv;
   uniform sampler2D a,b,fa,fb;uniform float mixPose,sun,profile,rear;
   uniform vec2 flip;
   vec4 layers(sampler2D bodyMap, sampler2D faceMap,vec2 uv){
    vec4 col=texture2D(bodyMap,uv);
    vec2 f=(uv*vec2(1340.,2364.)-vec2(490.,1880.))/vec2(360.,224.);
    vec4 facial=texture2D(faceMap,f);
    if(all(greaterThanEqual(f,vec2(0.)))&&all(lessThanEqual(f,vec2(1.)))) col.rgb=mix(col.rgb,facial.rgb,facial.a);
    col.rgb*=col.a;return col;
   }
   void main(){
    // The profile and back share a foot axis 20 source pixels left
    // of centre. Mirror about that axis, not the edge of the canvas.
    vec2 uvB=vec2(.5 + flip.y*(vUv.x-.5)-.030*profile,vUv.y);
    vec4 col;
    if(mixPose>=1.){
     col=layers(b,fb,uvB);
    }else if(profile<.5){
     col=mix(layers(a,fa,vUv),layers(b,fb,vUv),mixPose);
    }else{
     float h=vUv.y;
     float head=smoothstep(.755,.815,h);
     float upper=smoothstep(.38,.75,h);
     float stepWeight=smoothstep(.14,.52,h);
     float dir=rear>.5?flip.x:flip.y;
     // The gaze leads the shoulders, followed by the hem and boots.
     float centre=.64-.115*stepWeight-.075*upper-.073*head;
     float local=smoothstep(centre-.35,centre+.35,mixPose);
     float arc=4.*local*(1.-local);
     float weight=arc*stepWeight;
     float x=vUv.x-.5;
     float lead=dir*weight*(.008+.011*head)*(1.-1.45*rear);
     float width=1.+weight*(.095-.055*head)*mix(1.,.35,rear);
     float dip=weight*(.004+.003*upper);
     vec2 uvA=vec2(.5+flip.x*(x-lead)*width-.030*rear,h+dip);
     uvB=vec2(.47+flip.y*(x-lead)*width,h+dip);
     // Align the crown and the scarf as the head turns in profile.
     uvA.y+=.0085*local*head*(1.-rear);
     uvB.y-=.0085*(1.-local)*head*(1.-rear);
     // A brief, single facial handoff; long blends give duplicate eyes.
     float band=mix(.11,.052,head);
     float edge=centre+dir*x*.105*upper;
     float blend=smoothstep(edge-band,edge+band,mixPose);
     // Keep a single set of features even at very low frame rates.
     float faceZone=smoothstep(.787,.802,h)*(1.-smoothstep(.884,.904,h));
     blend=mix(blend,step(.377,mixPose),faceZone);
     vec4 firstLayer=layers(a,fa,uvA),secondLayer=layers(b,fb,uvB);
     // Avoid translucent sleeves and loose strands against the window.
     float silhouette=smoothstep(.25,.9,abs(firstLayer.a-secondLayer.a));
     blend=mix(blend,smoothstep(.25,.75,blend),silhouette);
     col=mix(firstLayer,secondLayer,blend);
    }
    if(col.a<.012)discard;
    float falloff=smoothstep(.38,.92,1.-vUv.y);
    vec3 light=mix(vec3(1.,.87,.845),vec3(1.,.99,.99),sun);
    gl_FragColor=vec4(col.rgb/col.a*light*mix(vec3(1.),vec3(.78,.72,.80),falloff),col.a);
    #include <colorspace_fragment>
   }`
 }));body.renderOrder=2;scene.add(body);
 // A penumbra against the curtain. It uses only the alpha of the current pose.
 const penumbra=new T.Mesh(body.geometry,new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,
   vertexShader:body.material.vertexShader,
   fragmentShader:`varying vec2 vUv;uniform sampler2D b;uniform float sun;
   void main(){
    float a=textureLod(b,vUv,6.).a;
    gl_FragColor=vec4(.15,.08,.21,a*(.17-.09*sun)*smoothstep(.4,.65,vUv.x));
   }`
 }));scene.add(penumbra);penumbra.renderOrder=1;
 let pose='front',mood='cat',blinkAt=4.7,lastPose='',turn=-9,wasWalking=false;
 const depth=-12,scale=.445;body.scale.set(670*scale,1182*scale,1);
 let w,h,base,px,py,sx,sy,compact;
 const v=new V();
 function resize(){w=innerWidth;h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(3500000/(w*h))));renderer.setSize(w,h,false);base=Math.max(w/1330,h/794);camera.aspect=w/h;compact=limit((.58-w/h)*5.5,0,1)}
 resize();window.addEventListener('resize',resize);
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const walk=makeWalk(renderer,night,day,body);
 // Prepare the two other views away from the first turning frame.
 const warm=['side','back'];
 function warmView(){
  const key=warm.shift();
  if(!sprites.has(key))renderer.initTexture(outfit(key));
  if(warm.length)scheduleWarm()
 }
 function scheduleWarm(){
  if(window.requestIdleCallback)window.requestIdleCallback(warmView,{timeout:1800});
  else setTimeout(warmView,420)
 }
 requestAnimationFrame(scheduleWarm);
 function draw(t,state,dt,paused){
   let pair;
   if(state.walk){
     const {turn:index,snap}=walk.update(t,dt,state.day,state.talk,paused);
     pair=turnView(index,dt,snap||!wasWalking);
     pose=angles[index].pose;
     if(!state.talk)mood='cat';
   }
   const {cx,cy,zoom,day,dx,dy,talk}=state;
   sun.value=day;key.color.setRGB(1,.71+.23*day,.55+.38*day);
   sky.intensity=1.42+.34*day;rim.intensity=1.2+.9*day;
   const sc=base*zoom;
   glint.material.uniforms.size.value=sc*renderer.getPixelRatio()*1.55;
   for(let i=0;i<seeds.length;i++){
     const [x,y,z]=seeds[i];v.set((x+Math.sin(t*.31+i)*12-690)*(1-z/F),(410-y+Math.sin(.22*t+3*i)*25)*(1-z/F),z).toArray(dust,i*3);
   }
   dots.attributes.position.needsUpdate=true;
   const centerX=limit(cx, w/2/sc+7,W-w/2/sc-7),centerY=limit(cy,h/2/sc+6,H-h/2/sc-6);
   px=limit((centerX-690)*.075+dx*15,-33,33);
   py=limit((410-centerY)*.08+dy*9,-19,19);
   camera.position.set(px,py,F);
   camera.fov=2*Math.atan(h/(2*sc*F))*180/Math.PI;
   camera.setViewOffset(w,h,(centerX-690-px)*sc,(centerY-410+py)*sc,w,h);
   camera.updateMatrixWorld();
   let phase=t-blinkAt;if(phase>.24){blinkAt=t+5.4+Math.random()*3.7;phase=-1}
   const blink=phase<0?0:phase<.068?1:phase<.16?2:1;
   let fade=1;
   if(pair){
    const {a,b,progress}=pair;
    uniforms.flip.value.set(a.flip,b.flip);
    uniforms.profile.value=b.pose==='front'?0:1;
    uniforms.rear.value=b.pose==='back'?1:0;
    uniforms.mixPose.value=progress;
    uniforms.b.value=outfit(b.pose);
    uniforms.fb.value=frame(b.pose,mood,blink,state.mouth||0);
    if(progress<1){
     uniforms.a.value=outfit(a.pose);
     uniforms.fa.value=frame(a.pose,mood,blink,state.mouth||0);
    }
   }else{
    if(wasWalking||pose!==lastPose){
     turn=!wasWalking&&lastPose?t:-5;lastPose=pose;
     uniforms.a.value=uniforms.b.value;uniforms.fa.value=uniforms.fb.value;
     uniforms.b.value=outfit(pose);
    }
    fade=limit((t-turn)/.165,0,1);
    uniforms.flip.value.set(1,1);
    uniforms.profile.value=uniforms.rear.value=0;
    uniforms.mixPose.value=fade*fade*(3-2*fade);
    uniforms.fb.value=frame(pose,mood,blink,state.mouth||0);
   }
   wasWalking=state.walk;
   const breath=Math.sin(t*1.53)*1.2+(talk?Math.sin(t*4)*.7:0);
   body.position.copy(point(782+compact*12,589.55+breath+Math.sin(fade*Math.PI)*2.4,depth));
   penumbra.position.copy(point(814+compact*12,597.55,-75));penumbra.scale.copy(body.scale).multiplyScalar(1.087);
   cast.update(t,talk,compact);
   if(state.walk)walk.render();else renderer.render(scene,camera);
   sx=centerX;sy=centerY;
 }
 return {draw,walk,change(p,m){pose=p;mood=m},express(m){mood=m},pet(t){cast.pet(t);walk.pet(t)},project(x,y,z){let p=point(x,y,z).project(camera);return [(1+p.x)*w/2,(1-p.y)*h/2]},get compact(){return compact},get scale(){return base},get center(){return [sx,sy]}
 };
}
