(()=>{
 'use strict';
 const money=n=>'$'+Math.round(n).toLocaleString('es-AR');
 const banner=document.createElement('section');banner.id='yearEndBanner';banner.hidden=true;banner.innerHTML='<img src="/images/logo/MARCA%20DE%20AGUA.png" alt="FIVE MAGICS DESIGNS" width="88" height="88"><div><p>CELEBRAMOS NUESTRO PRIMER AÑO</p><h2>PROMOS DE FIN DE AÑO</h2><div class="year-end-offers"><strong>25% OFF <span>Llevando 2 remeras</span></strong><strong>3+1 GRATIS <span>Comprá 3, llevate 4</span></strong></div><p>12 AL 19 DE DICIEMBRE · Remeras adultas clásicas, oversize y sin mangas. Personalización sin descuento. No acumulables.</p></div>';
 (document.querySelector('.hero,.band-landing-hero')||document.querySelector('main'))?.after(banner);
 const bar=document.createElement('div');bar.id='yearEndHeader';bar.hidden=true;bar.textContent='FIN DE AÑO · 25% x 2 REMERAS · 3+1 GRATIS · 12 AL 19/12';document.querySelector('header')?.after(bar);
 const giftNotice=document.createElement('div');giftNotice.id='yearEndGiftNotice';giftNotice.hidden=true;giftNotice.innerHTML='<strong>Elegí tu remera de regalo · Sólo estampa simple</strong><a href="/#catalogoPrincipal">Explorar más bandas</a><button type="button">Cancelar selección</button>';giftNotice.querySelector('button').onclick=()=>{sessionStorage.removeItem('fmd_select_year_end_gift');refresh();};document.body.append(giftNotice);
 const originals=new Map();let lastActive=null,lastGift=null,timer;
 function badges(){
  const active=FMDYearEnd.active();
  document.querySelectorAll('.catalog-design-card').forEach(card=>{
   const garment=card.dataset.displayGarment||'';
   const eligible=FMDYearEnd.eligible({garment});
   const existing=card.querySelector('.year-end-badge');
   if(active&&eligible&&!existing){const badge=document.createElement('span');badge.className='year-end-badge';badge.textContent='25% x 2 · 3+1 GRATIS';card.querySelector('.catalog-design-copy')?.append(badge);}
   if((!active||!eligible)&&existing)existing.remove();
  });
 }
 function restorePromos(active){
  document.querySelectorAll('.purchase-volume-promo,.promo-mini-banner,.slayer-benefits,.modal-shipping-promo,.cart-preview-info > div:first-child,.cart-customer-hint,.slayer-cart-benefit').forEach(node=>{
   if(node.closest('#yearEndBanner'))return;
   if(node.classList.contains('cart-customer-hint')&&!/Con [23] prendas|10% OFF/.test(node.textContent)&&!originals.has(node))return;
   if(active && !originals.has(node)){
    originals.set(node,node.innerHTML);
    node.innerHTML='<strong>FIN DE AÑO · 25% OFF llevando 2 remeras · 3+1 GRATIS</strong><p>Prendas adultas elegibles. Hasta un regalo de estampa simple por pedido. Personalización sin descuento. Envío según destino y modalidad; retiro en Villa Martelli sin cargo.</p>';
   }else if(!active&&originals.has(node)){node.innerHTML=originals.get(node);originals.delete(node);}
  });
 }
 function updateCart(){
  if(!document.getElementById('cartPreviewModal')?.classList.contains('active'))return;
  const totals=calculateCartTotal();api.lastQuoteKey=JSON.stringify([totals.promotion.id,totals.total,totals.shippingPending]);
  restorePromos(FMDYearEnd.active());
  document.getElementById('yearEndCartOffer')?.remove();
  if(!FMDYearEnd.active())return;
  const box=document.createElement('div');box.id='yearEndCartOffer';box.className='year-end-cart';
  const promo=totals.promotion;const title=document.createElement('strong');title.textContent=promo.label;box.append(title);
  const detail=document.createElement('p');detail.textContent=promo.giftSelected?'Regalo seleccionado · Ahorro en la prenda: '+money(promo.giftSaving):promo.giftAllowed?'Ya podés elegir una remera de regalo. Modelo, color y talle a tu elección.':promo.eligiblePaid===1?'Sumá otra remera y obtené 25% OFF en ambas.':'Las promociones cuentan sólo remeras adultas; hoodies, buzos e infantiles no participan.';box.append(detail);
  if(promo.giftAllowed&&!promo.giftSelected){const button=document.createElement('button');button.type='button';button.textContent='ELEGIR MI REMERA GRATIS';button.onclick=beginYearEndGift;box.append(button);}
  if(promo.envioGratisPuntoAndreani){const text=document.createElement('p');text.textContent='Beneficio aplicado: envío gratis a punto o sucursal Andreani. Domicilio y moto se abonan aparte.';box.append(text);}
  document.getElementById('cartPreviewFooter').prepend(box);
 }
 function refresh(){
  const active=FMDYearEnd.active();
  if(active&&selectingYearEndGift()&&cart.getCart().filter(item=>!item.yearEndGift&&FMDYearEnd.eligible(item)).length<3)sessionStorage.removeItem('fmd_select_year_end_gift');
  const gift=selectingYearEndGift();
  document.body.classList.toggle('year-end-active',active);document.body.classList.toggle('year-end-choosing-gift',gift);
  banner.hidden=bar.hidden=!active;giftNotice.hidden=!gift;
  restorePromos(active);badges();
  if(lastActive!==active||lastGift!==gift){lastActive=active;lastGift=gift;
   if(!active&&FMDYearEnd.trusted)sessionStorage.removeItem('fmd_select_year_end_gift');
   cart.getCart();cart.updateCartUI();
   if(document.getElementById('cartPreviewModal')?.classList.contains('active'))renderCartPreview();
  }
  clearTimeout(timer);
  const time=FMDYearEnd.now();
  if(FMDYearEnd.trusted&&active!==FMDYearEnd.active()){timer=setTimeout(refresh,0);return;}
  const boundary=time<FMDYearEnd.start?FMDYearEnd.start:active?FMDYearEnd.end:null;
  if(FMDYearEnd.trusted&&boundary!==null)timer=setTimeout(refresh,Math.min(2147483647,Math.max(1,boundary-time)));
 }
 const api=window.FMDYearEndUI={refresh,updateCart,lastQuoteKey:null};
 new MutationObserver(()=>{badges();restorePromos(FMDYearEnd.active());}).observe(document.body,{childList:true,subtree:true});
 FMDYearEnd.sync().then(refresh);
 setInterval(()=>FMDYearEnd.sync().then(refresh),300000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)FMDYearEnd.sync().then(refresh);});
 window.addEventListener('focus',()=>FMDYearEnd.sync().then(refresh));
})();
