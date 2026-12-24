// Small drawings in code. The one-colour icons are paths and take the colour of the text. The pixel ones are rows of
// letters: each letter is a colour of its palette, and a dot is see-through.
const PATHS={
board:'M3 2h18v8h-3v3h-4v4h4v4H6v-4h4v-4H6v-3H3zM5 4v4h2V4zm12 0v4h2V4z',
solo:'M2 2h5l10 11 3-3 2 2-4 4 4 4-2 2-4-4-4 4-2-2 3-3L2 7z',
friend:'M4 2h6v6H4zm10 0h6v6h-6zM2 10h9v12H8v-5H5v5H2zm11 0h9v12h-3v-5h-3v5h-3z',
sound:'M1 9h5l7-6v18l-7-6H1zm15-2h3v10h-3zm5-3h2v16h-2z',
tick:'M18 4h4v6h-3v3h-3v3h-3v3h-3v2H7v-2H4v-3H2v-6h4v3h3v1h1v-3h3v-3h3V7h2z',
computer:'M2 3h20v13h-8v3h4v3H6v-3h4v-3H2zm3 3v7h14V6zm2 2h3v3H7zm7 0h3v3h-3z',
lock:'M7 2h10v2h2v6h2v12H3V10h2V4h2zm2 3v5h6V5z',
up:'M10 3h4v3h3v3h3v3h3v4h-5v-3h-2v8H8v-8H6v3H1v-4h3V9h3V6h3z'}
const ICON={ranked:'solo',rematch:'solo',tutorial:'solo',practice:'computer'} // buttons that share one
export const icon=k=>{
 const d=PATHS[ICON[k]??k]
 return d?'<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="'+d+'"/></svg>':''
}

// Runs of one colour become one rectangle, so a drawing is a handful of paths.
export function pixels(rows,colors,cls=''){
 const paths={}
 rows.forEach((row,y)=>{
  for(const {0:run,index:x} of row.matchAll(/([^.])\1*/g))paths[run[0]]=(paths[run[0]]??'')+'M'+x+' '+y+'h'+run.length+'v1h-'+run.length+'z'
 })
 return '<svg class="px '+cls+'" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges" aria-hidden="true">'
  +Object.entries(paths).map(([k,d])=>'<path fill="'+colors[k]+'" d="'+d+'"/>').join('')+'</svg>'
}
const INK='#20263f'
const COIN=['..kkkkkk..','.kllllllk.','kllyyyyodk','klyykkyyok','klyykkyyok','klyykkyyok','klyykkyyok','klyyyyyyok','.kyoooook.','..kkkkkk..']
const TROPHY=['.kkkkkkkkkk.','kkllyyyyookk','kkllyyyyookk','kkllyyyyookk','.kllyyyyook.','..klyyyyok..','...klyyok...','....kyok....','....kyok....','...kkyykk...','..kllyyook..','..kkkkkkkk..']
const SCREEN=['kkkkkkkkkkkk','kggggggggggk','kkkkkkkkkkkk','kkwkkkkkkkkk','kkkwkkkkkkkk','kkkkwkkkkkkk','kkkwkkkkkkkk','kkwkkwwwwkkk','kkkkkkkkkkkk','kkkkkkkkkkkk']
const GOLD={k:INK,l:'#fff3b0',y:'#ffda53',o:'#e2a42b',d:'#e2a42b'}
export const coin=()=>pixels(COIN,GOLD,'coin')
export const tokens=()=>pixels(SCREEN,{k:INK,g:'#8a93ad',w:'#7df7c0'},'tokens')
export const trophy=()=>pixels(TROPHY,GOLD,'trophy')

// The leagues' shields: one outline, in the league's colours, with its own sign on it.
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
