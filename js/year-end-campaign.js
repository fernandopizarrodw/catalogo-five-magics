(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.FMDYearEnd=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 'use strict';
 const campaign=Object.freeze({
  id:'anniversary-2026',
  startsAt:'2026-12-12T00:00:00-03:00',endsAt:'2026-12-20T00:00:00-03:00',
  headline:'UN AÑO DE FIVE MAGICS.',subheadline:'UNA SEMANA DE PROMOCIONES.',
  offersText:'1 remera: envío gratis · 2 remeras: 10% OFF + envío gratis · 3 o más: 15% OFF + envío gratis.',
  shippingText:'Envío gratis a sucursal o punto Andreani en todo el país',
  terms:'Remeras clásicas, oversize y sin mangas. Combiná bandas, diseños, colores, modelos, talles y estampas. Hoodies, buzos e infantiles no participan ni cuentan para alcanzar las cantidades. No acumulable con otras ofertas. Domicilio y moto conservan sus tarifas habituales.'
 });
 const start=Date.parse(campaign.startsAt),end=Date.parse(campaign.endsAt);
 const validUntilLabel=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',day:'2-digit',month:'2-digit',year:'numeric'}).format(end-1);
 let anchor=null,at=0,preview=null,inflight=null;
 const local=typeof location!=='undefined'&&['localhost','127.0.0.1','::1'].includes(location.hostname);
 const monotonic=()=>typeof performance!=='undefined'?performance.now():0;
 function now(){return preview!==null?preview+monotonic()-at:anchor===null?null:anchor+monotonic()-at;}
 function active(time=now()){return time!==null&&time>=start&&time<end;}
 function eligible(item){
  if(!item||item.yearEndGift)return false;
  const text=String([item.category,item.garment,item.cut,item.publicGarmentLabel].filter(Boolean).join(' ')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const age=String(item.age||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  return !/hoodie|buzo|infantil|nino|nina/.test(text)&&!['chico','chica','chicos','chicas','nino','nina','infantil'].includes(age);
 }
 function quote(items,prices,_extras,method){
  const quantity=items.filter(eligible).length;
  const rate=quantity>=3?.15:quantity===2?.10:0;
  const subtotal=prices.reduce((sum,price)=>sum+(Number(price)||0),0);
  const eligibleSubtotal=prices.reduce((sum,price,index)=>sum+(eligible(items[index])?(Number(price)||0):0),0);
  const discount=Math.round(eligibleSubtotal*rate);
  const freePoint=quantity>=1&&method==='retiro_andreani';
  const tier=quantity>=3?'3_plus':String(quantity);
  const label=quantity>=3?'Aniversario · 3 o más remeras: 15% OFF + envío gratis a punto Andreani':quantity===2?'Aniversario · 2 remeras: 10% OFF + envío gratis a punto Andreani':quantity===1?'Aniversario · 1 remera: envío gratis a punto Andreani':'Aniversario · Sin remeras participantes';
  return {id:'anniversary_'+tier,campaignId:campaign.id,label,validUntilLabel,discountLabel:rate?Math.round(rate*100)+'% OFF en remeras participantes · Aniversario':'',
   description:quantity?campaign.shippingText+'. Domicilio y moto con tarifa habitual. No acumulable.':'Este pedido no incluye remeras participantes; se mantienen los precios y las tarifas de envío sin beneficio.',
   subtotal,eligibleSubtotal,descuento:discount,total:subtotal-discount,discountRate:rate,
   envioGratis:freePoint||method==='taller',envioGratisPuntoAndreani:freePoint,eligiblePaid:quantity,
   giftAllowed:false,giftSelected:false,giftSaving:0};
 }
 async function sync(){
  if(preview!==null)return true;
  if(inflight)return inflight;
  inflight=(async()=>{
   try{
    const before=monotonic();const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),6000);
    let response;try{response=await fetch('/site.webmanifest?fmd_clock='+Math.random().toString(36).slice(2),{method:'HEAD',cache:'no-store',signal:controller.signal});}finally{clearTimeout(timer);}
    const date=Date.parse(response.headers.get('Date'));
    if(!response.ok||!Number.isFinite(date))return false;
    // GitHub's edge refreshes Date even for cache hits. Age describes the cached
    // file, not an offset to add to that current server time.
    anchor=date+(monotonic()-before)/2;at=monotonic();return true;
   }catch(_){return false;}
  })();try{return await inflight;}finally{inflight=null;}
 }
 function setPreview(value){if(!local)throw Error('Preview is local only');const date=Date.parse(value);if(!Number.isFinite(date))throw Error('Invalid preview date');preview=date;at=monotonic();}
 if(local){const value=new URLSearchParams(location.search).get('fmd_preview_at');if(value)setPreview(value);}
 return {campaign,start,end,timeZone:'America/Argentina/Buenos_Aires',now,active,eligible,quote,sync,setPreview:local?setPreview:undefined,get trusted(){return preview!==null||anchor!==null;},get preview(){return preview!==null;}};
});
