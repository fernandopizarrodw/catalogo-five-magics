(()=>{
 'use strict';
 const campaign=FMDYearEnd.campaign;
 const banner=document.createElement('section');banner.id='yearEndBanner';banner.hidden=true;
 banner.innerHTML='<img src="/images/logo/MARCA%20DE%20AGUA.png" alt="FIVE MAGICS DESIGNS" width="88" height="88"><div><h2><span>'+campaign.headline+'</span><span>'+campaign.subheadline+'</span></h2><div class="year-end-offers"><div><b>1 REMERA</b><strong>ENVÍO GRATIS</strong></div><div><b>2 REMERAS</b><strong>10% OFF</strong><small>+ ENVÍO GRATIS</small></div><div><b>3 O MÁS REMERAS</b><strong>15% OFF</strong><small>+ ENVÍO GRATIS</small></div></div><p class="year-end-shipping">'+campaign.shippingText+'</p><p class="year-end-shipping">'+campaign.homeShippingText+'</p><p>12 AL 19 DE DICIEMBRE INCLUSIVE · '+campaign.terms+'</p></div>';
 (document.querySelector('.hero,.band-landing-hero')||document.querySelector('main'))?.after(banner);
 const bar=document.createElement('div');bar.id='yearEndHeader';bar.hidden=true;bar.textContent='ANIVERSARIO FMD · ENVÍO GRATIS DESDE 1 REMERA · 10% x 2 · 15% DESDE 3';document.querySelector('header')?.after(bar);
 const originals=new Map();let lastActive=null,timer;
 const promoMarkup='<strong>ANIVERSARIO FIVE MAGICS · 12 AL 19/12</strong><p>'+campaign.offersText+'</p><p>'+campaign.shippingText+'.</p><p>'+campaign.homeShippingText+'.</p><p>'+campaign.terms+'</p>';
 function badges(){
  const active=FMDYearEnd.active();
  document.querySelectorAll('.catalog-design-card').forEach(card=>{
   const eligible=FMDYearEnd.eligible({garment:card.dataset.garment||card.dataset.displayGarment||'',age:card.dataset.age||'adulto'});
   const existing=card.querySelector('.year-end-badge');
   if(active&&eligible&&!existing){const badge=document.createElement('span');badge.className='year-end-badge';badge.textContent='ANIVERSARIO · ENVÍO GRATIS A PUNTO ANDREANI';card.querySelector('.catalog-design-copy')?.append(badge);}
   if((!active||!eligible)&&existing)existing.remove();
  });
 }
 function restorePromos(active){
  const nodes=[...document.querySelectorAll('.purchase-volume-promo,.promo-mini-banner,.slayer-benefits,.modal-shipping-promo,.cart-preview-info > div:first-child,.slayer-cart-benefit')];
  document.querySelectorAll('.faq-content,.logistica-show-copy p').forEach(node=>{
   if(originals.has(node)||/Con 2 prendas|Desde 3 prendas|10% OFF/.test(node.textContent))nodes.push(node);
  });
  nodes.forEach(node=>{
   if(active&&!originals.has(node)){
    const original=node.innerHTML;originals.set(node,original);
    if(node.matches('.logistica-show-copy p'))node.innerHTML=original.replace(/Con 2 prendas[\s\S]*$/, '<br>'+campaign.offersText+' '+campaign.shippingText+'. '+campaign.homeShippingText+'. Moto con tarifa habitual.');
    else if(node.matches('.faq-content')){
     const table=renderShippingRateTable();
     node.innerHTML=promoMarkup+'<p>Envíos promocionales por pedido:</p>'+table+'<p>Retiro coordinado por Villa Martelli sin cargo. Te pasamos el seguimiento apenas despachamos.</p>';
    }else node.innerHTML=promoMarkup;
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
  const title=document.createElement('strong');title.textContent=totals.promotion.label;
  const detail=document.createElement('p');detail.textContent=totals.promotion.description;
  const exclusions=document.createElement('p');exclusions.textContent='Hoodies, buzos e infantiles no participan del descuento ni cuentan para alcanzar las cantidades.';
  box.append(title,detail,exclusions);document.getElementById('cartPreviewFooter').prepend(box);
 }
 function refresh(){
  const active=FMDYearEnd.active();
  sessionStorage.removeItem('fmd_select_year_end_gift');
  document.body.classList.toggle('year-end-active',active);document.body.classList.remove('year-end-choosing-gift');
  banner.hidden=bar.hidden=!active;restorePromos(active);badges();
  if(lastActive!==active){lastActive=active;
   document.querySelectorAll('.shipping-rate-details').forEach(node=>{node.outerHTML=renderShippingRateTable();});
   if(document.getElementById('cartPreviewModal')?.classList.contains('active'))saveShippingCustomerDataToStorage(getShippingCustomerData());
   cart.getCart();cart.updateCartUI();
   if(document.getElementById('cartPreviewModal')?.classList.contains('active'))renderCartPreview();
   if(document.getElementById('customOrderModal')&&!document.getElementById('customOrderModal').hidden)updateCustomOrderQuote();
   window.dispatchEvent(new Event('fmd:campaign-change'));
  }
  clearTimeout(timer);
  const time=FMDYearEnd.now();
  if(!FMDYearEnd.trusted)return;
  const boundary=time<FMDYearEnd.start?FMDYearEnd.start:active?FMDYearEnd.end:null;
  if(boundary!==null)timer=setTimeout(refresh,Math.min(2147483647,Math.max(1,boundary-time+20)));
 }
 const api=window.FMDYearEndUI={refresh,updateCart,lastQuoteKey:null};
 new MutationObserver(()=>{badges();restorePromos(FMDYearEnd.active());}).observe(document.body,{childList:true,subtree:true});
 FMDYearEnd.sync().then(refresh);
 setInterval(()=>FMDYearEnd.sync().then(refresh),300000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)FMDYearEnd.sync().then(refresh);});
 window.addEventListener('focus',()=>FMDYearEnd.sync().then(refresh));
})();
