// The Connect page: what to paste so a coding tool's work counts, and whether it has arrived.
import {FAMILIES} from '../shared/agents.js'
import {DAY} from '../shared/days.js'
import {HARNESSES,TOOLS} from '../shared/harnesses.js'
import {ago,btn,esc,plural,write} from './ui.js'
import {silent} from './goals.js'
import {WORDS} from './words.js'

const FROM='MaverickEmanuel/Battle-Agents',PLUGIN='swarmbrawl'
const open=name=>({text:'Open a terminal on the computer where you use '+name+'. On Windows, use PowerShell.'})
// Every line a player pastes, as in plugin/README.md. paste: the step with the line. next: what is still to do once this
// computer is connected. atOnce: the line itself says hello, so the page need not wait for a reply. remove: takes it all back.
export const SETUP={
 claude:{remove:'claude plugin uninstall '+PLUGIN,atOnce:false,next:'The next reply counts.',steps:[
  open('Claude Code'),
  {text:'Paste this line and press Enter.',paste:(game,key)=>'claude plugin install '+PLUGIN+' --marketplace '+FROM+' --config key='+key+' --config game='+game},
  {text:'Restart Claude Code everywhere it is open, then send it a message.'}]},
 codex:{remove:'codex plugin remove '+PLUGIN+'@'+PLUGIN,atOnce:true,next:'Now do step 3. Codex counts nothing before that.',steps:[
  open('Codex'),
  {text:'Paste this line and press Enter.',paste:(game,key)=>'codex plugin marketplace add '+FROM+'; codex plugin add '+PLUGIN+'@'+PLUGIN+'; node "$HOME/.codex/.tmp/marketplaces/'+PLUGIN+'/plugin/bin/connect.js" '+game+' '+key},
  {text:'Restart Codex everywhere it is open. Then type <code>/hooks</code> and allow the two SwarmBrawl hooks. If Codex stops counting after an update, do this again.'}]},
 antigravity:{remove:'agy plugin uninstall '+PLUGIN,atOnce:true,next:'The next reply counts.',steps:[
  open('Antigravity'),
  {text:'Paste this line and press Enter.',paste:(game,key)=>'agy plugin install https://github.com/'+FROM+'/tree/main/plugin; node "$HOME/.gemini/config/plugins/'+PLUGIN+'/bin/connect.js" '+game+' '+key},
  {text:'Restart Antigravity everywhere it is open.'}]}
}
export const WATCH=(game,key)=>'node plugin/bin/watch.js '+game+' '+key
export const pasteOf=which=>which==='watch'?WATCH:SETUP[which].steps.find(s=>s.paste).paste

const DOTS='••••••••',PATIENCE=60000
export const target=({mode,me},origin)=>({game:origin,key:mode==='visitor'?null:me.tracker})
export const forFriend=({url})=>url+'/#connect'
export function commandHtml(paste,{game,key},shown){
 // One span a word, so a line only breaks between words and never inside --config.
 return esc(paste(game,'\n')).split(' ').map(word=>'<span>'+word+'</span>').join(' ').replace('\n','<span class="key">'+(key==null?'your-key':shown?esc(key):DOTS)+'</span>')
}
// What the line under the steps says: {done, text, more, todo}. done: a computer has said hello with this key.
// todo: something is still to do, and then leaving isn't the main thing on the page. waited: how long nothing has come, in ms.
export function arrival(me,tool,now,waited=0){
 const {name}=HARNESSES[tool],{atOnce,next}=SETUP[tool],all=Object.values(me.computers),last=Math.max(0,...all.map(c=>c.at))
 // batch: it has reported work, not only said hello. Beside one that works, one that said no more for a day has been given up.
 const idle=all.filter(c=>!c.batch),waiting=(idle.length<all.length?idle.filter(c=>now-c.at<DAY):all).length
 if(last&&!waiting){
  const quiet=silent(me,now)
  return {done:true,text:plural(all.length,'computer')+' connected.',more:'Last seen '+ago(last,now)+'. '+(quiet?'Coded since then? Do step 3 again.':'Paste the line on another one, and this becomes '+(all.length+1)+'.'),todo:quiet}
 }
 if(last)return {done:true,text:all.length>1?all.length+' computers connected.':'Connected.',more:(all.length>1?(waiting>1?waiting+' of them have':'One of them has')+' counted nothing yet. ':'')+next,todo:true}
 if(waited>=PATIENCE)return {done:false,text:'Still nothing?',more:'Copy the line again with the Copy button. Restart '+name+'. Check that <code>node --version</code> says 22 or more.'}
 return {done:false,text:'Waiting for your computer…',more:atOnce?'This changes by itself once you have pasted the line.':'This changes by itself, a moment after '+name+' has answered your message.'}
}
export function createConnectPage(root,{copy,toast}){
 // since: when the player opened this page, or last copied a line.
 let state=null,tool=TOOLS[0],shown=false,since=null
 // Someone who selects the line and copies it must get the key too, not the dots in its place.
 root.addEventListener('copy',e=>{
  const text=getSelection().toString()
  if(!text.includes(DOTS))return
  e.clipboardData.setData('text/plain',text.replaceAll(DOTS,state.me.tracker))
  e.preventDefault()
 })
 function render(next){
  state=next
  if(root.hidden)return
  const {me,mode,local}=state,title='<h1 class="title">Connect your coding tool</h1>'
  if(mode==='practice')return write(root,title+'<div class="note">'+WORDS.practice.connect+'</div>')
  if(local)return write(root,title+'<div class="note"><p><b>This computer counts by itself while the game runs.</b> You don’t need to install anything.</p><p>Does a friend play with you over Wi-Fi? Their work counts too, once they have opened this page on their own computer and followed the steps there.</p><div class="command"><code>'+esc(forFriend(state))+'</code><div><button data-do="copycommand:friend">Copy</button></div></div></div>')
  const to=target(state,location.origin),{done,text,more,todo}=arrival(me,tool,Date.now(),since&&Date.now()-since),mine=to.key!=null,visitor=mode==='visitor'
  const line=(which,gold='')=>'<div class="command"><code>'+commandHtml(pasteOf(which),to,shown)+'</code><div>'+(mine?'<button data-do="showkey">'+(shown?'Hide key':'Show key')+'</button>':'')+'<button class="'+gold+'" data-do="copycommand:'+which+'"'+(visitor?' disabled':'')+'>Copy</button></div></div>'
  write(root,title+'<div class="note on-phone"><p>Open <b>'+esc(location.host)+'</b> on the computer where you code, and paste the line there.</p></div><p class="lead"><b>Paste one line, for the tool you use most.</b> It counts your work in Claude Code, Codex and Antigravity. That work unlocks agents and pays coins.</p>'
   +(visitor?'<div class="note first"><p><b>Log in first.</b> The line has a key in it that belongs to your account.</p>'+btn('login','Log in with GitHub','gold')+'</div>':'')
   +'<div class="tabs" role="group" aria-label="Coding tool">'+TOOLS.map(t=>'<a class="tab" href="#connect/'+t+'"'+(t===tool?' aria-current="true"':'')+' style="--tint:'+(FAMILIES[HARNESSES[t].family]?.tint??'#fffef4')+'">'+HARNESSES[t].name+'</a>').join('')+'</div>'
   +'<section class="setup"><ol>'+SETUP[tool].steps.map(s=>'<li><p>'+s.text+'</p>'+(s.paste?line(tool,mine&&!done?'gold':''):'')+'</li>').join('')+'</ol>'
   +(visitor?'':'<div class="arrival'+(done?' done':'')+'" role="status"><i></i><p><b>'+text+'</b> '+more+'</p>'+(done?'<a class="button'+(todo?'':' gold')+'" href="#arena">Back to the arena</a>':'')+'</div>')
   +'</section>'
   +'<div class="halves"><div class="note"><h3>Good to know</h3><ul><li><b>What it does:</b> it runs for a moment when a session starts and after each reply, and counts from your tools’ logs. To remove it, run <code>'+SETUP[tool].remove+'</code>.</li><li><b>One tool is enough.</b> The plugin counts all three each time it runs, and nothing counts twice.</li><li><b>Counting starts now.</b> What you did before doesn’t count.</li><li><b>More computers?</b> Paste the same line on each. The game adds them together.</li><li><b>You need <a href="https://nodejs.org">Node 22</a> or newer.</b> Claude Code must be 2.1.275 or newer. <code>node --version</code> and <code>claude --version</code> tell you.</li></ul></div>'
   +'<div class="note"><h3>What is sent</h3><ul><li><b>Counts:</b> how many prompts and new tokens, in which tool, on which day, and whether it was between midnight and 4 am.</li><li><b>Your computer:</b> whether it is a Mac, Linux or Windows, and a random code for it.</li><li><b>The conversation:</b> a scrambled code, so that nothing counts twice.</li><li><b>Never sent:</b> your prompts, the replies, file names or your computer’s name.</li><li><b>Your key</b> only lets a computer add to your counts. If someone else gets it, press <a href="#progress">Disconnect all</a> on the Progress page.</li></ul></div></div>'
   +(visitor?'':'<details class="note"'+(root.querySelector('details')?.open?' open':'')+'><summary>Without a plugin</summary><p>Keep this running in a copy of <a href="https://github.com/'+FROM+'">the repository</a> while you work. It counts the same things.</p>'+line('watch')+'</details>'))
 }
 async function copyCommand(which){
  const {game,key}=target(state,location.origin),friend=which==='friend'
  since=Date.now()
  if(await copy(friend?forFriend(state):pasteOf(which)(game,key)))return toast(friend?'Copied. Send it to your friend.':'Copied. Paste it in your terminal.')
  shown=true;render(state)
  toast('Copying didn’t work here. Select the line and copy it yourself.',{ms:6000})
 }
 return {
  render,copyCommand,
  start(id){if(TOOLS.includes(id)&&id!==tool)tool=id;since??=Date.now();render(state)},
  stop(){shown=false;since=null},
  toggleKey(){shown=!shown;render(state)}
 }
}
