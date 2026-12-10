(() => {
    'use strict';
    const api = window.FMDCatalogCommerce;
    const configs = window.FMD_BAND_ARCHIVES || [];
    const byId = id => document.getElementById(id);
    const query = byId('commercialQuery'), band = byId('commercialBand');
    const garment = byId('commercialGarment'), color = byId('commercialColor');
    const results = byId('commercialResults'), more = byId('commercialMore');
    const labels = {remera_clasica:'Remera clásica hombre',mujer:'Remera clásica mujer',oversize:'Remera oversize unisex',sin_mangas:'Remera sin mangas unisex',hoodie:'Hoodie',buzo_cuello_redondo:'Buzo cuello redondo'};
    const money = value => '$'+Math.round(value).toLocaleString('es-AR');
    const normalize = value => api.normalizeText(value).replace(/[^a-z0-9]+/g,' ').trim();
    const preferenceKey = 'fmd_commercial_preferences_v1';
    let entries = [], matches = [], shown = 0, timer, statusTimer, loading = false;

    function node(tag,text,className) {
        const element=document.createElement(tag);
        if(text!==undefined)element.textContent=text;
        if(className)element.className=className;
        return element;
    }
    function notify(text) {
        clearTimeout(statusTimer);byId('commercialStatus').textContent=text;
        statusTimer=setTimeout(()=>byId('commercialStatus').textContent='',3000);
    }
    async function copy(text) {
        try {
            if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);notify('Copiado');return;}
        } catch (_) { /* Some in-app browsers deny clipboard access. */ }
        const area=byId('commercialManualText');area.value=text;
        byId('commercialManual').hidden=false;area.focus();area.select();
    }
    function modelFor(design) {
        const available=design.availableGarments || [];
        if(available.includes('remera') && !['hoodie','buzo_cuello_redondo'].includes(garment.value))return garment.value;
        if(available.includes(garment.value))return garment.value;
        return available.includes('remera')?'remera_clasica':available.includes('hoodie')?'hoodie':'buzo_cuello_redondo';
    }
    function quotation(entry) {
        const model=modelFor(entry.design);
        const base=api.getCommercialPrices({garment:model,color:color.value,age:'adulto'});
        return {model,simple:base.simple+api.getPersonalizationExtra(entry.design.isPersonalized,false),double:base.doble+api.getPersonalizationExtra(entry.design.isPersonalized,true,2)};
    }
    function reply(entry) {
        const quote=quotation(entry);
        return ['¡Hola! Tenemos '+entry.design.publicName+' · '+entry.design.band+'.',
            labels[quote.model]+' · Color '+(color.value==='blanco'?'blanco':'negro')+'.',
            'Solo frente: '+money(quote.simple),
            'Frente y dorso: '+money(quote.double),
            'Elegí modelo, color, talle y estampa y armá tu pedido acá:',entry.url,
            'Los beneficios por cantidad se calculan al armar tu pedido.'].join('\n');
    }
    function card(entry) {
        const design=entry.design, quote=quotation(entry);
        const article=node('article',undefined,'design');article.dataset.designId=design.designId;
        const top=node('div',undefined,'design-top');
        const img=node('img');img.src=new URL(design.front.image,location.origin+'/').href;img.alt=design.publicName;img.loading='lazy';img.decoding='async';img.width=86;img.height=108;
        const title=node('div');title.append(node('div',design.band,'band'),node('h2',design.publicName),node('div',entry.code,'code'));top.append(img,title);
        const prices=node('div',undefined,'quote');prices.append(node('strong',labels[quote.model]+' · '+(color.value==='blanco'?'Blanco':'Negro')),node('p','Solo frente: '+money(quote.simple)),node('p','Frente y dorso: '+money(quote.double)));
        const actions=node('div',undefined,'actions');
        for(const [label,action] of [['Copiar enlace directo',()=>copy(entry.url)],['Copiar respuesta comercial',()=>copy(reply(entry))]]){
            const button=node('button',label);button.type='button';button.onclick=action;actions.append(button);
        }
        const share=node('a','Compartir por WhatsApp');share.href='https://wa.me/?text='+encodeURIComponent(reply(entry));share.target='_blank';share.rel='noopener noreferrer';actions.append(share);
        const open=node('a','Ver diseño ↗');open.href=entry.url;open.target='_blank';open.rel='noopener';actions.append(open);
        article.append(top,prices,actions);return article;
    }
    function append() {
        const fragment=document.createDocumentFragment();matches.slice(shown,shown+24).forEach(entry=>fragment.append(card(entry)));
        results.append(fragment);shown=Math.min(shown+24,matches.length);more.hidden=shown>=matches.length;
    }
    function search() {
        const tokens=normalize(query.value).split(' ').filter(Boolean);
        matches=entries.filter(entry=>(!band.value||entry.design.band===band.value)&&tokens.every(token=>entry.search.includes(token)));
        results.replaceChildren();shown=0;append();
        byId('commercialCount').textContent=matches.length+' diseños'+(!matches.length?' · Probá otro nombre o limpiá la búsqueda.':'');
        try{localStorage.setItem(preferenceKey,JSON.stringify({query:query.value,band:band.value,garment:garment.value,color:color.value}));}catch(_){}
    }
    async function load() {
        if(loading)return;loading=true;byId('commercialRetry').hidden=true;
        byId('commercialCount').textContent='Cargando catálogo…';
        try{
            const response=await fetch('/data/products.json',{cache:'no-cache'});
            if(!response.ok)throw new Error('catalog');
            const products=api.repairCatalogEncoding(await response.json());
            const productMap=new Map(products.map(product=>[Number(product.id),product]));
            entries=api.buildCatalogDesigns(products,configs).map(design=>{
                const code=design.orderCodeBase || '';
                const sources=design.sourceProductIds.map(id=>productMap.get(Number(id))).filter(Boolean);
                return {design,code,url:api.getDesignUrl(design,configs,location.origin),search:normalize([design.band,design.publicName,design.year,code,design.designId,...design.collectionIds,...design.otherFronts.map(ref=>ref.label),...sources.flatMap(product=>[product.name,...(product.tags||[])])].join(' '))};
            });
            band.replaceChildren(new Option('Todas las bandas',''));
            [...new Set(entries.map(entry=>entry.design.band))].sort((a,b)=>a.localeCompare(b,'es')).forEach(name=>band.add(new Option(name,name)));
            try{
                const saved=JSON.parse(localStorage.getItem(preferenceKey)||'null');
                if(saved){query.value=String(saved.query||'').slice(0,250);for(const [control,key] of [[band,'band'],[garment,'garment'],[color,'color']])if([...control.options].some(option=>option.value===saved[key]))control.value=saved[key];}
            }catch(_){}
            search();
        }catch(_){byId('commercialCount').textContent='No pudimos cargar el catálogo. Revisá la conexión y reintentá.';byId('commercialRetry').hidden=false;}
        finally{loading=false;}
    }
    byId('commercialSearch').onsubmit=event=>{event.preventDefault();clearTimeout(timer);search();};
    query.oninput=()=>{clearTimeout(timer);timer=setTimeout(search,120);};
    for(const control of [band,garment,color])control.onchange=search;
    byId('commercialReset').onclick=()=>{clearTimeout(timer);query.value='';band.value='';search();query.focus();};
    more.onclick=append;byId('commercialRetry').onclick=load;
    byId('commercialManualClose').onclick=()=>{byId('commercialManual').hidden=true;query.focus();};
    load();
})();
