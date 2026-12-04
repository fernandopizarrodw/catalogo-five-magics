(function initSlayerCampaign() {
    'use strict';
    // Only card images receive derivatives; modal artwork stays at full resolution.
    fetch('/data/slayer-thumbnails.json?v=20261204-assets3').then(response => {
        if (!response.ok) throw new Error('Thumbnail manifest unavailable');
        return response.json();
    }).then(manifest => {
        const apply = () => document.querySelectorAll('main img, #productsGrid img').forEach(img => {
            const path = decodeURIComponent(new URL(img.getAttribute('src'), location.href).pathname);
            const variants = manifest[path]?.map(url => `${url}?v=20261204-assets3`);
            if (!variants || img.dataset.optimized) return;
            img.dataset.optimized = 'true';
            img.srcset = `${variants[0]} 360w, ${variants[1]} 640w`;
            img.sizes = '(max-width: 700px) 45vw, 260px';
            img.src = variants[0];
        });
        new MutationObserver(apply).observe(document.querySelector('main'), {childList:true, subtree:true});
        apply();
    }).catch(() => {});


    function renderEditorials() {
        if (!catalogDesignById.size) return;
        const config = window.FMD_BAND_LANDING;
        document.querySelectorAll('[data-slayer-editorial]').forEach(grid => {
            const key = grid.dataset.slayerEditorial;
            const ids = key === 'sleeveless'
                ? config.designOrder.filter(id => getCatalogDesignSleevelessPreview(catalogDesignById.get(id))).slice(0, 4)
                : config.editorialSelections[key];
            grid.replaceChildren(...ids.map(id => {
                const design = catalogDesignById.get(id);
                if (!design) return document.createTextNode('');
                const preview = key === 'sleeveless' ? getCatalogDesignSleevelessPreview(design) : design.front;
                const button = document.createElement('button');
                button.type = 'button'; button.className = 'slayer-editorial-card';
                const img = document.createElement('img');
                img.src = preview.image; img.alt = preview.alt || design.publicName;
                img.loading = 'lazy'; img.decoding = 'async'; img.width = 1080; img.height = 1340;
                const title = document.createElement('strong'); title.textContent = design.publicName;
                const price = document.createElement('span'); price.textContent = getCatalogDesignCardPriceText(design, preview, key === 'sleeveless' ? 'sin_mangas' : 'remera');
                const cta = document.createElement('span'); cta.textContent = 'ELEGIR DISEÑO';
                if (key === 'sleeveless') button.append(img, title, price);
                else button.append(img, title);
                button.addEventListener('click', () => openCatalogDesign(id, key === 'sleeveless' ? 'sin_mangas' : 'remera_clasica', `slayer_${key}`));
                return button;
            }));
        });
    }
    const syncCombinations = () => {
        const section = document.getElementById('argentina-2026');
        section.hidden = bandLandingCollection !== 'argentina-2026';
        if (!section.hidden) section.open = true;
    };
    new MutationObserver(syncCombinations).observe(document.getElementById('productsGrid'), {childList:true});
    window.addEventListener('fmd:catalog-ready', renderEditorials);
    renderEditorials();
    document.querySelectorAll('[data-slayer-filter]').forEach(button => button.addEventListener('click', () => {
        showBandLandingFullArchive();
        if (button.dataset.slayerFilter === 'sin_mangas') selectBandLandingGarment('sin_mangas');
        else selectBandLandingCollection(button.dataset.slayerFilter);
        document.querySelector('.products-section').scrollIntoView({ behavior: 'instant', block: 'start' });
    }));
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link => link.addEventListener('click', () => {
        trackCatalogEvent('whatsapp_click', { contact_type: 'general_consultation', entry_source: link.id || 'slayer_header', band: 'Slayer' });
    }));
    document.querySelectorAll('[data-slayer-browse]').forEach(link => {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            showBandLandingFullArchive();
            if (link.dataset.slayerBrowse === 'sin_mangas') selectBandLandingGarment('sin_mangas');
            document.querySelector('.products-section')?.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
    });
    const revealLinkedCollection = () => {
        const target = document.getElementById(location.hash.slice(1));
        if (target?.matches('details.slayer-optional-collection')) {
            if (target.id === 'argentina-2026') {
                showBandLandingFullArchive();
                selectBandLandingCollection('argentina-2026');
                target.hidden = false;
            }
            target.open = true;
        }
    };
    revealLinkedCollection();
    window.addEventListener('hashchange', revealLinkedCollection);
    document.querySelectorAll('[data-slayer-combination-count]').forEach(counter => {
        counter.textContent = `(${document.querySelectorAll('[data-slayer-show-design]').length} combinaciones)`;
    });
    document.querySelectorAll('[data-slayer-access]').forEach(link => {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const collection = link.dataset.slayerAccess;
            showBandLandingFullArchive();
            if (collection === 'sin_mangas') selectBandLandingGarment('sin_mangas');
            else if (collection) selectBandLandingCollection(collection);
            document.querySelector('.products-section')?.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
    });
    document.querySelectorAll('[data-slayer-show-design]').forEach(link => {
        const price = document.createElement('strong');
        price.className = 'slayer-combination-price';
        price.textContent = `Clásica negra · Frente + dorso $${PRECIOS.doble.toLocaleString('es-AR')}`;
        link.querySelector('span').before(price);
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const designId = link.dataset.slayerShowDesign;
            if (!catalogDesignById.has(designId)) {
                showNotification('Estamos cargando los diseños. Probá de nuevo en un momento.', 2500);
                return;
            }
            openCatalogDesign(designId, 'remera_clasica', 'argentina_2026');
            selectColor('negro');
            const combination = currentModalSourceRefs.findIndex(ref =>
                Number(ref.productId) === Number(link.dataset.showProduct)
                && Number(ref.variantIndex) === Number(link.dataset.showVariant));
            if (combination >= 0) {
                applyCatalogPreviewSelection(currentModalSourceRefs[combination]);
                goToSlide(combination, false);
            }
            const back = getCatalogDesignBackChoices().find(ref =>
                Number(ref.productId) === Number(link.dataset.showBackProduct)
                && Number(ref.variantIndex) === Number(link.dataset.showBack));
            if (back && (selectedCatalogBackRef?.productId !== back.productId || selectedCatalogBackRef?.variantIndex !== back.variantIndex)) {
                selectCatalogDesignBack(back.productId, back.variantIndex);
            }
            enableSlayerCombinationPurchase();
        });
    });
    document.querySelectorAll('[data-slayer-3d-design]').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            const designId = link.getAttribute('data-slayer-3d-design');
            if (!catalogDesignById.has(designId)) {
                showNotification('Estamos cargando los diseños. Probá de nuevo en un momento.', 2500);
                return;
            }
            openCatalogDesign(designId, 'remera_clasica', 'ediciones_3d');
        });
    });
    document.querySelector('[data-slayer-3d-collection]')?.addEventListener('click', event => {
        event.preventDefault();
        currentSearch = '';
        document.getElementById('searchInput').value = '';
        selectBandLandingGarment('remera');
        selectBandLandingCollectionAndScroll('3d-fmd');
    });
})();
