(() => {
    'use strict';
    if (document.body.dataset.band !== 'Hermetica') return;
    const grid = document.getElementById('productsGrid');
    const albums = ['hermetica-1989', 'hermetica-interpretes', 'hermetica-acido-argentino', 'hermetica-victimas-del-vaciamiento'];
    const labels = {all:'TODOS', black:'NEGRAS', sleeveless:'SIN MANGAS', white:'BLANCAS', double:'DOBLES', hoodie:'HOODIES', buzo:'BUZOS'};
    let mode = ({sin_mangas:'sleeveless', hoodie:'hoodie', buzo_cuello_redondo:'buzo'})[bandLandingGarment] || 'all';
    let thumbnails = {};
    const isDouble = ref => /double|doble/.test(ref.defaultPrintMode || '');
    const garment = ref => ref.garmentStyle === 'sin_mangas' ? 'sin_mangas' : ref.garment;
    const matches = ref => {
        if (ref.role !== 'front') return false;
        if (mode === 'sleeveless') return garment(ref) === 'sin_mangas';
        if (mode === 'hoodie' || mode === 'buzo') return ref.garment === (mode === 'buzo' ? 'buzo_cuello_redondo' : 'hoodie');
        if (ref.garment !== 'remera' || ref.garmentStyle === 'sin_mangas') return false;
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
            const cards = [...grid.querySelectorAll('.catalog-design-card')];
            const groups = [[], []];
            cards.forEach(card => {
                const design = catalogDesignById.get(card.dataset.designId);
                if (!design) return;
                const refs = getCatalogDesignFrontRefs(design).filter(matches).sort((a, b) =>
                    Number(b.preferredPreview) - Number(a.preferredPreview) || (a.modalOrder ?? 1e6) - (b.modalOrder ?? 1e6));
                const preview = refs[0];
                if (!preview) return;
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
                card.querySelector('.catalog-design-card-main').onclick = () => openCatalogDesignPreview(
                    design.designId, getBandLandingModalGarment(garment(preview)), isDouble(preview) ? 'double' : 'simple', preview.image);
                groups[albums.includes(design.designId) ? 0 : 1].push(card);
            });
            groups[0].sort((a, b) => albums.indexOf(a.dataset.designId) - albums.indexOf(b.dataset.designId));
            const fragment = document.createDocumentFragment();
            groups.forEach((items, index) => {
                if (!items.length) return;
                const section = document.createElement('section');
                section.className = 'hermetica-group';
                section.dataset.hermeticaGroup = index ? 'bonus' : 'albums';
                const title = document.createElement('h3');
                title.id = index ? 'hermeticaBonusTitle' : 'hermeticaAlbumsTitle';
                title.textContent = index ? 'BONUS TRACKS' : 'DISCOS';
                section.setAttribute('aria-labelledby', title.id);
                const list = document.createElement('div');
                list.className = 'products-grid catalog-design-grid';
                list.append(...items);
                section.append(title, list);
                fragment.append(section);
            });
            if (cards.length) {
                grid.replaceChildren(fragment);
                if (!grid.childElementCount) {
                    const empty = document.createElement('p');
                    empty.className = 'hermetica-empty';
                    empty.textContent = 'No hay diseños con esta combinación. Probá otro filtro o VER TODO.';
                    grid.append(empty);
                }
            }
            const count = groups.reduce((sum, items) => sum + items.length, 0);
            document.getElementById('productsCount').textContent = `${count} DISEÑOS · ${labels[mode]}`;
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
    fetch('/images/banda_sugeridas/hermetica/thumbnails/manifest.json?v=af3f617936')
        .then(response => response.json()).then(data => { thumbnails = data; enhance(); }).catch(() => {});
    enhance();
})();
