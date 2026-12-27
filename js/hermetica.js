(() => {
    'use strict';
    if (document.body.dataset.band !== 'Hermetica') return;
    const grid = document.getElementById('productsGrid');
    const finalSection = document.getElementById('bandLandingFinal');
    const finalMarkup = finalSection.innerHTML;
    const labels = {all:'TODOS', black:'NEGRAS', sleeveless:'SIN MANGAS', white:'BLANCAS', double:'DOBLES', hoodie:'HOODIES', buzo:'BUZOS'};
    let mode = ({sin_mangas:'sleeveless', hoodie:'hoodie', buzo_cuello_redondo:'buzo'})[bandLandingGarment] || 'all';
    let thumbnails = {};
    let browsingAll = true;
    const families = [
        {key:'acido', title:'Ácido Argentino · 1991', primary:'hermetica-acido-argentino-original-logo-blanco', ids:['hermetica-acido-argentino','hermetica-acido-argentino-original-logo-blanco','hermetica-acido-argentino-logo-argentino'], labels:['Logo acero','Original · Logo blanco','Logo argentino']},
        {key:'victimas', title:'Víctimas del Vaciamiento · 1994', primary:'hermetica-victimas-del-vaciamiento', ids:['hermetica-victimas-del-vaciamiento','hermetica-victimas-logo-blanco'], labels:['Logo rojo','Logo blanco']}
    ];
    const featuredIds = new Set(['hermetica-v8-el-metal-nunca-muere', 'hermetica-1989', ...families.flatMap(f=>f.ids)]);
    const familyFor = id => families.find(f=>f.ids.includes(id));
    const isDouble = ref => /double|doble/.test(ref.defaultPrintMode || '');
    const garment = ref => ref.garmentStyle === 'sin_mangas' ? 'sin_mangas' : ref.garment;
    const matches = ref => {
        if (ref.role !== 'front') return false;
        if (mode === 'all' && browsingAll) return ref.garment === 'remera';
        if (mode === 'sleeveless') return garment(ref) === 'sin_mangas';
        if (mode === 'hoodie' || mode === 'buzo') return ref.garment === (mode === 'buzo' ? 'buzo_cuello_redondo' : 'hoodie');
        if (ref.garment !== 'remera') return false;
        if (mode === 'all') return true;
        if (mode === 'double') return isDouble(ref);
        if (ref.garmentStyle === 'sin_mangas') return false;
        if (mode === 'white') return ref.color === 'blanco';
        if (mode === 'black') return ref.color !== 'blanco';
        return mode !== 'double' || isDouble(ref);
    };
    function optimizeImages() {
        document.querySelectorAll('main img').forEach(img => {
            const variants = thumbnails[decodeURIComponent(new URL(img.src, location.href).pathname)];
            if (!variants || img.dataset.hermeticaThumb) return;
            img.dataset.hermeticaThumb = '1';
            img.srcset = `${variants[0]} 360w, ${variants[1]} 720w`;
            img.sizes = '(max-width:700px) 46vw, 350px';
            img.src = variants[0];
        });
    }
    function enhance() {
        observer.disconnect();
        try {
            document.getElementById('catalogBandSleeveless')?.remove();
            if (finalSection.classList.contains('band-landing-custom-growing')) {
                finalSection.innerHTML = finalMarkup;
                finalSection.classList.remove('band-landing-custom-growing');
            }
            const cards = [...new Map([...grid.querySelectorAll('.catalog-design-card')].map(card => [card.dataset.designId, card])).values()];
            const visibleCards = [];
            const seenFamilies = new Set();
            const expanded = browsingAll && mode === 'all';
            const focused = browsingAll || mode !== 'all' || currentSearch || bandLandingCollection;
            cards.forEach(template => {
                const id = template.dataset.designId;
                const family = expanded ? null : familyFor(id);
                const key = family?.key || id;
                if (seenFamilies.has(key)) return;
                seenFamilies.add(key);
                if (!focused && featuredIds.has(id)) return;
                const members = (family?.ids || [id]).filter(member => !currentSearch || getCatalogDesignResults().some(design=>design.designId===member));
                const refs = members.flatMap(member => {
                    const design = catalogDesignById.get(member);
                    return design ? getCatalogDesignFrontRefs(design).filter(matches).map(ref=>({...ref, design})) : [];
                }).sort((a,b) => Number(b.design.designId === family?.primary) - Number(a.design.designId === family?.primary)
                    || Number(b.preferredPreview)-Number(a.preferredPreview) || (a.modalOrder??1e6)-(b.modalOrder??1e6));
                let preview = refs[0];
                let exactMatch = false;
                if (currentSearch) {
                    for (const member of members) {
                        const design = catalogDesignById.get(member);
                        const exact = getCatalogDesignExactCodeRef(design, currentSearch);
                        if (exact) { preview = {...exact, design, defaultPrintMode:exact.role==='back'?'double':exact.defaultPrintMode}; exactMatch = true; break; }
                    }
                }
                if (!preview) return;
                const seenPreviews = new Set();
                const previews = expanded && !exactMatch ? refs.filter(ref=>{
                    const key=JSON.stringify([garment(ref),ref.color||'negro',isDouble(ref),ref.image,ref.autoSelectBack||'']);
                    if(seenPreviews.has(key))return false;
                    seenPreviews.add(key);return true;
                }) : [preview];
                previews.forEach(preview=>{
                    const design = preview.design;
                    const card = template.cloneNode(true);
                    card.dataset.hermeticaEnhanced = '1';
                    card.dataset.hermeticaFamily = key;
                    card.dataset.designId = design.designId;
                    card.dataset.preview = preview.image;
                    card.dataset.garment = garment(preview);
                    const image = card.querySelector('.catalog-design-media img');
                    image.src = preview.image;
                    image.removeAttribute('srcset');
                    delete image.dataset.hermeticaThumb;
                    image.alt = preview.alt || design.publicName;
                    card.querySelector('.catalog-design-copy > strong').textContent = (family?.title || design.publicName).replace(/^Herm[ée]tica\s*[·:–-]\s*/iu, '');
                    card.querySelector('.catalog-design-band')?.remove();
                    card.querySelectorAll('.catalog-design-badge.is-new').forEach(badge=>badge.remove());
                    const badges=card.querySelector('.catalog-design-badges');
                    if(badges && !badges.childElementCount)badges.remove();
                    card.querySelector('.catalog-design-price').textContent = getCatalogDesignCardPriceText(design, preview, garment(preview));
                    card.querySelector('.catalog-design-cta').textContent = getCatalogDesignCardCtaLabel(garment(preview));
                    card.querySelector('.catalog-design-subtitle')?.remove();
                    if(expanded){
                        const subtitle=document.createElement('span');subtitle.className='catalog-design-subtitle';
                        const name=({remera:'Remera clásica',sin_mangas:'Sin mangas',hoodie:'Hoodie',buzo_cuello_redondo:'Buzo'})[garment(preview)]||'Remera';
                        subtitle.textContent=name+' · '+(preview.color==='blanco'?'Blanca':'Negra');
                        card.querySelector('.catalog-design-copy > strong').after(subtitle);
                    }
                    const main = card.querySelector('.catalog-design-card-main');
                    main.setAttribute('aria-label', 'Ver opciones de '+(family?.title || design.publicName));
                    main.onclick = () => {
                        openCatalogDesignPreview(design.designId, getBandLandingModalGarment(garment(preview)), isDouble(preview) ? 'double' : 'simple', preview.image);
                        if (!selectedColor) selectColor(preview.color || 'negro');
                    };
                    visibleCards.push(card);
                });
            });
            if(expanded)visibleCards.sort((a,b)=>Number(['hoodie','buzo_cuello_redondo'].includes(a.dataset.garment))-Number(['hoodie','buzo_cuello_redondo'].includes(b.dataset.garment)));
            if (cards.length) {
                grid.replaceChildren(...visibleCards);
                if (!grid.childElementCount) {
                    const empty = document.createElement('p');
                    empty.className = 'hermetica-empty';
                    empty.textContent = 'No hay diseños con esta combinación. Probá otro filtro o VER TODO.';
                    grid.append(empty);
                }
            }
            const count = visibleCards.length;
            document.getElementById('productsCount').textContent = `${count} ${expanded ? 'OPCIONES' : 'DISEÑOS'} · ${focused ? labels[mode] : "MÁS DISEÑOS DE LA H"}`;
            document.querySelectorAll('[data-hermetica-filter]').forEach(button => {
                const active = button.dataset.hermeticaFilter === mode;
                button.classList.toggle('active', active);
                button.setAttribute('aria-pressed', String(active));
            });
            optimizeImages();
        } finally {
            observer.observe(grid, {childList: true});
        }
    }
    const observer = new MutationObserver(enhance);
    observer.observe(grid, {childList: true});
    window.addEventListener('fmd:catalog-ready', enhance);
    document.querySelectorAll('[data-hermetica-filter]').forEach(button => {
        button.onclick = () => {
            browsingAll = true;
            mode = button.dataset.hermeticaFilter;
            if (mode === 'all') showBandLandingFullArchive();
            else {
                bandLandingCollection = '';
                selectBandLandingGarment(({sleeveless:'sin_mangas', hoodie:'hoodie', buzo:'buzo_cuello_redondo'})[mode] || 'remera');
            }
            trackCatalogEvent('archive_filter_garment', {band:'Hermetica', garment:mode});
            document.getElementById('bandCatalogTitle').scrollIntoView({block:'start', behavior:'instant'});
        };
    });
    document.querySelector('[data-hermetica-explore]').onclick = event => {
        event.preventDefault();
        document.querySelector('[data-hermetica-filter="all"]').click();
    };
    function updateArtChoices() {
        const modal = document.getElementById('modal');
        if (!modal.classList.contains('active')) return;
        const family = familyFor(currentCatalogDesign?.designId);
        let nav = document.getElementById('hermeticaArtChoices');
        if (!family) { nav?.remove(); return; }
        const state = family.key+':'+currentCatalogDesign.designId;
        if (nav?.dataset.state === state) return;
        if (!nav) { nav=document.createElement('div'); nav.id='hermeticaArtChoices'; document.getElementById('modalName').after(nav); }
        nav.dataset.state=state;
        nav.setAttribute('aria-label','Otras versiones de '+family.title);
        const label=document.createElement('strong');label.textContent='VERSIONES DEL DISEÑO';
        nav.replaceChildren(label);
        family.ids.forEach((id,index)=>{
            const button=document.createElement('button');button.type='button';button.textContent=family.labels[index];
            button.setAttribute('aria-pressed', String(id===currentCatalogDesign.designId));
            button.onclick=()=>{
                const previous={garment:selectedModalGarment,color:selectedColor,size:selectedSize};
                openCatalogDesign(id,previous.garment);
                if(previous.color)selectColor(previous.color);
                if(previous.size && selectedModalGarment===previous.garment)selectSize(previous.size);
                updateArtChoices();
            };
            nav.append(button);
        });
    }
    new MutationObserver(updateArtChoices).observe(document.getElementById('modal'),{attributes:true,attributeFilter:['class']});
    new MutationObserver(updateArtChoices).observe(document.getElementById('modalName'),{childList:true});
    fetch('/images/banda_sugeridas/hermetica/thumbnails/manifest.json?v=v8-versions-20261227')
        .then(response => response.json()).then(data => { thumbnails = data; enhance(); }).catch(() => {});
    enhance();
})();
