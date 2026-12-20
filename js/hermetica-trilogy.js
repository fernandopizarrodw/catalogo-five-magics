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
    const query = new URLSearchParams(location.search);
    const trialIds = cards.map(card => card.dataset.trilogyDesign).join(',');
    const linkTrial = query.get('trilogia') === trialIds;
    const draftKey = 'fmd_hermetica_trilogy_link_v1';
    let draft = {};
    if (linkTrial) { try { draft = JSON.parse(sessionStorage.getItem(draftKey)) || {}; } catch (_) {} }
    const groupId = draft.groupId || globalThis.crypto.randomUUID();
    const variantSelects = [];
    let trialOptions = [];
    let sharedOptions;
    function saveDraft() {
        if (!linkTrial) return;
        draft = { groupId, completed: Boolean(draft.completed), opened:!form.hidden, ...sharedOptions?.state(), choices: variantSelects.map((select,i) => ({variant:select.value,size:selects[i].value})) };
        try { sessionStorage.setItem(draftKey, JSON.stringify(draft)); } catch (_) {}
    }
    function trialItem(entry, size) {
        return {id:entry.front.productId,variantIndex:entry.front.orderVariantIndex ?? entry.front.variantIndex,
            category:'Bandas Sugeridas',age:'adulto',cut:entry.garment==='oversize'?'oversize':'clasica',
            garment:entry.garment,color:entry.front.color||'negro',isDouble:entry.mode==='double',isCustom:false,
            size,designId:entry.design.designId,
            frontCode:cart.generateCode(entry.front.productId,entry.front.orderVariantIndex ?? entry.front.variantIndex),
            backCode:entry.mode==='double'?cart.generateCode(entry.back.productId,entry.back.variantIndex):''};
    }
    function prepareTrial() {
        if (!linkTrial || !catalogDesignById.size) return;
        if (variantSelects.length) return;
        trialOptions = cards.map((card,i) => {
            const design = catalogDesignById.get(card.dataset.trilogyDesign);
            const options = [], seen = new Set();
            for (const front of getCatalogDesignFrontRefs(design).filter(ref=>ref.role==='front'&&ref.garment==='remera')) {
                const mode=/double|doble/.test(front.defaultPrintMode)?'double':'simple';
                const back=design.backOptions.find(ref=>front.autoSelectBack && FMDCatalogDesign.normalizeText(ref.selectionLabel||ref.label)===FMDCatalogDesign.normalizeText(front.autoSelectBack))
                    || design.backOptions.find(ref=>isSameAssetPath(ref.image,front.image));
                if(mode==='double'&&!back)continue;
                for(const garment of front.garmentStyle==='sin_mangas'?['sin_mangas']:['remera_clasica','oversize']) {
                    const key=[front.productId,front.variantIndex,garment,front.image].join('|');
                    const visual=[garment,front.color||'negro',mode,front.image,back?.image||''].join('|');
                    if(seen.has(visual))continue;seen.add(visual);
                    const model=garment==='sin_mangas'?'Sin mangas':garment==='oversize'?'Oversize':'Clásica hombre';
                    const label=model+' '+(front.color==='blanco'?'blanca':'negra')+' · '+(mode==='double'?'Frente y dorso · '+(back.selectionLabel||back.label):'Solo frente');
                    options.push({key,label,design,front,back,garment,mode});
                }
            }
            const variant=document.createElement('select');variant.required=true;variant.setAttribute('aria-label','Variante de '+design.publicName);
            variant.add(new Option('Elegí modelo, color y estampa',''));
            options.forEach(option=>variant.add(new Option(option.label,option.key)));
            selects[i].before(variant);variantSelects.push(variant);
            variant.value=draft.choices?.[i]?.variant||'';
            variant.onchange=()=>{updateTrialSize(i);saveDraft();setText(errorNode,'');refreshQuote();};
            return options;
        });
        selects.forEach((select,i)=>{select.addEventListener('change',saveDraft);updateTrialSize(i);select.value=draft.choices?.[i]?.size||'';});
        sharedOptions=FMDTrilogyOptions.mount({form,individual:form.querySelector('.hermetica-trilogy-sizes'),variants:variantSelects,sizes:selects,options:trialOptions,saved:draft,getSizes:garment=>MODAL_SIZE_GUIDES[garment==='sin_mangas'?'sin_mangas':garment==='oversize'?'oversize':'hombre'].rows.map(row=>row[0]),changed:()=>{saveDraft();refreshQuote();}});
    }
    function updateTrialSize(index) {
        const variant=trialOptions[index]?.find(option=>option.key===variantSelects[index]?.value);
        const select=selects[index], previous=select.value;
        const guide=MODAL_SIZE_GUIDES[variant?.garment==='sin_mangas'?'sin_mangas':variant?.garment==='oversize'?'oversize':'hombre'];
        select.replaceChildren(new Option('Elegí talle',''));guide.rows.forEach(row=>select.add(new Option(row[0],row[0])));
        select.value=[...select.options].some(option=>option.value===previous)?previous:'';
        if(variant)cards[index].querySelector('img').src=variant.front.image;
    }
    let printMode = 'double';
    const source = 'hermetica_trilogy';
    const analyticsSource = linkTrial ? 'hermetica_trilogy_link' : source;
    let lastQuote = null;
    let pending = false;
    let clockTimer;

    function resolveEntries() {
        if(linkTrial) return cards.map((card,i)=>trialOptions[i]?.find(option=>option.key===variantSelects[i]?.value)||null);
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
        if(linkTrial)return trialItem(entry,size);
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
        const trio = entries.map((entry,index)=>itemFor(entry, selects[index].value));
        const items = linkTrial ? [...cart.getCart(),...(draft.completed?[]:trio)] : trio;
        const method=selectedDeliveryMethod || (linkTrial||printMode==='double'?'retiro_andreani':'');
        const promotion=calculateVolumePromotion(items,method,selectedShippingZone);
        const shippingCost=promotion.bundleApplied ? promotion.shippingCost : getStandardShippingCost(method,items.length,selectedShippingZone,items);
        return {entries,items,trio,...promotion,method,shippingCost};
    }
    const quoteKey = value => value && JSON.stringify([value.id,value.total,value.descuento,value.envioGratisPuntoAndreani,value.method,value.shippingCost,printMode]);
    function setText(node,text) { if(node.textContent!==text)node.textContent=text; }
    function refreshQuote() {
        const value = quote();
        lastQuote = value;
        if(linkTrial){refreshTrial(value);return;}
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
        const campaignActive=!FMDYearEnd.active()&&rule&&FMDBundleCampaigns.active(rule,FMDYearEnd.now());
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
        const anniversary = FMDYearEnd.active();
        setText(benefitNode, anniversary ? '15% OFF · Envío gratis a punto Andreani' : value.bundleApplied ? value.description : (value.comparisonNote ? '10% OFF + envío gratis a punto Andreani. '+value.comparisonNote : '10% OFF + envío gratis a punto Andreani.'));
        savingNode.hidden = value.descuento <= 0;
        setText(document.getElementById('hermeticaTrilogyOriginalPrice'), value.descuento>0 ? money(value.subtotal) : '');
        setText(document.getElementById('hermeticaTrilogySavingText'), value.descuento>0 ? ' · Ahorrás '+money(value.descuento) : '');
        const shippingText=value.shippingCost===null?'Envío a confirmar según destino y modalidad.':value.method==='taller'?'Retiro en Villa Martelli sin cargo.':value.shippingCost===0?'Envío gratis a punto Andreani.':'Envío: '+money(value.shippingCost)+'.';
        setText(document.getElementById('hermeticaTrilogyFormQuote'),'Las tres remeras: '+money(value.total)+'. '+(anniversary?'15% OFF de aniversario. ':'')+shippingText+(value.comparisonNote?' '+value.comparisonNote:''));
        clearTimeout(clockTimer);
        const now=FMDYearEnd.now();
        const boundary=now<FMDYearEnd.start?FMDYearEnd.start:now<FMDYearEnd.end?FMDYearEnd.end:null;
        const bundleBoundary=FMDBundleCampaigns.nextBoundary(now);
        const next=[boundary,bundleBoundary].filter(value=>value!==null).sort((a,b)=>a-b)[0];
        if(next!==undefined)clockTimer=setTimeout(refreshQuote,Math.min(2147483647,Math.max(1,next-now+10)));
    }
    function refreshTrial(value) {
        const complete=resolveEntries().every(Boolean);
        const added=draft.completed || cart.getCart().some(item=>item.trilogyLinkGroup===groupId);
        form.querySelector('[type=submit]').disabled=pending||added||!value;
        document.querySelector('[data-trilogy-open]').disabled=false;
        const includesOtherItems=cart.getCart().some(item=>item.trilogyLinkGroup!==groupId);
        const displayTotal=value?value.total+(includesOtherItems?(value.shippingCost||0):0):0;
        setText(priceNode,value?(includesOtherItems?'Tu pedido completo: ':'Las 3 remeras: ')+money(displayTotal)+(includesOtherItems&&value.shippingCost===null?' · Envío a confirmar':''):complete?'Verificando promoción…':'Elegí tus opciones para ver el total');
        savingNode.hidden=!value||value.descuento<=0;
        setText(document.getElementById('hermeticaTrilogyOriginalPrice'),value?money(value.subtotal):'');
        setText(document.getElementById('hermeticaTrilogySavingText'),value?' · Ahorrás '+money(value.descuento):'');
        setText(benefitNode,value&&includesOtherItems?'Incluye lo que ya tenías en el carrito.':'');
        setText(document.getElementById('hermeticaTrilogyFormQuote'),value?(value.shippingCost===null?'Envío a confirmar.':value.method==='taller'?'Retiro sin cargo.':value.shippingCost===0?'Envío gratis a punto Andreani.':'Envío: '+money(value.shippingCost)+'. Total con envío: '+money(value.total+value.shippingCost)+'.'):'');
        if(added)setText(errorNode,'Esta trilogía ya se agregó. Podés revisar o editar las prendas en el carrito.');
        clearTimeout(clockTimer);
        const now=FMDYearEnd.now();const boundary=now<FMDYearEnd.start?FMDYearEnd.start:now<FMDYearEnd.end?FMDYearEnd.end:null;
        if(boundary!==null)clockTimer=setTimeout(syncQuote,Math.min(2147483647,Math.max(1,boundary-now+10)));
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
        if(linkTrial){document.querySelector('[data-trilogy-open]').hidden=true;saveDraft();}
        syncQuote();
        form.scrollIntoView({block:'start',behavior:'instant'});
        (linkTrial?form.querySelector('.trilogy-shared-fields select'):selects[0])?.focus({preventScroll:true});
        trackCatalogEvent('trilogy_open',{band:'Hermetica',entry_source:analyticsSource});
    };
    document.querySelectorAll('[data-trilogy-back-preview]').forEach(button=>button.onclick=()=>{
        const image=button.querySelector('img');
        const card=button.closest("article").querySelector("[data-trilogy-design]");
        openZoom(card.dataset.trilogyBack,image.alt);
    });
    cards.forEach(card=>card.onclick=()=>{
        if(linkTrial){openZoom(card.querySelector('img').src,card.querySelector('img').alt);return;}
        const entries=resolveEntries();
        const entry=entries[cards.indexOf(card)];
        if (!entry) return;
        openCatalogDesignPreview(entry.design.designId,'remera_clasica',printMode,entry.front.image);
        if(!selectedColor)selectColor('negro');
    });
    selects.forEach(select=>select.addEventListener('change',()=>setText(errorNode,'')));
    form.onsubmit=async event=>{
        event.preventDefault();
        if(pending || (linkTrial && (draft.completed || cart.getCart().some(item=>item.trilogyLinkGroup===groupId))) || !form.reportValidity())return;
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
            const allowed=new Set(linkTrial?selects.flatMap(select=>[...select.options].map(option=>option.value).filter(Boolean)):MODAL_SIZE_GUIDES.hombre.rows.map(row=>row[0]));
            if(sizes.some(size=>!allowed.has(size))) { setText(errorNode,'Elegí un talle válido para cada disco.'); return; }
            const previous=[...cart.getCart()];
            const bundleGroupId=globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
            try {
                value.entries.forEach((entry,index)=>{
                    const item=itemFor(entry,sizes[index],bundleGroupId);
                    const added=cart.addToCart(item.id,item.variantIndex,item.isDouble,{
                        age:'adulto',size:sizes[index],cut:item.cut,color:item.color,category:item.category,garment:item.garment,
                        designId:entry.design.designId,designName:entry.design.publicName,
                        frontName:entry.front.label,orderCodeBase:item.frontCode,frontImage:entry.front.image,
                        backName:item.isDouble?entry.back.label:'',backCode:item.backCode,backIndex:item.isDouble?entry.back.variantIndex:-1,backImage:item.isDouble?entry.back.image:'',
                        bundleOfferId:item.bundleOfferId,bundleGroupId:groupId,entrySource:source,
                        usesShownComposition:false
                    });
                    if(!added)throw new Error('No se pudo agregar una de las prendas');
                    if(linkTrial)cart.getCart()[cart.getCart().length-1].trilogyLinkGroup=groupId;
                });
            } catch(error) {
                cart.cart=previous;cart.saveCart();cart.updateCartUI();
                setText(errorNode,'No se pudo completar la trilogía. Tu pedido anterior se conservó. Intentá nuevamente.');return;
            }
            if(linkTrial){cart.saveCart();draft.completed=true;saveDraft();}
            value.entries.forEach((entry,index)=>{
                const item=(linkTrial?value.trio:value.items)[index];
                const sleeveless=item.garment==='sin_mangas';
                trackCatalogEvent('add_to_cart',{
                    band:'Hermetica',design_id:entry.design.designId,item_id:item.frontCode,
                    garment:sleeveless?'sin_mangas':'remera',
                    garment_variant:sleeveless?undefined:item.cut==='oversize'?'oversize_unisex':'hombre_clasica',
                    color:item.color,size:item.size,print_mode:item.isDouble?'double':'simple',
                    value:calculateItemBasePrice(item),currency:'ARS',quantity:1,entry_source:analyticsSource
                });
            });
            if(!selectedDeliveryMethod&&(linkTrial||printMode==='double'))selectDeliveryMethod('retiro_andreani');
            setText(errorNode,'Las tres remeras se agregaron a tu pedido.');
            openCartPreview();
        } finally { pending=false;refreshQuote(); }
    };
    document.getElementById('hermeticaTrilogyConsult').onclick=async()=>{
        const value=await syncQuote();if(!value)return;
        const items=value.entries.map((entry,index)=>({...value.items[index],band:'Hermética',productName:entry.design.publicName,frontName:entry.front.label,backName:entry.back?.label}));
        const totals={...value,envio:value.shippingCost||0,shippingPending:value.shippingCost===null,total:value.total+(value.shippingCost||0),promotion:value};
        const summary=formatWhatsappOrderSummary(items,calculateCartItemPrices(items),totals,value.method,FMDYearEnd.active());
        const message='Hola! Quiero hacer este pedido:\n\n'+summary+'\n\n'+formatWhatsappCustomer(getShippingCustomerData(),value.method)+'\n\nQuiero confirmar el pedido y coordinar el pago';
        openWhatsapp(message,'hermetica_trilogy_consulta');
    };
    document.querySelectorAll('[data-trilogy-print]').forEach(button=>button.onclick=()=>{
        if(pending)return;printMode=button.dataset.trilogyPrint;setText(errorNode,'');refreshQuote();
    });
    window.addEventListener('fmd:bundle-campaign-change',refreshQuote);
    window.addEventListener('fmd:campaign-change',refreshQuote);
    document.addEventListener('click',event=>{if(event.target.closest('[data-order-delivery]'))refreshQuote();});
    document.addEventListener('change',event=>{if(event.target.id==='shippingZone')refreshQuote();});
    const measures=document.createElement('div');measures.hidden=true;measures.className='hermetica-trilogy-measures';
    const table=document.createElement('table');table.innerHTML='<caption>Clásica hombre · Medidas aproximadas en cm (±5%)</caption><thead><tr><th>Talle</th><th>Ancho</th><th>Largo</th></tr></thead>';
    const tbody=document.createElement('tbody');MODAL_SIZE_GUIDES.hombre.rows.forEach(row=>{const tr=document.createElement('tr');row.forEach(value=>{const td=document.createElement('td');td.textContent=value;tr.append(td)});tbody.append(tr)});table.append(tbody);measures.append(table);
    const guide=form.querySelector('.hermetica-size-guide');guide.after(measures);guide.setAttribute('aria-expanded','false');guide.onclick=()=>{measures.hidden=!measures.hidden;guide.setAttribute('aria-expanded',String(!measures.hidden))};
    window.addEventListener('fmd:catalog-ready',()=>{prepareSizes();prepareTrial();refreshQuote()});
    new MutationObserver(refreshQuote).observe(document.body,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncQuote()});
    window.addEventListener('focus',syncQuote);
    if(linkTrial){
        form.hidden=!draft.opened;form.classList.add('hermetica-trilogy-link');
        document.getElementById('hermeticaTrilogy').dataset.trilogyLink='true';
        document.querySelector('.hermetica-trilogy-formats').style.display='none';
        document.querySelector('[data-trilogy-open]').textContent='QUIERO ESTA TRILOGÍA';
        document.querySelector('[data-trilogy-open]').hidden=Boolean(draft.opened);
        priceNode.style.fontSize='1.5rem';
        document.getElementById('hermeticaTrilogyTerms').hidden=true;
        document.getElementById('hermeticaTrilogyConsult').style.display='none';
        form.querySelector('h3').textContent='ELEGÍ PARA LAS TRES';
        form.querySelector('[type=submit]').textContent='AGREGAR LAS 3 AL PEDIDO';
        const totals=document.createElement('div');totals.className='trilogy-link-totals';
        form.querySelector('[type=submit]').before(totals);totals.append(priceNode,savingNode,benefitNode,document.getElementById('hermeticaTrilogyFormQuote'));
        setText(document.getElementById('hermeticaTrilogyDescription'),'Los tres discos de estudio. Armá tu trilogía.');
        setText(document.getElementById('hermeticaTrilogyFormDescription'),'Modelo, color, talle y estampa para las tres.');
        const review=document.createElement('button');review.type='button';review.textContent='VER MI PEDIDO';review.onclick=()=>openCartPreview();form.append(review);
        form.querySelector('.hermetica-size-guide').textContent='VER MEDIDAS POR MODELO';
        form.querySelector('.hermetica-size-guide').onclick=()=>{measures.hidden=!measures.hidden;measures.replaceChildren();for(const key of ['hombre','oversize','sin_mangas']){const table=document.createElement('table');const caption=document.createElement('caption');caption.textContent=key==='hombre'?'Clásica hombre':key==='oversize'?'Oversize':'Sin mangas';table.append(caption);for(const row of [['Talle','Ancho','Largo'],...MODAL_SIZE_GUIDES[key].rows]){const tr=document.createElement('tr');for(const value of row){const td=document.createElement('td');td.textContent=value;tr.append(td)}table.append(tr)}measures.append(table)}};
    }
    prepareSizes();prepareTrial();refreshQuote();syncQuote();
})();
