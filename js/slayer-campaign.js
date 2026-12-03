(function initSlayerCampaign() {
    'use strict';

    document.querySelectorAll('[data-slayer-browse]').forEach(link => {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            showBandLandingFullArchive();
            if (link.dataset.slayerBrowse === 'sin_mangas') selectBandLandingGarment('sin_mangas');
            document.getElementById('productsGrid')?.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
    });
    const revealLinkedCollection = () => {
        const target = document.getElementById(location.hash.slice(1));
        if (target?.matches('details.slayer-optional-collection')) target.open = true;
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
            if (collection === 'argentina-2026') {
                const section = document.getElementById('argentina-2026');
                section.open = true;
                section.scrollIntoView({ behavior: 'instant', block: 'start' });
                return;
            }
            showBandLandingFullArchive();
            if (collection === 'sin_mangas') selectBandLandingGarment('sin_mangas');
            else if (collection) selectBandLandingCollection(collection);
            document.getElementById('productsGrid')?.scrollIntoView({ behavior: 'instant', block: 'start' });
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
