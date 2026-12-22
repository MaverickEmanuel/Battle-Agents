// The element wheel, shared by browser and server. Each element is strong against the next two
// and weak to the two before it. Every family has one fighter of each element.
export const TYPES=Object.freeze(['Caffeinated','Focus','Debug','Ship','Research','Refactor'])
export const STRONG=1.1
export const WEAK=0.92
export const BONUS=Object.freeze({super:'+10%',resist:'−8%',normal:'Even'})
export const TYPE_CHART=Object.freeze(Object.fromEntries(TYPES.map((t,i)=>[t,Object.freeze([TYPES[(i+1)%6],TYPES[(i+2)%6]])])))

export function typeMatchup(atkType,defType){
 if(TYPE_CHART[atkType]?.includes(defType))return {mult:STRONG,label:'super'}
 if(TYPE_CHART[defType]?.includes(atkType))return {mult:WEAK,label:'resist'}
 return {mult:1,label:'normal'}
}
export function getMatchupHints(type){
 return {strong:[...(TYPE_CHART[type]||[])],weak:TYPES.filter(t=>TYPE_CHART[t].includes(type))}
}
