(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.FMDYearEnd=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 'use strict';
 const start=Date.parse('2026-12-12T00:00:00-03:00'),end=Date.parse('2026-12-20T00:00:00-03:00');
 let anchor=null,at=0,preview=null,inflight=null;
 const local=typeof location!=='undefined'&&['localhost','127.0.0.1','::1'].includes(location.hostname);
 const monotonic=()=>typeof performance!=='undefined'?performance.now():0;
 function now(){return preview!==null?preview+monotonic()-at:anchor===null?null:anchor+monotonic()-at;}
 function active(time=now()){return time!==null&&time>=start&&time<end;}
 function eligible(item){return item && !/hoodie|buzo/i.test(`${item.category||''} ${item.garment||''}`)&&!['chico','infantil','niño'].includes(item.age)&&!/niñ|infantil/i.test(item.publicGarmentLabel||'');}
 function quote(items,prices,extras,method){
  const paid=items.filter(i=>!i.yearEndGift),quantity=paid.filter(eligible).length;
  const giftIndex=items.findIndex(i=>i.yearEndGift);
  const validGift=quantity>=3&&giftIndex>=0&&eligible(items[giftIndex])&&!items[giftIndex].isDouble;
  const subtotal=prices.reduce((a,p,i)=>a+(items[i].yearEndGift?(validGift?extras[i]:0):p),0);
  const discount=quantity===2?Math.round(items.reduce((sum,item,i)=>sum+(!item.yearEndGift&&eligible(item)?Math.max(0,prices[i]-extras[i])*.25:0),0)):0;
  const freePoint=quantity>=5&&method==='retiro_andreani';
  return {id:quantity===2?'year_end_25':quantity>=3?'year_end_gift':'year_end_none',label:quantity===2?'Fin de año · 25% OFF en 2 remeras':quantity>=3?'Fin de año · Una remera de regalo':'Fin de año · Promociones desde 2 remeras',description:'Sólo remeras adultas. Personalización sin descuento.',subtotal,descuento:discount,total:subtotal-discount,envioGratis:freePoint||method==='taller',envioGratisPuntoAndreani:freePoint,eligiblePaid:quantity,giftAllowed:quantity>=3,giftSelected:validGift,giftSaving:validGift?Math.max(0,prices[giftIndex]-extras[giftIndex]):0};
 }
 async function sync(){
  if(preview!==null)return true;
  if(inflight)return inflight;
  inflight=(async()=>{
   try{
    const before=monotonic();const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),6000);
    let response;try{response=await fetch('/site.webmanifest?fmd_clock='+Math.random().toString(36).slice(2),{method:'HEAD',cache:'no-store',signal:controller.signal});}finally{clearTimeout(timer);}
    const date=Date.parse(response.headers.get('Date'));const age=Number(response.headers.get('Age')||0);
    if(!response.ok||!Number.isFinite(date)||!Number.isFinite(age))return false;
    anchor=date+age*1000+(monotonic()-before)/2;at=monotonic();return true;
   }catch(_){return false;}
  })();try{return await inflight;}finally{inflight=null;}
 }
 function setPreview(value){if(!local)throw Error('Preview is local only');const date=Date.parse(value);if(!Number.isFinite(date))throw Error('Invalid preview date');preview=date;at=monotonic();}
 if(local){const value=new URLSearchParams(location.search).get('fmd_preview_at');if(value)setPreview(value);}
 return {start,end,timeZone:'America/Argentina/Buenos_Aires',now,active,eligible,quote,sync,setPreview:local?setPreview:undefined,get trusted(){return preview!==null||anchor!==null;},get preview(){return preview!==null;}};
});
