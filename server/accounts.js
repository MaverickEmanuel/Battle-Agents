// Online accounts: logging in with GitHub, and the session that follows. Only a hash of a session's token is stored.
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto'
import {validName} from '../shared/player.js'
import {id,newUser} from './save.js'

const SESSION=90*864e5,LOGIN=600
const sha=(text,as='hex')=>createHash('sha256').update(text).digest(as)
const secret=()=>randomBytes(32).toString('base64url')
const same=(a,b)=>timingSafeEqual(Buffer.from(sha(a)),Buffer.from(sha(b)))
const cookie=(req,name)=>req.headers.cookie?.split('; ').find(x=>x.startsWith(name+'='))?.slice(name.length+1)||''
const isRoom=code=>/^[0-9a-f]{6}$/i.test(code)
function redirect(res,to){
 res.statusCode=302
 res.setHeader('Location',to)
 res.end()
}

// Who may log in, from a list such as "ada, Grace" or "*" for everyone. Returns a function that says so for a GitHub name,
// and for '*' says whether everyone may.
export function accessList(text=''){
 const names=text.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean),wrong=names.find(x=>x!=='*'&&!/^[a-z0-9-]{1,39}$/.test(x))
 if(!names.length)throw Error('PLAYERS must say who can log in: GitHub names separated by commas, or * for everyone.')
 if(wrong)throw Error('PLAYERS has "'+wrong+'", which is not a GitHub name. Separate the names with commas, or use * for everyone.')
 return login=>names.includes('*')||names.includes(login.toLowerCase())
}

export function createAccounts({store,url,github,allows,log}){
 const callback=url+'/login/callback',secure=url.startsWith('https:')?'; Secure':''
 const sessionCookie=(token,age)=>'session='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+secure
 // Lax, because the browser has to send it when GitHub sends the player back.
 const loginCookie=(value,age)=>'login='+value+'; HttpOnly; SameSite=Lax; Path=/login; Max-Age='+age+secure
 // Anyone can take a GitHub name that someone else gave up. On a list, a name belongs to whoever used it here first.
 const mayPlay=({login,github})=>allows('*')||allows(login)&&store.ownerOf(login)===github
 store.keepSessions(mayPlay)
 const sessionOf=req=>sha(cookie(req,'session'))
 const ask=(address,options)=>fetch(address,{...options,redirect:'error',signal:AbortSignal.timeout(github.timeout??10000)}).then(r=>r.json())
 // The person GitHub says this is, or null. What went wrong is logged without the answer: it can hold a token.
 async function identify(code,verifier){
  let step='code'
  try{
   const {access_token,error}=await ask(github.url+'/login/oauth/access_token',{
    method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},
    body:JSON.stringify({client_id:github.clientId,client_secret:github.clientSecret,code,redirect_uri:callback,code_verifier:verifier})
   })
   if(access_token){
    step='user'
    const user=await ask(github.apiUrl+'/user',{headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+access_token,'User-Agent':'swarmbrawl'}})
    if(Number.isSafeInteger(user.id)&&typeof user.login==='string')return user
   }
   log.error('GitHub login failed at '+step+': '+(/^\w+$/.test(error??'')?error:'unexpected answer'))
  }catch(e){log.error('GitHub login failed at '+step+': '+(e.cause?.code??e.name))}
  return null
 }
 function freeName(login){
  const cut=login.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,16),base=validName(cut)?cut:'Player'
  let name=base
  for(let n=2;store.nameTaken(name);n++)name=base.slice(0,16-String(n).length)+n
  return name
 }
 function welcome({id:github,login}){
  if(!allows(login))return false
  store.claimLogin(login,github)
  const ok=mayPlay({login,github})
  if(!ok)log.error('GitHub login refused: '+login+' is on the list, but is another GitHub account than before')
  return ok
 }
 function playerFor(user){
  const known=store.byGithub(user.id)
  if(known){
   store.setLogin(known,user.login)
   return known
  }
  const key=id()
  store.addPlayer(key,{...newUser(key),name:freeName(user.login),named:false},user)
  return key
 }
 return {
  sessionOf,mayPlay,
  playerOf:req=>store.playerIn(sessionOf(req))??null,
  login(res,room){
   const state=secret(),verifier=secret()
   res.setHeader('Set-Cookie',loginCookie([state,verifier,isRoom(room)?room.toUpperCase():''].join('.'),LOGIN))
   redirect(res,github.url+'/login/oauth/authorize?'+new URLSearchParams({client_id:github.clientId,redirect_uri:callback,state,code_challenge:sha(verifier,'base64url'),code_challenge_method:'S256'}))
  },
  async finish(req,res,query){
   const [state,verifier,room]=cookie(req,'login').split('.'),code=query.get('code')
   const user=state&&verifier&&code&&same(query.get('state')??'',state)?await identify(code,verifier):null
   const cookies=[loginCookie('',0)],refused=user&&!welcome(user),key=user&&!refused?playerFor(user):null
   if(key){
    const token=secret()
    store.addSession(sha(token),key,Date.now()+SESSION)
    cookies.push(sessionCookie(token,SESSION/1000))
   }
   res.setHeader('Set-Cookie',cookies)
   redirect(res,refused?'/?login=closed#arena':user?(room?'/?room='+room:'/')+'#arena':'/?login=failed'+(room?'&room='+room:'')+'#arena')
   return key
  },
  logout(req,res){
   store.dropSession(sessionOf(req))
   res.setHeader('Set-Cookie',sessionCookie('',0))
  }
 }
}
