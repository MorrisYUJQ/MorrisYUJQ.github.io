const pref='sora-room.language';
let saved;
try{saved=localStorage.getItem(pref)}catch{}
export let en=saved?saved==='en':!navigator.language.toLowerCase().startsWith('zh');
export function toggleLanguage(){en=!en;try{localStorage.setItem(pref,en?'en':'zh')}catch{}}
const text={
 '房间入口':'Entrance','房间全景':'Panorama','暖桌':'Kotatsu','电视柜':'TV stand','书桌':'Desk','床边':'Bedside','书架':'Bookshelf','照片':'Photo','展柜':'Cabinet','自由行走':'Free walk',
 '关于我':'About me','我的经历':'My background','研究手记':'Research notes','论文与代码':'Papers & code','联系我':'Contact','伊古':'Igu','问问一ノ瀬空':'Ask Sora','SMEE 游戏收藏':'SMEE collection',
 '切换昼夜':'Switch day and night','原声开关':'Toggle voices','显示物件名称':'Show labels','隐藏界面':'Hide controls','全屏':'Full screen','行走摇杆':'Walk joystick','上一处':'Previous stop','下一处':'Next stop','房间目录':'Room index','关闭':'Close','下一句':'Next line','结束对话':'End conversation','问空关于我':'Ask Sora','原画全景':'Original CG',
 '正在开门 …':'Opening the door…','回到入口':'Back to the entrance','去哪里看看？':'Where to?','想问空什么？':'What would you like to ask?','空偶尔和 MY 聊天':'Let Sora chat with MY','开':'On','关':'Off',
 '请再点一次伊古':'Tap Igu again','点游戏盒看封面':'Select a box to see its cover','点展柜看封面':'Select the cabinet to see the covers','轻触页面开启原声':'Tap to play voices','午后　·　白昼':'Afternoon','晚安　·　灯下':'Evening','只显示字幕':'Voices off','已打开原声':'Voices on','当前窗口无法全屏':'Full screen is unavailable here','轻触画面即可恢复界面':'Tap to bring back the controls','点空地行走，拖动画面转身':'Click the floor to walk · Drag to turn','点击地面行走　·　拖动转身':'Click to walk · Drag to turn','原画全景　·　滚轮拉近':'Original CG · Scroll to zoom','左下摇杆移动　·　拖动转身':'Use the joystick to move · Drag to turn',
 'WASD 或点击地面行走　·　拖动转身':'WASD or click to walk · Drag to turn','拖动环顾　·　滚轮拉近　·　轻触光点':'Drag to look around · Scroll to zoom · Tap a dot',
 '一ノ瀬 空　·　关于 MORRIS':'SORA ICHINOSE　·　ABOUT MORRIS','空　→　MY':'SORA　→　MY','MY　→　空':'MY　→　SORA',
 "Morris 是谁？":"Who is Morris?","怎么从酒店转行做 AI 了？":"How did he jump from hotels to AI?","平时都在研究啥？":"What does he research?","以前在哪工作过？":"Where has he worked?","他为啥在意题目怎么改？":"What can go wrong with a simpler question?","他做的虚拟陪伴是什么？":"What’s his AI companion project?","怎么联系他？":"How can I reach him?",
 '现在？……要吃。':'Now? …Yes, please.','嗯。今天有点……':'Yeah. Today’s been a bit…','我可以就这样坐一会儿吗？':'Can we sit like this for a bit?','……谢谢你，空。':'…Thanks, Sora.','从哪里说起呢。':'Where do I even start?','可能又要说起同一件事了。':'I might be going over the same thing again.','空，你太爱操心了。':'You worry too much, Sora.','……先别看着我。':'…Could you look away for a second?'
};
export const tr=s=>en?(text[s]??s):s;
const lines={
 'welcome-who':'Morris? What’s he like? Well, he’s… Huh. That’s surprisingly hard to answer. He’s doing a PhD in AI at Hong Kong PolyU.',
 'about-background':'He studied hotel management in Switzerland. Now he works on AI. …Wait, he still studies hotels, though. Maybe he hasn’t changed that much after all.',
 'research-focus':'He works on making things easier to read and finding hotels you’d actually like. Oh, and chatting with AI. Which one do you want to hear about first?',
 'experience-hotels':'InterContinental and the Grand Kempinski in Shanghai. Hm? Where he stayed? No, silly. That’s where he worked!',
 'about-motivation':'Say you shorten a question. Easier to read, right? Great! …Except you just deleted something you need to solve it. Come on. That’s the sort of thing he cares about.',
 'research-companion':'Me? I’d like you to talk to me even when you don’t need anything. Just not in the middle of a match. I’ll lose! So how would other anime fans like to spend time with AI? He’s trying it out on QQ.',
 'contact-reach':'Want me to pass it on? …It’s about research, right? Halfway through I’d probably be telling him what I think. You’d better email him yourself.',
 cake:'Hey! I baked a cake. Want some?',face:'Oh, look at that face. Did something happen?',know:'Yeah, I get it.',talk:'You don’t have to hold back with me. Tell me everything.',hear:'Whatever it is, I’ll be right here listening.',look:'Hey, look at me for a second.',quiet:'If you don’t feel like saying anything, I won’t push you.',cry:'I’m not going to laugh if you cry, you know.',worry:'What, I worry too much? Of course I worry about you!',listen:'You need to vent? I could listen to you all day.'
};
export const subtitle=(slot,zh)=>en?(typeof slot==='string'?lines[slot]:tr(zh)):zh;
export function englishEntries(link,site){return [null,
 ['01　/　HEADPHONES','Jiaqian Yu','<p>Hi, I’m Morris. That’s me on the bed with the headphones, the hot drink and “MY” on my face.</p><p>I’m a PhD student in Computing at The Hong Kong Polytechnic University. I studied hotel management, and now I work on AI for social good. My projects cover reading support, hotel recommendations and virtual companionship.</p>'+link(site+'#about','My homepage')],
 ['02　/　TV STAND','From Switzerland to Hong Kong','<h3>2026 — Present</h3><p>PhD in Computing, Hong Kong PolyU<br>Supervisor: Chen Zhang</p><h3>2024 — 2026</h3><p>MPhil in Computing, Hong Kong PolyU<br>Graph neural networks and recommender systems</p><h3>2018 — 2022</h3><p>Bachelor’s degree in hotel management, Les Roches, Switzerland</p><p>I worked in hotel operations at InterContinental and Grand Kempinski Hotel Shanghai. I’ve also worked in investment analysis.</p>'+link(site+'#education','Full background')],
 null,
 ['04　/　BOOKSHELF','Papers & code','<h3>MEICN-GAT</h3><p>Information Sciences · 758 · 124026<br>Finding potential customers from sparse interactions.</p>'+link('https://doi.org/10.1016/j.ins.2026.124026','Journal article')+link('https://github.com/MorrisYUJQ/MEICN-GAT','Code')+'<h3>DFT-GEN</h3><p>arXiv · 2608.13583<br>Adapting learning materials for readers with dyslexia while keeping the information needed to solve the problem.</p>'+link('https://arxiv.org/abs/2608.13583','Preprint')+link('https://github.com/MorrisYUJQ/DFT-GEN','Code')+'<p>Three more manuscripts are in progress. I’m keeping the titles under wraps for now.</p>'],
 ['05　/　BACK OF THE PHOTO','Write to Morris','<p>Curious about virtual companions? Ever wondered why some pages take so much effort to read? I’d love to hear from you.</p><p><a href="mailto:24052745r@connect.polyu.hk">24052745r@connect.polyu.hk</a></p>'+link('https://github.com/MorrisYUJQ','GitHub')+link(site,'Homepage')],
 ['06　/　KOTATSU','Igu the green iguana','<p>Igu has claimed the warmest spot in the room. Give him a little pat and he’ll look up. What sound will he make this time?</p><button class="item" data-pet>Pet Igu again <i>♡</i></button>']
]}
export function controls(){
 document.documentElement.lang=en?'en':'zh-CN';document.title=en?'Sora’s Room · Morris Yu':'空の部屋 · Morris Yu';
 const el=id=>document.getElementById(id);
 const home=el('homepage');
 home.title=en?'Back to Morris Yu’s homepage':'返回 Morris 的主页';
 home.setAttribute('aria-label',home.title);
 for(const [id,label] of Object.entries({light:'切换昼夜',voice:'原声开关',guide:'显示物件名称',hideUI:'隐藏界面',screen:'全屏',stick:'行走摇杆',prev:'上一处',next:'下一处',place:'房间目录',end:'结束对话',more:'下一句',close:'关闭'})){
  el(id).setAttribute('aria-label',tr(label));el(id).title=tr(label)+(id==='hideUI'?' (H)':'')
 }
 for(const id of ['language','panelLang']){
  el(id).textContent=en?'中':'EN';el(id).title=en?'切换为中文':'Switch to English';el(id).setAttribute('aria-label',el(id).title)
 }
 el('world').setAttribute('aria-label',en?'Sora’s room. Walk with WASD or click the floor. Drag to turn and click objects to explore.':'空的房间。WASD 或点击地面行走，拖动转身，点击房间中的物件。');
 el('askLabel').textContent=tr('问空关于我');el('status').textContent=tr('正在开门 …');
 document.querySelector('h1').textContent=en?'Sora’s Room':'空の部屋'
}
// Each marker falls in an existing pause. Keep all three texts verbatim and in sync.
const pauses={
 'welcome-who':[[4.23,'あれ？','咦？','Huh.'],[8.14,'香港理工','他在香港','He’s doing']],
 'about-background':[[6.62,'……あれ','……咦','…Wait']],
 'research-focus':[[5.85,'あ、あと','啊，还有','Oh, and']],
 'experience-hotels':[[3.94,'……ん','……嗯','Hm?']],
 'about-motivation':[[4.7,'やったー','正高兴','Great!'],[9.56,'……おい','……喂','Come on.']],
 'research-companion':[[4.12,'……あ','……啊','Just not'],[7.66,'で、ほか','其他喜欢','So how'],[13.1,'あいつ、','那家伙','He’s trying']],
 'contact-reach':[[5.53,'途中から','说到一半','Halfway through']]
};
export function cueSheet(slot,ja,zh){
 const markers=pauses[slot]||[];
 const texts=[ja,zh,lines[slot]];
 const start=[[0,0,0,0],...markers.map(([at,j,c,e])=>[at,...texts.map((v,i)=>v.indexOf([j,c,e][i]))])];
 return start.map((cuts,n)=>[cuts[0],...texts.map((v,i)=>v.slice(cuts[i+1],start[n+1]?.[i+1]).trim())])
}
