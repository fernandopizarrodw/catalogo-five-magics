(()=>{
 'use strict';
 const campaign=FMDYearEnd.campaign;
 const showCutoff=Date.parse('2026-12-15T00:00:00-03:00');
 const conditions=()=>'<details class="year-end-conditions"><summary>Condiciones de la promoción</summary><p>'+campaign.terms+'</p></details>';
 const banner=document.createElement('section');banner.id='yearEndBanner';banner.hidden=true;banner.setAttribute('aria-labelledby','yearEndTitle');
 banner.innerHTML='<div class="year-end-topline"><div class="year-end-brand"><img src="/images/logo/MARCA%20DE%20AGUA.png" alt="FIVE MAGICS DESIGNS" width="44" height="44"><span>PRIMER ANIVERSARIO</span></div><p class="year-end-dates">12 AL 19 DE DICIEMBRE</p></div><h2 id="yearEndTitle"><span>'+campaign.headline.replace('FIVE MAGICS.','<em>FIVE MAGICS.</em>')+'</span><span>'+campaign.subheadline+'</span></h2><div class="year-end-offers" role="list" aria-label="Promociones por cantidad"><div role="listitem"><span class="year-end-number">1</span><b>REMERA</b><strong>ENVÍO GRATIS</strong><small class="year-end-offer-spacer" aria-hidden="true">&nbsp;</small></div><div role="listitem"><span class="year-end-number">2</span><b>REMERAS</b><strong>10% OFF</strong><small>+ ENVÍO GRATIS</small></div><div role="listitem" aria-label="3 o más remeras: 15% OFF más envío gratis"><span class="year-end-number">3+</span><b>REMERAS</b><strong>15% OFF</strong><small>+ ENVÍO GRATIS</small></div></div><p class="year-end-shipping">'+campaign.shippingText+'</p><p class="year-end-home">'+campaign.homeShippingText+'</p><div id="yearEndConditions">'+conditions()+'</div>';
 // The trilogy stays first. Other collections retain their own hero and artwork.
 const hero=[...document.querySelectorAll('.hero,.band-landing-hero')].find(node=>node.getClientRects().length&&getComputedStyle(node).display!=='none');
 (document.getElementById('hermeticaTrilogy')||hero||document.querySelector('main'))?.after(banner);
 const bar=document.createElement('div');bar.id='yearEndHeader';bar.hidden=true;bar.textContent='FMD CUMPLE UN AÑO · CELEBRAMOS HASTA EL 19/12';document.querySelector('header')?.after(bar);
 const originals=new Map();let lastActive=null,timer;
 const purchaseMarkup='<p><strong>ANIVERSARIO FMD</strong> · 2 remeras: 10% OFF · 3 o más: 15% OFF.</p><p>'+campaign.shippingText+'. '+campaign.homeShippingText+'.</p>'+conditions();
 function restorePromos(active){
  const nodes=[...document.querySelectorAll('.modal-shipping-promo')];
  document.querySelectorAll('.faq-content,.logistica-show-copy p').forEach(node=>{
   if(originals.has(node)||/Con 2 prendas|Desde 3 prendas|10% OFF/.test(node.textContent))nodes.push(node);
  });
  nodes.forEach(node=>{
   if(active&&!originals.has(node)){
    const original=node.innerHTML;originals.set(node,original);
    if(node.matches('.logistica-show-copy p'))node.innerHTML=original.replace(/Con 2 prendas[\s\S]*$/, '<br>'+campaign.shippingText+'. '+campaign.homeShippingText+'.');
    else if(node.matches('.faq-content'))node.innerHTML='<p>Promoción de aniversario vigente hasta el 19/12. Los beneficios se aplican automáticamente al pedido.</p>'+renderShippingRateTable()+conditions()+'<p>Retiro coordinado por Villa Martelli sin cargo. Te pasamos el seguimiento apenas despachamos.</p>';
    else node.innerHTML=purchaseMarkup;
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
  const title=document.createElement('strong');
  title.textContent=totals.promotion.discountRate?Math.round(totals.promotion.discountRate*100)+'% OFF DE ANIVERSARIO EN TUS REMERAS':'ENVÍO PROMOCIONAL DE ANIVERSARIO';
  const detail=document.createElement('p');
  detail.textContent=selectedDeliveryMethod==='retiro_andreani'?campaign.shippingText:selectedDeliveryMethod==='domicilio'&&!totals.shippingPending?'Envío a domicilio: $'+totals.envio.toLocaleString('es-AR'):selectedDeliveryMethod==='taller'?'Retiro sin cargo en Villa Martelli.':campaign.homeShippingText+'. Punto Andreani gratis.';
  box.append(title,detail);
  const quantity=totals.promotion.eligiblePaid;
  if(quantity>0){
   const incentive=document.createElement('p');incentive.dataset.anniversaryIncentive='';incentive.setAttribute('role','status');
   incentive.textContent=quantity===1?'Sumá otra y obtené 10% OFF.':quantity===2?'Sumá una más y obtené 15% OFF.':'Ya aprovechaste el máximo descuento de aniversario.';
   const continueButton=document.createElement('button');continueButton.type='button';continueButton.className='btn-preview-continue';continueButton.textContent='Seguir eligiendo';continueButton.addEventListener('click',()=>closeCartPreview());
   box.append(incentive,continueButton);
  }
  box.insertAdjacentHTML('beforeend',conditions());document.getElementById('cartPreviewFooter').prepend(box);
 }
 function refresh(){
  const active=FMDYearEnd.active(),time=FMDYearEnd.now();
  sessionStorage.removeItem('fmd_select_year_end_gift');
  document.body.classList.toggle('year-end-active',active);document.body.classList.remove('year-end-choosing-gift');
  banner.hidden=bar.hidden=!active;restorePromos(active);
  document.querySelectorAll('.year-end-badge').forEach(badge=>badge.remove());
  document.querySelectorAll('[data-slayer-show-note]').forEach(note=>{
   if(FMDYearEnd.trusted&&time>=showCutoff)note.remove();else note.hidden=!FMDYearEnd.trusted;
  });
  if(lastActive!==active){lastActive=active;
   document.querySelectorAll('.shipping-rate-details').forEach(node=>{node.outerHTML=renderShippingRateTable();});
   if(document.getElementById('cartPreviewModal')?.classList.contains('active'))saveShippingCustomerDataToStorage(getShippingCustomerData());
   cart.getCart();cart.updateCartUI();
   if(document.getElementById('cartPreviewModal')?.classList.contains('active'))renderCartPreview();
   if(document.getElementById('customOrderModal')&&!document.getElementById('customOrderModal').hidden)updateCustomOrderQuote();
   window.dispatchEvent(new Event('fmd:campaign-change'));
  }
  clearTimeout(timer);
  if(!FMDYearEnd.trusted)return;
  const boundaries=[time<FMDYearEnd.start?FMDYearEnd.start:active?FMDYearEnd.end:null];
  if(document.querySelector('[data-slayer-show-note]')&&time<showCutoff)boundaries.push(showCutoff);
  const boundary=boundaries.filter(value=>value!==null).sort((a,b)=>a-b)[0];
  if(boundary!==undefined)timer=setTimeout(refresh,Math.min(2147483647,Math.max(1,boundary-time+20)));
 }
 const api=window.FMDYearEndUI={refresh,updateCart,lastQuoteKey:null};
 new MutationObserver(()=>{document.querySelectorAll('.year-end-badge').forEach(badge=>badge.remove());restorePromos(FMDYearEnd.active());}).observe(document.body,{childList:true,subtree:true});
 FMDYearEnd.sync().then(refresh);
 setInterval(()=>FMDYearEnd.sync().then(refresh),300000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)FMDYearEnd.sync().then(refresh);});
 window.addEventListener('focus',()=>FMDYearEnd.sync().then(refresh));
})();
