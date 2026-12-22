// Every sound effect except the elements' attacks, drawn in code. Heard in the Sound Lab (npm run build:sound).
import {mixer} from './synth.js'
const T='tri'
// name, seconds, loudness, draw. tune: waits for the tune before it, and turns the music down while it plays.
export const EFFECTS={
 raise:{name:'Shield goes up',seconds:.75,loud:.08,draw(m){
  m.osc(0,.5,82,{to:165,w:'saw',v:.16,a:.12,hold:.4})
  m.osc(0,.55,164,{to:330,w:T,v:.4,a:.1,hold:.4,trem:.5,rate:22})
  m.air(0,.42,300,{to:3200,v:.22,q:2,a:.25})
  m.thump(.36,.22,190,{to:80,v:.5})
  m.bell(.36,.38,'E5',{ratio:1.5,idx:1.4,v:.3})
 }},
 block:{name:'Shield blocks',seconds:.8,loud:.12,draw(m){
  m.thump(0,.2,260,{to:70,v:.7})
  m.air(0,.05,3500,{v:.6,q:.8})
  for(const [f,v,p] of [[311,.34,0],[587,.2,-.5],[843,.16,.5],[1327,.1,-.3]])m.bell(0,.75,f,{ratio:1.414,idx:1.7,v,pan:p})
 }},
 counter:{name:'Shield hits back',seconds:.55,loud:.125,draw(m){
  m.air(0,.13,500,{to:4200,v:.5,q:1.5,a:.12,hold:.95})
  m.thump(.13,.3,230,{to:48,v:.9})
  m.air(.13,.12,1600,{to:300,v:.7,q:.8})
  m.bell(.13,.36,415,{ratio:1.414,idx:1.2,v:.22})
 }},
 heal:{name:'Shield heals',seconds:.5,loud:.055,draw(m){
  m.run(0,['G5','C6','E6'],.085,(t,f,i)=>{m.osc(t,.22,f,{w:T,v:.4,pan:(i-1)*.4});m.osc(t,.09,f,{duty:.125,v:.08})})
 }},
 forkReady:{name:'Fork is ready',seconds:.6,loud:.06,draw(m){
  m.osc(0,.12,'A5',{duty:.25,v:.25})
  m.osc(.11,.3,'E6',{duty:.25,v:.19,pan:-.8})
  m.osc(.15,.3,'C#6',{duty:.25,v:.19,pan:.8})
 }},
 fork:{name:'Ghost appears',seconds:.6,loud:.09,draw(m){
  m.osc(0,.12,'A4',{duty:.25,v:.3,hold:.8})
  m.osc(.12,.32,'A4',{to:'E5',duty:.25,v:.22,pan:-.9,hold:.4,curve:.4})
  m.osc(.12,.32,'A4',{to:'A5',duty:.125,v:.25,pan:.9,hold:.4,curve:.4})
  m.chip(.12,.1,6000,{to:11000,v:.12})
  m.osc(.34,.22,'A6',{w:T,v:.22,vib:.02,rate:16})
 }},
 swap:{name:'Switch agent',seconds:.7,loud:.1,draw(m){
  m.air(0,.17,900,{to:3600,v:.55,q:2,a:.08,pan:-.7})
  m.air(.15,.21,3400,{to:500,v:.55,q:2,a:.08,pan:.6})
  m.thump(.36,.25,170,{to:55,v:.95})
  m.air(.36,.08,800,{to:250,v:.5,type:'lp'})
  m.bell(.37,.28,'A5',{ratio:2,idx:.8,v:.14})
 }},
 charge:{name:'Power winds up',seconds:.5,loud:.1,draw(m){
  m.osc(0,.48,45,{to:110,w:'saw',v:.4,a:.4,hold:.93})
  m.osc(0,.48,90,{to:440,w:T,v:.35,a:.42,hold:.93,trem:.6,rate:26})
  m.air(0,.48,200,{to:2600,v:.4,q:1.8,a:.45,hold:.95})
 }},
 hit:{name:'Quick attack lands',seconds:.2,loud:.105,draw(m){
  m.osc(0,.1,320,{to:90,w:T,v:.8})
  m.chip(0,.09,5200,{to:1500,v:.3,steps:4})
 }},
 heavy:{name:'Power move lands',seconds:.6,loud:.16,draw(m){
  m.osc(0,.3,260,{to:34,w:T,v:1})
  m.chip(0,.42,6500,{to:500,v:.42,steps:9})
  m.osc(0,.13,190,{to:55,duty:.5,v:.26})
  m.chip(.11,.24,1800,{to:350,v:.24,pan:.5})
 }},
 strong:{name:'Strong element',seconds:.4,loud:.075,draw(m){
  m.run(.04,['E5','B5','E6','G#6'],.05,(t,f,i)=>m.osc(t,i===3?.2:.07,f,{duty:.25,v:.25}))
 }},
 weak:{name:'Weak element',seconds:.2,loud:.065,draw(m){
  m.osc(0,.07,190,{to:150,duty:.5,v:.3})
  m.osc(.07,.1,140,{to:105,duty:.5,v:.24})
 }},
 ko:{name:'Knockout',seconds:1,loud:.12,tune:true,draw(m){
  m.osc(0,.55,1245,{to:78,duty:.25,v:.28,hold:.7,vib:.035,rate:19})
  m.chip(.54,.3,3200,{to:260,v:.4,steps:7})
  m.osc(.54,.22,140,{to:36,w:T,v:.9})
 }},
 joined:{name:'Someone joins',seconds:.7,loud:.07,tune:true,draw(m){
  m.run(0,['G5','G5','D6'],.1,(t,f,i)=>{m.osc(t,i===2?.36:.075,f,{duty:.25,v:.24,vib:i===2?.008:0,late:.1});m.osc(t,i===2?.36:.075,i===2?'B5':'D5',{duty:.125,v:.14,pan:.5})})
 }},
 start:{name:'Duel starts',seconds:1.05,loud:.09,tune:true,draw(m){
  m.run(0,['D5','D5','D5'],.15,(t,f)=>{m.osc(t,.09,f,{duty:.25,v:.24});m.osc(t,.09,'D3',{w:T,v:.45});m.chip(t,.03,9000,{v:.12})})
  m.osc(.45,.5,'A5',{duty:.25,v:.22,hold:.4,vib:.007,late:.15})
  m.osc(.45,.5,'F5',{duty:.25,v:.16,hold:.4,pan:.4})
  m.osc(.45,.5,'D3',{w:T,v:.5,hold:.4})
  m.chip(.45,.24,7000,{to:2500,v:.18})
 }},
 turn:{name:'Your turn',seconds:.45,loud:.045,draw(m){
  m.bell(0,.18,'D5',{ratio:4,idx:.7,v:.35})
  m.bell(.09,.32,'A5',{ratio:4,idx:.6,v:.35})
 }},
 low:{name:'Low HP',seconds:1.25,loud:.1,draw(m){
  for(const t of [0,.62]){m.thump(t,.17,230,{to:105,v:.9});m.osc(t,.11,260,{to:160,w:T,v:.4});m.air(t,.02,900,{v:.3});m.thump(t+.19,.2,190,{to:90,v:.6});m.osc(t+.19,.11,220,{to:135,w:T,v:.28})}
 }},
 ready:{name:'Power recharged',seconds:.4,loud:.035,draw(m){
  m.air(0,.09,800,{to:3000,v:.3,q:3,a:.06})
  m.bell(.08,.28,'G5',{ratio:2,idx:.6,v:.35})
 }},
 win:{name:'You win',seconds:2.9,loud:.13,tune:true,draw(m){
  const hit=(t,d,c)=>{c.forEach((f,i)=>m.osc(t,d,f,{w:'saw',v:.1,hold:.35,pan:(i%3-1)*.55,a:.012}));m.thump(t,.3,150,{to:55,v:.6})}
  hit(0,.26,['F3','A3','C4','F4'])
  hit(.3,.26,['G3','B3','D4','G4'])
  hit(.6,1.5,['C3','G3','C4','E4','G4','C5'])
  m.air(.6,1.3,6500,{to:3000,v:.22,q:.7,type:'hp'})
  m.run(0,['C5','F5','A5'],.1,(t,f)=>m.osc(t,.12,f,{duty:.25,v:.17}))
  m.run(.3,['D5','G5','B5'],.1,(t,f)=>m.osc(t,.12,f,{duty:.25,v:.17}))
  m.osc(.6,1.3,'C6',{duty:.25,v:.17,hold:.4,vib:.008,late:.25})
  m.run(.8,['G6','E6','C7','G6','E7'],.11,(t,f,i)=>m.bell(t,.6,f,{ratio:2,idx:.6,v:.11,pan:i%2?.6:-.6}))
 }},
 lose:{name:'You lose',seconds:1.65,loud:.075,tune:true,draw(m){
  [['E5','C5','A3',0,.2],['D5','B4','G3',.22,.2],['C5','A4','F3',.44,.2],['B4','G#4','E3',.7,.85]].forEach(([x,y,z,t,d],i)=>{m.osc(t,d,x,{duty:.25,v:.23,hold:.4,vib:i===3?.012:0,rate:5,late:.2});m.osc(t,d,y,{duty:.125,v:.14,hold:.4,pan:.4});m.osc(t,d,z,{w:T,v:.42,hold:.5})})
 }},
 draw:{name:'Draw',seconds:1.15,loud:.075,tune:true,draw(m){
  [['C5',0],['E5',.12],['C5',.24],['E5',.36],['D5',.54]].forEach(([f,t],i)=>{m.osc(t,i===4?.5:.1,f,{duty:.25,v:.22,hold:.4});m.osc(t,i===4?.5:.1,i===4?'G4':'G4',{duty:.125,v:.12,pan:i%2?.6:-.6,hold:.4})})
  m.osc(.54,.5,'G3',{w:T,v:.4,hold:.4})
 }},
 unlock:{name:'New agent',seconds:2,loud:.1,tune:true,draw(m){
  m.run(0,['G4','C5','E5','G5'],.065,(t,f)=>m.osc(t,.07,f,{duty:.25,v:.24}))
  m.run(.3,['A4','D5','F#5','A5'],.065,(t,f)=>m.osc(t,.07,f,{duty:.25,v:.24}))
  m.run(.6,['B4','E5','G#5','B5'],.065,(t,f)=>m.osc(t,.07,f,{duty:.25,v:.24}))
  m.osc(.9,.8,'E6',{duty:.25,v:.2,hold:.4,vib:.009,late:.2})
  m.osc(.9,.8,'G#5',{duty:.25,v:.15,hold:.4,pan:-.5})
  m.osc(.9,.8,'B5',{duty:.25,v:.13,hold:.4,pan:.5})
  for(const [f,t] of [['C3',0],['D3',.3],['E3',.6]])m.osc(t,.27,f,{w:T,v:.45,hold:.6})
  m.osc(.9,.8,'E3',{w:T,v:.48,hold:.4})
  m.chip(.9,.4,10000,{to:4000,v:.09})
 }},
 badge:{name:'Achievement',seconds:.75,loud:.07,tune:true,draw(m){
  m.run(0,['E5','A5','C#6'],.07,(t,f)=>m.osc(t,.08,f,{duty:.25,v:.24}))
  m.osc(.21,.42,'E6',{duty:.25,v:.2,hold:.2})
  m.osc(.21,.42,'A5',{w:T,v:.3,pan:-.4})
 }},
 tap:{name:'Tap',seconds:.09,loud:.03,draw(m){
  m.osc(0,.05,420,{to:210,w:T,v:.5})
  m.air(0,.012,3200,{v:.5})
 }},
 confirm:{name:'Confirm',seconds:.32,loud:.05,draw(m){
  m.osc(0,.07,'E5',{duty:.25,v:.25})
  m.osc(.065,.2,'B5',{duty:.25,v:.25})
  m.osc(.065,.2,'E4',{w:T,v:.3})
 }},
 back:{name:'Close or leave',seconds:.18,loud:.03,draw(m){
  m.osc(0,.055,'B5',{duty:.25,v:.25})
  m.osc(.05,.1,'E5',{duty:.25,v:.22})
 }},
 error:{name:'Something failed',seconds:.32,loud:.05,draw(m){
  for(const t of [0,.12]){m.osc(t,.1,156,{duty:.5,v:.2,hold:.7});m.osc(t,.1,165,{duty:.5,v:.17,hold:.7})}
 }}
}
export function renderEffect(id){
 const {seconds,loud,draw}=EFFECTS[id],m=mixer(seconds)
 draw(m)
 return m.done(loud)
}
