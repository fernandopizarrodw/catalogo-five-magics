(() => {
    'use strict';
    if (document.body.dataset.band !== 'Hermetica') return;
    const grid = document.getElementById('productsGrid');
    const finalSection = document.getElementById('bandLandingFinal');
    const finalMarkup = finalSection.innerHTML;
    const labels = {all:'TODOS', black:'NEGRAS', sleeveless:'SIN MANGAS', white:'BLANCAS', double:'DOBLES', hoodie:'HOODIES', buzo:'BUZOS'};
    let mode = ({sin_mangas:'sleeveless', hoodie:'hoodie', buzo_cuello_redondo:'buzo'})[bandLandingGarment] || 'all';
    let thumbnails = {};
    const isDouble = ref => /double|doble/.test(ref.defaultPrintMode || '');
    const garment = ref => ref.garmentStyle === 'sin_mangas' ? 'sin_mangas' : ref.garment;
    const matches = ref => {
        if (ref.role !== 'front') return false;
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
            cards.forEach(template => {
                const design = catalogDesignById.get(template.dataset.designId);
                if (!design) return;
                const refs = getCatalogDesignFrontRefs(design).filter(matches).sort((a, b) =>
                    Number(b.preferredPreview) - Number(a.preferredPreview) || (a.modalOrder ?? 1e6) - (b.modalOrder ?? 1e6));
                const seen = new Set();
                refs.forEach(preview => {
                const key = [garment(preview), preview.color || 'negro', isDouble(preview)].join(':');
                if (seen.has(key)) return;
                seen.add(key);
                const card = template.cloneNode(true);
                card.dataset.hermeticaEnhanced = '1';
                card.dataset.preview = preview.image;
                card.dataset.garment = garment(preview);
                const image = card.querySelector('.catalog-design-media img');
                if (card.dataset.hermeticaImage !== preview.image) {
                    image.src = preview.image;
                    image.removeAttribute('srcset');
                    delete image.dataset.hermeticaThumb;
                    card.dataset.hermeticaImage = preview.image;
                }
                image.alt = preview.alt || design.publicName;
                card.querySelector('.catalog-design-price').textContent = getCatalogDesignCardPriceText(design, preview, garment(preview));
                card.querySelector('.catalog-design-cta').textContent = 'ELEGIR Y COMPRAR';
                let variant = card.querySelector('.catalog-design-subtitle');
                if (!variant) { variant = document.createElement('span'); variant.className = 'catalog-design-subtitle'; card.querySelector('.catalog-design-price').before(variant); }
                variant.textContent = `${garment(preview) === 'sin_mangas' ? 'Sin mangas' : garment(preview) === 'hoodie' ? 'Hoodie' : garment(preview) === 'buzo_cuello_redondo' ? 'Buzo' : 'Remera'} ${preview.color === 'blanco' ? 'blanca' : 'negra'} · ${isDouble(preview) ? 'Frente y dorso' : 'Solo frente'}`;
                card.querySelector('.catalog-design-card-main').onclick = () => {
                    openCatalogDesignPreview(design.designId, getBandLandingModalGarment(garment(preview)), isDouble(preview) ? 'double' : 'simple', preview.image);
                    if (!selectedColor) selectColor(preview.color || 'negro');
                };
                visibleCards.push(card);
                });
            });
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
            document.getElementById('productsCount').textContent = `${count} OPCIONES · ${labels[mode]}`;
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
    fetch('/images/banda_sugeridas/hermetica/thumbnails/manifest.json?v=9ae2a3e366')
        .then(response => response.json()).then(data => { thumbnails = data; enhance(); }).catch(() => {});
    enhance();
})();
