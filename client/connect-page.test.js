import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {TOOLS} from '../shared/harnesses.js'
import {newPlayer} from '../shared/player.js'
import {arrival,commandHtml,forFriend,pasteOf,SETUP,target,WATCH} from './connect-page.js'

const KEY='0123456789abcdef0123456789abcdef',SITE='https://play.test'
const me=(more={})=>({...newPlayer(),tracker:KEY,...more})
const plain=html=>html.replace(/<[^>]+>/g,'').replaceAll('&#34;','"')

test('the lines are the ones the plugin documents',()=>{
 const readme=readFileSync(new URL('../plugin/README.md',import.meta.url),'utf8').split('\n')
 for(const paste of [...TOOLS.map(pasteOf),WATCH])assert.ok(readme.includes(paste('ADDRESS','KEY')),paste('ADDRESS','KEY'))
 for(const {remove} of Object.values(SETUP))assert.ok(readme.includes(remove),remove)
})
test('a line names the game and this player, and hides the key until asked',()=>{
 const to=target({mode:'online',me:me()},SITE),line=shown=>plain(commandHtml(pasteOf('claude'),to,shown))
 assert.equal(line(true),'claude plugin install swarmbrawl --marketplace MaverickEmanuel/Battle-Agents --config key='+KEY+' --config game=https://play.test')
 assert.equal(line(false),'claude plugin install swarmbrawl --marketplace MaverickEmanuel/Battle-Agents --config key=•••••••• --config game=https://play.test')
})
test('whose key a line has',()=>{
 const visitor=target({mode:'visitor',me:me()},SITE)
 assert.deepEqual(visitor,{game:SITE,key:null})
 assert.match(plain(commandHtml(pasteOf('claude'),visitor,true)),/key=your-key --config game=https:\/\/play\.test$/)
 assert.deepEqual(target({mode:'local',local:false,me:me()},'http://192.168.0.7:4321'),{game:'http://192.168.0.7:4321',key:KEY})
 assert.equal(forFriend({url:'http://192.168.0.7:4321'}),'http://192.168.0.7:4321/#connect')
})
test('the line under the steps says what has arrived and what is left to do',()=>{
 const now=Date.now(),said=(player,tool)=>{const {done,text,more}=arrival(player,tool,now);return [done,text,more]}
 const computers={a:{os:'darwin',at:now-3*6e4}},used={a:{...computers.a,batch:'x'}},counted=me({computers:used})
 assert.deepEqual(said(me(),'claude'),[false,'Waiting for your computer…','This changes by itself, a moment after Claude Code has answered your message.'])
 assert.deepEqual(said(me(),'codex'),[false,'Waiting for your computer…','This changes by itself once you have pasted the line.'])
 assert.deepEqual(said(me({computers}),'codex'),[true,'Connected.','Now do step 3. Codex counts nothing before that.'])
 assert.deepEqual(said(me({computers}),'antigravity'),[true,'Connected.','The next reply counts.'])
 assert.deepEqual(said(counted,'codex'),[true,'1 computer connected.','Last seen 3 minutes ago. Paste the line on another one, and this becomes 2.'])
 const second=me({computers:{...used,b:{os:'darwin',at:now}}})
 assert.deepEqual(said(second,'claude'),[true,'2 computers connected.','One of them has counted nothing yet. The next reply counts.'])
 assert.equal(said(me({computers:{...second.computers,a:{...used.a,at:now+1}}}),'claude')[2],'One of them has counted nothing yet. The next reply counts.','also while another one works')
 assert.equal(said(me({computers:{...used,b:{os:'darwin',at:now-864e5}}}),'claude')[1],'2 computers connected.')
 assert.deepEqual(said(me({computers:{b:{os:'darwin',at:now-30*36e5}}}),'codex'),[true,'Connected.','Now do step 3. Codex counts nothing before that.'],'the only one, however long ago')
 const quiet=me({computers:{a:{...used.a,at:now-3*864e5}}})
 assert.deepEqual(said(quiet,'codex'),[true,'1 computer connected.','Last seen 3 days ago. Coded since then? Do step 3 again.'])
 assert.deepEqual([counted,second,quiet].map(m=>arrival(m,'codex',now).todo),[false,true,true],'leaving is the main thing only when nothing is left to do')
 assert.equal(said({...counted,computers:{}},'claude')[0],false,'a new key disconnects every computer')
})
test('after a minute without a word, it says what to try',()=>{
 const now=Date.now(),said=(ms,player=me())=>{const {text,more}=arrival(player,'claude',now,ms);return text+' '+plain(more)}
 assert.equal(said(59000),'Waiting for your computer… This changes by itself, a moment after Claude Code has answered your message.')
 assert.equal(said(60000),'Still nothing? Copy the line again with the Copy button. Restart Claude Code. Check that node --version says 22 or more.')
 assert.match(said(60000,me({computers:{a:{os:'darwin',at:now}}})),/^Connected\./)
})
