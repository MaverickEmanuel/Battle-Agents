// What the page says where the ways to play differ. Every state names one of them as its `mode`:
// practice (the offline build), local (a game on someone's own computer), and visitor and online (a public game,
// before and after logging in).
import {btn} from './ui.js'

const counted=since=>'<p><b>What is counted:</b> prompts, tokens (cache reads included) and the days you used each tool, from when '+since+'. Prompt text is never saved or sent.</p>'
const command=({me},origin)=>'<p><code>node server/track.js '+origin+' '+me.tracker+'</code></p>'
const SENT='your prompt counts, token counts and the days you used each tool. After the first run, it also catches up on what you did while it was closed. Keep this pairing key private.</p>'
const hosted={rival:'the CPU, or another player online',note:'',points:'Solo +10 · Online +30 · All players'}
export const WORDS={
 practice:{
  rival:'the CPU',note:'Solo practice · All 18 agents unlocked',
  progress:()=>'<p class="note">Solo practice doesn\'t track anything, and all 18 agents are unlocked. Start the game with Play.command to earn them.</p>'
 },
 local:{
  rival:'the CPU, or a friend on the same Wi-Fi',note:'',points:'Solo +10 · Wi-Fi +30 · This host',room:'Same Wi-Fi · Room',share:'Share on Wi-Fi',
  lost:s=>'Reconnecting… Check that the game is still running on '+(s.local?'this':'the host’s')+' computer.',
  progress:(s,origin)=>'<div class="note">'+counted('this version first ran')+(s.local?'<p>Tracking runs with the game, and catches up on what you did while it was closed.</p>'
   :'<p>To count your own tools, run this in your own Battle Agents folder:</p>'+command(s,origin)+'<p>It sends the host '+SENT)+'</div>'
 },
 visitor:{
  ...hosted,
  progress:()=>'<div class="note"><p>Nothing is saved while you are logged out. Log in to keep your progress, and to unlock the other 15 agents with the work you do in Claude Code, Codex and Antigravity.</p>'+btn('login','Log in with GitHub','gold')+'</div>'
 },
 online:{
  ...hosted,room:'Private room',share:'Share this link',
  lost:()=>'Reconnecting…',
  progress:(s,origin)=>'<div class="note">'+counted('you first run the tracker')+'<p>To count your own tools you need <a href="https://github.com/MaverickEmanuel/Battle-Agents">a copy of the game’s folder</a> and Node 22.13 or newer. Run this in that folder:</p>'
   +command(s,origin)+'<p>It sends the game '+SENT+'</div>'
 }
}
