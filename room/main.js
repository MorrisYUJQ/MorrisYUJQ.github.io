import {tr,en,controls,subtitle,cueSheet,toggleLanguage,englishEntries} from './language.js';
import {notebook} from './notebook.js';
import {gameCard,games} from './collection.js';
import {iguCalls} from './igu.js';
import {intros,sync} from './intros.js';
const topics=Object.keys(intros);
import {create} from './scene.js';
import {isSprout,swapAvatar} from './models.js';
import {mouth} from './timing.js';
const $=id=>document.getElementById(id), world=$('world'),dialog=$('panel'), audio=$('audio');
let stage,t=0,last=0,locationId=0,muted=false,day=0,hideTimer;
const state={walk:true,cx:860,cy:425,zoom:1,day:0,dx:0,dy:0,talk:false},target={...state};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const places=[
 ['房间全景',860,425,1,'front','cat'],
 ['暖桌',329,628,1.65,'side','soft'],
 ['电视柜',212,550,1.43,'back','soft'],
 ['书桌',474,439,1.45,'back','soft'],
 ['床边',862,431,1.38,'side','soft'],
 ['书架',1162,427,1.58,'front','smile'],
 ['照片',490,446,1.84,'back','soft'],
 ['展柜',677,443,1.78,'side','smile']
];
const items=[
 ['关于我',1,1061,495,377,4],
 ['我的经历',2,206,562,124,2],
 ['研究手记',3,400,356,-67,3],
 ['论文与代码',4,1181,440,-32,5],
 ['联系我',5,484,474,-47,6],
 ['伊古',6,332,606,441,1],
 ['问问一ノ瀬空',7,704,437,-10,4],
 ['SMEE 游戏收藏',10,667,380,-199,7]
];
const link=(url,s)=>'<a target="_blank" rel="noopener" href="'+url+'">'+s+' ↗</a>';
const site='https://morrisyujq.github.io/';
const entries=[
 '',
 ['01　/　床边的耳机','Jiaqian Yu','<p>你好，我是 Morris。戴耳机、捧着热饮、脸上写着 MY 的就是我。</p><p>我在香港理工大学计算机学系读博士。以前学酒店管理，现在研究 AI 怎样帮人读懂一段话、找到适合的酒店，或者在一天结束时，有个可以说话的对象。</p>'+link(site+'#about','我的个人主页')],
 ['02　/　电视柜','从瑞士到香港','<h3>2026 — 至今</h3><p>香港理工大学 · 计算机博士在读<br>导师 Chen Zhang</p><h3>2024 — 2026</h3><p>香港理工大学 · 计算机哲学硕士<br>图神经网络与推荐系统</p><h3>2018 — 2022</h3><p>瑞士 Les Roches · 酒店管理学士</p><p>我曾在洲际和上海凯宾斯基大酒店从事酒店运营，也做过投资分析。</p>'+link(site+'#education','完整经历')],
 null,
 ['04　/　床头书架','论文与代码','<h3>MEICN-GAT</h3><p>Information Sciences · 758 · 124026<br>从有限的互动记录里寻找潜在客户。</p>'+link('https://doi.org/10.1016/j.ins.2026.124026','期刊论文')+link('https://github.com/MorrisYUJQ/MEICN-GAT','代码')+'<h3>DFT-GEN</h3><p>arXiv · 2608.13583<br>改善阅读障碍者看到的教材排版，同时保留解题需要的条件。</p>'+link('https://arxiv.org/abs/2608.13583','预印本')+link('https://github.com/MorrisYUJQ/DFT-GEN','代码')+'<p>另有三份手稿，题目暂时保密。</p>'],
 ['05　/　相框背面','给 Morris 留言','<p>如果你也喜欢虚拟陪伴，或者在意一篇文章读起来累不累，欢迎给我写信。</p><p><a href="mailto:24052745r@connect.polyu.hk">24052745r@connect.polyu.hk</a></p>'+link('https://github.com/MorrisYUJQ','GitHub')+link(site,'个人主页')],
 ['06　/　暖桌上的绿鬣蜥','イグ · 伊古','<p>暖桌最舒服的位置已经被它占了。轻轻碰一下，它会抬头回应你。再摸摸看，这次会怎么叫？</p><button class="item" data-pet>再摸摸它 <i>♡</i></button>']
];
const english=englishEntries(link,site);
let panelContent, page=0, lastPoint=null, sheet=null, displayed=null, gameIndex=0;
controls();
const clips={
 cake:['やっほー！　ケーキ焼いたんだけど、食べない？','呀嗬！我烤了蛋糕，要不要吃？','front','smile'],
 face:['もう、そんな顔しちゃって。何かあったの？','真是的，怎么一副这样的表情。出什么事了？','side','worried'],
 know:['うん、わかるよ。','嗯，我懂的。','side','soft'],
 talk:['だからね、私には我慢しないで、全部言って。','所以呀，在我面前就别忍着了，都说出来吧。','front','soft'],
 hear:['どんな話だって、私がずっと隣で聞いててあげる。','不管什么事，我都会在你旁边听你说。','side','soft'],
 look:['ほら、ね？　こっち向いて。','来，看看我嘛。','front','smile'],
 quiet:['何も言いたくないなら、今は無理にとは言わないけど。','要是你现在什么都不想说，我也不会逼你的。','side','soft'],
 cry:['別に私、ここで泣いたって笑わないよ。','就算在我这儿哭出来，我也不会笑你的。','side','soft'],
 worry:['え、心配しすぎ？　もう、そんなの当たり前じゃない。','诶，我担心得太过头了？真是的，那还用说嘛。','front','cat'],
 listen:['愚痴くらい別に、私、一日中でも聞いてあげられるよ。','不就是几句牢骚嘛，要我听上一整天都行哦。','side','smile']
};
const stories=[
 ['焦糖洋梨蛋糕','cake',['今？　……食べる。','现在？……要吃。']],
 ['今天有点累','face',['うん。今日はちょっと、ね。','嗯。今天有点……'],'know','hear'],
 ['想安静地坐一会儿',['少しだけ、こうしててもいい？','我可以就这样坐一会儿吗？'],'quiet',['……ありがと、空。','……谢谢你，空。']],
 ['我想跟你说件事','look',['どこから話せばいいかな。','该从哪儿说起呢。'],'talk'],
 ['听我发会儿牢骚',['また同じ話になっちゃうけど。','可能又要说起同一件事了。'],'listen'],
 ['别担心我啦',['空は心配しすぎだよ。','空，你太爱操心了。'],'worry'],
 ['不想逞强了',['……ちょっと、こっち見ないで。','……先别看着我。'],'cry']
];
let clean=false,cue="",sequence=1,aside=false,line=0,timer,serial=0,idle=45,auto=true,playback=false,voiceReady=false;
function toast(s){$('notice').textContent=tr(s);$('notice').classList.add('on');clearTimeout(hideTimer);hideTimer=setTimeout(()=>$('notice').classList.remove('on'),2200)}
function move(i){
 if(aside)finish();
 locationId=(i+places.length)%places.length;let [name,cx,cy,zoom,pose,mood]=places[locationId];
 Object.assign(target,{cx,cy,zoom,dx:0,dy:0});$('where').textContent=tr(name);$('count').textContent=String(locationId+1).padStart(2,'0')+' / 08';
 stage.change(pose,mood);idle=t+70;
 if(state.walk){stage.walk.go(locationId);if(!locationId)$('where').textContent=tr('房间入口')}
}
function close(){stage.walk.liftNotebook(false);dialog.close();document.body.classList.remove('quiet')}
function renderPanel(){
 const reading=!!dialog.querySelector('.notebook')&&dialog.open;
 $('copy').innerHTML=panelContent();if(reading)dialog.querySelector('.notebook')?.classList.add('read');dialog.scrollTop=0;
}
function show(content,right=false,origin=null){
 if(aside)finish();
 idle=t+75;stage.walk.resetInput();stage.walk.cancel();
 dialog.classList.remove('upper');panelContent=content;renderPanel();dialog.classList.toggle('right',right);document.body.classList.add('quiet');dialog.showModal();
 if(!reduced&&origin){
  const [x,y]=origin, rect=dialog.getBoundingClientRect();
  dialog.animate([{transform:'translate('+(x-rect.x-rect.width/2)+'px,'+(y-rect.y-rect.height/2)+'px) scale(.09) rotate(-8deg)',opacity:.22},{transform:'translate(0,0) scale(1) rotate(0)',opacity:1}],{duration:455,easing:'cubic-bezier(.2,.75,.2,1)'})
 }
}
const chirp=$('iguAudio'), nextCall=iguCalls();
function pet(){
 stage.pet(t);
 if(muted)return;
 const call=nextCall();
 chirp.pause();chirp.src=call.src;chirp.volume=call.volume;
 chirp.play().catch(error=>{if(error.name!=='AbortError'&&!muted)toast('请再点一次伊古')});
}
function viewGame(index){
 gameIndex=index;
 const card=()=>gameCard(index,en);
 if(dialog.open){panelContent=card;renderPanel()}
 else show(card,false,lastPoint||[innerWidth*.5,innerHeight*.54])
}
function turnPage(i){
 if(i<0||i>2||i===page)return;
 const direction=i>page?1:-1;
 page=i;renderPanel();
 const paper=dialog.querySelector('.paper');
 if(!reduced)paper.animate([{opacity:.2,transform:'perspective(950px) rotateY('+direction*24+'deg)'},{opacity:1,transform:'none'}],{duration:280});
 paper.querySelector('[data-page="'+(page+(page===2?-1:page===0?1:direction))+'"]')?.focus({preventScroll:true})
}
function openItem(i,viaMenu=false){
 if(aside)finish();
 if(i===7)return talkMenu();
 if(i>=20)return viewGame(i-20);
 if(i===10){
   if(state.walk?stage.walk.place!=='展柜':locationId!==7){
     move(7);
     if(viaMenu&&state.walk)stage.walk.home(7);
     return toast(state.walk?'点游戏盒看封面':'点展柜看封面')
   }
   return viewGame(0)
 }
 const [,id,x,y,z,place]=items[i-1];
 const origin=viaMenu?[innerWidth*.3,innerHeight*.54]:lastPoint||(state.walk?stage.walk.project(i):stage.project(x,y,z))||[innerWidth/2,innerHeight/2];
 if(state.walk&&viaMenu){locationId=place;stage.walk.home(place);$('count').textContent='0'+(place+1)+' / 08'}
 if(!state.walk)move(place);
 if(i===6){pet();if(state.walk&&!viaMenu){idle=t+60;return}}
 if(i===3){page=0;if(state.walk)stage.walk.liftNotebook(true);show(()=>notebook(page),false,origin);return}
 show(()=>{
  let [tag,name,html]=(en?english:entries)[id];
  if(i===1){
   if(isSprout()){
    tag=en?'01　/　ZASSOU':'01　/　床边的杂草';
    html=en
     ? '<p>Hi, I’m Morris. I’m in the Department of Computing at The Hong Kong Polytechnic University. I may not look it, but I’m actually a PhD student.</p><p>For all sorts of reasons, I made the jump from hotel management to computing. It’s still hard to look back on that time, but here I am.</p>'
     : '<p>你好，我是Morris。我就读于香港理工大学计算机学系。别看我这样，我其实是一名博士生。</p><p>以前因为各种各样的原因从酒店管理跳到了现在的专业。那真是一段艰难的回忆，不过<span lang="en">here I am.</span></p>';
    html+=link(site+'#about',en?'My homepage':'我的个人主页')
   }
   html+='<button class="item" data-avatar>'+(isSprout()?(en?'Switch to headphones':'换回耳机小人'):(en?'Switch to Zassou':'换成杂草'))+'<i>↻</i></button>'
  }
  return '<article class="info"><small>'+tag+'</small><h2>'+name+'</h2>'+html+'</article>'
 },state.walk?(stage.walk.project(i)?.[0]??0)<innerWidth/2:x<690,origin);
 dialog.classList.toggle('upper',i===1||i===6);
 if(state.walk)return;
 if(innerWidth>600)target.cx=(i===1?960:x)+(x<690?1:-1)*Math.min(222,innerWidth*.235/stage.scale/target.zoom);
 else {target.cx=i===1?947:x;target.cy=i===1?390:y+136;target.zoom=i===6?1.41:1.16}
}
function directory(){show(()=>{
 let list='<small>空の部屋　/　ROOM INDEX</small><h2>'+tr('去哪里看看？')+'</h2>';
 list+='<button class="item" data-go="0">'+tr(state.walk?'回到入口':'房间全景')+'<i>⌂</i></button>';
 for(let [name,id,x,y,z,place] of items)list+='<button class="item" data-go="'+id+'">'+tr(name)+'<i>'+tr(places[place][0])+'　↗</i></button>';
 return list
})}
function talkMenu(){
 const right=state.walk?(stage.walk.project(7)?.[0]??innerWidth)<innerWidth/2:stage.project(788,514,-12)[0]<innerWidth/2;
 show(()=>{let list='<section class="questions"><small lang="ja">'+(en?'Sora Ichinose':'一ノ瀬 空')+'</small><h2>'+tr('想问空什么？')+'</h2>';
 topics.forEach((k,i)=>list+='<button class="item" data-topic="'+i+'"><span>'+tr(intros[k][4])+'</span><i aria-hidden="true">›</i></button>');
 list+='<button class="item" data-auto aria-pressed="'+auto+'">'+tr('空偶尔和 MY 聊天')+'<i>'+tr(auto?'开':'关')+'</i></button></section>';
 return list},right)
}
function stop(){sheet=displayed=null;cue='';serial++;clearTimeout(timer);audio.onended=null;audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load();state.talk=false}
function finish(){
 stop();aside=false;playback=false;$('caption').hidden=true;document.body.classList.remove('talking','aside');
 if(!state.walk)stage.change(...places[locationId].slice(4));
 idle=t+90+Math.random()*45;
}
function introduce(i){
 if(!topics[i])return;
 if(aside)finish();
 chirp.pause();close();
 line=0;playback=['Morris',topics[i]];
 document.body.classList.add('talking');$('caption').hidden=false;advance()
}
function chat(){
 aside=true;line=0;playback=stories[sequence];sequence=(sequence+1)%stories.length;
 document.body.classList.add('aside');$('caption').hidden=false;advance()
}
function paintSubtitle(){
 if(!sheet)return;
 const small=innerWidth<760||innerHeight<550;
 const part=small?sheet.findLast(a=>audio.currentTime>=a[0])||sheet[0]:null;
 if(part===displayed)return;
 displayed=part;
 const [ja,zh]=intros[playback[line]];
 $('jp').textContent=part?part[1]:ja;
 $('cn').textContent=part?part[en?3:2]:subtitle(playback[line],zh);
 $('caption').scrollTop=0
}
function translateLine(slot,zh){
 $('speaker').textContent=tr(!aside?'一ノ瀬 空　·　关于 MORRIS':typeof slot==='string'?'空　→　MY':'MY　→　空');
 $('cn').textContent=subtitle(slot,zh);
 if(!aside){sheet=cueSheet(slot,intros[slot][0],zh);displayed=undefined;paintSubtitle()}
}
function advance(){
 stop();if(!playback||++line>=playback.length)return finish();
 let slot=playback[line],spoken=typeof slot==='string', [ja,zh,,mood]=spoken?(aside?clips:intros)[slot]:slot;
 state.talk=true;$('jp').textContent=ja;translateLine(slot,zh);
 if(aside&&!state.walk)stage.change('side',mood||'soft');
 else stage.express(mood||'soft');
 $('caption').scrollTop=0;let n=serial;
 const after=ms=>{if(serial===n){clearTimeout(timer);timer=setTimeout(()=>{if(serial===n)advance()},ms)}};
 if(!spoken)return after(Math.max(2400,ja.length*145));
 cue=(aside?mouth:sync)[slot];audio.src=aside?'sound/encouragement/'+slot+'.mp3':'../assets/galgame/audio/'+slot+'.mp3';audio.muted=muted;
 const fallback=()=>{if(sheet){sheet=null;$('jp').textContent=ja;$('cn').textContent=subtitle(slot,zh)}after(Math.max(3200,ja.length*195))};
 audio.onerror=fallback;audio.onended=()=>after(850);audio.play().then(()=>{voiceReady=true}).catch(()=>{if(serial===n){if(!muted)toast('轻触页面开启原声');fallback()}})
}
$('copy').onclick=e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
 if('page'in d)turnPage(+d.page);
 if('go'in d){lastPoint=null;close();+d.go?openItem(+d.go,true):move(0)}
 if('game'in d){viewGame(+d.game);$('copy').querySelector('[aria-label="'+b.getAttribute('aria-label')+'"]').focus({preventScroll:true})}
 if('topic'in d)introduce(+d.topic);
 if('avatar'in d){swapAvatar();renderPanel();$('copy').querySelector('[data-avatar]').focus({preventScroll:true})}
 if('auto'in d){auto=!auto;b.setAttribute('aria-pressed',auto);idle=t+55;b.querySelector('i').textContent=tr(auto?'开':'关')}
 if('pet'in d)pet()
};
$('close').onclick=close;dialog.onclose=()=>{if(!dialog.open){stage.walk.liftNotebook(false);document.body.classList.remove('quiet')}};
dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)close()}};
$('caption').onclick=e=>e.target.id==='end'?finish():advance();
$('place').onclick=directory;$('speak').onclick=talkMenu;
$('prev').onclick=()=>move(locationId-1);$('next').onclick=()=>move(locationId+1);
const icon=path=>'<svg viewBox="0 0 24 24">'+path+'</svg>';
function icons(){
 $('voice').innerHTML=icon('<path d="M3 9h4l5-4v14l-5-4H3Z"/>'+(muted?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>'));
 $('voice').setAttribute('aria-pressed',!muted);
 $('light').innerHTML=icon(day?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M18 18l1.4 1.4M5 19l1.4-1.4M18 6l1.4-1.4"/>':'<path d="M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z"/><path d="M17 3v6m-3-3h6"/>')
}
$('light').onclick=()=>{target.day=day=1-day;icons();toast(day?'午后　·　白昼':'晚安　·　灯下')};
$('voice').onclick=()=>{chirp.muted=audio.muted=muted=!muted;icons();toast(muted?'只显示字幕':'已打开原声')};
$('screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前窗口无法全屏')}};
$('guide').onclick=()=>{$('guide').setAttribute('aria-pressed',document.body.classList.toggle('labels'))};
function cinema(value){
 if(aside)finish();clean=value;document.body.classList.toggle('cinema',value);
 idle=t+75;
 if(clean)toast('轻触画面即可恢复界面')
}
$('hideUI').onclick=()=>cinema(true);
function initialise(){
 const pins=items.map(([name,id,x,y,z])=>{
  let b=document.createElement('button');b.className='pin';b.innerHTML='<span></span>';b.onclick=()=>{lastPoint=null;openItem(id)};$('pins').appendChild(b);return {b,x,y,z,id}
 });
 const walk=stage.walk;
 function localize(){
  controls();
  pins.forEach(({b},i)=>{const title=tr(items[i][0]);b.firstChild.textContent=title;b.setAttribute('aria-label',title)});
  $('where').textContent=tr(state.walk?(walk.guided?places[locationId][0]:walk.place):places[locationId][0]);
  $('mode').textContent=tr(state.walk?'原画全景':'自由行走');
  $('mode').setAttribute('aria-label',(en?'Switch to ':'切换到')+$('mode').textContent);
  $('hint').textContent=tr(state.walk?'WASD 或点击地面行走　·　拖动转身':'拖动环顾　·　滚轮拉近　·　轻触光点');
  if(dialog.open)renderPanel();
  if(playback){const slot=playback[line];translateLine(slot,typeof slot==='string'?(aside?clips:intros)[slot][1]:slot[1])}
 }
 $('language').onclick=$('panelLang').onclick=()=>{toggleLanguage();localize();$('notice').classList.remove('on')};
 function switchMode(){
  document.body.classList.toggle('walk',state.walk);
  walk.cancel();walk.resetInput();move(0);localize();
 }
 $('mode').onclick=()=>{state.walk=!state.walk;switchMode();toast(state.walk?'点击地面行走　·　拖动转身':'原画全景　·　滚轮拉近')};
 const pad=$('stick'),knob=pad.querySelector('span');
 // Keep the touch control clear of wrapped subtitles, including after a language change.
 new ResizeObserver(()=>{
  const caption=$('caption');
  if(!caption.hidden)pad.style.setProperty('--above-caption',(innerHeight-caption.getBoundingClientRect().top+12)+'px');
 }).observe($('caption'));
 let padId=null;
 function steer(e){
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,n=Math.max(r.width*.305,Math.hypot(x,y));
  knob.style.transform='translate('+x/n*30+'px,'+y/n*30+'px)';walk.joystick(x/n,y/n);idle=t+75
 }
 pad.onpointerdown=e=>{padId=e.pointerId;pad.setPointerCapture(padId);steer(e)};
 pad.onpointermove=e=>{if(padId===e.pointerId)steer(e)};
 function release(){walk.resetInput();padId=null;knob.style.transform='none'}
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=release;
 window.addEventListener('blur',()=>{release();drag=null;pointers.clear()});
 icons();switchMode();idle=45;
 let drag,down,pinch=0,pointers=new Map();
 const distance=()=>{let [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])};
 function changeZoom(f){idle=t+70;target.zoom=Math.min(2.28,Math.max(1,target.zoom*f))}
 function clickAt(x,y){
   lastPoint=[x,y];
   let hit=(a,b,z,rx,ry)=>{let [cx,cy]=stage.project(a,b,z);return Math.abs(x-cx)<rx*state.zoom*stage.scale&&Math.abs(y-cy)<ry*state.zoom*stage.scale};
   if(clean)return cinema(false);
   if(aside&&!state.walk)finish();
   if(state.walk){idle=t+70;const id=walk.pick(x,y);if(id===8)return $('light').click();if(id===9)return $('mode').click();if(id>0)return openItem(id);if(id===-1)toast('点空地行走，拖动画面转身');return}
   if(hit(788+stage.compact*12,514,-12,65,147))return openItem(7);
   if(hit(671,440,-199,72,145))return openItem(10);
   if(hit(970-stage.compact*23,580,354,86,110))return openItem(1);
   if(hit(326,674,429,94,36))return openItem(6);
   if(hit(552,145,152,60,65))return $('light').click();
   if(hit(200,564,115,83,54))return openItem(2);
   if(hit(1181,438,-35,135,43))return openItem(4);
   if(hit(474,469,-40,50,20))return openItem(5);
   if(hit(434,455,-60,135,88))return openItem(3);
   if(hit(1155,603,60,138,70))return talkMenu();
   if(hit(465,267,-101,44,61))return openItem(2);
   move(0)
 }
 world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===2){pinch=distance();drag=null;return}
  const [cx,cy]=stage.center;drag={x:e.clientX,y:e.clientY,cx,cy,moved:false}
 };
 world.onpointermove=e=>{
  if(dialog.open)return;
  if(pointers.has(e.pointerId))pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===2){if(state.walk)return;let d=distance();if(pinch>1)changeZoom(d/pinch);pinch=d;return}
  if(drag){let x=e.clientX-drag.x,y=e.clientY-drag.y;drag.moved||=Math.hypot(x,y)>5;
   if(drag.moved&&state.walk){walk.rotate(x,y);drag.x=e.clientX;drag.y=e.clientY;idle=t+75;return}
   if(drag.moved){target.cx=drag.cx-x/stage.scale/state.zoom;target.cy=drag.cy-y/stage.scale/state.zoom;idle=t+60}
  }else if(!state.walk&&!reduced){target.dx=e.clientX/innerWidth*2-1;target.dy=1-e.clientY/innerHeight*2}
 };
 world.onpointerup=world.onpointercancel=e=>{
  pointers.delete(e.pointerId);
  if(drag&&!drag.moved&&e.type==='pointerup'){
   if(!playback||aside)clickAt(e.clientX,e.clientY);
   else if(state.walk)walk.pick(e.clientX,e.clientY); // Only floor hits initiate movement.
  }
  drag=null
 };
 world.onwheel=e=>{e.preventDefault();if(!state.walk)changeZoom(Math.exp(-Math.sign(e.deltaY)*.13))};
 const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'];
 window.onkeyup=e=>walk.keyboard(e.code,false);
 window.onkeydown=e=>{if(dialog.open){if(dialog.querySelector(".jacket")&&["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();viewGame((gameIndex+games.length+(e.key==="ArrowRight"?1:-1))%games.length)}if(dialog.querySelector(".notebook")&&["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();turnPage(page+(e.key==="ArrowRight"?1:-1))}return}if(clean&&e.key==='Escape')return cinema(false);if((!playback||aside)&&e.key.toLowerCase()==='h')return cinema(!clean);if(playback&&['Escape',' ','Enter'].includes(e.key)){if(e.key==='Escape')finish();else if(e.key===' '||e.key==='Enter'){e.preventDefault();advance()}return}
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(state.walk&&movement.includes(e.code)){e.preventDefault();walk.keyboard(e.code,true);idle=t+75;return}
  if(playback&&!aside&&e.key.toLowerCase()!=='m')return;
  if(e.key==='ArrowLeft')move(locationId-1);if(e.key==='ArrowRight')move(locationId+1);if(e.key==='Escape'||e.key==='Home')move(0);if(!state.walk&&(e.key==='+'||e.key==='='))changeZoom(1.2);if(!state.walk&&e.key==='-')changeZoom(1/1.2);if(e.key==='m')$('voice').click()
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playback)finish()});
 function loop(ms){
   requestAnimationFrame(loop);if(ms-last<15||document.hidden)return;
   let dt=Math.min(.08,(ms-last)/1000);last=ms;t+=dt;
   for(let k of ['cx','cy','zoom','day','dx','dy'])state[k]+=(target[k]-state[k])*(reduced?1:1-Math.exp(-dt*(k==='day'?2.7:drag?18:6)));
   if(auto&&!clean&&(!state.walk||!walk.moving)&&t>idle&&!playback&&!dialog.open&&!drag&&(!state.walk?state.zoom<1.15:walk.project(7))&&chirp.paused&&document.hasFocus()&&(voiceReady||muted||navigator.userActivation?.hasBeenActive))chat();
   if(sheet)paintSubtitle();
   state.mouth=cue&&!audio.paused?Number(cue[Math.floor(audio.currentTime/.06)])||0:0;
   stage.draw(t,state,dt,dialog.open||document.hidden);
   if(state.walk&&walk.moving)idle=t+75;
   if(state.walk&&(!playback||aside)){
    const place=tr(walk.guided?places[locationId][0]:walk.place);
    if($('where').textContent!==place)$('where').textContent=place
   }
   if(clean||(playback&&!aside)||dialog.open) return;
   for(let {b,x,y,z,id} of pins){
    if(state.walk&&((id===10&&walk.place==='展柜')||(id===6&&walk.place==='暖桌'&&!document.body.classList.contains('labels')))){b.hidden=true;continue}
    const point=state.walk?walk.project(id):stage.project(x+(x===1061?-26:x===684?26:0)*stage.compact,y,z);if(!point){b.hidden=true;continue}let [u,v]=point;b.style.transform='translate3d('+u+'px,'+v+'px,0)';
    b.style.setProperty('--shift', Math.max(55-u,Math.min(0,innerWidth-55-u))+'px');
    b.hidden=u<14||u>innerWidth-14||v<85||v>innerHeight-80;
   }
 }
 requestAnimationFrame(loop);if(innerWidth<600)toast('左下摇杆移动　·　拖动转身');$('loading').classList.add('loaded');setTimeout(()=>$('hint').style.opacity=0,9000)
}
create(world).then(s=>{stage=s;initialise()}).catch(e=>{console.error(e);$('status').textContent=(en?'Could not open the room. Please use a browser with WebGL 2. ':'无法打开房间，请用支持 WebGL 2 的浏览器刷新。')+e.message});
