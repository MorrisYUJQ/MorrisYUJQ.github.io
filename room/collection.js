// x, y, width, height locate each unmodified jacket within the publisher's product sheet.
export const games=[
 {name:'Sugar＊Style',platform:'PS4',file:'sugar.png',crop:[6,1,218,277],size:[932,336],source:'https://www.entergram.co.jp/sugarstyle/product/'},
 {name:'ハジラブ -Making＊Lovers-',platform:'PS4',file:'hl.png',crop:[532,0,194,243],size:[920,243],source:'https://www.entergram.co.jp/hajilove/'},
 {name:'Making＊Lovers',platform:'PS Vita',file:'ml.png',crop:[1381,734,457,596],size:[1880,1582],source:'https://www.entergram.co.jp/makinglovers/product/'},
 {name:'フレラバ ～Friend to Lover～',platform:'PS Vita',file:'friend2.jpg',crop:[0,0,1154,1500],size:[1154,1500],source:'https://www.hobbytiger.net/products/playstation-vita-friend-to-lover-fureraba'},
 {name:'カノジョ＊ステップ',platform:'PS Vita',file:'kanojo.jpg',crop:[0,0,393,500],size:[393,500],source:'https://gamedowntown.com/kanojostep/'},
 {name:'1/1彼氏彼女',platform:'PC',file:'one.jpg',crop:[0,0,200,320],size:[200,320],source:'https://shop.medio-net.com/item.php?cc=5&item=4573211465839'},
 {name:'ピュア×コネクト フルHDリマスター',platform:'PC',file:'pure.jpg',crop:[0,0,320,221],size:[320,221],source:'https://shop.medio-net.com/item.php?cc=5&item=4935066307694'},
 {name:'ラブピカルポッピー！',platform:'PC',file:'poppy.jpg',crop:[0,0,320,233],size:[320,233],source:'https://shop.medio-net.com/item.php?cc=5&item=4582665629193'},
 {name:'SMEE 15th Anniversary Box',platform:'PC',file:'smee15.jpg',crop:[0,0,320,207],size:[320,207],source:'https://shop.medio-net.com/item.php?item=4582665621852'}
];
export function gameCard(index,en=false){
 const g=games[index], [x,y,w,h]=g.crop,[iw,ih]=g.size;
 const css='aspect-ratio:'+w+'/'+h+';background-image:url(covers/'+g.file+');background-size:'+100*iw/w+'% '+100*ih/h+'%;background-position:'+100*x/(iw-w||1)+'% '+100*y/(ih-h||1)+'%';
 return '<section class="jacket"><small>SMEE　 /　 '+g.platform+'</small>'+
   '<div class="case '+(w>h?'wide':'')+'" role="img" aria-label="'+g.name+(en?' cover':' 封面')+'" style="'+css+'"></div>'+
   '<h2 lang="ja">'+g.name+'</h2><div class="turn"><button data-game="'+((index+games.length-1)%games.length)+'" aria-label="'+(en?'Previous game':'上一盒')+'" >‹</button><span>0'+(index+1)+'　/　0'+games.length+'</span><button data-game="'+((index+1)%games.length)+'" aria-label="'+(en?'Next game':'下一盒')+'" >›</button></div>'+
   '<a href="'+g.source+'" rel="noopener noreferrer" target="_blank">'+(en?'Cover source':'封面来源')+' ↗</a></section>'
}
