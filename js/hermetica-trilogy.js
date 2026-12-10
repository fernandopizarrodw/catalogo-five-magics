(() => {
    'use strict';
    if (document.body.dataset.band !== 'Hermetica') return;
    const cards = [...document.querySelectorAll('[data-trilogy-design]')];
    const form = document.getElementById('hermeticaTrilogyForm');
    const selects = [...form.querySelectorAll('select')];
    const priceNode = document.getElementById('hermeticaTrilogyPrice');
    const benefitNode = document.getElementById('hermeticaTrilogyBenefit');
    const savingNode = document.getElementById('hermeticaTrilogySaving');
    const errorNode = document.getElementById('hermeticaTrilogyError');
    const money = value => '$' + Math.round(value).toLocaleString('es-AR');
    let printMode = 'double';
    const source = 'hermetica_trilogy';
    let lastQuote = null;
    let pending = false;
    let clockTimer;

    function resolveEntries() {
        return cards.map(card => {
            const design = catalogDesignById.get(card.dataset.trilogyDesign);
            const image = card.dataset.trilogyImage;
            const doubleFront = design && getCatalogDesignFrontRefs(design).find(ref => ref.role === 'front' && isSameAssetPath(ref.image, image));
            const front = printMode === 'double' ? doubleFront : design && getCatalogDesignFrontRefs(design)
                .filter(ref=>ref.role==='front'&&ref.garment==='remera'&&!ref.garmentStyle&&ref.color!=='blanco'&&!/double|doble/.test(ref.defaultPrintMode||''))
                .sort((a,b)=>Number(b.preferredPreview)-Number(a.preferredPreview)||(a.modalOrder??1e6)-(b.modalOrder??1e6))[0];
            const back = design?.backOptions.find(ref => doubleFront?.autoSelectBack && FMDCatalogDesign.normalizeText(ref.selectionLabel || ref.label) === FMDCatalogDesign.normalizeText(doubleFront.autoSelectBack))
                || design?.backOptions.find(ref => isSameAssetPath(ref.image, image));
            return front && (printMode==='simple'||back) ? {design, front, back} : null;
        });
    }
    function isSameAssetPath(a,b) { return String(a||'').replace(/^\/+/, '') === String(b||'').replace(/^\/+/, ''); }
    function itemFor(entry, size, groupId = 'preview') {
        const rule = FMDBundleCampaigns.forSource(source,FMDYearEnd.now());
        return {
            id:entry.front.productId, variantIndex:entry.front.orderVariantIndex ?? entry.front.variantIndex,
            category:'Bandas Sugeridas', age:'adulto', cut:'clasica', garment:'remera_clasica', color:'negro',
            isDouble:printMode==='double', isCustom:false, size, designId:entry.design.designId,
            bundleOfferId:rule?.id,bundleGroupId:groupId,entrySource:source,
            frontCode:cart.generateCode(entry.front.productId, entry.front.orderVariantIndex ?? entry.front.variantIndex),
            backCode:printMode==='double' ? cart.generateCode(entry.back.productId, entry.back.variantIndex) : ''
        };
    }
    function quote() {
        const entries = resolveEntries();
        if (entries.some(entry=>!entry) || !window.FMDYearEnd?.trusted) return null;
        const items = entries.map((entry,index)=>itemFor(entry, selects[index].value));
        const method=selectedDeliveryMethod || (printMode==='double'?'retiro_andreani':'');
        const promotion=calculateVolumePromotion(items,method,selectedShippingZone);
        const shippingCost=promotion.bundleApplied ? promotion.shippingCost : FMDBundleCampaigns.shippingCost(method,selectedShippingZone,SHIPPING_ZONES,promotion.envioGratisPuntoAndreani,items.length);
        return {entries,items,...promotion,method,shippingCost};
    }
    const quoteKey = value => value && JSON.stringify([value.id,value.total,value.descuento,value.envioGratisPuntoAndreani,value.method,value.shippingCost,printMode]);
    function setText(node,text) { if(node.textContent!==text)node.textContent=text; }
    function refreshQuote() {
        const value = quote();
        lastQuote = value;
        document.querySelector('[data-trilogy-open]').disabled = resolveEntries().some(entry=>!entry);
        if (!value) {
            setText(priceNode,'Consultando promoción vigente…');
            setText(benefitNode,'');savingNode.hidden=true;
            form.querySelector('[type=submit]').disabled=true;
            return;
        }
        form.querySelector('[type=submit]').disabled=pending;
        setText(priceNode,money(value.total));
        const rule=FMDBundleCampaigns.forSource(source,FMDYearEnd.now());
        const campaignActive=rule&&FMDBundleCampaigns.active(rule,FMDYearEnd.now());
        document.querySelectorAll('[data-trilogy-print]').forEach(button=>{
            const mode=button.dataset.trilogyPrint,offer=rule?.offers[mode];
            const label=mode==='simple'?'Solo frente':'Frente y dorso';
            setText(button,label+(campaignActive?' · '+money(offer.price)+(offer.freePoint?' · Andreani gratis':' + envío'):''));
            button.setAttribute('aria-pressed',String(printMode===mode));button.disabled=pending;
        });
        setText(document.getElementById('hermeticaTrilogyDescription'),'Tres remeras clásicas negras, '+(printMode==='simple'?'con estampa frontal.':'con frente y dorso.')+' Elegí el talle de cada una.');
        setText(document.getElementById('hermeticaTrilogyFormDescription'),'Clásicas de hombre, negras, '+(printMode==='simple'?'con estampa frontal.':'con frente y dorso.')+' Para otros modelos y colores, abrí las opciones de cada diseño.');
        const terms=document.getElementById('hermeticaTrilogyTerms');terms.hidden=!campaignActive;
        if(campaignActive)setText(terms,'Hasta el '+new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',day:'2-digit',month:'2-digit',year:'numeric'}).format(Date.parse(rule.endsAt)-1)+' inclusive · Talles combinables · No acumulable.');
        const gift = value.giftAllowed;
        setText(benefitNode, value.bundleApplied ? value.description : (value.comparisonNote ? '10% OFF + envío gratis a punto Andreani. '+value.comparisonNote : gift
            ? 'Llevate una cuarta remera de estampa simple de regalo. Envío según destino; retiro en Villa Martelli sin cargo.'
            : '10% OFF + envío gratis a punto Andreani.'));
        savingNode.hidden = value.descuento <= 0;
        setText(document.getElementById('hermeticaTrilogyOriginalPrice'), value.descuento>0 ? money(value.subtotal) : '');
        setText(document.getElementById('hermeticaTrilogySavingText'), value.descuento>0 ? ' · Ahorrás '+money(value.descuento) : '');
        const shippingText=value.shippingCost===null?'Envío a confirmar según destino y modalidad.':value.method==='taller'?'Retiro en Villa Martelli sin cargo.':value.shippingCost===0?'Envío gratis a punto Andreani.':'Envío: '+money(value.shippingCost)+'.';
        setText(document.getElementById('hermeticaTrilogyFormQuote'),'Las tres remeras: '+money(value.total)+'. '+(gift?'Una remera simple de regalo a elección. ':'')+shippingText+(value.comparisonNote?' '+value.comparisonNote:''));
        clearTimeout(clockTimer);
        const now=FMDYearEnd.now();
        const boundary=now<FMDYearEnd.start?FMDYearEnd.start:now<FMDYearEnd.end?FMDYearEnd.end:null;
        const bundleBoundary=FMDBundleCampaigns.nextBoundary(now);
        const next=[boundary,bundleBoundary].filter(value=>value!==null).sort((a,b)=>a-b)[0];
        if(next!==undefined)clockTimer=setTimeout(refreshQuote,Math.min(2147483647,Math.max(1,next-now+10)));
    }
    async function syncQuote() {
        if (!await FMDYearEnd.sync()) {
            setText(errorNode,'No pudimos verificar la promoción vigente. Intentá nuevamente.');
            if(!lastQuote)setText(priceNode,'Promoción a confirmar. Tocá Armá tu trilogía para reintentar.');
            return null;
        }
        refreshQuote();
        return lastQuote;
    }
    function prepareSizes() {
        selects.forEach(select => {
            if (select.options.length>1) return;
            MODAL_SIZE_GUIDES.hombre.rows.forEach(row => select.add(new Option(row[0],row[0])));
        });
    }
    document.querySelector('[data-trilogy-open]').onclick=()=>{
        form.hidden=false;
        syncQuote();
        form.scrollIntoView({block:'start',behavior:'instant'});
        selects[0].focus({preventScroll:true});
        trackCatalogEvent('trilogy_open',{band:'Hermetica',entry_source:'hermetica_trilogy'});
    };
    // Viewing the artwork does not change the selected purchase format.
    document.querySelectorAll('[data-trilogy-view]').forEach(button=>button.onclick=()=>{
        const view=button.dataset.trilogyView;
        cards.forEach(card=>{
            const image=card.querySelector('img');
            image.src=view==='front'?card.dataset.trilogyFront:view==='back'?card.dataset.trilogyBack:card.dataset.trilogyImage;
            const label=card.querySelector('strong').textContent;
            const combined=view==='double'||(view==='back'&&isSameAssetPath(card.dataset.trilogyBack,card.dataset.trilogyImage));
            image.alt=label+' · '+(view==='front'?'Remera negra con estampa frontal':combined?'Frente y dorso con tracklist':'Dorso con tracklist');
        });
        document.querySelectorAll('[data-trilogy-view]').forEach(control=>control.setAttribute('aria-pressed',String(control===button)));
        document.getElementById('hermeticaTrilogyViewNote').hidden=view!=='back';
    });
    cards.forEach(card=>card.onclick=()=>{
        const entries=resolveEntries();
        const entry=entries[cards.indexOf(card)];
        if (!entry) return;
        openCatalogDesignPreview(entry.design.designId,'remera_clasica',printMode,entry.front.image);
        if(!selectedColor)selectColor('negro');
    });
    selects.forEach(select=>select.addEventListener('change',()=>setText(errorNode,'')));
    form.onsubmit=async event=>{
        event.preventDefault();
        if(pending || !form.reportValidity())return;
        if(selectingYearEndGift()) { setText(errorNode,'Para tu regalo, elegí una remera de estampa simple desde el catálogo.'); return; }
        pending=true;
        const before=quoteKey(lastQuote);
        form.querySelector('[type=submit]').disabled=true;
        try {
            const value=await syncQuote();
            if(!value)return;
            if(before && before!==quoteKey(value)) {
                setText(errorNode,'La promoción cambió. Revisá el precio actualizado y volvé a agregar la trilogía.');return;
            }
            const sizes=selects.map(select=>select.value);
            const allowed=new Set(MODAL_SIZE_GUIDES.hombre.rows.map(row=>row[0]));
            if(sizes.some(size=>!allowed.has(size))) { setText(errorNode,'Elegí un talle válido para cada disco.'); return; }
            const previous=[...cart.getCart()];
            const groupId=globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
            try {
                value.entries.forEach((entry,index)=>{
                    const item=itemFor(entry,sizes[index],groupId);
                    const added=cart.addToCart(item.id,item.variantIndex,item.isDouble,{
                        age:'adulto',size:sizes[index],cut:'clasica',color:'negro',category:'Bandas Sugeridas',garment:'remera_clasica',
                        designId:entry.design.designId,designName:entry.design.publicName,
                        frontName:entry.front.label,orderCodeBase:item.frontCode,frontImage:entry.front.image,
                        backName:item.isDouble?entry.back.label:'',backCode:item.backCode,backIndex:item.isDouble?entry.back.variantIndex:-1,backImage:item.isDouble?entry.back.image:'',
                        bundleOfferId:item.bundleOfferId,bundleGroupId:groupId,entrySource:source,
                        usesShownComposition:false
                    });
                    if(!added)throw new Error('No se pudo agregar una de las prendas');
                });
            } catch(error) {
                cart.cart=previous;cart.saveCart();cart.updateCartUI();
                setText(errorNode,'No se pudo completar la trilogía. Tu pedido anterior se conservó. Intentá nuevamente.');return;
            }
            value.entries.forEach((entry,index)=>trackCatalogEvent('add_to_cart',{
                band:'Hermetica',design_id:entry.design.designId,item_id:value.items[index].frontCode,
                garment:'remera_clasica',color:'negro',size:sizes[index],print_mode:printMode,
                value:calculateItemBasePrice(value.items[index]),currency:'ARS',quantity:1,entry_source:'hermetica_trilogy'
            }));
            if(!selectedDeliveryMethod&&printMode==='double')selectDeliveryMethod('retiro_andreani');
            setText(errorNode,'Las tres remeras se agregaron a tu pedido.');
            openCartPreview();
        } finally { pending=false;refreshQuote(); }
    };
    document.getElementById('hermeticaTrilogyConsult').onclick=async()=>{
        const value=await syncQuote();if(!value)return;
        const lines=value.entries.map((entry,index)=>{
            const item=value.items[index];
            return `${index+1}) ${entry.design.publicName}\n* Prenda: Remera clásica hombre negra · ${item.isDouble?'Frente y dorso':'Solo frente'}\n* Talle: ${selects[index].value || 'A confirmar'}\n* Frente: ${entry.front.label} (${item.frontCode})${item.isDouble?'\n* Dorso: '+entry.back.label+' ('+item.backCode+')':''}\n* Precio: ${money(calculateItemBasePrice(item))}`;
        });
        const message=['Hola Five Magics! Quiero la trilogía completa de Hermética.',...lines,
            'Subtotal: '+money(value.subtotal),value.descuento?(value.discountLabel||'10% OFF')+': -'+money(value.descuento):value.label,
            'Total de prendas: '+money(value.total),value.shippingCost===null?'Envío a confirmar según destino y modalidad.':value.method==='taller'?'Retiro en Villa Martelli sin cargo.':value.shippingCost===0?'Envío gratis a punto Andreani.':'Envío: '+money(value.shippingCost),
            value.shippingCost!==null?'Total con entrega: '+money(value.total+value.shippingCost):'',
            value.bundleApplied?'Promoción '+value.label+' · No acumulable · Hasta el '+value.validUntilLabel+' inclusive.':'',value.comparisonNote||'',
            value.giftAllowed?'Quiero elegir mi remera simple de regalo.':'',
            '¿Me confirmás cómo seguimos?'].filter(Boolean).join('\n\n');
        openWhatsapp(message,'hermetica_trilogy_consulta');
    };
    document.querySelectorAll('[data-trilogy-print]').forEach(button=>button.onclick=()=>{
        if(pending)return;printMode=button.dataset.trilogyPrint;setText(errorNode,'');refreshQuote();
    });
    window.addEventListener('fmd:bundle-campaign-change',refreshQuote);
    document.addEventListener('click',event=>{if(event.target.closest('[data-order-delivery]'))refreshQuote();});
    document.addEventListener('change',event=>{if(event.target.id==='shippingZone')refreshQuote();});
    const measures=document.createElement('div');measures.hidden=true;measures.className='hermetica-trilogy-measures';
    const table=document.createElement('table');table.innerHTML='<caption>Clásica hombre · Medidas aproximadas en cm (±5%)</caption><thead><tr><th>Talle</th><th>Ancho</th><th>Largo</th></tr></thead>';
    const tbody=document.createElement('tbody');MODAL_SIZE_GUIDES.hombre.rows.forEach(row=>{const tr=document.createElement('tr');row.forEach(value=>{const td=document.createElement('td');td.textContent=value;tr.append(td)});tbody.append(tr)});table.append(tbody);measures.append(table);
    const guide=form.querySelector('.hermetica-size-guide');guide.after(measures);guide.setAttribute('aria-expanded','false');guide.onclick=()=>{measures.hidden=!measures.hidden;guide.setAttribute('aria-expanded',String(!measures.hidden))};
    window.addEventListener('fmd:catalog-ready',()=>{prepareSizes();refreshQuote()});
    new MutationObserver(refreshQuote).observe(document.body,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncQuote()});
    window.addEventListener('focus',syncQuote);
    prepareSizes();refreshQuote();syncQuote();
})();
