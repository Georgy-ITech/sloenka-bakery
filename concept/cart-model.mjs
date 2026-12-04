export const MAX_QUANTITY = 20;
export function cleanCart(value, catalogue) {
 if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
 return Object.fromEntries(Object.entries(value).filter(([id,q])=>Object.hasOwn(catalogue,id)&&Number.isSafeInteger(q)&&q>0).map(([id,q])=>[id,Math.min(MAX_QUANTITY,q)]));
}
export function setQuantity(cart,id,quantity,catalogue) {
 const next=cleanCart(cart,catalogue);
 if (!Object.hasOwn(catalogue,id)||!Number.isSafeInteger(quantity)) return next;
 if(quantity<=0) delete next[id]; else next[id]=Math.min(MAX_QUANTITY,quantity);
 return next;
}
export function totals(cart,catalogue,method='pickup') {
 const entries=Object.entries(cleanCart(cart,catalogue));
 const count=entries.reduce((n,[,q])=>n+q,0);
 const subtotal=entries.reduce((n,[id,q])=>n+catalogue[id].price*q,0);
 const delivery=method==='delivery' && count>0 && subtotal<1500?250:0;
 return {count,subtotal,delivery,total:subtotal+delivery};
}
export function dateKey(date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
export function orderDays(now=new Date()) {
 return Array.from({length:7},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()+i+1);return dateKey(d);});
}
export function orderSlots(day,cart,catalogue){
 // Breakfast items must arrive before the end of breakfast service.
 const breakfast=Object.keys(cleanCart(cart,catalogue)).some(id=>catalogue[id].category==='breakfast');
 return day ? (breakfast?['08:00–10:00','10:00–12:00','12:00–14:00']:['08:00–10:00','10:00–12:00','12:00–14:00','14:00–16:00','16:00–18:00','18:00–20:00']):[];
}
export function validateOrder({method,day,slot},cart,catalogue,now=new Date()) {
 if(!totals(cart,catalogue).count) return 'В корзине пока пусто. Добавьте что-нибудь из меню.';
 if(!['pickup','delivery'].includes(method))return 'Выберите доставку или самовывоз.';
 if(!orderDays(now).includes(day))return 'Выберите день из ближайшей недели.';
 if(!orderSlots(day,cart,catalogue).includes(slot))return 'Выберите доступный интервал времени.';
 return '';
}
