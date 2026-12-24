import {en} from './language.js';
const pages=[
 [
  [
   "虚拟陪伴",
   "没事就不能找她吗？",
   "打完一部 galgame，我最舍不得的其实是那些没啥剧情的日常。比如我正写东西，空坐在旁边，突然问我要不要吃蛋糕。然后呢？没然后了，各干各的。",
   "所以我把原型塞进了 QQ，想问问同好们，要是她真出现在你的好友列表里，你什么时候会点开她的头像？反过来，你又希望她什么时候来戳你？"
  ],
  [
   "阅读与排版",
   "等一下，这句我想再看一遍",
   "看漫画的时候，碰到特别喜欢的分镜，我肯定会翻回去看好几遍。那换成在手机上读教材，光凭我来回看了几次同一句话，就能断定我没看懂吗？",
   "我想把大家停下来、回头看的地方，跟他们自己圈出来的难点对照一下。还有个挺头疼的事。AI 把题目改短了，读着倒是轻松了，结果顺手把解题条件也删了。那这题我还怎么做啊？"
  ],
  [
   "酒店与推荐",
   "怎么又绕回酒店了？",
   "我以前在瑞士学酒店管理，后来跑来读计算机。结果做着做着，研究对象里又冒出酒店了。行吧，这也算专业对口了。",
   "比方说，我头一次去一个城市，平台上也没几条我的记录。酒店怎么知道我可能会喜欢它？反过来，我得翻多少条评论，才能搞清楚这房间晚上到底吵不吵？这两个问题我都在做，一个跟推荐有关，一个跟旅行信息好不好读有关。"
  ]
 ],
 [
  [
   "Virtual companionship",
   "Do I need a reason to say hi?",
   "When I finish a visual novel, I miss the tiny scenes where nothing really happens. Say I’m writing, and Sora is sitting beside me. She asks if I want cake. Then what? We just go back to our own thing.",
   "I put a prototype on QQ because I wanted to ask other anime and game fans a couple of questions. If she popped up in your contacts, when would you tap her name? And when would you want her to text you first?"
  ],
  [
   "Reading and layout",
   "Hang on, let me read that again",
   "When I love a manga panel, I flip back to it a few times. Now say I’m reading a textbook on my phone. If my eyes keep jumping back to one line, does that mean I’m lost?",
   "I’m comparing where people pause or reread with what they mark as hard. There’s another catch, too. What if AI simplifies a question and quietly drops a detail I need to solve it? How am I supposed to answer that?"
  ],
  [
   "Hotels and recommendations",
   "How did I end up back in hotels?",
   "I studied hotel management in Switzerland, then switched to computing. Somehow, my research is about hotels again. I guess that degree is finally paying off.",
   "Say it’s my first trip to a city and the booking app barely knows me. How would a hotel know I might like it? And how many reviews do I have to scroll through to find out if the room is quiet at night? That’s how I got into hotel recommendations and making travel information easier to read."
  ]
 ]
];
export function notebook(page){
 const [topic,title,a,b]=pages[+en][page];
 return '<article class="notebook"><div class="flyleaf" aria-hidden="true"><div class="bookplate">MY</div><div>MORRIS YU</div></div>'+
 '<main class="paper"><small>'+(en?'RESEARCH NOTES':'研究手记')+'　/　'+topic+'</small><h2>'+title+'</h2><p>'+a+'</p><p>'+b+'</p>'+
 '<div class="leafnav"><button data-page="'+(page-1)+'" '+(page===0?'disabled':'')+' aria-label="'+(en?'Previous page':'上一页')+'">‹</button><span>0'+(page+1)+'　/　03</span><button data-page="'+(page+1)+'" '+(page===2?'disabled':'')+' aria-label="'+(en?'Next page':'下一页')+'">›</button><a href="https://morrisyujq.github.io/#research" target="_blank" rel="noopener">'+(en?'Research':'研究方向')+' ↗</a></div></main></article>'
}
