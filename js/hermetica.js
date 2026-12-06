(()=>{
 'use strict';
 let thumbnails={};
 const garmentRank=ref=>ref.garmentStyle==='sin_mangas'?1:({remera:0,hoodie:2,buzo_cuello_redondo:3}[ref.garment]??4);
 const garmentLabel=g=>({remera:'Remera',sin_mangas:'Sin mangas',hoodie:'Hoodie',buzo_cuello_redondo:'Buzo'})[g]||g;
 function enhance(){
  document.getElementById('catalogBandSleeveless')?.remove();
  document.querySelectorAll('#productsGrid .catalog-design-card').forEach(card=>{
   if(card.dataset.hermeticaEnhanced)return;
   const design=catalogDesignById.get(card.dataset.designId);if(!design)return;
   card.dataset.hermeticaEnhanced='1';
   const refs=getCatalogDesignFrontRefs(design).filter(r=>r.role==='front');
   const available=refs.filter(r=>!bandLandingGarment||(bandLandingGarment==='sin_mangas'?r.garmentStyle==='sin_mangas':r.garment===bandLandingGarment&&r.garmentStyle!=='sin_mangas'));
   const sorted=[...available].sort((a,b)=>garmentRank(a)-garmentRank(b)||Number(b.preferredPreview)-Number(a.preferredPreview)||(a.modalOrder??1e6)-(b.modalOrder??1e6));
   const primary=sorted.find(r=>r.garmentStyle!=='sin_mangas')||sorted[0];
   const open=ref=>{
    const garment=ref.garmentStyle==='sin_mangas'?'sin_mangas':ref.garment;
    openCatalogDesignPreview(design.designId,getBandLandingModalGarment(garment), /double|doble/.test(ref.defaultPrintMode||'')?'double':'simple',ref.image);
   };
   if(primary){const image=card.querySelector('.catalog-design-media img');image.src=primary.image;image.removeAttribute('srcset');delete image.dataset.hermeticaThumb;image.alt=primary.alt||design.publicName;const main=card.querySelector('.catalog-design-card-main');main.onclick=()=>open(primary);card.querySelector('.catalog-design-price').textContent=getCatalogDesignCardPriceText(design,primary,primary.garmentStyle==='sin_mangas'?'sin_mangas':primary.garment);}
   const area=document.createElement('div');area.className='hermetica-variants';area.setAttribute('aria-label','Versiones de '+design.publicName);
   const keys=new Set();
   sorted.forEach(ref=>{
    const garment=ref.garmentStyle==='sin_mangas'?'sin_mangas':ref.garment;
    const mode=/double|doble/.test(ref.defaultPrintMode||'')?'double':'simple';
    const key=garment+':'+(ref.color||'negro')+':'+mode;
    if(keys.has(key))return;keys.add(key);
    const button=document.createElement('button');button.type='button';button.dataset.preview=ref.image;button.dataset.garment=garment;
    const img=document.createElement('img');img.src=ref.image;img.alt='';img.loading='lazy';img.decoding='async';img.width=90;img.height=110;
    const outer=['hoodie','buzo_cuello_redondo'].includes(garment);
    const color=ref.color==='blanco'?(outer?'blanco':'blanca'):(outer?'negro':'negra');
    const text=document.createElement('span');text.textContent=`${garmentLabel(garment)} ${color} · ${mode==='double'?'frente y dorso':'solo frente'}`;
    button.append(img,text);button.onclick=()=>open(ref);area.append(button);
   });
   card.append(area);
  });
  document.querySelectorAll('main img').forEach(img=>{
   const key=decodeURIComponent(new URL(img.src,location.href).pathname);const variants=thumbnails[key];if(!variants||img.dataset.hermeticaThumb)return;
   img.dataset.hermeticaThumb='1';img.srcset=`${variants[0]} 360w, ${variants[1]} 720w`;img.sizes=img.closest('.hermetica-variants')?'90px':'(max-width:700px) 46vw, 350px';img.src=variants[0];
  });
 }
 new MutationObserver(enhance).observe(document.getElementById('productsGrid'),{childList:true});
 window.addEventListener('fmd:catalog-ready',enhance);
 document.querySelector('[data-hermetica-all]').onclick=()=>{showBandLandingFullArchive();document.getElementById('productsGrid').scrollIntoView({block:'start',behavior:'instant'});};
 fetch('/images/banda_sugeridas/hermetica/thumbnails/manifest.json?v=20261206').then(r=>r.json()).then(data=>{thumbnails=data;enhance();}).catch(()=>{});
 enhance();
})();
