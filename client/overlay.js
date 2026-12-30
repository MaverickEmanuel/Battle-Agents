// What lies over the page: the dialog and the short messages. Also keeps the keyboard's place while the page is redrawn.
const $=s=>document.querySelector(s),dialog=$('dialog')
let timer,until=0,opener=null
// A popover, so it also shows on top of an open dialog. Older browsers, such as Safari 16, have none. There it is on the page
// for as long as it says something.
// wait: let the message that is on the screen finish first.
export function toast(msg,{stay=false,ms=3200,wait=false}={}){
 if(wait&&until>Date.now())return setTimeout(toast,until-Date.now(),msg,{stay,ms,wait})
 const el=$('output'),able='showPopover' in el,open=()=>able?el.matches(':popover-open'):!!el.textContent
 const hide=()=>{if(open())able?el.hidePopover():el.textContent=''}
 clearTimeout(timer)
 if(stay&&open()&&el.textContent===msg)return
 hide()
 el.textContent=msg
 if(able)el.showPopover()
 until=stay?0:Date.now()+ms
 if(!stay)timer=setTimeout(hide,ms)
}
export function modal(title,html){
 if(!dialog.open)opener=placeOf(document.activeElement)
 $('#content').innerHTML='<h3 id="dialog-title">'+title+'</h3>'+html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('#content input:not([readonly]),#content .gold')?.focus({preventScroll:true})
}
// Redrawing replaces buttons, and takes the keyboard's place with them. This gives it back, or moves it to the agents if
// one has to be chosen.
// after: how many buttons like it come later on the page, as an agent can be in its family's row and in the list.
export function placeOf(el){
 const find=el?.id?'#'+el.id:el?.dataset?.do?'[data-do="'+el.dataset.do+'"]':el?.matches?.('a[href]')?'a[href="'+el.getAttribute('href')+'"]':el?.matches?.('summary')?'summary':null
 return find&&{find,after:[...document.querySelectorAll(find)].reverse().indexOf(el)}
}
export function refocus(place){
 const at=document.activeElement
 if(!place||dialog.open||at!==document.body&&!at.disabled&&at.offsetParent)return
 const all=[...document.querySelectorAll(place.find)].reverse(),same=[all[place.after],...all].find(el=>el&&!el.disabled&&el.offsetParent)
 ;(same||$('#picker button:not(:disabled)')||$('.suggested'))?.focus({preventScroll:true})
}
// Pages opened over plain http, as on a home network, have no navigator.clipboard.
export async function copy(text){
 try{await navigator.clipboard.writeText(text);return true}catch{/* the old way below */}
 const box=Object.assign(document.createElement('textarea'),{value:text})
 ;(dialog.open?dialog:document.body).append(box)
 box.select()
 const done=document.execCommand('copy')
 box.remove()
 return done
}
export function onClose(fn){dialog.addEventListener('close',()=>{refocus(opener);fn()})}
export {dialog}
