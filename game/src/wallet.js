// Rupees. Amounts are whole paise, every movement has an id, and an id is honoured once.
export const inr=rupees=>'₹'+(Number.isInteger(rupees)?rupees:Math.round(rupees*100)/100).toLocaleString('en-IN',Number.isInteger(rupees)?{}:{minimumFractionDigits:2,maximumFractionDigits:2})
// `money` reads and writes rupees for the story and the shops. Only `paise` is stored.
export function purse(s){
 Object.defineProperty(s,'money',{configurable:true,enumerable:false,get(){return this.paise/100},set(v){this.paise=Math.round(v*100)}});return s
}
const KEEP=160,SEEN=600
// Move money in or out of the active wallet. Returns what happened and never half of it.
export function commit(s,{id,paise,why,party=''}){
 if(!Number.isSafeInteger(paise))throw new Error('amount must be whole paise')
 if(id&&s.seen.includes(id))return {ok:false,reason:'repeat'}
 if(s.paise+paise<0)return {ok:false,reason:'funds'}
 id=id||'t'+(++s.serial);s.paise+=paise
 s.seen.push(id);if(s.seen.length>SEEN)s.seen.splice(0,s.seen.length-SEEN)
 const receipt={id,paise,why,party,day:s.day,hour:+s.hour.toFixed(2),left:s.paise};s.ledger.push(receipt);if(s.ledger.length>KEEP)s.ledger.splice(0,s.ledger.length-KEEP)
 return {ok:true,receipt}
}
