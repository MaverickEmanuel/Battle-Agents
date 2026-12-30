// Small drawings in code. The one-colour icons are paths and take the colour of the text. The pixel ones are rows of
// letters: each letter is a colour of its palette, and a dot is see-through.
const PATHS={
board:'M3 2h18v8h-3v3h-4v4h4v4H6v-4h4v-4H6v-3H3zM5 4v4h2V4zm12 0v4h2V4z',
solo:'M2 2h5l10 11 3-3 2 2-4 4 4 4-2 2-4-4-4 4-2-2 3-3L2 7z',
friend:'M4 2h6v6H4zm10 0h6v6h-6zM2 10h9v12H8v-5H5v5H2zm11 0h9v12h-3v-5h-3v5h-3z',
sound:'M1 9h5l7-6v18l-7-6H1zm15-2h3v10h-3zm5-3h2v16h-2z',
tick:'M18 4h4v6h-3v3h-3v3h-3v3h-3v2H7v-2H4v-3H2v-6h4v3h3v1h1v-3h3v-3h3V7h2z',
music:'M8 2h14v16h-2v2h-6v-6h5V7H11v13H9v2H3v-6h5z',
computer:'M2 3h20v13h-8v3h4v3H6v-3h4v-3H2zm3 3v7h14V6zm2 2h3v3H7zm7 0h3v3h-3z',
lock:'M7 2h10v2h2v6h2v12H3V10h2V4h2zm2 3v5h6V5z',
up:'M10 3h4v3h3v3h3v3h3v4h-5v-3h-2v8H8v-8H6v3H1v-4h3V9h3V6h3z',
login:'M1 10h7V6h2v2h2v2h2v4h-2v2h-2v2H8v-4H1zM12 2h10v20H12v-3h7V5h-7z'}
const ICON={ranked:'solo',rematch:'solo',tutorial:'solo',practice:'computer'} // buttons that share one
export const icon=k=>{
 const d=PATHS[ICON[k]??k]
 return d?'<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="'+d+'"/></svg>':''
}

// Runs of one colour become one rectangle, so a drawing is a handful of paths.
function drawing(rows,colors,dx=0,dy=0){
 const paths={}
 rows.forEach((row,y)=>{
  for(const {0:run,index:x} of row.matchAll(/([^.])\1*/g))paths[run[0]]=(paths[run[0]]??'')+'M'+(x+dx)+' '+(y+dy)+'h'+run.length+'v1h-'+run.length+'z'
 })
 return Object.entries(paths).map(([k,d])=>'<path fill="'+colors[k]+'" d="'+d+'"/>').join('')
}
const sheet=(w,h,cls,inside)=>'<svg xmlns="http://www.w3.org/2000/svg" class="px '+cls+'" viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges" aria-hidden="true">'+inside+'</svg>'
export const pixels=(rows,colors,cls='')=>sheet(rows[0].length,rows.length,cls,drawing(rows,colors))
const INK='#20263f'
// One-colour drawings for the menu, the badges and the guide. They take the colour of the text.
const GLYPHS={
 arena:['kk.........kk','kkk.......kkk','.kkk.....kkk.','..kkk...kkk..','...kkk.kkk...','....kkkkk....','.....kkk.....','.k..kkkkk..k.','.kkkkk.kkkkk.','..kkk...kkk..','..kkkk.kkkk..','kkk..k.k..kkk','kk.........kk'],
 agents:['......k......','......k......','..kkkkkkkkk..','.kkkkkkkkkkk.','.k..kkkkk..k.','kk..kkkkk..kk','kk..kkkkk..kk','.kkkkkkkkkkk.','.kkk.....kkk.','.kkkkkkkkkkk.','..kkkkkkkkk..','...kk...kk...','...kk...kk...'],
 leagues:['kkkkkkkkkkk','kkkkkkkkkkk','kkkkk.kkkkk','kkkk...kkkk','kk.......kk','kkk.....kkk','kkkk...kkkk','kkk..k..kkk','.kkkkkkkkk.','..kkkkkkk..','...kkkkk...','....kkk....','.....k.....'],
 leaderboard:['......k......','.....kkk.....','k....kkk....k','kk..kkkkk..kk','kkk.kkkkk.kkk','kkkkkkkkkkkkk','kkkkkkkkkkkkk','kkkkkkkkkkkkk','.kkkkkkkkkkk.','.............','.kkkkkkkkkkk.','.kkkkkkkkkkk.'],
 progress:['.........kkk.','.........kkk.','.........kkk.','.....kkk.kkk.','.....kkk.kkk.','.....kkk.kkk.','.....kkk.kkk.','.kkk.kkk.kkk.','.kkk.kkk.kkk.','.kkk.kkk.kkk.','.kkk.kkk.kkk.','.kkk.kkk.kkk.'],
 guide:['..kkkkkkk..','.kkkkkkkkk.','kkkk...kkkk','kkk.....kkk','kkkkkk..kkk','kkkkk..kkkk','kkkk..kkkkk','kkkk..kkkkk','kkkkkkkkkkk','kkkk..kkkkk','kkkk..kkkkk','.kkkkkkkkk.','..kkkkkkk..'],
 music:['....kkkkkkkkk','....kkkkkkkkk','....kk.....kk','....kk.....kk','....kk.....kk','....kk.....kk','....kk.....kk','....kk.....kk','..kkkk...kkkk','.kkkkk..kkkkk','.kkkkk..kkkkk','..kkk....kkk.'],
 silence:['...kkk.......','...kkkkk.....','...kk.kkk....','...kk..kk....','...kk...k....','...kk........','...kk..kk..kk','...kk...kkkk.','.kkkk....kk..','kkkkk...kkkk.','kkkkk..kk..kk','.kkk.........'],
 sound:['.....k.......','....kk....k..','...kkk.....k.','kkkkkk..k..k.','kkkkkk...k.kk','kkkkkk...k.kk','kkkkkk...k.kk','kkkkkk...k.kk','kkkkkk..k..k.','...kkk.....k.','....kk....k..','.....k.......'],
 mute:['.....k.......','....kk.......','...kkk.......','kkkkkk.kk..kk','kkkkkk..kkkk.','kkkkkk...kk..','kkkkkk...kk..','kkkkkk..kkkk.','kkkkkk.kk..kk','...kkk.......','....kk.......','.....k.......'],
 gear:['.....kk.....','.kk.kkkk.kk.','.kkkkkkkkkk.','..kkkkkkkk..','.kkkk..kkkk.','kkkk....kkkk','kkkk....kkkk','.kkkk..kkkk.','..kkkkkkkk..','.kkkkkkkkkk.','.kk.kkkk.kk.','.....kk.....'],
 flame:['.....k.....','.....kk....','....kkk....','...kkkk.k..','..kkkkk.kk.','.kkkkkkkkk.','.kkkk.kkkkk','kkkk...kkkk','kkk.....kkk','kkk.....kkk','.kkk...kkk.','..kkkkkkk..'],
 moon:['....kkkkk..','..kkkkk....','.kkkkk.....','.kkkk......','kkkkk......','kkkkk......','kkkkk......','.kkkk......','.kkkkk.....','..kkkkk....','....kkkkk..'],
 calendar:['..kk...kk..','..kk...kk..','kkkkkkkkkkk','kkkkkkkkkkk','k.........k','k.kk.kk.kkk','k.........k','k.kk.kk.k.k','k.........k','kkkkkkkkkkk'],
 star:['.....k.....','.....k.....','....kkk....','....kkk....','kkkkkkkkkkk','.kkkkkkkkk.','..kkkkkkk..','..kkkkkkk..','..kkk.kkk..','.kkk...kkk.','.k.......k.'],
 fist:['..kkkkkk...','.kk.kk.kkk.','kkk.kk.kkkk','kkk.kk.kkkk','kkkkkkkkkkk','k.....kkkkk','kkkkkk.kkkk','kkkkkkkkkk.','.kkkkkkkkk.','..kkkkkkk..','...........','..kkkkkkk..'],
 code:['...........','..k......k.','.kk.....kkk','kk.....k.kk','kk....k..kk','.kk..k..kk.','..k.k..kk..','....k......','...........'],
 wave:['..k.k.k....','..k.k.k.k..','..kkkkkkk..','k.kkkkkkk..','kkkkkkkkk..','.kkkkkkkk..','..kkkkkk...','...kkkkk...'],
 swap:['...k.......','..kk.......','.kkkkkkkkk.','kkkkkkkkkk.','.kkkkkkkkk.','..kk...k...','...k...kk..','.kkkkkkkkk.','.kkkkkkkkkk','.kkkkkkkkk.','.......kk..','.......k...'],
 chip:['..k.k.k.k..','.kkkkkkkkk.','kk.......kk','.k.kkkkk.k.','kk.k...k.kk','.k.k...k.k.','kk.kkkkk.kk','.k.......k.','kk.......kk','.kkkkkkkkk.','..k.k.k.k..']
}
export const glyph=(name,cls='')=>pixels(GLYPHS[name],{k:'currentColor'},'glyph '+cls)
// The SwarmBrawl bee. Its gloves are apart from the rest, so the stylesheet can make it box.
const BEE=[
 '.....kk..........kk.....',
 '....kyyk........kyyk....',
 '.....kkk........kkk.....',
 '.......kk......kk.......',
 '......kkkkkkkkkkkk......',
 '....kkllllyyyyyyyykk....',
 '...kllyyyyyyyyyyyyyok...',
 '..kllyyyyyyyyyyyyyyyok..',
 '..klykkyyyyyyyyyykkyok..',
 '..klywkkkyyyyyykkkwyok..',
 '..klywwwkkyyyykkwwwyok..',
 '..klywwkkwkyykwkkwwyok..',
 '..klyywkkkyyyykkkwyyok..',
 '...klyyyyyyyyyyyyyyok...',
 '...kklyykkkkkkkkyyokk...',
 '....kkyykwwkkwwkyykk....',
 '.....kkyykkkkkkyykk.....',
 '......kssssssssssk......',
 '......kyyyyyyyyook......',
 '.......kssssssssk.......',
 '........kyyyyook........',
 '.........kssssk.........',
 '..........kkkk..........']
const GLOVE=['..kkkk..','.krrrrk.','krpprrrk','krprrrrk','krrrrrrk','kRrrrrRk','.kRRRRk.','..kkkk..']
const HIDE={k:'#11162c',l:'#fff3b0',y:'#ffda53',o:'#e2a42b',s:'#2b3462',w:'#ffffff',r:'#f04a43',R:'#b3243a',p:'#ffb3a6'}
export const bee=(cls='')=>sheet(24,23,'bee '+cls,drawing(BEE,HIDE)+'<g class="jab">'+drawing(GLOVE,HIDE,0,13)+'</g><g class="cross">'+drawing(GLOVE,HIDE,16,13)+'</g>')
const COIN=['..kkkkkk..','.kllllllk.','kllyyyyodk','klyykkyyok','klyykkyyok','klyykkyyok','klyykkyyok','klyyyyyyok','.kyoooook.','..kkkkkk..']
const TROPHY=['.kkkkkkkkkk.','kkllyyyyookk','kkllyyyyookk','kkllyyyyookk','.kllyyyyook.','..klyyyyok..','...klyyok...','....kyok....','....kyok....','...kkyykk...','..kllyyook..','..kkkkkkkk..']
// The button that opens the emotes.
export const TALK={colors:HIDE,rows:['......kkkkkk......','....kkllllllkk....','...klllyyyylllk...','..kllyyyyyyyyllk..','.kllkkkkkkkkkkllk.','.klkwwwwwwwwwwklk.','kllkwwkwwwwkwwkllk','kyykwwkwwwwkwwkyyk','kyykwwwwwwwwwwkyyk','kyykwwkkkkkkwwkyyk','kyykwwwkrrkwwwkyyk','kooykwwwkkwwwkyook','.koyykwwkkkkkyyok.','.kooykwkyyyyyyook.','..kookkyyyyyyook..','...kooooyyooook...','....kkooooookk....','......kkkkkk......']}
const SCREEN=['kkkkkkkkkkkk','kggggggggggk','kkkkkkkkkkkk','kkwkkkkkkkkk','kkkwkkkkkkkk','kkkkwkkkkkkk','kkkwkkkkkkkk','kkwkkwwwwkkk','kkkkkkkkkkkk','kkkkkkkkkkkk']
const GOLD={k:INK,l:'#fff3b0',y:'#ffda53',o:'#e2a42b',d:'#e2a42b'}
export const coin=()=>pixels(COIN,GOLD,'coin')
export const tokens=()=>pixels(SCREEN,{k:INK,g:'#8a93ad',w:'#7df7c0'},'tokens')
export const trophy=()=>pixels(TROPHY,GOLD,'trophy')

const SHIELD=['kkkkkkkkkkkkk','klllllllllldk','klaaaaabbbbdk','klaaaaabbbbdk','klaaaaabbbbdk','klaaaaabbbbdk','klaaaaabbbbdk','klaaaaabbbbdk','kdaaaaabbbbdk','.kdaaaabbbdk.','..kdaaabbdk..','...kdaabdk...','....kdddk....','.....kkk.....']
const SIGNS={ // from the third row and the fourth column
 bronze:['.......','...w...','..www..','.ww.ww.','ww...ww'],
 silver:['...w...','..www..','.ww.ww.','ww.w.ww','..www..','.ww.ww.','ww...ww'],
 gold:['.......','...w...','wwwwwww','.wwwww.','..www..','.ww.ww.'],
 platinum:['.......','...w...','..www..','wwwwwww','..www..','...w...'],
 diamond:['.......','.wwwww.','wcwwwcw','.wcwcw.','..wcw..','...w...'],
 champion:['.......','w..w..w','ww.w.ww','wwwwwww','wwwwwww','.ccccc.']
}
export const LEAGUE_COLORS={
 bronze:{l:'#e9b182',a:'#c97f45',b:'#b06a35',d:'#8a4e22'},
 silver:{l:'#eef3fb',a:'#a9b6cd',b:'#93a2bc',d:'#66748f'},
 gold:{l:'#fff3b0',a:'#f7c93e',b:'#e8b02c',d:'#b98216'},
 platinum:{l:'#d3f7ee',a:'#64c9b5',b:'#4bb19d',d:'#2f8676'},
 diamond:{l:'#d6ecff',a:'#5aa9f0',b:'#4392dc',d:'#2a6bb0'},
 champion:{l:'#efd5ff',a:'#a05ae0',b:'#8a45cb',d:'#612a97'}
}
export function shield(league){
 const rows=SHIELD.map((row,y)=>{
  const sign=SIGNS[league][y-2]
  return sign?[...row].map((c,x)=>sign[x-3]&&sign[x-3]!=='.'?sign[x-3]:c).join(''):row
 })
 return pixels(rows,{k:INK,w:'#ffffff',c:LEAGUE_COLORS[league].d,...LEAGUE_COLORS[league]},'shield')
}
const CROWN=['.......kk.......','......kyyk......','.kk...kyyk...kk.','kyyk.kylyyk.kyyk','kylykyylyyykyyyk','kyllyylyyyyyyyyk','.kylyyyrryyyyok.','.kylyyyrryyyyok.','.kyoooooooooook.','.kkkkkkkkkkkkkk.']
export const crown=()=>pixels(CROWN,{k:INK,l:'#fff3b0',y:'#ffda53',o:'#e2a42b',r:'#f04a43'},'crown')

// A badge: a drawing on a cell of the honeycomb. metal: a league, whose colours it takes, or null while it isn't earned.
const CELL_W=21,CELL_H=23
const inCell=(x,y)=>{const near=Math.min(y,CELL_H-1-y);return near>=0&&Math.abs(x-10)<=Math.min(10,1+2*near)}
const CELL=Array.from({length:CELL_H},(_,y)=>Array.from({length:CELL_W},(_,x)=>!inCell(x,y)?'.':![[1,0],[-1,0],[0,1],[0,-1]].every(([dx,dy])=>inCell(x+dx,y+dy))?'k'
 :!inCell(x-2,y-1)?'l':!inCell(x+2,y+1)?'d':'a').join(''))
export function medal(name,metal){
 const sign=GLYPHS[name],colors=metal?{...LEAGUE_COLORS[metal],k:INK}:{l:'#e6e8f0',a:'#d3d6e2',d:'#bcc1d2',k:'#8d94ab'}
 return sheet(CELL_W,CELL_H,'medal',drawing(CELL,colors)+drawing(sign,{k:metal?INK:'#9aa1b7'},Math.floor((CELL_W-sign[0].length)/2),Math.floor((CELL_H-sign.length)/2)))
}
