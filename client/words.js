// What the page says where the ways to play differ. Every state names one of them as its `mode`:
// practice (the offline build), local (a game on someone's own computer), and visitor and online (a public game,
// before and after logging in).
const START={href:'#arena',label:'Play'}
const FULL='To play for trophies and unlock agents, start the full game with Play.command.'
// What a new player does first and third, on the landing page. The other steps are the same everywhere.
const ONLINE=[
 {title:'Log in with GitHub',text:'We only see your public GitHub name. No email, no code, no repositories.'},
 {title:'Connect your coding tool',text:'Paste one line in your terminal, for the tool you use most. From then on, your work in Claude Code, Codex and Antigravity counts.'}
]
const HOME=[
 {title:'Choose your name',text:'There is no account. Everything is kept on the computer that runs the game.'},
 {title:'Use your coding tools',text:'Your work in Claude Code, Codex and Antigravity counts by itself while the game runs. A friend who joins over Wi-Fi pastes one line.'}
]
export const PAGES={arena:'Arena',agents:'Agents',leagues:'Leagues',leaderboard:'Leaderboard',progress:'Progress'}
export const pageName=page=>({...PAGES,connect:'Connect',guide:'How to play'})[page]??''
export const tabTitle=(page,turn)=>[turn&&'Your turn',pageName(page),'SwarmBrawl'].filter(Boolean).join(' · ')
export const isPlayer=mode=>mode==='online'||mode==='local' // someone whose progress is kept
export const WORDS={
 practice:{
  title:'Solo practice',note:'Solo practice. All 18 agents are here.',main:START,how:'How the full game works',join:HOME,
  strip:'<b>Solo practice.</b> All 18 agents are here, and nothing is saved.',
  after:'This is practice, so nothing is saved.',
  leagues:'Solo practice has no trophies. This is the road in the full game.',
  progress:'<p>Solo practice counts nothing, and all 18 agents are here. '+FULL+'</p>',
  connect:'<p>There is nothing to connect in solo practice. '+FULL+'</p>'
 },
 local:{
  title:'Arena',note:'',main:START,how:'How to play',join:HOME,
  room:'Same Wi-Fi. Room',share:'Share on Wi-Fi',
  lost:s=>'Reconnecting… Check that the game is still running on '+(s.local?'this':'the host’s')+' computer.',
  leagues:'Win ranked fights to climb. You can’t fall out of a league you have reached.',
  board:'The best players on this game’s Wi-Fi. Only ranked fights count.'
 },
 visitor:{
  title:'Arena',note:'',main:{act:'try',label:'Play now'},how:'How to play',join:ONLINE,second:{href:'/login',label:'Log in with GitHub'},
  closed:'Logging in is only for invited testers for now. Anyone can play against the computer.',
  strip:'<b>You are playing without an account.</b> Nothing is saved.',
  after:'With an account, a ranked win brings trophies and coins.',
  leagues:'Log in to climb this road. You can’t fall out of a league you have reached.',
  board:'The best players in the game. Log in and win a ranked fight to join them.',
  progress:'<p>Log in to unlock the other 15 agents with the work you do in Claude Code, Codex and Antigravity.</p>'
 },
 online:{
  title:'Arena',note:'',main:START,how:'How to play',join:ONLINE,
  room:'Private room',share:'Share this link',
  lost:()=>'Reconnecting…',
  leagues:'Win ranked fights to climb. You can’t fall out of a league you have reached.',
  board:'The best players in the game. Only ranked fights count.'
 }
}
