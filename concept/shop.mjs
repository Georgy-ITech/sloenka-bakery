import {products,productById,categories} from './products.mjs';
import {cleanCart,setQuantity,totals,orderDays,orderSlots,validateOrder,MAX_QUANTITY} from './cart-model.mjs';
const $=selector=>document.querySelector(selector);
const money=value=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(value);
const storageKey='sloenka-cart-v1';
let cart={};
try{cart=cleanCart(JSON.parse(localStorage.getItem(storageKey)),productById);}catch{/* Storage is optional. */}
let category='all';
let currentProduct;
let toastTimer;
let returnFocus;
let checkoutToken=0;
let headerVisible=true;
let footerVisible=false;
let heroVisible=true;
function updateFloating(){const t=totals(cart,productById);$('.floating-cart').hidden=!t.count||headerVisible||heroVisible||footerVisible;$('#floating-total').textContent=money(t.subtotal);}
const grid=$('#catalog-grid');
const productDialog=$('#product-dialog');
const cartDialog=$('#cart-dialog');
const infoDialog=$('#info-dialog');
const toast=$('#toast');
const search=$('#catalog-search');
const navToggle=$('.nav-toggle');
const mobileNav=$('#mobile-nav');
function notify(message){toast.textContent=message;toast.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),2600);}
function saveCart(){updateFloating();try{localStorage.setItem(storageKey,JSON.stringify(cart));}catch{/* The session cart still works. */}const count=totals(cart,productById).count;document.querySelectorAll('[data-cart-count]').forEach(e=>e.textContent=count);document.querySelectorAll('[data-open-cart]').forEach(e=>e.setAttribute('aria-label',`Открыть корзину, товаров: ${count}`));}
function add(id){if(!Object.hasOwn(productById,id))return false;if((cart[id]||0)>=MAX_QUANTITY){notify('Не больше 20 штук одной позиции');return false;}cart=setQuantity(cart,id,(cart[id]||0)+1,productById);saveCart();return true;}
function openDialog(dialog){returnFocus=document.activeElement;dialog.showModal();document.body.classList.add('dialog-open');}
function closeDialog(dialog){dialog.close();}
for(const dialog of [productDialog,cartDialog,infoDialog]){
 dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('dialog-open');if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});if(dialog===cartDialog)checkoutToken++;});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog(dialog);});
}
function renderCatalogue(){
 const query=search.value.trim().toLocaleLowerCase('ru');
 const visible=products.filter(p=>(category==='all'||p.category===category)&&`${p.name} ${p.description} ${p.ingredients}`.toLocaleLowerCase('ru').includes(query));
 grid.innerHTML=visible.map(p=>`<article class="catalog-card"><button class="catalog-card__image" type="button" data-product="${p.id}" aria-label="Подробнее: ${p.name}" aria-haspopup="dialog"><img src="${p.image}" ${p.image.includes('/catalog/')?`srcset="${p.image.replace('-960','-480')} 480w, ${p.image} 960w" sizes="(max-width:700px) 46vw, (max-width:1100px) 30vw, 23vw"`:''} width="960" height="1114" loading="lazy" alt="${p.name}"><span class="catalog-card__reveal"><span>${p.weight} · состав и аллергены</span><span>↗</span></span></button><div class="catalog-card__meta"><h3><button class="catalog-card__name" type="button" data-product="${p.id}" aria-haspopup="dialog">${p.name}</button></h3><button class="catalog-card__add" type="button" data-add="${p.id}" aria-label="В корзину: ${p.name}">+</button></div><p class="catalog-card__base"><strong>${money(p.price)}</strong><span>${p.weight}</span></p></article>`).join('');
 $('.catalog-empty').hidden=visible.length>0;
 $('#catalog-status').textContent=`Позиций на витрине: ${visible.length}`;
 document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
}
function showProduct(id){
 const p=productById[id];if(!p)return;currentProduct=id;
 for(const [selector,key] of [['#dialog-title','name'],['#dialog-description','description'],['#dialog-weight','weight'],['#dialog-ingredients','ingredients'],['#dialog-allergens','allergens']])$(selector).textContent=p[key];
 $('#dialog-price').textContent=money(p.price);$('#dialog-category').textContent=categories[p.category];$('#dialog-image').src=p.image;$('#dialog-image').alt=p.name;$('#add-product').innerHTML='Добавить в корзину <span aria-hidden="true">+</span>';
 openDialog(productDialog);
}
function renderCart(){
 $('#cart-content').hidden=false;$('#checkout-content').hidden=true;$('#cart-title').textContent='Ваша корзина';
 const t=totals(cart,productById);
 if(!t.count){$('#cart-content').innerHTML='<div class="cart-empty"><img src="assets/logo-mark.svg?v=6" width="128" height="96" alt=""><p>Пока только аромат хлеба.<br>Выберите что-нибудь на витрине.</p><button class="solid-button" type="button" data-return-menu>К витрине <span aria-hidden="true">↗</span></button></div>';return;}
 $('#cart-content').innerHTML=`<div class="cart-lines">${Object.entries(cart).map(([id,q])=>{const p=productById[id];return `<article class="cart-line"><img src="${p.image}" alt="" width="75" height="90"><div><h3>${p.name}</h3><div class="quantity" role="group" aria-label="Количество: ${p.name}"><button type="button" data-quantity="${id}" data-step="-1" aria-label="Убрать одну: ${p.name}">−</button><span aria-live="polite">${q}</span><button type="button" data-quantity="${id}" data-step="1" aria-label="Добавить одну: ${p.name}" ${q>=MAX_QUANTITY?'disabled':''}>+</button></div><button class="remove-line" type="button" data-remove="${id}" aria-label="Удалить: ${p.name}">Удалить</button></div><span class="cart-line__price">${money(p.price*q)}</span></article>`;}).join('')}</div><div class="cart-summary"><p><span>Товары · ${t.count} шт.</span><strong>${money(t.subtotal)}</strong></p></div><p class="cart-small">Самовывоз — бесплатно. Доставка — 250 ₽, от 1 500 ₽ бесплатно. Предзаказ со следующего дня.</p><button class="solid-button" type="button" id="go-checkout">Выбрать время <span aria-hidden="true">→</span></button>`;
}
const formatDay=key=>new Intl.DateTimeFormat('ru-RU',{weekday:'short',day:'numeric',month:'long'}).format(new Date(`${key}T12:00:00`));
function summaryHTML(method){const t=totals(cart,productById,method);return `<p><span>Выпечка и завтраки</span><strong>${money(t.subtotal)}</strong></p><p><span>${method==='delivery'?'Доставка':'Самовывоз'}</span><strong>${t.delivery?money(t.delivery):'Бесплатно'}</strong></p><p><span>Итого</span><strong>${money(t.total)}</strong></p>`;}
function showCheckout(){
 $('#cart-content').hidden=true;$('#checkout-content').hidden=false;$('#cart-title').textContent='К вашему утру';
 const days=orderDays();const slots=orderSlots(days[0],cart,productById);
 $('#checkout-content').innerHTML=`<button class="cart-back" id="back-to-cart" type="button">← Вернуться к корзине</button><form class="checkout-form" id="checkout-form"><fieldset><legend>Как заберёте</legend><div class="delivery-switch"><label><input type="radio" name="method" value="pickup" checked> Самовывоз</label><label><input type="radio" name="method" value="delivery"> Доставка</label></div></fieldset><div class="checkout-fields"><label>День предзаказа<select name="day" required>${days.map(d=>`<option value="${d}">${formatDay(d)}</option>`).join('')}</select></label><label>Время<select name="slot" required>${slots.map(s=>`<option>${s}</option>`).join('')}</select></label></div><div class="fulfilment-address" id="fulfilment-copy"><p>Забрать у витрины в выбранное время.</p><p>Москва · Хамовники</p></div><p class="cart-small">${Object.keys(cart).some(id=>productById[id].category==='breakfast')?'В корзине есть завтрак, поэтому доступны интервалы до 14:00.':'Печём к выбранному времени. Предзаказ доступен на семь дней вперёд.'}</p><div class="cart-summary" id="checkout-summary">${summaryHTML('pickup')}</div><p class="form-error" role="alert" id="checkout-error" hidden></p><button class="solid-button" id="place-order" type="submit">Оформить заказ <span aria-hidden="true">→</span></button></form>`;
 cartDialog.scrollTop=0;$('#back-to-cart').focus({preventScroll:true});
}
function updateCheckout(){const form=$('#checkout-form');const method=new FormData(form).get('method');$('#checkout-summary').innerHTML=summaryHTML(method);$('#fulfilment-copy').innerHTML=method==='delivery'?'<p>Доставка по району к выбранному времени.</p><p>Москва · Хамовники</p>':'<p>Забрать у витрины в выбранное время.</p><p>Москва · Хамовники</p>';}
async function submitOrder(event){
 event.preventDefault();const form=event.target;const data=Object.fromEntries(new FormData(form));const error=validateOrder(data,cart,productById);
 if(error){$('#checkout-error').textContent=error;$('#checkout-error').hidden=false;return;}
 const token=++checkoutToken;const button=$('#place-order');button.disabled=true;button.textContent='Оформляем заказ…';form.setAttribute('aria-busy','true');
 // Deliberate local preview state. No payment API, no personal data, no network request.
 await new Promise(resolve=>setTimeout(resolve,750));
 if(token!==checkoutToken||!cartDialog.open)return;
 const total=totals(cart,productById,data.method).total;cart={};saveCart();$('#cart-title').textContent='До нового утра';
 $('#checkout-content').innerHTML=`<div class="order-success"><img src="assets/logo-mark.svg?v=6" width="128" height="96" alt=""><h3 tabindex="-1" id="order-success-title">Заказ оформлен</h3><p>${formatDay(data.day)} · ${data.slot}<br>${data.method==='delivery'?'Доставка':'Самовывоз'} · ${money(total)}</p><p>Спасибо, что выбрали «Слоёнку»</p><button class="solid-button" type="button" data-return-menu>Вернуться к выпечке <span aria-hidden="true">↗</span></button></div>`;
 $('#order-success-title').focus();
}
const info={delivery:{title:'К нужному утру',copy:'<h3>Самовывоз</h3><p>Выберите продукты, день и время в корзине. Самовывоз бесплатный.</p><h3>Доставка</h3><p>Доставляем по району за 250 ₽. При сумме товаров от 1 500 ₽ доставка бесплатная. Итог рассчитывается в корзине до оформления.</p><h3>Предзаказ</h3><p>Со следующего дня, на ближайшие семь дней. Интервалы — по два часа, с 08:00 до 20:00. Завтраки доступны в интервалах до 14:00.</p>'},privacy:{title:'Без лишних данных',copy:'<p>Здесь нет регистрации и аналитических трекеров.</p><h3>Что остаётся в браузере</h3><p>Корзина и выбор анимации сохраняются только в вашем браузере, в localStorage. Отметка о просмотре вступления хранится до закрытия вкладки. Эти данные не передаются на сервер.</p><h3>Оформление заказа</h3><p>Сайт не запрашивает имя, телефон, адрес или реквизиты карты. День и интервал заказа используются только для подтверждения заказа и не сохраняются после перезагрузки.</p><h3>Карта района</h3><p>В разделе «По соседству» используется OpenStreetMap. При загрузке карты браузер обращается к этому сервису.</p><h3>Как очистить</h3><p>Удалите товары из корзины или очистите данные этого сайта в настройках браузера.</p>'}};
function hideNavigation(){mobileNav.hidden=true;navToggle.setAttribute('aria-expanded','false');}
navToggle.addEventListener('click',()=>{const show=mobileNav.hidden;mobileNav.hidden=!show;navToggle.setAttribute('aria-expanded',String(show));});
mobileNav.addEventListener('click',event=>{if(event.target.closest('a'))hideNavigation();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!mobileNav.hidden){hideNavigation();navToggle.focus();}});
document.addEventListener('click',event=>{
 const button=event.target.closest('button,a');if(!button)return;
 if(button.matches('[data-product]'))showProduct(button.dataset.product);
 if(button.matches('[data-add]')){if(add(button.dataset.add))notify(`${productById[button.dataset.add].name} — в корзине`);}
 if(button.matches('[data-category]')){category=button.dataset.category;renderCatalogue();}
 if(button.matches('[data-breakfast-filter]')){category='breakfast';search.value='';renderCatalogue();}
 if(button.matches('[data-open-cart]')){hideNavigation();renderCart();openDialog(cartDialog);}
 if(button.matches('[data-close-dialog]'))closeDialog(button.closest('dialog'));
 if(button.matches('[data-return-menu]')){closeDialog(cartDialog);location.hash='menu';$('#menu-title').setAttribute('tabindex','-1');$('#menu-title').focus({preventScroll:true});$('#menu').scrollIntoView({behavior:document.documentElement.classList.contains('reduced-motion')?'instant':'smooth'});}
 if(button.matches('[data-quantity]')){const id=button.dataset.quantity;const step=Number(button.dataset.step);cart=setQuantity(cart,id,cart[id]+step,productById);saveCart();renderCart();const target=cartDialog.querySelector(`[data-quantity="${id}"][data-step="${step}"]`);if(target&&!target.disabled)target.focus({preventScroll:true});else $('#go-checkout')?.focus({preventScroll:true});}
 if(button.matches('[data-remove]')){cart=setQuantity(cart,button.dataset.remove,0,productById);saveCart();renderCart();(cartDialog.querySelector('[data-quantity]')||cartDialog.querySelector('[data-return-menu]'))?.focus({preventScroll:true});}
 if(button.id==='go-checkout')showCheckout();
 if(button.id==='back-to-cart'){checkoutToken++;renderCart();$('#go-checkout')?.focus();}
 if(button.matches('[data-info]')){const content=info[button.dataset.info];$('#info-title').textContent=content.title;$('#info-copy').innerHTML=content.copy;openDialog(infoDialog);}
});
$('#add-product').addEventListener('click',()=>{if(add(currentProduct)){$('#add-product').textContent=`Добавлено · в корзине ${cart[currentProduct]} шт.`;}});
search.addEventListener('input',renderCatalogue);
$('#reset-search').addEventListener('click',()=>{category='all';search.value='';renderCatalogue();search.focus();});
cartDialog.addEventListener('change',event=>{if(event.target.closest('#checkout-form'))updateCheckout();});
cartDialog.addEventListener('submit',submitOrder);
window.addEventListener('storage',event=>{if(event.key!==storageKey)return;try{cart=cleanCart(JSON.parse(event.newValue),productById);}catch{cart={};}saveCart();if(cartDialog.open){checkoutToken++;renderCart();notify('Корзина обновилась в другой вкладке');}});
renderCatalogue();saveCart();
if('IntersectionObserver' in window){const edges=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.target.matches('header'))headerVisible=entry.isIntersecting;else if(entry.target.matches('.hero-scene'))heroVisible=entry.isIntersecting;else footerVisible=entry.isIntersecting;}updateFloating();});edges.observe($('.header'));edges.observe($('.hero-scene'));edges.observe($('.site-footer'));}
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('js-motion');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12});document.querySelectorAll('.story,.breakfast-story__copy,.visit__copy,.questions').forEach(section=>{section.classList.add('reveal-section');observer.observe(section);});}
