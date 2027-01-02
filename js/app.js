const WITHDRAWN_PRODUCT_IDS = window.FMDCatalogCommerce.WITHDRAWN_PRODUCT_IDS;
function isWithdrawnCatalogItem(item) {
    return window.FMDCatalogCommerce.isWithdrawnCatalogItem(...arguments);
}
function archiveWithdrawnCartItems(items) {
    const withdrawn = items.filter(isWithdrawnCatalogItem);
    if (!withdrawn.length) return items;
    const active = items.filter(item => !isWithdrawnCatalogItem(item));
    try {
        const history = JSON.parse(localStorage.getItem('fmd_withdrawn_cart_private_v1') || '[]');
        history.push({ archivedAt: new Date().toISOString(), items: withdrawn });
        localStorage.setItem('fmd_withdrawn_cart_private_v1', JSON.stringify(history));
        localStorage.setItem('fmd_cart', JSON.stringify(active));
    } catch (_) { /* Keep the original stored record if storage is unavailable. */ }
    return active;
}

function yearEndActive() { return Boolean(window.FMDYearEnd?.active()); }
function yearEndExtra(item) {
    return Number(item.personalizationExtra ?? (isCustomCartItem(item) ? getPersonalizationExtra(true,item.isDouble,item.customPrintCount||1) : 0));
}
function normalizeYearEndGifts(items) {
    if(!window.FMDYearEnd?.trusted)return items;
    const retired=[];
    const result=items.filter(item=>{
        if(!item.yearEndGift)return true;
        retired.push(item);return false;
    });
    if(retired.length){
        try{const key='fmd_expired_gifts_private_v1';const records=JSON.parse(localStorage.getItem(key)||'[]');records.push({archivedAt:new Date().toISOString(),items:retired});localStorage.setItem(key,JSON.stringify(records));localStorage.setItem('fmd_cart',JSON.stringify(result));}catch(_){}
    }
    return result;
}
function selectingYearEndGift(){return false;}
// === CONFIGURACIÓN DE PRECIOS ===
const {PRECIOS, PRECIOS_CLASICA_BLANCA, PRECIOS_SIN_MANGAS_NEGRA, PRECIOS_SIN_MANGAS_BLANCA, PRECIOS_OVERSIZE, PRECIOS_OVERSIZE_BLANCA, PRECIOS_CHICOS, PRECIOS_HOODIES, PRECIOS_HOODIE_BLANCO, PRECIOS_BUZO_REDONDO, PRECIOS_BUZO_BLANCO, PERSONALIZADO_EXTRA, PERSONALIZADO_AMBAS, FECHA_VIGENCIA} = window.FMDCatalogCommerce;

function getCommercialPrices(options = {}) {
    return window.FMDCatalogCommerce.getCommercialPrices(options);
}

function getPersonalizationExtra(...args) {
    return window.FMDCatalogCommerce.getPersonalizationExtra(...args);
}
const WHATSAPP = "541169667685";
const BAND_ARCHIVE_CONFIGS = Array.isArray(window.FMD_BAND_ARCHIVES)
    ? window.FMD_BAND_ARCHIVES
    : [];
const RETIRED_CATALOG_DESIGN_IDS = new Set(
    BAND_ARCHIVE_CONFIGS.flatMap(config => Array.isArray(config?.retiredDesignIds) ? config.retiredDesignIds : [])
);
const BAND_LANDING_CONFIG = window.FMD_BAND_LANDING && typeof window.FMD_BAND_LANDING === 'object'
    ? window.FMD_BAND_LANDING
    : null;
const BAND_LANDING_BAND = String(BAND_LANDING_CONFIG?.band || '').trim();
const BAND_LANDING_COLLECTIONS = Array.isArray(BAND_LANDING_CONFIG?.collections)
    ? BAND_LANDING_CONFIG.collections
    : [];
const BAND_LANDING_SHOWN_COMPOSITION_GARMENTS = new Set(
    Array.isArray(BAND_LANDING_CONFIG?.usesShownCompositionGarments)
        ? BAND_LANDING_CONFIG.usesShownCompositionGarments
        : []
);
const BAND_LANDING_DESIGN_ORDER = Array.isArray(BAND_LANDING_CONFIG?.designOrder)
    ? BAND_LANDING_CONFIG.designOrder
    : [];
const BAND_LANDING_DESIGN_ORDER_INDEX = new Map(
    BAND_LANDING_DESIGN_ORDER.map((designId, index) => [designId, index])
);
const BAND_LANDING_CURATED_DESIGN_CATEGORIES = BAND_LANDING_CONFIG?.curatedDesignCategories
    && typeof BAND_LANDING_CONFIG.curatedDesignCategories === 'object'
    ? BAND_LANDING_CONFIG.curatedDesignCategories
    : {};
const BAND_LANDING_SHARED_DESIGN_IDS = new Set(
    Array.isArray(BAND_LANDING_CONFIG?.sharedDesignIds)
        ? BAND_LANDING_CONFIG.sharedDesignIds
        : []
);
const BAND_LANDING_SHARED_BANDS = new Set(
    Array.isArray(BAND_LANDING_CONFIG?.sharedBands)
        ? BAND_LANDING_CONFIG.sharedBands.map(normalizeText)
        : []
);
const BAND_LANDING_ALBUM_ORDER = Array.isArray(BAND_LANDING_CONFIG?.albumOrder)
    ? BAND_LANDING_CONFIG.albumOrder
    : [];
const BAND_LANDING_ALBUM_ORDER_INDEX = new Map(
    BAND_LANDING_ALBUM_ORDER.map((album, index) => [normalizeText(album), index])
);
const BAND_LANDING_ARCHIVE_CONFIG = BAND_ARCHIVE_CONFIGS.find(config =>
    normalizeText(config?.band) === normalizeText(BAND_LANDING_BAND)
);
const BAND_LANDING_SHOWCASE = BAND_LANDING_CONFIG?.showcase
    || BAND_LANDING_ARCHIVE_CONFIG?.showcase
    || null;
const BAND_LANDING_GARMENTS = new Set(['remera', 'sin_mangas', 'hoodie', 'buzo_cuello_redondo']);
const requestedBandLandingGarment = typeof window !== 'undefined'
    ? String(new URLSearchParams(window.location.search).get('prenda') || '').trim()
    : '';
const requestedBandLandingCollection = typeof window !== 'undefined'
    ? String(new URLSearchParams(window.location.search).get('coleccion') || '').trim()
    : '';
let bandLandingOuterwear = BAND_LANDING_BAND === 'Helloween' && requestedBandLandingGarment === 'abrigos';
let bandLandingGarment = BAND_LANDING_GARMENTS.has(requestedBandLandingGarment)
    ? requestedBandLandingGarment
    : '';
let bandLandingCollection = BAND_LANDING_COLLECTIONS.some(collection => collection.id === requestedBandLandingCollection)
    ? requestedBandLandingCollection
    : '';
const BAND_LANDING_URLS = Object.fromEntries(BAND_ARCHIVE_CONFIGS.map(config => [
    normalizeText(config.band),
    `/${String(config.slug || '').replace(/^\/+|\/+$/g, '')}/`
]));

const FMD_ATTRIBUTION_KEY = 'fmd_campaign_attribution_v1';
function getCampaignAttribution() {
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(FMD_ATTRIBUTION_KEY) || '{}'); } catch (_) {}
    const query = new URLSearchParams(window.location.search);
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    if (keys.some(key => query.has(key))) {
        saved = Object.fromEntries(keys.map(key => [key, query.get(key)]).filter(([, value]) => value));
        try { sessionStorage.setItem(FMD_ATTRIBUTION_KEY, JSON.stringify(saved)); } catch (_) {}
    }
    return saved;
}
getCampaignAttribution();
function trackCatalogEvent(eventName, params = {}) {
    if (typeof gtag === 'undefined' || !eventName) return;

    const query = new URLSearchParams(window.location.search);
    const context = {
        page_path: window.location.pathname,
        archive: BAND_LANDING_BAND || 'catalogo_general',
        debug_mode: query.get('ga_debug') === '1' ? true : undefined,
        ...getCampaignAttribution()
    };
    const payload = Object.fromEntries(
        Object.entries({ ...context, ...params })
            .filter(([, value]) => value !== undefined && value !== null && value !== '')
    );

    gtag('event', eventName, payload);
}

function isBandLandingMode() {
    return Boolean(BAND_LANDING_BAND);
}

function usesBandLandingShownComposition() {
    if (selectedModalGarment === 'sin_mangas') return false;
    if (currentCatalogDesign?.designId === 'epica-retrospect') return false;
    const isSlayerShirt = normalizeText(currentCatalogDesign?.band) === 'slayer'
        && !['hoodie', 'buzo'].includes(selectedModalGarment);
    if (isSlayerShirt && (currentCatalogDesign.backOptions?.length || currentCatalogDesign.front?.stylePreviews?.length || currentCatalogDesign.front?.garmentStyle === 'sin_mangas')) return false;
    if (currentProduct?.usesShownComposition === false && (normalizeText(currentCatalogDesign?.band) !== 'slayer' || isSlayerShirt)) return false;
    const garment = selectedModalGarment === 'buzo'
        ? 'buzo_cuello_redondo'
        : selectedModalGarment === 'hoodie'
            ? 'hoodie'
            : 'remera';
    if (currentProduct?.usesShownComposition === true || currentCatalogDesign?.usesShownComposition === true) return true;
    if (currentCatalogDesign?.usesShownCompositionGarments?.includes(garment)) return true;
    if (!isBandLandingMode()) return false;
    if (BAND_LANDING_CONFIG?.usesShownComposition === true) return true;
    return BAND_LANDING_SHOWN_COMPOSITION_GARMENTS.has(garment);
}

function cartItemUsesShownComposition(item) {
    if (item?.usesShownComposition) return true;
    const design = catalogDesignById.get(item?.designId);
    if (design?.usesShownComposition) return true;
    const garment = isHoodieItem(item)
        ? 'hoodie'
        : isBuzoRedondoItem(item)
            ? 'buzo_cuello_redondo'
            : 'remera';
    return design?.usesShownCompositionGarments?.includes(garment) === true;
}

function isCatalogDesignInScope(design) {
    return !isBandLandingMode()
        || normalizeText(design?.band) === normalizeText(BAND_LANDING_BAND)
        || BAND_LANDING_SHARED_BANDS.has(normalizeText(design?.band))
        || BAND_LANDING_SHARED_DESIGN_IDS.has(design?.designId);
}

function isProductInCatalogScope(product) {
    return !isBandLandingMode()
        || normalizeText(getCatalogBandLabel(product)) === normalizeText(BAND_LANDING_BAND)
        || BAND_LANDING_SHARED_BANDS.has(normalizeText(getCatalogBandLabel(product)))
        || BAND_LANDING_SHARED_DESIGN_IDS.has(product?.designId);
}

function normalizeBandLandingAssetPath(value) {
    if (!isBandLandingMode() || typeof value !== 'string' || !value) return value;
    if (/^(?:[a-z]+:|\/|#)/i.test(value)) return value;
    return `/${value.replace(/^\.\//, '')}`;
}

function normalizeBandLandingProductAssets(products) {
    if (!isBandLandingMode() || !Array.isArray(products)) return products;
    return products.map(product => ({
        ...product,
        img: normalizeBandLandingAssetPath(product.img),
        variants: Array.isArray(product.variants)
            ? product.variants.map(variant => ({
                ...variant,
                img: normalizeBandLandingAssetPath(variant.img)
            }))
            : product.variants,
        gallery: Array.isArray(product.gallery)
            ? product.gallery.map(item => ({
                ...item,
                img: normalizeBandLandingAssetPath(item.img)
            }))
            : product.gallery
    }));
}

function getBandLandingUrl(band) {
    return BAND_LANDING_URLS[normalizeText(band)] || '';
}

function getBandLandingModalGarment(garment = bandLandingGarment) {
    if (garment === 'sin_mangas') return 'sin_mangas';
    if (garment === 'hoodie') return 'hoodie';
    if (garment === 'buzo_cuello_redondo') return 'buzo';
    return 'remera_clasica';
}

function getBandLandingGarmentLabel(garment = bandLandingGarment) {
    if (garment === 'sin_mangas') return 'SIN MANGAS';
    if (garment === 'hoodie') return 'HOODIES';
    if (garment === 'buzo_cuello_redondo') return 'BUZOS';
    return 'REMERAS';
}

function getBandLandingDesignAlbums(design) {
    return (design?.sourceProductIds || [])
        .map(id => db.find(product => Number(product.id) === Number(id)))
        .map(product => normalizeText(product?.album || ''))
        .filter(Boolean);
}

function matchesBandLandingCollection(design, collection) {
    if (!collection) return true;
    const designIds = (collection.match?.designIds || []).map(normalizeText);
    if (designIds.length) return designIds.includes(normalizeText(design?.designId));

    if (collection.match?.hasBackOptions === true) {
        return Array.isArray(design?.backOptions) && design.backOptions.length > 0;
    }

    const collectionId = normalizeText(collection.id);

    const curatedCategory = normalizeText(BAND_LANDING_CURATED_DESIGN_CATEGORIES[design?.designId]);
    const collectionCategory = normalizeText(collection.curatedCategory || collection.label);
    // La categoría curada es la ubicación editorial definitiva del diseño.
    // Evita que las reglas automáticas vuelvan a mostrarlo en otra colección.
    if (curatedCategory) return curatedCategory === collectionCategory;

    if ((design?.collectionIds || []).some(id => normalizeText(id) === collectionId)) return true;

    const sourceAlbums = getBandLandingDesignAlbums(design);
    const albumMatches = (collection.match?.albums || []).map(normalizeText);
    if (albumMatches.length) return sourceAlbums.some(album => albumMatches.includes(album));

    // Un diseño asociado a un disco vive en ese álbum, aunque también tenga badge FMD.
    if (sourceAlbums.length) return false;

    const normalizedBadges = (design?.badges || []).map(normalizeText);
    const isOriginalFmd = normalizedBadges.includes('original fmd');
    if (isOriginalFmd && collectionId !== 'originals') return false;

    const bandMatches = (collection.match?.bands || []).map(normalizeText);
    if (bandMatches.includes(normalizeText(design?.band))) return true;

    const categoryMatches = (collection.match?.categories || []).map(normalizeText);
    if (categoryMatches.length && (design?.categories || [design?.category]).some(category => categoryMatches.includes(normalizeText(category)))) {
        return true;
    }

    const badgeMatches = (collection.match?.badges || []).map(normalizeText);
    if (badgeMatches.length > 0 && normalizedBadges.some(badge => badgeMatches.includes(badge))) return true;

    const tierMatches = (collection.match?.visibilityTiers || []).map(normalizeText);
    return tierMatches.includes(normalizeText(design?.visibilityTier));
}

function updateBandLandingCollectionCounts(designs) {
    if (!isBandLandingMode() || !BAND_LANDING_COLLECTIONS.length) return;
    const allDesigns = Array.isArray(designs) ? designs : [];
    document.querySelectorAll('[data-collection-count]').forEach(counter => {
        const collectionId = counter.dataset.collectionCount || '';
        const collection = BAND_LANDING_COLLECTIONS.find(item => item.id === collectionId);
        const count = collection ? allDesigns.filter(design => matchesBandLandingCollection(design, collection)).length : allDesigns.length;
        counter.textContent = collection?.countPrefix
            ? `${collection.countPrefix}${count} DISEÑOS`
            : `(${count})`;
    });
}

function selectBandLandingCollection(collectionId = '') {
    if (!isBandLandingMode()) return;
    const nextId = String(collectionId || '');
    if (nextId && !BAND_LANDING_COLLECTIONS.some(collection => collection.id === nextId)) return;
    if (bandLandingOuterwear && !nextId) {
        bandLandingOuterwear = false;
        bandLandingGarment = 'remera';
        document.querySelectorAll('[data-band-landing-garment]').forEach(button => {
            const isActive = button.dataset.bandLandingGarment === bandLandingGarment;
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-selected', String(isActive));
        });
    }
    if (BAND_LANDING_BAND === 'Slayer' && nextId) {
        bandLandingGarment = '';
        currentSearch = '';
        if (searchInput) searchInput.value = '';
        syncBandLandingFilterButtons();
    }
    bandLandingCollection = nextId;
    trackCatalogEvent('archive_filter_collection', {
        band: BAND_LANDING_BAND,
        collection: nextId || 'all'
    });
    document.querySelectorAll('[data-band-landing-collection]').forEach(button => {
        const isActive = button.dataset.bandLandingCollection === nextId;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
    });
    resetCatalogPagination();
    filterProducts();
    if (BAND_LANDING_BAND === 'Slayer' && nextId) {
        const combinations = document.getElementById('argentina-2026');
        combinations.hidden = nextId !== 'argentina-2026';
        if (!combinations.hidden) combinations.open = true;
        document.querySelector('.products-section')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
}

window.selectBandLandingCollection = selectBandLandingCollection;

function showBandLandingFullArchive() {
    if (!isBandLandingMode()) return;
    bandLandingGarment = '';
    bandLandingOuterwear = false;
    currentSearch = '';
    if (searchInput) searchInput.value = '';
    searchClear?.classList.remove('visible');
    syncBandLandingFilterButtons();
    selectBandLandingCollection('');
}

function syncBandLandingFilterButtons() {
    document.querySelectorAll('[data-band-landing-garment]').forEach(button => {
        const active = button.dataset.bandLandingGarment === bandLandingGarment;
        button.classList.toggle('active', active);
        button.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-band-landing-collection]').forEach(button => {
        const active = button.dataset.bandLandingCollection === bandLandingCollection;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });
}

function selectBandLandingCollectionAndScroll(collectionId = '') {
    selectBandLandingCollection(collectionId);
    const catalog = BAND_LANDING_BAND === 'Iron Maiden'
        ? document.getElementById('productsGrid') || document.getElementById('catalogoPrincipal')
        : document.getElementById('catalogoPrincipal');
    if (!catalog) return;
    catalog.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
    });
}

window.selectBandLandingCollectionAndScroll = selectBandLandingCollectionAndScroll;

function scrollToBandLandingSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    section.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
    });
}

window.scrollToBandLandingSection = scrollToBandLandingSection;

function updatePendingCatalogBackNotice() {
    const catalog = document.getElementById('catalogoPrincipal');
    if (!catalog) return;
    let notice = document.getElementById('catalogPendingBackNotice');
    if (!pendingCatalogBackRef) {
        notice?.remove();
        return;
    }
    if (!notice) {
        notice = document.createElement('div');
        notice.id = 'catalogPendingBackNotice';
        notice.className = 'catalog-pending-back-notice';
        const toolbar = catalog.querySelector('.catalog-toolbar');
        (toolbar || catalog).before(notice);
    }
    notice.innerHTML = `<span><b>DORSO ELEGIDO:</b> ${pendingCatalogBackRef.label}. Ahora elegí el frente para combinarlo.</span><button type="button" onclick="clearPendingCatalogBack()">CAMBIAR DORSO</button>`;
}

function clearPendingCatalogBack() {
    pendingCatalogBackRef = null;
    updatePendingCatalogBackNotice();
}

window.clearPendingCatalogBack = clearPendingCatalogBack;

function chooseCommemorativeBack(productId, variantIndex) {
    const choice = catalogHistoricalBacks.find(ref => (
        Number(ref.productId) === Number(productId)
        && Number(ref.variantIndex) === Number(variantIndex)
    ));
    if (!choice) return;
    pendingCatalogBackRef = choice;
    selectBandLandingCollection('');
    updatePendingCatalogBackNotice();
    const catalog = document.getElementById('productsGrid') || document.getElementById('catalogoPrincipal');
    catalog?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
    });
}

window.chooseCommemorativeBack = chooseCommemorativeBack;

function previewCommemorativeBack(productId, variantIndex) {
    const choice = catalogHistoricalBacks.find(ref => (
        Number(ref.productId) === Number(productId)
        && Number(ref.variantIndex) === Number(variantIndex)
    ));
    if (!choice?.image) return;
    openZoom(choice.image, `Dorso: ${choice.label || 'Dorso conmemorativo'}`);
}

window.previewCommemorativeBack = previewCommemorativeBack;

function toggleRealProductProof(button) {
    const section = button?.closest?.('.band-real-product-proof');
    if (!section) return;
    const extras = [...section.querySelectorAll('.band-real-product-proof-item[hidden], .band-real-product-proof-item.is-expanded-extra')];
    const expanding = button.getAttribute('aria-expanded') !== 'true';
    extras.forEach(item => {
        item.hidden = !expanding;
        item.classList.toggle('is-expanded-extra', expanding);
    });
    button.setAttribute('aria-expanded', String(expanding));
    button.innerHTML = expanding
        ? 'VER MENOS PRENDAS REALES'
        : `VER MÁS PRENDAS REALES <span>${extras.length}</span>`;
}

window.toggleRealProductProof = toggleRealProductProof;

function initRealProductProofCarousel() {
    const track = document.querySelector('[data-proof-carousel]');
    if (!track) return;
    const section = track.closest('.band-real-product-proof');
    const items = [...track.querySelectorAll('.band-real-product-proof-item')];
    const previous = section?.querySelector('[data-proof-prev]');
    const next = section?.querySelector('[data-proof-next]');
    const counter = section?.querySelector('[data-proof-counter]');
    if (!section || items.length < 2 || !previous || !next || !counter) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let activeIndex = 0;
    let autoplayTimer = 0;
    let visible = true;
    let interacting = false;
    let scrollTimer = 0;

    const updateCounter = () => {
        counter.textContent = `${activeIndex + 1} / ${items.length}`;
    };
    const scheduleAutoplay = () => {
        window.clearTimeout(autoplayTimer);
        if (reducedMotion || !visible || interacting || document.hidden) return;
        autoplayTimer = window.setTimeout(() => goTo(activeIndex + 1), 4200);
    };
    const goTo = index => {
        activeIndex = (index + items.length) % items.length;
        const left = Math.max(0, items[activeIndex].offsetLeft - track.offsetLeft);
        track.scrollTo({ left, behavior: reducedMotion ? 'auto' : 'smooth' });
        updateCounter();
        scheduleAutoplay();
    };
    const syncFromScroll = () => {
        window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
            activeIndex = items.reduce((closest, item, index) => (
                Math.abs(item.offsetLeft - track.offsetLeft - track.scrollLeft)
                    < Math.abs(items[closest].offsetLeft - track.offsetLeft - track.scrollLeft)
                    ? index
                    : closest
            ), 0);
            updateCounter();
            scheduleAutoplay();
        }, 90);
    };

    previous.addEventListener('click', () => goTo(activeIndex - 1));
    next.addEventListener('click', () => goTo(activeIndex + 1));
    track.addEventListener('scroll', syncFromScroll, { passive: true });
    track.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        goTo(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
    });
    track.addEventListener('pointerdown', () => {
        interacting = true;
        window.clearTimeout(autoplayTimer);
    }, { passive: true });
    const resume = () => {
        interacting = false;
        scheduleAutoplay();
    };
    track.addEventListener('pointerup', resume, { passive: true });
    track.addEventListener('pointercancel', resume, { passive: true });
    section.addEventListener('mouseenter', () => {
        interacting = true;
        window.clearTimeout(autoplayTimer);
    });
    section.addEventListener('mouseleave', resume);
    section.addEventListener('focusin', () => {
        interacting = true;
        window.clearTimeout(autoplayTimer);
    });
    section.addEventListener('focusout', event => {
        if (section.contains(event.relatedTarget)) return;
        resume();
    });
    document.addEventListener('visibilitychange', scheduleAutoplay);
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            scheduleAutoplay();
        }, { threshold: 0.15 });
        observer.observe(section);
    }

    updateCounter();
    scheduleAutoplay();
}

function selectBandLandingGarment(garment) {
    if (!isBandLandingMode() || !BAND_LANDING_GARMENTS.has(garment)) return;
    bandLandingOuterwear = false;
    bandLandingGarment = garment;
    document.querySelectorAll('[data-band-landing-garment]').forEach(button => {
        const isActive = button.dataset.bandLandingGarment === garment;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-selected', String(isActive));
    });
    resetCatalogPagination();
    filterProducts();
    scrollToSection('bandCatalogTitle');
}

window.selectBandLandingGarment = selectBandLandingGarment;

function showBandLandingFeaturedCollection(query) {
    if (!isBandLandingMode()) return;
    bandLandingOuterwear = false;
    bandLandingGarment = 'remera';
    currentSearch = String(query || '').toLowerCase().trim();
    if (searchInput) {
        searchInput.value = query || '';
        searchClear?.classList.toggle('visible', Boolean(currentSearch));
    }
    document.querySelectorAll('[data-band-landing-garment]').forEach(button => {
        const isActive = button.dataset.bandLandingGarment === 'remera';
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-selected', String(isActive));
    });
    resetCatalogPagination();
    filterProducts();
    scrollToSection('bandCatalogTitle');
}

window.showBandLandingFeaturedCollection = showBandLandingFeaturedCollection;
const MAIDEN_ARCHIVE_HIGHLIGHT_IDS = [7015, 7027, 7023, 7025, 7026, 7029];
const MAIDEN_ARCHIVE_GROUPS = [
    { title: 'Iron Maiden clásico', meta: 'Diseños FMD', productIds: [308, 6004, 7011] },
    { title: 'The Number of the Beast / 666', meta: 'Dos clásicos de Iron Maiden', productIds: [5038, 6005] },
    { title: 'Killers', meta: 'Versiones FMD', productIds: [7023, 6006, 7024, 6007] },
    { title: 'Live After Death', meta: 'Frente y dorso', productIds: [7025, 7012] },
    { title: 'Tour 2026', meta: 'Edicion tour FMD', productIds: [7029, 7013] },
    { title: 'Powerslave', meta: 'Archivo FMD', productIds: [7026, 7030] }
];
const SLAYER_ARCHIVE_HIGHLIGHT_IDS = [7123, 7122, 7121, 7119, 7118, 7117, 7114, 7115, 7116, 7113, 7112, 7106, 7111, 7110, 7107, 7108, 7109, 7101, 7102, 7103, 7104, 7105];
let slayerGarmentPreference = null;
let maidenGarmentPreference = null;
let epicaGarmentPreference = null;
const MEGADETH_ARCHIVE_CATEGORIES = new Set(['Orígenes', 'Album', 'Musician', 'Tour', 'VicRattlehead', 'Singles', 'Dorsales', 'Dave Mustaine', 'Hoodies FMD', 'Buzo Cuello Redondo']);
let megadethGarmentPreference = null;
let megadethSegmentPreference = 'all';
const MEGADETH_PAGE_SIZE = 24;
let megadethVisibleLimit = MEGADETH_PAGE_SIZE;
const CATALOG_PAGE_SIZE = BAND_LANDING_BAND === 'Slayer' ? 12 : 24;
const CATALOG_INITIAL_VISIBLE_LIMIT = Number.isFinite(Number(BAND_LANDING_CONFIG?.initialCatalogVisibleLimit))
    ? Math.max(1, Number(BAND_LANDING_CONFIG.initialCatalogVisibleLimit))
    : CATALOG_PAGE_SIZE;
let catalogVisibleLimit = CATALOG_INITIAL_VISIBLE_LIMIT;
const PUBLIC_VISIBILITY_TIERS = window.FMDCatalogCommerce.PUBLIC_VISIBILITY_TIERS;
const SHOWCASE_VISIBILITY_TIERS = new Set(['hero', 'featured', 'catalog']);
const VISIBILITY_TIER_ORDER = { hero: 0, featured: 1, catalog: 2, archive: 3, hidden: 4 };
const ENABLE_UNIVERSE_SHOWCASES = false;
const ENABLE_CATALOG_DESIGN_RENDER = true;
const UNIVERSE_SHOWCASE_DEFINITIONS = [
    { universe: 'Megadeth Vault', limit: 8, primary: true },
    { universe: 'FMD Editions', limit: 6, primary: true },
    { universe: 'Thrash Metal', limit: 4 },
    { universe: 'Heavy Metal Classics', limit: 4 },
    { universe: 'Groove Metal', limit: 4 },
    { universe: 'Rock Legends', limit: 4 },
    { universe: 'Modern Metal', limit: 4 }
];

const PRIMARY_HERO_ACCESS = [
    { label: 'MEGADETH', filter: 'Megadeth', primary: true },
    { label: 'SLAYER', filter: 'Slayer' },
    { label: 'IRON MAIDEN', filter: 'Iron Maiden' },
    { label: 'METALLICA', filter: 'Metallica' }
];

const ACTIVE_HOME_CAMPAIGN = {
    active: true,
    kicker: 'DESTACADO FMD',
    title: 'ÉPICO · POWER · SINFÓNICO',
    subtitle: 'Nuevos diseños de EPICA, Rhapsody, Helloween, Nightwish y Blind Guardian.',
    featuredFilters: ['Epica', 'Rhapsody', 'Helloween'],
    bands: [
        { label: 'EPICA', filter: 'Epica', badge: 'SHOW ARGENTINA 2027' },
        { label: 'RHAPSODY', filter: 'Rhapsody', badge: 'SHOW ARGENTINA 2027' },
        { label: 'HELLOWEEN', filter: 'Helloween', badge: 'SHOW ARGENTINA 2026' },
        { label: 'NIGHTWISH', filter: 'Nightwish', href: '/nightwish/' },
        { label: 'BLIND GUARDIAN', filter: 'Blind Guardian' }
    ]
};

const FEATURED_OUTERWEAR_PRODUCT_IDS = [5062, 7123, 7040, 1061, 6021];

const SECONDARY_HOME_ACCESS = [
    { label: 'AC/DC', filter: 'AC/DC' },
    { label: 'SEPULTURA', filter: 'Sepultura' },
    { label: 'AVENGED SEVENFOLD', filter: 'Avenged Sevenfold' },
    { label: 'DIO', filter: 'Dio' },
    { label: 'NIGHTWISH', filter: 'Nightwish', href: '/nightwish/' }
];

let db = [];
let catalogDesigns = [];
let catalogDesignById = new Map();
let catalogHistoricalBacks = [];
let currentCatalogDesign = null;
let selectedCatalogBackRef = null;
let pendingCatalogBackRef = null;
let selectedTypographicBack = null;
let selectedCatalogBackDeferred = false;
let selectedCatalogFrontRef = null;
let selectedAge = 'adulto';
let selectedSize = '';
let selectedCut = 'clasica';
let selectedColor = 'negro';
let selectedBackIndex = -1; // índice del dorso seleccionado para doble estampa (-1 = ninguno)
let selectedPrintMode = 'simple';
let selectedModalGarment = 'remera_clasica';
let selectedDeliveryMethod = '';
const CATALOG_DESIGNS_WITH_REQUIRED_BACK = new Set([
    'peace-sells-anniversary-edition',
    'peace-sells-portada-clasica',
    'peace-sells-vic-en-llamas',
    'peace-sells-circular',
    'peace-sells-formacion-clasica',
    'peace-sells-arte-clasico',
    'peace-sells-40th-anniversary',
    'peace-sells-vic-violeta',
    'peace-sells-vic-naranja',
    'peace-sells-vic-rojo',
    'helloween-eagle-fly-free',
    'helloween-pumpkin-buenos-aires-edicion-fmd',
    ...(Array.isArray(BAND_LANDING_CONFIG?.modalBackCarouselDesignIds)
        ? BAND_LANDING_CONFIG.modalBackCarouselDesignIds
        : [])
]);
let fmdSpotlightTimer = null;
let fmdSpotlightPaused = false;
let fmdSpotlightTouchResume = null;

function scrollToSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (!target) return;

    const header = document.querySelector('header');
    const headerHeight = header ? header.offsetHeight : 0;
    const offset = headerHeight + 18;
    const targetTop = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    if (window.location.hash !== `#${sectionId}`) {
        history.replaceState(null, '', `#${sectionId}`);
    }
}

function updateFloatingWhatsappVisibility() {
    if (!document.body) return;
    const shouldShow = window.innerWidth > 768 || window.scrollY > 360;
    document.body.classList.toggle('fab-wa-visible', shouldShow);
}

window.addEventListener('scroll', updateFloatingWhatsappVisibility, { passive: true });
window.addEventListener('resize', updateFloatingWhatsappVisibility);
updateFloatingWhatsappVisibility();

function goToMaidenCollection() {
    maidenGarmentPreference = null;
    scrollToSection('categoryNav');
    setTimeout(() => {
        const maidenBtn = document.querySelector('.cat-btn[data-cat="Iron Maiden"]');
        if (maidenBtn) maidenBtn.click();
    }, 180);
}

function isMaidenArchiveProduct(product) {
    const category = normalizeText(product?.category || '');
    const band = normalizeText(product?.band || '');
    const text = normalizeText(`${product?.name || ''} ${product?.img || ''}`);
    return category === 'iron maiden' || band === 'iron maiden' || text.includes('iron maiden');
}

function getMaidenProductGarment(product) {
    const category = normalizeText(product?.category || '');
    if (category.includes('hoodie')) return 'hoodie';
    if (category === 'buzo cuello redondo') return 'buzo';
    return 'remera';
}

function getMaidenArchiveProducts(garment = maidenGarmentPreference) {
    return db
        .filter(isMaidenArchiveProduct)
        .filter(isPublicProduct)
        .filter(product => !garment || getMaidenProductGarment(product) === garment)
        .sort(compareProductsByVisibilityThenPriority);
}

function showMaidenGarment(garment) {
    maidenGarmentPreference = ['remera', 'hoodie', 'buzo'].includes(garment) ? garment : 'remera';
    resetCatalogPagination();
    currentUniverse = null;
    currentGarmentFilter = null;
    currentCategory = 'Iron Maiden';
    document.querySelectorAll('.cat-btn').forEach(button => button.classList.toggle('active', button.dataset.cat === 'Iron Maiden'));
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

window.showMaidenGarment = showMaidenGarment;

function goToSlayerCollection() {
    slayerGarmentPreference = null;
    scrollToSection('categoryNav');
    setTimeout(() => {
        const slayerBtn = document.querySelector('.cat-btn[data-cat="Slayer"]');
        if (slayerBtn) slayerBtn.click();
    }, 180);
}

function showSlayerGarment(garment) {
    slayerGarmentPreference = ['remera', 'hoodie', 'buzo'].includes(garment) ? garment : 'remera';
    filterByCategory('Slayer');
}

function getSlayerPreferredGarmentLabel() {
    if (slayerGarmentPreference === 'hoodie') return 'Hoodie';
    if (slayerGarmentPreference === 'buzo') return 'Buzo cuello redondo';
    if (slayerGarmentPreference === 'remera') return 'Remera';
    return '';
}

function getSlayerPreferredVariantIndex(product) {
    return getSlayerPreferredVariantIndexes(product)[0] ?? -1;
}

function getSlayerPreferredVariantIndexes(product) {
    if (product?.category !== 'Slayer' || !slayerGarmentPreference) return [];
    const garmentTerm = slayerGarmentPreference === 'buzo' ? 'buzo' : slayerGarmentPreference;
    return (product.variants || []).reduce((indexes, variant, index) => {
        if (normalizeText(variant?.name || '').includes(garmentTerm)) indexes.push(index);
        return indexes;
    }, []);
}

window.showSlayerGarment = showSlayerGarment;

function getEpicaProduct() {
    return db.find(product => Number(product?.id) === 5016 || normalizeText(product?.band) === 'epica');
}

function getEpicaPreferredGarmentLabel() {
    if (epicaGarmentPreference === 'hoodie') return 'Hoodie';
    if (epicaGarmentPreference === 'buzo') return 'Buzo cuello redondo';
    if (epicaGarmentPreference === 'remera') return 'Remera';
    return '';
}

function getEpicaPreferredGarmentPluralLabel() {
    if (epicaGarmentPreference === 'hoodie') return 'Hoodies EPICA';
    if (epicaGarmentPreference === 'buzo') return 'Buzos EPICA';
    if (epicaGarmentPreference === 'remera') return 'Remeras EPICA';
    return 'EPICA';
}

function getEpicaVariantGarment(variant) {
    const category = normalizeText(variant?.garmentCategory || '');
    const text = normalizeText(`${variant?.name || ''} ${variant?.img || ''} ${category}`);
    if (category.includes('hoodie') || text.includes('hoodie')) return 'hoodie';
    if (category.includes('buzo cuello redondo') || text.includes('buzo cuello redondo') || text.includes('buzo_')) return 'buzo';
    return 'remera';
}

function getEpicaPreferredVariantIndexes(product) {
    if (normalizeText(product?.band) !== 'epica' || !epicaGarmentPreference) return [];
    return (product.variants || []).reduce((indexes, variant, index) => {
        if (getEpicaVariantGarment(variant) === epicaGarmentPreference) indexes.push(index);
        return indexes;
    }, []);
}

function expandEpicaVariants(product, garment = epicaGarmentPreference) {
    if (normalizeText(product?.band) !== 'epica') return [product];
    const variants = product.variants || [];
    return variants
        .map((variant, index) => {
            const matchedGarment = getEpicaVariantGarment(variant);
            if (garment && matchedGarment !== garment) return null;
            return {
                ...product,
                variants: [variant],
                matchedVariantIndex: index,
                matchedVariantIndexes: [index],
                matchedVariantName: variant.name,
                matchedVariantImage: variant.img,
                matchedGarment,
                epicaExpandedVariant: true
            };
        })
        .filter(Boolean);
}

function showEpicaGarment(garment) {
    epicaGarmentPreference = ['remera', 'hoodie', 'buzo'].includes(garment) ? garment : 'remera';
    resetCatalogPagination();
    currentUniverse = null;
    currentGarmentFilter = null;
    currentCategory = 'Epica';
    document.querySelectorAll('.cat-btn').forEach(button => button.classList.toggle('active', button.dataset.cat === 'Epica'));
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

function showAllEpica() {
    epicaGarmentPreference = null;
    resetCatalogPagination();
    currentUniverse = null;
    currentGarmentFilter = null;
    currentCategory = 'Epica';
    document.querySelectorAll('.cat-btn').forEach(button => button.classList.toggle('active', button.dataset.cat === 'Epica'));
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

window.showEpicaGarment = showEpicaGarment;
window.showAllEpica = showAllEpica;

function isMegadethArchiveProduct(product) {
    if (!product) return false;
    if (normalizeText(product.band) === 'megadeth') return true;
    if (!MEGADETH_ARCHIVE_CATEGORIES.has(product.category)) return false;

    const text = normalizeText(`${product.name || ''} ${product.img || ''} ${(product.variants || []).map(variant => `${variant?.name || ''} ${variant?.img || ''}`).join(' ')}`);
    return !text.includes('iron maiden');
}

function getMegadethVariantGarment(product, variant) {
    const category = normalizeText(variant?.garmentCategory || product?.category || '');
    const text = normalizeText(`${variant?.name || ''} ${variant?.img || ''} ${category}`);
    if (category.includes('hoodie') || text.includes('hoodie')) return 'hoodie';
    if (category.includes('buzo cuello redondo') || text.includes('buzo cuello redondo') || text.includes('buzo_')) return 'buzo';
    return 'remera';
}

function getMegadethProductSegment(product, variant = null) {
    const curatedSectionMap = {
        albums: 'albums',
        vic_rattlehead: 'vic',
        dave_mustaine: 'dave',
        tours: 'tours',
        members: 'members',
        logos: 'albums',
        other: 'albums'
    };
    if (curatedSectionMap[product?.megadethSection]) {
        return curatedSectionMap[product.megadethSection];
    }
    if (product?.megadethSection === 'original_fmd' || product?.megadethSection === 'reimagined_fmd') {
        if (product?.megadethDesignType === 'dave') return 'dave';
        if (product?.megadethDesignType === 'vic') return 'vic';
        if (product?.megadethDesignType === 'tour' || product?.megadethDesignType === 'front_back_set') return 'tours';
        if (product?.megadethAlbum) return 'albums';
        return 'albums';
    }

    const category = normalizeText(product?.category || '');
    const name = normalizeText(product?.name || '');
    const searchableText = normalizeText([product?.name, product?.img, variant?.name, variant?.img].filter(Boolean).join(' '));
    const collectionText = normalizeText((product?.collections || []).join(' '));
    const isVicDesign = category === 'vicrattlehead'
        || searchableText.includes('vic rattlehead')
        || searchableText.includes('vicrattlehead')
        || /\bvic\b/.test(searchableText);
    const isFmdOriginal = collectionText.includes('original fmd')
        || searchableText.includes('original fmd')
        || searchableText.includes('fmd edition');

    if (category === 'vicrattlehead') return 'vic';
    if (category === 'dave mustaine') return 'dave';
    if (category === 'tour' || category === 'dorsales') return 'tours';
    if (category === 'musician') return 'members';
    if (isVicDesign) return 'vic';
    if (category === 'album') return 'albums';
    if (isFmdOriginal) return 'albums';
    return 'albums';
}

const MEGADETH_SEGMENT_ORDER = {
    albums: 1,
    vic: 2,
    dave: 3,
    tours: 4,
    members: 5
};
const MEGADETH_SEGMENT_LABELS = {
    albums: '1. ÁLBUMES',
    vic: '2. VIC RATTLEHEAD',
    dave: '3. DAVE MUSTAINE',
    tours: '4. TOURS',
    members: '5. MIEMBROS'
};

function getMegadethYearValue(product) {
    const year = Number.parseInt(String(product?.year || ''), 10);
    return Number.isFinite(year) ? year : 9999;
}

function compareMegadethArchiveEntries(a, b) {
    const segmentDiff = (MEGADETH_SEGMENT_ORDER[a.matchedSegment] || 99) - (MEGADETH_SEGMENT_ORDER[b.matchedSegment] || 99);
    if (segmentDiff) return segmentDiff;

    if (a.matchedSegment === 'albums') {
        const yearDiff = getMegadethYearValue(a) - getMegadethYearValue(b);
        if (yearDiff) return yearDiff;
    }

    return String(a.name || '').localeCompare(String(b.name || ''), 'es', { sensitivity: 'base' });
}

function getMegadethArchiveEntries(garment = megadethGarmentPreference, segment = megadethSegmentPreference) {
    const seenImages = new Set();
    const entries = [];

    db.filter(isMegadethArchiveProduct).filter(isPublicProduct).forEach(product => {
        const variants = product.variants?.length
            ? product.variants
            : [{ img: product.img, name: product.name, garmentCategory: product.category }];

        const matchedVariantIndexes = [];
        variants.forEach((variant, variantIndex) => {
            if (!variant?.img || seenImages.has(variant.img)) return;
            const variantGarment = getMegadethVariantGarment(product, variant);
            const variantSegment = getMegadethProductSegment(product);
            if (garment && variantGarment !== garment) return;
            if (segment && segment !== 'all' && variantSegment !== segment) return;

            seenImages.add(variant.img);
            matchedVariantIndexes.push(variantIndex);
        });

        if (!matchedVariantIndexes.length) return;
        const firstVariantIndex = matchedVariantIndexes[0];
        const firstVariant = variants[firstVariantIndex];
        entries.push({
            ...product,
            matchedVariantIndex: firstVariantIndex,
            matchedVariantIndexes,
            matchedVariantName: product.name,
            matchedVariantImage: firstVariant.img,
            matchedGarment: getMegadethVariantGarment(product, firstVariant),
            matchedSegment: getMegadethProductSegment(product)
        });
    });

    return entries.sort(compareMegadethArchiveEntries);
}

function renderMegadethArchiveGrid() {
    const grid = document.getElementById('megadethGarmentGrid');
    if (!grid || !Array.isArray(db) || !db.length) return;

    const definitions = [
        { id: 'remera', label: 'Remeras Megadeth', price: 'Desde $36.000' },
        { id: 'hoodie', label: 'Hoodies Megadeth', price: 'Desde $53.000' },
        { id: 'buzo', label: 'Buzos Megadeth', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000' }
    ];

    grid.innerHTML = definitions.map(definition => {
        const entries = getMegadethArchiveEntries(definition.id, megadethSegmentPreference);
        const image = entries[0]?.matchedVariantImage || 'images/logo/MARCA DE AGUA.png';
        return `<article class="megadeth-garment-card" onclick="showMegadethGarment('${definition.id}')">
            <img src="${image}" alt="${definition.label}" loading="lazy" decoding="async">
            <div class="megadeth-garment-card-copy">
                <strong>${definition.label}</strong>
                <span>${entries.length} diseños visibles · ${definition.price}</span>
                <button type="button" onclick="event.stopPropagation(); showMegadethGarment('${definition.id}')">ELEGIR Y VER DISEÑOS →</button>
            </div>
        </article>`;
    }).join('');

    document.querySelectorAll('[data-megadeth-segment]').forEach(button => {
        button.classList.toggle('active', button.dataset.megadethSegment === megadethSegmentPreference);
    });
}

function showMegadethGarment(garment) {
    megadethGarmentPreference = ['remera', 'hoodie', 'buzo'].includes(garment) ? garment : 'remera';
    resetCatalogPagination();
    currentUniverse = null;
    currentGarmentFilter = null;
    currentCategory = 'Megadeth';
    document.querySelectorAll('.cat-btn').forEach(button => button.classList.toggle('active', button.dataset.cat === 'Megadeth'));
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

function showMegadethSegment(segment) {
    megadethSegmentPreference = ['all', 'albums', 'vic', 'dave', 'tours', 'members'].includes(segment) ? segment : 'all';
    resetCatalogPagination();
    renderMegadethArchiveGrid();
    if (normalizeText(currentCategory) === 'megadeth') filterProducts();
}

function getActiveMegadethGarmentPreference() {
    if (['remera', 'hoodie', 'buzo'].includes(megadethGarmentPreference)) return megadethGarmentPreference;
    if (['remera', 'hoodie', 'buzo'].includes(mgxState?.prenda)) return mgxState.prenda;
    return null;
}

function showAllMegadeth() {
    megadethGarmentPreference = getActiveMegadethGarmentPreference();
    megadethSegmentPreference = 'all';
    resetCatalogPagination();
    currentUniverse = null;
    currentGarmentFilter = null;
    currentCategory = 'Megadeth';
    document.querySelectorAll('.cat-btn').forEach(button => button.classList.toggle('active', button.dataset.cat === 'Megadeth'));
    renderMegadethArchiveGrid();
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

function openMegadethSizeGuide() {
    const tab = megadethGarmentPreference === 'hoodie'
        ? 'hoodies'
        : megadethGarmentPreference === 'buzo'
            ? 'buzo-redondo'
            : 'oversize';
    document.querySelector(`.tab-btn[data-tab="${tab}"]`)?.click();
    scrollToSection('talles');
}

window.showMegadethGarment = showMegadethGarment;
window.showMegadethSegment = showMegadethSegment;
window.showAllMegadeth = showAllMegadeth;
window.openMegadethSizeGuide = openMegadethSizeGuide;

function loadMoreCatalogDesigns() {
    if (productsGrid?.classList.contains('catalog-design-grid')) {
        catalogVisibleLimit += CATALOG_PAGE_SIZE;
    } else if (normalizeText(currentCategory) === 'megadeth') {
        megadethVisibleLimit += MEGADETH_PAGE_SIZE;
    } else {
        catalogVisibleLimit += CATALOG_PAGE_SIZE;
    }
    filterProducts();
}

window.loadMoreCatalogDesigns = loadMoreCatalogDesigns;
window.loadMoreMegadethDesigns = loadMoreCatalogDesigns;

function backToMegadethUniverse() {
    scrollToSection('megadethArchive');
}

window.backToMegadethUniverse = backToMegadethUniverse;

function backToSlayerArchive() {
    scrollToSection('slayerArchive');
}

window.backToSlayerArchive = backToSlayerArchive;

function backToMaidenArchive() {
    scrollToSection('maidenArchive');
}

window.backToMaidenArchive = backToMaidenArchive;

function maidenArchiveMove(button, direction) {
    const carousel = button?.closest('.maiden-design-carousel');
    const track = carousel?.querySelector('.maiden-design-track');
    if (!track) return;

    const slide = track.querySelector('.maiden-design-slide');
    const step = (slide?.getBoundingClientRect().width || track.clientWidth) + 8;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
}

function parseOpenModalArgs(onclickValue) {
    if (!onclickValue) return null;
    const match = onclickValue.match(/openModal\(([^)]*)\)/);
    if (!match) return null;

    const args = match[1].match(/^\s*(\d+)\s*(?:,\s*(\d+))?\s*(?:,\s*\[([0-9\s,]+)\])?/);
    if (!args) return null;

    const id = Number(args[1]);
    const variantIndex = args[2] !== undefined ? Number(args[2]) : undefined;
    const scopedVariantIndexes = args[3]
        ? args[3].split(',').map(v => Number(v.trim())).filter(Number.isFinite)
        : undefined;

    return { id, variantIndex, scopedVariantIndexes };
}

function openSpotlightItem(item) {
    if (!item || typeof openModal !== 'function') return;
    openModal(item.id, item.variantIndex, item.scopedVariantIndexes);
}

function initFmdSpotlight() {
    const section = document.getElementById('fmdSpotlight');
    if (!section) return;

    const mediaBtn = document.getElementById('fmdSpotlightMedia');
    const imageEl = document.getElementById('fmdSpotlightImage');
    const titleEl = document.getElementById('fmdSpotlightTitle');
    const descEl = document.getElementById('fmdSpotlightDesc');
    const typeEl = document.getElementById('fmdSpotlightType');
    const counterEl = document.getElementById('fmdSpotlightCounter');
    const ctaEl = document.getElementById('fmdSpotlightCTA');
    if (!mediaBtn || !imageEl || !titleEl || !descEl || !typeEl || !counterEl || !ctaEl) return;

    const items = [];
    const seen = new Set();

    const pushSpotlightItem = (item) => {
        if (!item || !item.img || !Number.isFinite(item.id)) return;
        const variantKey = Number.isFinite(item.variantIndex) ? item.variantIndex : 'base';
        const key = `${item.id}|${variantKey}|${item.img}`;
        if (seen.has(key)) return;
        seen.add(key);
        items.push(item);
    };

    document.querySelectorAll('#fmdEdition3dGrid .fmd3d-group').forEach(group => {
        const groupTitle = group.querySelector('.fmd3d-group-head strong')?.textContent?.trim() || 'Edición FMD';
        const groupType = group.querySelector('.fmd3d-group-head span')?.textContent?.trim() || 'Albumes FMD';

        group.querySelectorAll('.fmd3d-group-slide').forEach(slide => {
            const img = slide.querySelector('img');
            const label = slide.querySelector('span')?.textContent?.trim() || 'Edicion';
            const args = parseOpenModalArgs(slide.getAttribute('onclick'));
            if (!img || !args) return;

            pushSpotlightItem({
                section: 'Albumes FMD',
                title: groupTitle,
                type: groupType,
                label,
                img: img.getAttribute('src') || '',
                alt: img.getAttribute('alt') || groupTitle,
                ...args
            });
        });
    });

    document.querySelectorAll('#fmdOriginalsGrid .fmd-originals-group').forEach(group => {
        const groupTitle = group.querySelector('.fmd-originals-group-head strong')?.textContent?.trim() || 'Arte original FMD';
        const groupType = group.querySelector('.fmd-originals-group-head span')?.textContent?.trim() || 'Arte original FMD';
        const media = group.querySelector('.fmd-originals-media');
        const img = media?.querySelector('img');
        const args = parseOpenModalArgs(media?.getAttribute('onclick'));
        if (!img || !args) return;

        pushSpotlightItem({
            section: 'Originales FMD',
            title: groupTitle,
            type: groupType,
            label: 'Arte original FMD',
            img: img.getAttribute('src') || '',
            alt: img.getAttribute('alt') || groupTitle,
            ...args
        });
    });

    // Soporta auto-alta de nuevos diseños en JOYAS OCULTAS FMD
    // con solo agregarlos al JSON en images/fmd-edition-3d/vic_tour_2026/
    const vicTourPath = 'images/fmd-edition-3d/vic_tour_2026/';
    if (Array.isArray(db) && db.length) {
        db.forEach(product => {
            const productId = Number(product?.id);
            if (!Number.isFinite(productId)) return;

            if (Array.isArray(product?.variants) && product.variants.length) {
                product.variants.forEach((variant, index) => {
                    const variantImg = String(variant?.img || '');
                    if (!variantImg.includes(vicTourPath)) return;

                    const variantName = String(variant?.name || product?.name || 'Arte original FMD').trim();
                    const year = String(product?.year || '2026').trim();
                    pushSpotlightItem({
                        section: 'Originales FMD',
                        title: `${year} · ${variantName.replace(/\s+FMD(?:\s+Edition)?$/i, '').trim()}`,
                        type: 'Arte original FMD',
                        label: 'Lanzamientos 2026',
                        img: variantImg,
                        alt: `${year} ${variantName}`,
                        id: productId,
                        variantIndex: index,
                        scopedVariantIndexes: [index]
                    });
                });
                return;
            }

            const baseImg = String(product?.img || '');
            if (!baseImg.includes(vicTourPath)) return;

            const baseName = String(product?.name || 'Arte original FMD').trim();
            const year = String(product?.year || '2026').trim();
            pushSpotlightItem({
                section: 'Originales FMD',
                title: `${year} · ${baseName.replace(/\s+FMD(?:\s+Edition)?$/i, '').trim()}`,
                type: 'Arte original FMD',
                label: 'Lanzamientos 2026',
                img: baseImg,
                alt: `${year} ${baseName}`,
                id: productId,
                variantIndex: undefined,
                scopedVariantIndexes: undefined
            });
        });
    }

    if (!items.length) return;

    let order = [...Array(items.length).keys()].sort(() => Math.random() - 0.5);
    let current = 0;
    let swapTimeout = null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyItem = (item) => {
        imageEl.src = item.img;
        imageEl.alt = item.alt;
        titleEl.textContent = item.title;
        descEl.textContent = `${item.type} · ${item.label}`;
        typeEl.textContent = item.section;
        counterEl.textContent = `${current + 1} / ${items.length}`;
        mediaBtn.onclick = () => openSpotlightItem(item);
        ctaEl.onclick = () => openSpotlightItem(item);
    };

    const render = (animated = false) => {
        const item = items[order[current]];
        if (!item) return;

        if (!animated || reducedMotion) {
            applyItem(item);
            return;
        }

        if (swapTimeout) {
            clearTimeout(swapTimeout);
            swapTimeout = null;
        }

        mediaBtn.classList.add('is-swapping');
        swapTimeout = setTimeout(() => {
            applyItem(item);
            mediaBtn.classList.remove('is-swapping');
            swapTimeout = null;
        }, 140);
    };

    const next = () => {
        current += 1;
        if (current >= order.length) {
            order = [...Array(items.length).keys()].sort(() => Math.random() - 0.5);
            current = 0;
        }
        render(true);
    };

    const stopTimer = () => {
        if (fmdSpotlightTimer) {
            clearInterval(fmdSpotlightTimer);
            fmdSpotlightTimer = null;
        }
    };

    const startTimer = () => {
        stopTimer();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || items.length < 2) return;
        fmdSpotlightTimer = setInterval(() => {
            if (!fmdSpotlightPaused) next();
        }, 3800);
    };

    if (!section.dataset.spotlightBound) {
        section.dataset.spotlightBound = '1';
        section.addEventListener('mouseenter', () => { fmdSpotlightPaused = true; });
        section.addEventListener('mouseleave', () => { fmdSpotlightPaused = false; });
        section.addEventListener('focusin', () => { fmdSpotlightPaused = true; });
        section.addEventListener('focusout', () => { fmdSpotlightPaused = false; });
        section.addEventListener('touchstart', () => {
            fmdSpotlightPaused = true;
            if (fmdSpotlightTouchResume) clearTimeout(fmdSpotlightTouchResume);
            fmdSpotlightTouchResume = setTimeout(() => { fmdSpotlightPaused = false; }, 4200);
        }, { passive: true });
    }

    render();
    startTimer();
}

function fmd3dSync(group, index) {
    if (!group) return;
    const track = group.querySelector('.fmd3d-group-track');
    if (!track) return;

    const slides = track.querySelectorAll('.fmd3d-group-slide');
    if (!slides.length) return;

    const safeIndex = ((Number(index) || 0) % slides.length + slides.length) % slides.length;
    group.dataset.index = String(safeIndex);
    track.style.transform = `translateX(-${safeIndex * 100}%)`;

    const dots = group.querySelectorAll('.fmd3d-dots button');
    dots.forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === safeIndex));
}

function fmd3dMove(button, direction) {
    const group = button.closest('.fmd3d-group');
    if (!group) return;

    const current = Number(group.dataset.index || 0);
    fmd3dSync(group, current + direction);
}

function fmd3dGo(button, targetIndex) {
    const group = button.closest('.fmd3d-group');
    if (!group) return;
    fmd3dSync(group, targetIndex);
}

function initFmd3dMobileAccordion() {
    const groups = document.querySelectorAll('.fmd3d-group');
    if (!groups.length) return;

    const isMobile = window.matchMedia('(max-width: 640px)').matches;

    groups.forEach((group, index) => {
        const head = group.querySelector('.fmd3d-group-head');
        if (!head) return;

        if (!head.dataset.accordionBound) {
            head.dataset.accordionBound = '1';
            head.addEventListener('click', () => {
                if (!window.matchMedia('(max-width: 640px)').matches) return;

                const willOpen = !group.classList.contains('is-open');
                groups.forEach(item => item.classList.remove('is-open'));
                if (willOpen) {
                    group.classList.add('is-open');
                    fmd3dSync(group, Number(group.dataset.index || 0));
                }
            });
        }

        if (isMobile) {
            group.classList.toggle('is-open', index === 0);
        } else {
            group.classList.add('is-open');
        }
    });
}

function initFmdEditionTags() {
    const groups = document.querySelectorAll('.fmd3d-group');
    const forbiddenLabels = new Set(['3D Pop-Out', 'Album Editions']);
    const normalizeTag = (tag) => {
        const clean = (tag || '').trim();
        if (!clean || forbiddenLabels.has(clean)) return '';
        if (clean.toLowerCase() === 'v1 / v2') return '2 versiones';
        if (clean.toLowerCase() === '3d') return 'Edición 3D';
        return clean;
    };

    groups.forEach(group => {
        const head = group.querySelector('.fmd3d-group-head');
        if (!head) return;

        const legacyInfo = head.querySelector('span');
        const legacyTag = legacyInfo ? legacyInfo.textContent.trim() : '';
        const customTags = (group.dataset.tags || '')
            .split(',')
            .map(normalizeTag)
            .filter(Boolean);

        const fallbackTag = normalizeTag(legacyTag) || 'Edición 3D';
        const tags = customTags.length ? customTags : [fallbackTag];
        const uniqueTags = [...new Set(tags)].slice(0, 1);

        const existing = head.querySelector('.fmd3d-card-tags');
        if (existing) existing.remove();

        const tagWrap = document.createElement('div');
        tagWrap.className = 'fmd3d-card-tags';
        tagWrap.setAttribute('aria-label', 'Etiquetas de edición');

        uniqueTags.forEach(tag => {
            const badge = document.createElement('span');
            badge.className = 'fmd3d-card-tag';
            badge.textContent = tag;
            tagWrap.appendChild(badge);
        });

        if (legacyInfo) {
            legacyInfo.style.display = 'none';
        }

        head.appendChild(tagWrap);
    });
}

function initFmdOriginalsAccordion() {
    const groups = document.querySelectorAll('#fmdOriginals .fmd-originals-group');
    if (!groups.length) return;

    const isMobile = window.matchMedia('(max-width: 640px)').matches;

    groups.forEach((group, index) => {
        const head = group.querySelector('.fmd-originals-group-head');
        if (!head) return;

        if (!head.dataset.accordionBound) {
            head.dataset.accordionBound = '1';
            head.addEventListener('click', () => {
                if (!window.matchMedia('(max-width: 640px)').matches) return;

                const willOpen = !group.classList.contains('is-open');
                groups.forEach(item => item.classList.remove('is-open'));
                if (willOpen) group.classList.add('is-open');
            });
        }

        if (isMobile) {
            group.classList.toggle('is-open', index === 0);
        } else {
            group.classList.add('is-open');
        }
    });
}

function initFmd3dCarousels() {
    const groups = document.querySelectorAll('.fmd3d-group');
    groups.forEach(group => {
        const slides = group.querySelectorAll('.fmd3d-group-slide');
        if (slides.length <= 1) {
            group.classList.add('single');
        }
        fmd3dSync(group, 0);
    });

    initFmd3dMobileAccordion();
    initFmdEditionTags();
    initFmdOriginalsAccordion();
    window.addEventListener('resize', initFmd3dMobileAccordion);
    window.addEventListener('resize', initFmdOriginalsAccordion);
}

// === BUSCADOR POR CÓDIGO PARA PEDIDOS ===
// Uso: buscar("peace sells") o buscar("PS-002") o buscar(4) 
// Genera código automático: PREFIJO-ID.Vn
function buscar(query) {
    if (!db.length) {
        console.log('❌ Base de datos no cargada. Esperá a que cargue la página.');
        return;
    }
    
    const q = String(query).toLowerCase().trim();
    let results = [];
    
    // Mapeo de prefijos comunes
    const prefijos = {
        'peace sells': 'PS', 'ps': 'PS',
        'rust in peace': 'RIP', 'rip': 'RIP', 
        'killing': 'KIMB', 'kimb': 'KIMB',
        'so far': 'SFSGSW', 'sfsgsw': 'SFSGSW',
        'countdown': 'CTE', 'cte': 'CTE',
        'youthanasia': 'YT', 'yt': 'YT',
        'cryptic': 'CW', 'cw': 'CW',
        'risk': 'RISK',
        'world needs': 'TWNAH', 'twnah': 'TWNAH',
        'system': 'TSHF', 'tshf': 'TSHF',
        'united': 'UA', 'ua': 'UA',
        'endgame': 'EG', 'eg': 'EG',
        '13': '13', 'thirteen': '13',
        'super collider': 'SC', 'sc': 'SC',
        'dystopia': 'DYS', 'dys': 'DYS',
        'sick': 'TSTDATD', 'tstdatd': 'TSTDATD',
        'vic': 'VIC', 'rattlehead': 'VIC',
        'dave': 'DM', 'mustaine': 'DM',
        'marty': 'MF', 'friedman': 'MF',
        'nick': 'NM', 'menza': 'NM',
        'tour': 'TOUR',
        'iron maiden': 'IM', 'maiden': 'IM', 'im': 'IM',
        'metallica': 'MET', 'met': 'MET',
        'personali': 'CUSTOM'
    };
    
    // Generar prefijo automático basado en nombre
    function getPrefijo(name) {
        const n = name.toLowerCase();
        for (const [key, val] of Object.entries(prefijos)) {
            if (n.includes(key)) return val;
        }
        // Generar prefijo de 3 letras del nombre
        return name.replace(/[^a-zA-Z]/g, '').substring(0, 3).toUpperCase();
    }
    
    // Buscar por ID exacto
    const idMatch = q.match(/^(\d+)$/);
    if (idMatch) {
        const id = parseInt(idMatch[1]);
        const product = db.find(p => p.id === id);
        if (product) results.push(product);
    }
    
    // Buscar por código tipo PS-002.V2
    const codeMatch = q.match(/^([a-z]+)-?(\d+)(?:\.v(\d+))?$/i);
    if (codeMatch) {
        const [, prefix, idStr, variantStr] = codeMatch;
        const id = parseInt(idStr);
        const product = db.find(p => p.id === id);
        if (product && isPublicProduct(product)) {
            results.push(product);
        }
    }
    
    // Buscar por nombre
    if (!results.length) {
        results = db.filter(p => 
            p.name.toLowerCase().includes(q) ||
            (p.desc && p.desc.toLowerCase().includes(q)) ||
            (p.category && p.category.toLowerCase().includes(q))
        );
    }
    
    if (!results.length) {
        console.log(`❌ No encontré nada para "${query}"`);
        return;
    }
    
    // Mostrar resultados con códigos generados
    console.log(`\n🔍 RESULTADOS PARA: "${query}"\n${'='.repeat(50)}`);
    
    results.slice(0, 10).forEach(p => {
        const prefijo = getPrefijo(p.name);
        const codigo = `${prefijo}-${String(p.id).padStart(3, '0')}`;
        
        console.log(`\n📦 ${p.name} (ID: ${p.id})`);
        console.log(`   Categoría: ${p.category} | Precio: ${p.tipoPrecio}`);
        console.log(`   Código base: ${codigo}`);
        
        if (p.variants && p.variants.length) {
            console.log(`   Variantes:`);
            p.variants.forEach((v, i) => {
                const vCode = `${codigo}.V${i + 1}`;
                console.log(`      ${vCode} → ${v.name}`);
            });
        } else {
            console.log(`      ${codigo} → Diseño único`);
        }
        console.log(`   Imagen: ${p.img}`);
    });
    
    if (results.length > 10) {
        console.log(`\n... y ${results.length - 10} resultados más`);
    }
    
    return results;
}

// Alias corto
window.b = buscar;

function parseProductCode(query) {
    // Los pedidos suelen pegar el código entre paréntesis: (ECHRFY-7032.V1).
    // Conservamos el código interno y descartamos únicamente los signos externos.
    const normalized = String(query || '')
        .trim()
        .replace(/\s+/g, '')
        .replace(/[–—]/g, '-')
        .replace(/^\s*[\(\[\{]\s*/, '')
        .replace(/\s*[\)\]\}]\s*$/, '')
        .toLowerCase();
    // Soporta: PS-002, PS-002.V1, M2-017.V7, ps002, 002, 2, etc.
    // Prefijo puede tener letras Y números (ej: M2, HBST, TA)
    const match = normalized.match(/^(?:[a-z0-9]+-)?0*(\d+)(?:\.v(\d+))?$/i);
    if (!match) return null;
    const id = parseInt(match[1], 10);
    if (!id && id !== 0) return null;
    return {
        id,
        variantIndex: match[2] ? Math.max(parseInt(match[2], 10) - 1, 0) : undefined,
        raw: normalized
    };
}

function isCompleteVariantCode(query) {
    const normalized = String(query || '')
        .trim()
        .replace(/\s+/g, '')
        .replace(/[–—]/g, '-')
        .replace(/^\s*[\(\[\{]\s*/, '')
        .replace(/\s*[\)\]\}]\s*$/, '');
    return /^(?:[a-z0-9]+-)?0*\d+\.v\d+$/i.test(normalized);
}

function normalizeText(value) {
    return String(value || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

function normalizeBandSearch(value) {
    const key = normalizeText(value).replace(/[^a-z0-9]/g, '');
    const aliases = {
        maiden: 'ironmaiden',
        gunsandroses: 'gunsnroses',
        gunsroses: 'gunsnroses',
        gnr: 'gunsnroses',
        motorhead: 'motorhead',
        hermetica: 'hermetica'
    };
    return aliases[key] || key;
}

const catalogSearchDocuments = new WeakMap();
function getCatalogSearchDocument(design) {
    if (!catalogSearchDocuments.has(design)) {
        const primary = normalizeText(`${design.band} ${design.publicName}`).replace(/[^a-z0-9]+/g, ' ').trim();
        const text = getCatalogDesignSearchText(design).replace(/[^a-z0-9]+/g, ' ').trim();
        catalogSearchDocuments.set(design, { primary, text, words: [...new Set(text.split(' '))] });
    }
    return catalogSearchDocuments.get(design);
}
function isSimpleCatalogTypo(a, b) {
    if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1) return false;
    if (a.length === b.length) {
        const different = [];
        for (let i=0;i<a.length;i++) if(a[i]!==b[i]) different.push(i);
        return different.length === 1 || different.length === 2 && different[1] === different[0]+1 && a[different[0]] === b[different[1]] && a[different[1]] === b[different[0]];
    }
    const shorter = a.length < b.length ? a : b, longer = a.length < b.length ? b : a;
    let i=0,j=0,skipped=false;
    while(i<shorter.length&&j<longer.length){if(shorter[i]===longer[j]){i++;j++;}else{if(skipped)return false;skipped=true;j++;}}
    return true;
}
function getCatalogSearchScore(design, query) {
    const text = normalizeText(query).replace(/[^a-z0-9]+/g, ' ').trim();
    if (!text) return 0;
    const code = parseProductCode(query);
    if (code && (/[a-z].*[-.]|\.v/i.test(query) || db.some(p=>Number(p.id)===code.id))) {
        if (Number.isFinite(code.variantIndex)) return getCatalogDesignExactCodeRef(design, query) ? 1200 : 0;
        return (design.sourceProductIds || []).some(id=>Number(id)===code.id) ? 1100 : 0;
    }
    if (normalizeBandSearch(design.band) === normalizeBandSearch(query)) return 1000;
    const doc = getCatalogSearchDocument(design);
    if (normalizeText(design.publicName).replace(/[^a-z0-9]+/g,' ').trim() === text) return 950;
    if (doc.primary.includes(text)) return 900;
    if (doc.text.includes(text)) return 800;
    const words = text.split(' ');
    const exact = token => doc.words.some(word=>word===token || token.length>=3&&word.startsWith(token));
    if (words.every(exact)) return 700;
    return words.every(token=>exact(token)||doc.words.some(word=>isSimpleCatalogTypo(token,word))) ? 300 : 0;
}
function getCatalogSearchMatches(query, designs = catalogDesigns) {
    const bandKey = normalizeBandSearch(query);
    const bands = [...new Set(designs.map(design => design.band))];
    const exactBand = bandKey && bands.find(band => normalizeBandSearch(band) === bandKey);
    const matchingBands = exactBand ? [exactBand] : bands.filter(band => bandKey && (normalizeBandSearch(band).includes(bandKey) || isSimpleCatalogTypo(bandKey,normalizeBandSearch(band))));
    const results = designs.map((design,index)=>({design,index,score:getCatalogSearchScore(design,query)})).filter(row=>row.score>0).sort((a,b)=>b.score-a.score||a.index-b.index).map(row=>row.design);
    if (exactBand) {
        const order = BAND_ARCHIVE_CONFIGS.find(config => normalizeBandSearch(config.band) === bandKey)?.designOrder || [];
        const positions = new Map(order.map((id,index)=>[id,index]));
        results.sort((a,b)=>(positions.get(a.designId)??Infinity)-(positions.get(b.designId)??Infinity));
    }
    return { bands: matchingBands, designs: results };
}

function getBandDesignCount(filter) {
    if (!Array.isArray(db) || !db.length) return 0;
    return db
        .filter(product => isPublicProduct(product) && matchesCategoryOrMetadata(product, filter))
        .reduce((total, product) => total + Math.max(1, Array.isArray(product.variants) ? product.variants.length : 0), 0);
}

function syncCatalogQuickFilters(filter = null) {
    const normalizedFilter = normalizeText(filter || 'all');
    document.querySelectorAll('.catalog-quick-filter').forEach(button => {
        const buttonFilter = button.dataset.filter || 'all';
        button.classList.toggle('active', normalizeText(buttonFilter) === normalizedFilter);
    });
}

function clearCatalogState() {
    currentUniverse = null;
    currentGarmentFilter = null;
    currentSearch = '';
    epicaGarmentPreference = null;
    slayerGarmentPreference = null;
    maidenGarmentPreference = null;
    megadethGarmentPreference = null;
    megadethSegmentPreference = 'all';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.classList.remove('visible');
}

function openBandAccess(filter) {
    clearCatalogState();
    currentCategory = isBandLandingMode() ? BAND_LANDING_BAND : filter;
    resetCatalogPagination();
    document.querySelectorAll('.cat-btn, .filter-pill, .hero-band-access-btn, .hero-symphonic-btn').forEach(button => {
        const buttonFilter = button.dataset.cat || button.dataset.filter || button.dataset.bandFilter;
        button.classList.toggle('active', normalizeText(buttonFilter) === normalizeText(filter));
    });
    syncCatalogQuickFilters(filter);
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

function showFullCatalog() {
    clearCatalogState();
    currentCategory = isBandLandingMode() ? BAND_LANDING_BAND : null;
    resetCatalogPagination();
    document.querySelectorAll('.cat-btn, .filter-pill, .hero-band-access-btn, .hero-symphonic-btn').forEach(button => {
        const buttonFilter = button.dataset.cat || button.dataset.filter || button.dataset.bandFilter;
        button.classList.toggle('active', normalizeText(buttonFilter) === 'all');
    });
    const allPill = document.querySelector('.filter-pill[data-filter="all"]');
    if (allPill) allPill.classList.add('active');
    syncCatalogQuickFilters('all');
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

function showMoreBandsDirectory() {
    showFullCatalog();
    syncCatalogQuickFilters('more');
    setMoreBandsDirectoryExpanded(true);
    const section = document.querySelector('[data-directory-section="more"]');
    section?.scrollIntoView({ behavior: 'instant', block: 'start' });
    const heading = section?.querySelector('h2');
    if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
    }
}

let moreBandsDirectoryExpanded = (() => {
    try {
        return sessionStorage.getItem('fmd-more-bands-expanded') === 'true';
    } catch (error) {
        return false;
    }
})();

function setMoreBandsDirectoryExpanded(expanded) {
    const grid = document.getElementById('catalogMoreBandsGrid');
    const toggle = document.getElementById('catalogMoreBandsToggle');
    if (!grid || !toggle) return;
    moreBandsDirectoryExpanded = Boolean(expanded);
    grid.closest('[data-directory-section="more"]').hidden = !moreBandsDirectoryExpanded;
    document.getElementById('homeAllBandsBtn')?.setAttribute('aria-expanded', String(moreBandsDirectoryExpanded));
    grid.classList.toggle('is-preview', !moreBandsDirectoryExpanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'OCULTAR BANDAS' : 'VER TODAS LAS BANDAS';
    try {
        sessionStorage.setItem('fmd-more-bands-expanded', String(moreBandsDirectoryExpanded));
    } catch (error) {
        // La vista sigue funcionando aunque el navegador bloquee el almacenamiento.
    }
}

function renderHomeBandButton(item, className, extra = '') {
    if (item.href) {
        return `
            <a class="${className}${extra}" href="${item.href}" aria-label="Ver diseños de ${item.label}">
                <strong>${item.label}</strong>
                <span>VER DISEÑOS</span>
            </a>
        `;
    }
    return `
        <button type="button" class="${className}${extra}" data-band-filter="${item.filter}" onclick="openBandAccess('${item.filter}')">
            <strong>${item.label}</strong>
            <span>VER DISEÑOS</span>
        </button>
    `;
}

function getHomeOuterwearPreview(product) {
    const variants = Array.isArray(product?.variants) ? product.variants : [];
    const preferredVariantIndex = variants.findIndex(variant => getVariantGarmentType(variant) === 'hoodie');
    const fallbackVariantIndex = variants.findIndex(variant => getVariantGarmentType(variant) === 'buzo');
    const variantIndex = preferredVariantIndex >= 0 ? preferredVariantIndex : fallbackVariantIndex;
    const variant = variantIndex >= 0 ? variants[variantIndex] : null;
    const img = variant?.img || variant?.image || product?.img || variants[0]?.img || variants[0]?.image || 'images/logo/MARCA DE AGUA.png';
    const garmentType = variant ? getVariantGarmentType(variant) : '';
    return { img, variantIndex, garmentType };
}

function formatHomeOuterwearPrices(garmentType) {
    const isBuzo = garmentType === 'buzo';
    const tabla = isBuzo ? PRECIOS_BUZO_REDONDO : PRECIOS_HOODIES;
    const label = isBuzo ? 'Buzo' : 'Hoodie';
    return `<div class="dual-prices">
        <div class="price-line"><span class="price-amount">$${tabla.simple.toLocaleString('es-AR')}</span><span class="price-label">${label} estampa frontal</span></div>
        <div class="price-line"><span class="price-amount">$${tabla.doble.toLocaleString('es-AR')}</span><span class="price-label">${label} con frente y dorso</span></div>
    </div>`;
}

function renderHomeOuterwearCard(product) {
    const preview = getHomeOuterwearPreview(product);
    const band = product.band || getCategoryLabel(product.category);
    const encodedBand = encodeURIComponent(band);
    const garment = preview.garmentType === 'buzo' ? 'buzo_cuello_redondo' : 'hoodie';
    return `
        <article class="home-outerwear-card" role="button" tabindex="0" onclick="openHomeOuterwearBand('${encodedBand}', '${garment}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openHomeOuterwearBand('${encodedBand}', '${garment}');}">
            <div class="home-outerwear-media">
                <img src="${preview.img}" alt="${band}: hoodies y buzos" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='images/logo/MARCA DE AGUA.png';">
            </div>
            <div class="home-outerwear-info">
                <h3>${band}</h3>
                <span class="home-outerwear-cta">VER HOODIES Y BUZOS</span>
            </div>
        </article>
    `;
}

function openHomeOuterwearBand(encodedBand, garment = 'hoodie') {
    const band = decodeURIComponent(encodedBand || '');
    const landingUrl = getBandLandingUrl(band);
    if (landingUrl) {
        window.location.href = `${landingUrl}?prenda=${encodeURIComponent(garment)}#catalogoPrincipal`;
        return;
    }
    filterOuterwearByBand(band);
}

window.openHomeOuterwearBand = openHomeOuterwearBand;

function renderHomeArchitecture() {
    const mainContainer = document.getElementById('homeMainBandAccess');
    if (mainContainer) {
        mainContainer.innerHTML = PRIMARY_HERO_ACCESS.slice(0, 4)
            .map(item => renderHomeBandButton(item, 'home-main-band-btn', item.primary ? ' is-primary' : ''))
            .join('');
    }

    const campaignSection = document.getElementById('homeActiveCampaign');
    if (campaignSection) {
        campaignSection.hidden = !ACTIVE_HOME_CAMPAIGN.active;
        if (ACTIVE_HOME_CAMPAIGN.active) {
            const title = document.getElementById('homeCampaignTitle');
            const subtitle = document.getElementById('homeCampaignSubtitle');
            const kicker = document.getElementById('homeCampaignKicker');
            const rail = document.getElementById('homeCampaignBandAccess');
            if (title) title.textContent = ACTIVE_HOME_CAMPAIGN.title || 'DESTACADO FMD';
            if (subtitle) subtitle.textContent = ACTIVE_HOME_CAMPAIGN.subtitle || '';
            if (kicker) kicker.textContent = ACTIVE_HOME_CAMPAIGN.kicker || 'DESTACADO FMD';
            if (rail) {
                const featured = new Set((ACTIVE_HOME_CAMPAIGN.featuredFilters || []).map(normalizeText));
                rail.innerHTML = (ACTIVE_HOME_CAMPAIGN.bands || []).slice(0, 5).map(item => {
                    const isFeatured = featured.has(normalizeText(item.filter));
                    const label = isFeatured && item.badge
                        ? `<em>${item.badge}</em>`
                        : '';
                    if (item.href) {
                        return `
                        <a class="home-campaign-card${isFeatured ? ' is-featured' : ''}" href="${item.href}" aria-label="Ver diseños de ${item.label}">
                            ${label}
                            <strong>${item.label}</strong>
                            <span>VER DISEÑOS</span>
                        </a>
                    `;
                    }
                    return `
                        <button type="button" class="home-campaign-card${isFeatured ? ' is-featured' : ''}" data-band-filter="${item.filter}" onclick="openBandAccess('${item.filter}')">
                            ${label}
                            <strong>${item.label}</strong>
                            <span>VER DISEÑOS</span>
                        </button>
                    `;
                }).join('');
            }
        }
    }

    const outerwearGrid = document.getElementById('homeOuterwearGrid');
    if (outerwearGrid) {
        outerwearGrid.innerHTML = FEATURED_OUTERWEAR_PRODUCT_IDS.slice(0, 6)
            .map(id => db.find(product => Number(product?.id) === Number(id)))
            .filter(Boolean)
            .map(renderHomeOuterwearCard)
            .join('');
    }

    const secondaryContainer = document.getElementById('homeSecondaryBandAccess');
    if (secondaryContainer) {
        secondaryContainer.innerHTML = SECONDARY_HOME_ACCESS.slice(0, 6)
            .map(item => renderHomeBandButton(item, 'home-secondary-band-btn'))
            .join('');
    }

}

function renderHomeNews() {
    const host = document.getElementById('homeNewsGrid');
    if (!host || !Array.isArray(catalogDesigns) || !catalogDesigns.length) return;

    const getSourceProducts = design => (design.sourceProductIds || [])
        .map(id => db.find(product => Number(product?.id) === Number(id)))
        .filter(Boolean);
    const isNewDesign = design => {
        const products = getSourceProducts(design);
        const frontProduct = db.find(product => Number(product?.id) === Number(design.front?.productId));
        const frontVariant = Number.isInteger(design.front?.variantIndex)
            ? frontProduct?.variants?.[design.front.variantIndex]
            : null;
        return Boolean(frontVariant?.isNew || products.some(product => (
            product?.isNew || (product?.variants || []).some(variant => variant?.isNew)
        )));
    };
    const getRecentMetalUniverse = design => {
        const searchable = [
            design.band,
            design.publicName,
            ...getSourceProducts(design).flatMap(product => [
                product.band,
                product.name,
                ...(Array.isArray(product.collections) ? product.collections : []),
                ...(Array.isArray(product.tags) ? product.tags : [])
            ])
        ].map(normalizeText).join(' ');
        const publicName = normalizeText(design.publicName);
        const band = normalizeText(design.band);
        if (band === 'hermetica' || publicName.startsWith('hermetica')) return 'Hermética';
        if (publicName.startsWith('almafuerte')) return 'Almafuerte';
        if (searchable.includes('ricardo iorio')) return 'Ricardo Iorio';
        if (searchable.includes('almafuerte')) return 'Almafuerte';
        if (searchable.includes('hermetica')) return 'Hermética';
        return '';
    };
    const recency = design => Math.max(-1, ...getSourceProducts(design).map(product => db.indexOf(product)));
    const relevantDesigns = catalogDesigns
        .filter(design => design?.front?.image && getRecentMetalUniverse(design))
        .sort((a, b) => recency(b) - recency(a));
    const candidates = relevantDesigns.filter(isNewDesign);
    const representatives = ['Ricardo Iorio', 'Almafuerte', 'Hermética']
        .map(universe => candidates.find(design => getRecentMetalUniverse(design) === universe)
            || relevantDesigns.find(design => getRecentMetalUniverse(design) === universe))
        .filter(Boolean);
    const selected = [
        ...representatives,
        ...candidates,
        ...relevantDesigns
    ]
        .filter((design, index, all) => all.findIndex(item => item.designId === design.designId) === index)
        .slice(0, 4);

    host.innerHTML = selected.map(design => {
        const price = getCatalogDesignStartingPrice(design).toLocaleString('es-AR');
        return `
            <article class="home-news-card">
                <button type="button" onclick="openCatalogDesign('${design.designId}')" aria-label="${getCatalogDesignCardCtaLabel(design.front.garment)}: ${design.publicName}">
                    <img src="${design.front.image}" alt="${design.front.alt || `${design.publicName} - ${design.band}`}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='images/logo/MARCA DE AGUA.png';">
                    <span>
                        <small>${getRecentMetalUniverse(design)}</small>
                        <strong>${design.publicName}</strong>
                        <b>Desde $${price}</b>
                        <em>${getCatalogDesignCardCtaLabel(design.front.garment)}</em>
                    </span>
                </button>
            </article>`;
    }).join('');
}

window.openBandAccess = openBandAccess;
window.showFullCatalog = showFullCatalog;
window.showMoreBandsDirectory = showMoreBandsDirectory;

function getProductPriority(product) {
    const commercialPriority = Number(product?.commercialPriority);
    if (Number.isFinite(commercialPriority)) return commercialPriority;
    const priority = Number(product?.priority);
    return Number.isFinite(priority) ? priority : 0;
}

function getPublicBadgeLabel(label = '') {
    const value = String(label || '').trim();
    const normalized = normalizeText(value);
    if (normalized === 'doble estampa') return 'FRENTE Y DORSO';
    if (normalized === 'original fmd' || normalized === 'arte original fmd') return 'ORIGINAL FMD';
    if (normalized === 'fmd edition' || normalized === 'fmd editions') return 'VERSIÓN FMD';
    if (normalized === 're-edicion fmd' || normalized === 'reedicion fmd') return 'REEDICIÓN FMD';
    if (normalized === 'reimagined') return 'VERSIÓN FMD';
    if (normalized === 'reimagined retro') return 'VERSIÓN RETRO FMD';
    if (normalized === 'drop 2026') return 'LANZAMIENTOS 2026';
    if (normalized === 'key art hd') return 'ARTE PRINCIPAL';
    return value;
}

function getPublicCommerceText(text = '') {
    return window.FMDCatalogCommerce.getPublicCommerceText(...arguments);
}

function getFmdBadgeData(product, variantIndex = undefined) {
    const numericVariantIndex = Number(variantIndex);
    const variant = Number.isFinite(numericVariantIndex) ? product?.variants?.[numericVariantIndex] : null;
    const badge = variant?.fmdBadge || product?.fmdBadge;
    if (!badge) return null;
    return {
        label: getPublicBadgeLabel(badge),
        description: 'Diseño creado por FMD.'
    };
}

function renderFmdBadge(product, variantIndex = undefined, extraClass = '') {
    const badge = getFmdBadgeData(product, variantIndex);
    return badge ? `<span class="fmd-original-badge ${extraClass}" title="${badge.description}">${badge.label}</span>` : '';
}

function getMetadataText(product) {
    const tags = Array.isArray(product?.tags) ? product.tags : [];
    const collections = Array.isArray(product?.collections)
        ? product.collections
        : (product?.collection ? [product.collection] : []);
    const band = product?.band ? [product.band] : [];
    return [...tags, ...collections, ...band].map(normalizeText).join(' ');
}

function compareProductsByPriorityThenId(a, b) {
    const priorityDiff = getProductPriority(b) - getProductPriority(a);
    if (priorityDiff !== 0) return priorityDiff;
    return (b?.id || 0) - (a?.id || 0);
}

function compareProductsByVisibilityThenPriority(a, b) {
    const tierDiff = (VISIBILITY_TIER_ORDER[a?.visibilityTier] ?? 99) - (VISIBILITY_TIER_ORDER[b?.visibilityTier] ?? 99);
    if (tierDiff !== 0) return tierDiff;
    return compareProductsByPriorityThenId(a, b);
}

function getCatalogBandLabel(product) {
    return window.FMDCatalogCommerce.getCatalogBandLabel(...arguments);
}

function productBelongsToUniverse(product, universe) {
    return Array.isArray(product?.universe) && product.universe.includes(universe);
}

function isPublicProduct(product) {
    return !isWithdrawnCatalogItem(product) && PUBLIC_VISIBILITY_TIERS.has(product?.visibilityTier);
}

function compareAlbumProductsByYearAscThenId(a, b) {
    const yearA = Number(a?.year) || 0;
    const yearB = Number(b?.year) || 0;
    if (yearA !== yearB) return yearA - yearB;
    return (a?.id || 0) - (b?.id || 0);
}

function isBackVariant(variant) {
    if (!variant) return false;
    if (normalizeText(variant.role) === 'back') return true;
    const searchable = normalizeText(`${variant.name || ''} ${variant.img || ''}`);
    return searchable.includes('dorso') || /(^|[\s_.-])back([\s_.-]|$)/.test(searchable);
}

function hasSyntheticFrontVariant(product) {
    const variants = Array.isArray(product?.variants) ? product.variants : [];
    return variants.length > 0
        && !variants.some(variant => !isBackVariant(variant))
        && variants.some(isBackVariant);
}

function getOrderCodeVariantIndex(product, variantIndex) {
    return hasSyntheticFrontVariant(product) ? Number(variantIndex) + 1 : Number(variantIndex);
}

function getRawVariantIndexFromOrderCode(product, orderVariantIndex) {
    return hasSyntheticFrontVariant(product) ? Number(orderVariantIndex) - 1 : Number(orderVariantIndex);
}

function isFrontVariant(variant) {
    if (!variant) return false;
    return normalizeText(variant.role) === 'front';
}

function getExpandedBandVariantName(product, variant) {
    const productName = cleanCatalogCardText(product?.name || 'Diseño');
    let variantName = cleanCatalogCardText(variant?.name || '')
        .replace(/\s+frente(?=\s*-|$)/i, '')
        .trim();
    if (!variantName || ['frente', 'front'].includes(normalizeText(variantName))) return productName;
    if (normalizeText(variantName) === normalizeText(productName)) return productName;
    if (normalizeText(variantName).includes(normalizeText(productName))) return variantName;
    return `${productName} - ${variantName}`;
}

function expandBandProductDesigns(product) {
    const variants = Array.isArray(product?.variants) ? product.variants : [];
    if (variants.length <= 1) return [product];

    const designGroups = [];
    const orphanBackIndexes = [];
    variants.forEach((variant, index) => {
        if (isBackVariant(variant)) {
            const previousDesign = designGroups[designGroups.length - 1];
            if (previousDesign) previousDesign.indexes.push(index);
            else orphanBackIndexes.push(index);
            return;
        }
        designGroups.push({ frontIndex: index, indexes: [index] });
    });

    if (!designGroups.length) {
        return variants.map((variant, index) => ({
            ...product,
            matchedVariantIndex: index,
            matchedVariantIndexes: [index],
            matchedVariantName: getExpandedBandVariantName(product, variant),
            matchedVariantImage: variant.img || variant.image || product.img,
            matchedGarment: getVariantGarmentType(variant),
            bandExpandedVariant: true
        }));
    }

    if (orphanBackIndexes.length) designGroups[0].indexes.push(...orphanBackIndexes);
    return designGroups.map(group => {
        const variant = variants[group.frontIndex];
        return {
            ...product,
            matchedVariantIndex: group.frontIndex,
            matchedVariantIndexes: group.indexes,
            matchedVariantName: getExpandedBandVariantName(product, variant),
            matchedVariantImage: variant.img || variant.image || product.img,
            matchedGarment: getVariantGarmentType(variant),
            bandExpandedVariant: true
        };
    });
}

function shouldExpandBandDesigns(filtered, normalizedCategory) {
    if (!normalizedCategory || ['megadeth', 'slayer', 'epica'].includes(normalizedCategory)) return false;
    if (normalizedCategory === 'iron maiden' && maidenGarmentPreference) return false;
    return filtered.some(product => {
        if (normalizeText(product?.band) === normalizedCategory) return true;
        return Array.isArray(product?.tags) && product.tags.some(tag => normalizeText(tag) === normalizedCategory);
    });
}

function getExplicitProductGarmentType(product) {
    const probe = {
        name: product?.name || '',
        img: product?.img || '',
        garmentCategory: product?.category || ''
    };
    return getVariantGarmentType(probe);
}

function expandOuterwearProductDesigns(product) {
    const variants = Array.isArray(product?.variants) ? product.variants : [];
    const entries = variants.length > 1 ? expandBandProductDesigns(product) : [product];
    return entries.map(entry => {
        const variantIndex = typeof entry.matchedVariantIndex === 'number' ? entry.matchedVariantIndex : (variants.length ? 0 : undefined);
        const variant = typeof variantIndex === 'number' ? variants[variantIndex] : null;
        const garment = variant ? getVariantGarmentType(variant) : getExplicitProductGarmentType(product);
        if (!['hoodie', 'buzo'].includes(garment)) return null;
        return {
            ...entry,
            matchedVariantIndex: variant ? variantIndex : entry.matchedVariantIndex,
            matchedVariantIndexes: variant ? (entry.matchedVariantIndexes || [variantIndex]) : entry.matchedVariantIndexes,
            matchedVariantName: variant ? getExpandedBandVariantName(product, variant) : entry.matchedVariantName,
            matchedVariantImage: variant ? (variant.img || variant.image || product.img) : entry.matchedVariantImage,
            matchedGarment: garment,
            outerwearExpandedVariant: true
        };
    }).filter(Boolean);
}

function compareOuterwearProducts(a, b) {
    const garmentOrder = { hoodie: 0, buzo: 1 };
    const garmentDiff = (garmentOrder[a?.matchedGarment] ?? 9) - (garmentOrder[b?.matchedGarment] ?? 9);
    if (garmentDiff !== 0) return garmentDiff;
    return compareProductsByVisibilityThenPriority(a, b);
}

function matchesCategoryOrMetadata(product, categoryValue) {
    const categoryQuery = normalizeText(categoryValue);
    if (!categoryQuery) return true;

    const category = normalizeText(product?.category);
    if (category === categoryQuery) return true;

    const band = normalizeText(product?.band);
    if (band === categoryQuery) return true;

    // Las colecciones de prendas deben mostrar solo productos de su categoria real.
    if (categoryQuery === 'buzo cuello redondo') return false;

    const tags = Array.isArray(product?.tags) ? product.tags : [];
    if (tags.some(tag => normalizeText(tag) === categoryQuery)) return true;

    const collections = Array.isArray(product?.collections)
        ? product.collections
        : (product?.collection ? [product.collection] : []);
    if (collections.some(collection => normalizeText(collection).includes(categoryQuery))) return true;

    return false;
}

function matchesTextQuery(product, query) {
    const normalizedQuery = normalizeText(query);
    const name = normalizeText(product.name);
    const desc = normalizeText(product.desc);
    const category = normalizeText(product.category);
    const idText = String(product.id || '');
    const variantsText = (product.variants || []).map(v => `${normalizeText(v.name)} ${normalizeText(v.role)} ${normalizeText(v.img)}`).join(' ');
    const metadataText = getMetadataText(product);
    return name.includes(normalizedQuery)
        || desc.includes(normalizedQuery)
        || category.includes(normalizedQuery)
        || metadataText.includes(normalizedQuery)
        || idText.includes(normalizedQuery)
        || variantsText.includes(normalizedQuery);
}

function getSearchResults(query, sourceProducts = db, useGlobalCodeLookup = false) {
    const normalized = String(query || '').trim().toLowerCase();
    if (!normalized) return [];
    const publicSourceProducts = sourceProducts.filter(isPublicProduct);

    const codeData = parseProductCode(normalized);
    if (codeData) {
        const searchPool = (useGlobalCodeLookup ? db : publicSourceProducts).filter(isPublicProduct);
        const codeMatches = searchPool
            .filter(product => product.id === codeData.id)
            .map(product => ({
                ...product,
                matchedVariantIndex: typeof codeData.variantIndex === 'number'
                    ? Math.max(0, Math.min(getRawVariantIndexFromOrderCode(product, codeData.variantIndex), Math.max((product.variants?.length || 1) - 1, 0)))
                    : undefined,
                matchedCode: normalized
            }));

        if (codeMatches.length) {
            return codeMatches;
        }
    }

    return publicSourceProducts.filter(product => matchesTextQuery(product, normalized));
}

function openExactCodeMatch(query, afterOpen) {
    const codeData = parseProductCode(query);
    const aliasProduct=codeData&&db.find(product=>Number(product.id)===codeData.id&&product.catalogAliasOf);
    const aliasDesign=aliasProduct&&catalogDesignById.get(aliasProduct.catalogAliasOf);
    if(aliasDesign&&isCatalogDesignInScope(aliasDesign)){
        openCatalogDesign(aliasDesign.designId);
        if(typeof afterOpen==='function')afterOpen();
        return true;
    }
    if (ENABLE_CATALOG_DESIGN_RENDER && catalogDesigns.length) {
        const normalizedCode = (codeData?.raw || normalizeText(query)).replace(/\s+/g, '');
        let design = catalogDesigns.find(item => (
            isCatalogDesignInScope(item)
            && normalizeText(item.orderCodeBase).replace(/\s+/g, '') === normalizedCode
        ));
        let matchedGarment = '';
        let matchedCatalogRef = null;
        if (!design && codeData && Number.isFinite(codeData.variantIndex)) {
            design = catalogDesigns.find(item => {
                if (!isCatalogDesignInScope(item)) return false;
                const refs = [
                    ...Object.values(item.previewsByGarment || {}).flat(),
                    ...(item.backOptions || [])
                ];
                const matchedRef = refs.find(ref => {
                    if (Number(ref.productId) !== Number(codeData.id)) return false;
                    const product = db.find(item => Number(item.id) === Number(ref.productId));
                    return Number(ref.variantIndex) === getRawVariantIndexFromOrderCode(product, codeData.variantIndex);
                });
                if (matchedRef) matchedCatalogRef = matchedRef;
                if (matchedRef?.role === 'front') matchedGarment = matchedRef.garment || '';
                return Boolean(matchedRef);
            });
        }
        if (design) {
            if (matchedCatalogRef?.role === 'back') {
                openCatalogDesignPreview(design.designId, matchedGarment, 'double', matchedCatalogRef.image);
                if (typeof afterOpen === 'function') afterOpen(design);
                return true;
            }
            openCatalogDesign(design.designId, matchedGarment);
            if (matchedCatalogRef?.role === 'front') {
                const matchedSlide = currentModalSourceRefs.findIndex(ref => (
                    Number(ref.productId) === Number(matchedCatalogRef.productId)
                    && Number(ref.variantIndex) === Number(matchedCatalogRef.variantIndex)
                ));
                if (matchedSlide >= 0) goToSlide(matchedSlide);
            }
            if (typeof afterOpen === 'function') afterOpen(design);
            return true;
        }
    }
    const results = getSearchResults(query, db.filter(isProductInCatalogScope), false);
    if (!results.length) return false;

    const firstMatch = results[0];

    if (!codeData || !firstMatch || firstMatch.id !== codeData.id) {
        return false;
    }

    openModal(firstMatch.id, firstMatch.matchedVariantIndex);
    if (typeof afterOpen === 'function') afterOpen(firstMatch);
    return true;
}

function clearSelectionError(groupId) {
    const group = document.getElementById(groupId);
    if (group) group.classList.remove('field-required-error');
}

function markSelectionError(groupId) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.classList.add('field-required-error');
    group.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Función para cambiar entre Adulto y Chico
function selectAge(age) {
    selectedAge = age;
    selectedSize = ''; // Reset talle al cambiar edad
    clearSelectionError('ageGroup');
    clearSelectionError('sizeGroup');
    
    // Estilos activo/inactivo
    const activeStyle = 'background:#e8432e;border:1px solid #e8432e;color:#fff;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;';
    const activeStyleGreen = 'background:#39ff14;border:1px solid #39ff14;color:#000;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;';
    const inactiveStyle = 'background:#1a1a1a;border:1px solid #333;color:#888;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;';
    
    // Actualizar botones de edad
    document.querySelectorAll('#ageSelector button').forEach(btn => {
        const isActive = btn.dataset.age === age;
        btn.classList.toggle('active', isActive);
        if (btn.dataset.age === 'chico') {
            btn.style.cssText = isActive ? activeStyleGreen : inactiveStyle;
        } else {
            btn.style.cssText = isActive ? activeStyle : inactiveStyle;
        }
    });
    
    // Mostrar/ocultar selectores de talle según edad
    const sizeAdult = document.getElementById('sizeSelector');
    const sizeKids = document.getElementById('sizeSelectorKids');
    const btnOversize = document.getElementById('btnOversize');
    
    if (sizeAdult && sizeKids) {
        if (age === 'adulto') {
            sizeAdult.style.display = 'flex';
            sizeKids.style.display = 'none';
            // Mostrar opción Oversize para adultos
            if (btnOversize) btnOversize.style.display = '';
        } else {
            sizeAdult.style.display = 'none';
            sizeKids.style.display = 'flex';
            // Ocultar opción Oversize para niños y forzar Clásica
            if (btnOversize) btnOversize.style.display = 'none';
            // Si tenía Oversize o Mujer seleccionado, cambiar a Clásica
            if (selectedCut === 'oversize' || selectedCut === 'mujer') {
                selectedModalGarment = 'remera_clasica';
                selectCut('clasica');
            }
        }
    }
    
    // Limpiar selección de talle
    document.querySelectorAll('#sizeSelector button, #sizeSelectorKids button').forEach(btn => {
        btn.classList.remove('active');
        if (!btn.classList.contains('size-oversize')) {
            btn.style.cssText = inactiveStyle;
        }
    });
    
    // Ocultar talles exclusivos de oversize (2XS, XS y 3XL).
    document.querySelectorAll('#sizeSelector .size-oversize').forEach(btn => {
        btn.style.display = 'none';
    });
    if (age === 'adulto' && selectedCut === 'oversize') {
        document.querySelectorAll('#sizeSelector .size-oversize').forEach(btn => {
            btn.style.display = '';
            btn.style.cssText = inactiveStyle;
        });
    }
    
    updateModalPrices();
    updateModalSizeRange();
}

// Función para seleccionar talle
function isCompatibleModalSize(size) {
    const guide = selectedModalGarment === 'sin_mangas' ? 'sin_mangas'
        : selectedModalGarment === 'hoodie' ? 'hoodies'
        : selectedModalGarment === 'buzo' ? 'buzo-redondo'
        : selectedAge === 'chico' ? 'ninos'
        : selectedCut === 'oversize' ? 'oversize'
        : selectedCut === 'mujer' ? 'mujer' : 'hombre';
    return Boolean(size) && MODAL_SIZE_GUIDES[guide].rows.some(row => row[0] === size);
}

function selectSize(size) {
    if (!selectedAge) {
        showNotification('Primero elegí edad.', 1800);
        markSelectionError('ageGroup');
        return;
    }

    selectedSize = size;
    clearSelectionError('sizeGroup');
    const activeStyle = 'background:#e8432e;border:1px solid #e8432e;color:#fff;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;';
    const inactiveStyle = 'background:#1a1a1a;border:1px solid #333;color:#888;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;';
    
    const activeSelector = selectedAge === 'adulto' ? '#sizeSelector' : '#sizeSelectorKids';
    document.querySelectorAll(`${activeSelector} button`).forEach(btn => {
        const isActive = btn.dataset.size === size;
        btn.classList.toggle('active', isActive);
        // Solo aplicar estilo si el botón es visible
        if (btn.style.display !== 'none') {
            btn.style.cssText = isActive ? activeStyle : inactiveStyle;
        }
    });
    trackCatalogEvent('size_select', { ...getModalAnalyticsContext(), size });
    updateModalOrderSummary();
}

// Función para seleccionar corte
function selectCut(cut) {
    selectedCut = cut;
    selectedSize = ''; // Reset talle al cambiar corte
    clearSelectionError('cutGroup');
    clearSelectionError('sizeGroup');
    
    const activeStyle = 'background:#e8432e;border:1px solid #e8432e;color:#fff;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;';
    const inactiveStyle = 'background:#1a1a1a;border:1px solid #333;color:#888;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;';
    
    document.querySelectorAll('#cutSelector button').forEach(btn => {
        const isActive = btn.dataset.cut === cut;
        btn.classList.toggle('active', isActive);
        if (btn.style.display !== 'none') {
            btn.style.cssText = isActive ? activeStyle : inactiveStyle;
        }
    });
    
    // Mostrar/ocultar talles exclusivos de oversize según el corte.
    if (selectedAge !== 'chico') {
        document.querySelectorAll('#sizeSelector .size-oversize').forEach(btn => {
            if (cut === 'oversize') {
                btn.style.display = '';
                btn.style.cssText = inactiveStyle;
            } else {
                btn.style.display = 'none';
            }
        });
    }
    
    // Limpiar selección de talle
    document.querySelectorAll('#sizeSelector button').forEach(btn => {
        btn.classList.remove('active');
        if (btn.style.display !== 'none') {
            btn.style.cssText = inactiveStyle;
        }
    });
    
    // Actualizar precios al cambiar corte
    updateModalPrices();
    updateModalSizeRange();
}

// Función para seleccionar color
function updateModalSizeRange() {
    const sizeRangeEl = document.getElementById('modalSizeRange');
    if (!sizeRangeEl) return;

    const garmentCategory = getActiveGarmentCategory(currentProduct);
    let sizeRange = '';
    if (selectedModalGarment === 'sin_mangas') {
        const sizes = MODAL_SIZE_GUIDES.sin_mangas?.rows.map(row => row[0]) || [];
        sizeRange = sizes.length ? `${sizes[0]} a ${sizes[sizes.length - 1]}` : 'Consultanos los talles';
    } else if (garmentCategory === 'Hoodies FMD' || garmentCategory === 'Hoodies Otras Bandas') {
        sizeRange = 'XS a 2XL';
    } else if (garmentCategory === 'Buzo Cuello Redondo') {
        sizeRange = 'XS a 2XL';
    } else if (selectedAge === 'chico') {
        sizeRange = '4 a 16';
    } else {
        sizeRange = selectedCut === 'oversize' ? '2XS a 3XL' : 'S a 2XL';
    }

    sizeRangeEl.textContent = `📏 ${sizeRange}`;
    updateBandLandingModalSpecs();
}

function updateBandLandingModalSpecs() {
    if (!usesBandLandingShownComposition()) return;
    const print = document.getElementById('modalSpecPrint');
    const fabric = document.getElementById('modalSpecFabric');
    const garment = document.getElementById('modalSpecGarment');
    if (print) print.textContent = '☢️ DTG premium';

    if (selectedModalGarment === 'hoodie') {
        if (fabric) fabric.textContent = '🖤 Algodón frizado';
        if (garment) garment.textContent = '⚡ Canguro oversize con capucha';
        return;
    }

    if (selectedModalGarment === 'buzo') {
        if (fabric) fabric.textContent = '🖤 Sin tacto plástico';
        if (garment) garment.textContent = '⚡ Cuello redondo oversize';
        return;
    }

    if (fabric) fabric.textContent = '🖤 Algodón peinado';
    if (garment) {
        garment.textContent = selectedAge === 'chico'
            ? '⚡ Remera para chicos'
            : selectedModalGarment === 'mujer'
                ? '⚡ Corte mujer'
                : selectedModalGarment === 'oversize'
                    ? '⚡ Oversize unisex'
                    : '⚡ Clásica hombre';
    }
}

function selectColor(color) {
    selectedColor = color;
    if (BAND_LANDING_BAND === 'Slayer') trackCatalogEvent('color_select', { ...getModalAnalyticsContext(), color });
    clearSelectionError('colorGroup');
    const activeStyle = 'background:#e8432e;border:1px solid #e8432e;color:#fff;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:6px;';
    const inactiveStyle = 'background:#1a1a1a;border:1px solid #333;color:#888;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:6px;';
    
    document.querySelectorAll('#colorSelector button').forEach(btn => {
        const isActive = btn.dataset.color === color;
        btn.classList.toggle('active', isActive);
        btn.style.cssText = isActive ? activeStyle : inactiveStyle;
    });
    if (currentCatalogDesign) selectCatalogDesignPreviewForGarment(selectedModalGarment);
    updateModalPrices();
}

// Actualizar precios según selección adulto/chico, oversize y tipo de producto
function isPersonalizedSelection(product = currentProduct) {
    if (!product) return false;

    return Boolean((document.getElementById('dorsoCustomInput')?.value || '').trim());
}

function isWhiteSleevelessSelection() {
    return selectedModalGarment === 'sin_mangas' && selectedColor === 'blanco';
}

function resolveModalPriceConfig(product = currentProduct) {
    const category = product ? getActiveGarmentCategory(product) : '';
    const base = getCommercialPrices({ category, cut: selectedCut, age: selectedAge, color: selectedColor, garment: selectedModalGarment });
    const isCustom = isPersonalizedSelection(product);
    const customPrintCount = 1; // Catalog artwork is ready; only the requested new artwork is additional.
    return {
        simple: base.simple + getPersonalizationExtra(isCustom, false),
        doble: base.doble + getPersonalizationExtra(isCustom, true, customPrintCount),
        priceOverride: null,
        isHoodie: /hoodie/i.test(category),
        isBuzoRedondo: category === 'Buzo Cuello Redondo',
        isCustom
    };
}

function getVariantGarmentCategory(product, variantIndex = getActiveVariantIndex()) {
    const variant = product?.variants?.[variantIndex];
    return variant?.garmentCategory || product?.category || '';
}

function getActiveGarmentCategory(product = currentProduct) {
    if (!product) return '';
    if (selectedModalGarment === 'hoodie') return 'Hoodies Otras Bandas';
    if (selectedModalGarment === 'buzo') return 'Buzo Cuello Redondo';
    if (selectedModalGarment === 'sin_mangas') return 'Bandas Sugeridas';
    if (currentCatalogDesign && ['remera_clasica', 'mujer', 'oversize'].includes(selectedModalGarment)) {
        return 'Bandas Sugeridas';
    }
    if (product.category === 'Slayer') {
        if (slayerGarmentPreference === 'hoodie') return 'Hoodies Otras Bandas';
        if (slayerGarmentPreference === 'buzo') return 'Buzo Cuello Redondo';
        if (slayerGarmentPreference === 'remera') return 'Slayer';
    }
    return getVariantGarmentCategory(product);
}

function getAvailableModalGarments(product = currentProduct) {
    const available = new Set();
    if (!product) return ['remera_clasica'];

    if (currentCatalogDesign) {
        const garments = currentCatalogDesign.availableGarments || [];
        if (garments.includes('remera')) {
            available.add('remera_clasica');
            available.add('mujer');
            available.add('oversize');
            if (MODAL_SIZE_GUIDES.sin_mangas?.rows.length) available.add('sin_mangas');
        }
        if (garments.includes('hoodie')) available.add('hoodie');
        if (garments.includes('buzo_cuello_redondo')) available.add('buzo');
        return ['remera_clasica', 'mujer', 'oversize', 'sin_mangas', 'hoodie', 'buzo'].filter(key => available.has(key));
    }

    const activeVariant = getModalImages()[currentSlide];
    const activeVariantGarment = getVariantGarmentType(activeVariant);
    if (activeVariantGarment === 'hoodie') return ['hoodie'];
    if (activeVariantGarment === 'buzo') return ['buzo'];
    if (activeVariantGarment === 'remera') return ['remera_clasica', 'mujer', 'oversize'];

    const garmentList = Array.isArray(product.garments) ? product.garments.map(normalizeText) : [];
    if (garmentList.includes('remera')) {
        available.add('remera_clasica');
        available.add('mujer');
        available.add('oversize');
    }
    if (garmentList.includes('hoodie')) available.add('hoodie');
    if (garmentList.includes('buzo_cuello_redondo') || garmentList.includes('buzo')) available.add('buzo');

    const category = normalizeText(product.category || '');
    if (category.includes('hoodies')) available.add('hoodie');
    if (category.includes('buzo cuello redondo')) available.add('buzo');
    if (!category.includes('hoodies') && !category.includes('buzo cuello redondo')) {
        available.add('remera_clasica');
        available.add('mujer');
        available.add('oversize');
    }

    (product.variants || []).forEach(variant => {
        const garment = getVariantGarmentType(variant);
        if (garment === 'hoodie') available.add('hoodie');
        if (garment === 'buzo') available.add('buzo');
        if (garment === 'remera') {
            available.add('remera_clasica');
            available.add('mujer');
            available.add('oversize');
        }
    });

    return ['remera_clasica', 'mujer', 'oversize', 'hoodie', 'buzo'].filter(key => available.has(key));
}

const MODAL_GARMENT_LABELS = {
    sin_mangas: 'Sin mangas unisex',
    remera_clasica: 'Clásica hombre',
    mujer: 'Clásica mujer',
    oversize: 'Oversize unisex',
    hoodie: 'Hoodie',
    buzo: 'Buzo'
};

const MODAL_GARMENT_TYPE_LABELS = {
    remera: 'Remera',
    sin_mangas: 'Sin mangas',
    hoodie: 'Hoodie',
    buzo: 'Buzo'
};

const MODAL_REMERA_VARIANTS = [
    { id: 'hombre_clasica', label: 'Clásica hombre', garment: 'remera_clasica', age: 'adulto', cut: 'clasica' },
    { id: 'mujer_clasica', label: 'Clásica mujer', garment: 'mujer', age: 'adulto', cut: 'mujer' },
    { id: 'oversize_unisex', label: 'Oversize unisex', garment: 'oversize', age: 'adulto', cut: 'oversize' },
    { id: 'nino', label: 'Niños', garment: 'remera_clasica', age: 'chico', cut: 'clasica' }
];

function getAvailableModalGarmentTypes(available = getAvailableModalGarments(currentProduct)) {
    const types = [];
    if (available.some(garment => ['remera_clasica', 'mujer', 'oversize'].includes(garment))) types.push('remera');
    if (available.includes('sin_mangas')) types.push('sin_mangas');
    if (available.includes('hoodie')) types.push('hoodie');
    if (available.includes('buzo')) types.push('buzo');
    return types;
}

function getSelectedModalGarmentType() {
    if (selectedModalGarment === 'sin_mangas') return 'sin_mangas';
    if (selectedModalGarment === 'hoodie') return 'hoodie';
    if (selectedModalGarment === 'buzo') return 'buzo';
    return 'remera';
}

function getSelectedRemeraVariantId() {
    if (selectedAge === 'chico') return 'nino';
    if (selectedModalGarment === 'mujer' || selectedCut === 'mujer') return 'mujer_clasica';
    if (selectedModalGarment === 'oversize' || selectedCut === 'oversize') return 'oversize_unisex';
    return 'hombre_clasica';
}

function selectModalGarmentType(type) {
    const availableTypes = getAvailableModalGarmentTypes();
    if (!availableTypes.includes(type)) return;
    if (type === 'remera') {
        selectRemeraVariant('hombre_clasica');
        return;
    }
    selectModalGarment(type);
}

function selectRemeraVariant(variantId, shouldTrack = true) {
    const variant = MODAL_REMERA_VARIANTS.find(item => item.id === variantId);
    const available = getAvailableModalGarments(currentProduct);
    if (!variant || !available.includes(variant.garment)) return;

    const previousSelection = `${getSelectedModalGarmentType()}:${getSelectedRemeraVariantId()}`;
    const previousSize = selectedSize;

    selectedModalGarment = variant.garment;
    selectedAge = variant.age;
    selectedCut = variant.cut;
    selectedSize = '';
    clearSelectionError('ageGroup');
    clearSelectionError('cutGroup');
    clearSelectionError('sizeGroup');
    clearSelectionError('modalGarmentGroup');
    clearSelectionError('modalRemeraVariantGroup');
    if (currentCatalogDesign) selectCatalogDesignPreviewForGarment(selectedModalGarment);
    updateModalGarmentUI();
    updateModalPrices();
    updateModalSizeRange();
    if (isCompatibleModalSize(previousSize)) selectSize(previousSize);
    updateModalOrderSummary();

    const currentSelection = `${getSelectedModalGarmentType()}:${getSelectedRemeraVariantId()}`;
    if (shouldTrack && previousSelection !== currentSelection) {
        trackCatalogEvent('garment_select', {
            band: currentCatalogDesign?.band || getCatalogBandLabel(currentProduct),
            design_id: currentCatalogDesign?.designId,
            design_name: currentCatalogDesign?.publicName || currentProduct?.name,
            garment: getSelectedModalGarmentType(),
            garment_variant: getSelectedRemeraVariantId()
        });
    }
}

function selectModalGarment(garment, shouldTrack = true) {
    const available = getAvailableModalGarments(currentProduct);
    const previousGarment = getSelectedModalGarmentType();
    const previousSize = selectedSize;
    selectedModalGarment = available.includes(garment) ? garment : (available[0] || 'remera_clasica');

    if (selectedModalGarment === 'sin_mangas') {
        selectedAge = 'adulto';
        selectedCut = 'sin_mangas';
    } else if (selectedModalGarment === 'hoodie' || selectedModalGarment === 'buzo') {
        selectedAge = 'adulto';
        selectedCut = 'oversize';
    } else if (selectedModalGarment === 'oversize') {
        selectedAge = 'adulto';
        selectedCut = 'oversize';
    } else if (selectedModalGarment === 'mujer') {
        selectedAge = 'adulto';
        selectedCut = 'mujer';
    } else {
        selectedAge = 'adulto';
        selectedCut = 'clasica';
    }

    selectedSize = '';
    clearSelectionError('modalGarmentGroup');
    if (currentCatalogDesign) selectCatalogDesignPreviewForGarment(selectedModalGarment);
    updateModalGarmentUI();
    updateModalPrices();
    updateModalSizeRange();
    if (isCompatibleModalSize(previousSize)) selectSize(previousSize);
    updateModalOrderSummary();

    const currentGarment = getSelectedModalGarmentType();
    if (shouldTrack && previousGarment !== currentGarment) {
        trackCatalogEvent('garment_select', {
            band: currentCatalogDesign?.band || getCatalogBandLabel(currentProduct),
            design_id: currentCatalogDesign?.designId,
            design_name: currentCatalogDesign?.publicName || currentProduct?.name,
            garment: currentGarment,
            garment_variant: currentGarment === 'remera' ? getSelectedRemeraVariantId() : undefined
        });
    }
}

function syncSelectedModalGarmentWithActiveVariant() {
    if (currentCatalogDesign) return;
    const available = getAvailableModalGarments(currentProduct);
    if (!available.length) return;
    if (available.includes(selectedModalGarment)) return;
    selectedModalGarment = available[0];
    if (selectedModalGarment === 'hoodie' || selectedModalGarment === 'buzo' || selectedModalGarment === 'oversize') {
        selectedAge = 'adulto';
        selectedCut = 'oversize';
    } else if (selectedModalGarment === 'mujer') {
        selectedAge = 'adulto';
        selectedCut = 'mujer';
    } else {
        selectedAge = selectedAge || 'adulto';
        selectedCut = 'clasica';
    }
    selectedSize = '';
}

function getCatalogDesignGarmentKey(modalGarment = selectedModalGarment) {
    if (modalGarment === 'hoodie') return 'hoodie';
    if (modalGarment === 'buzo') return 'buzo_cuello_redondo';
    return 'remera';
}

function updateCatalogDesignReferenceNote() {
    const note = document.getElementById('modalPreviewReferenceNote');
    if (!note || !currentCatalogDesign) return;
    document.querySelector('.modal-adaptable-note')?.classList.add('is-hidden');
    if (currentProduct?.carouselPreviewOnly && selectedModalGarment !== 'sin_mangas') {
        note.classList.remove('is-hidden');
        note.textContent = 'Las imágenes son de referencia. Todos los frentes y dorsos se pueden pedir con o sin mangas.';
        return;
    }
    const garment = getCatalogDesignGarmentKey();
    const garmentPreviews = getCatalogDesignFrontRefs(currentCatalogDesign).filter(ref => (
        ref.garment === garment
        && (ref.garmentStyle === 'sin_mangas') === (selectedModalGarment === 'sin_mangas')
    ));
    const hasPreview = garmentPreviews.some(preview => (
        Number(preview.productId) === Number(selectedCatalogFrontRef?.productId)
        && Number(preview.variantIndex) === Number(selectedCatalogFrontRef?.variantIndex)
        && (selectedModalGarment !== 'sin_mangas' || !selectedColor || normalizeText(preview.color || 'negro') === normalizeText(selectedColor))
    ));
    if (selectedModalGarment === 'sin_mangas' && !hasPreview) {
        note.classList.remove('is-hidden');
        note.textContent = selectedCatalogFrontRef?.garmentStyle === 'sin_mangas'
            ? `Imagen de referencia en ${selectedCatalogFrontRef.color === 'blanco' ? 'blanco' : 'negro'}. Disponible en ${selectedColor === 'blanco' ? 'blanco' : 'negro'}.`
            : 'La imagen muestra una remera con mangas. El frente y el dorso también están disponibles sin mangas.';
        return;
    }
    const garmentLabel = selectedModalGarment === 'sin_mangas' ? 'remera sin mangas' : garment === 'hoodie'
        ? 'hoodie'
        : garment === 'buzo_cuello_redondo'
            ? 'buzo cuello redondo'
            : 'remera';
    if (normalizeText(currentCatalogDesign.band) === 'slayer' && selectedColor === 'blanco' && selectedCatalogFrontRef?.color !== 'blanco') {
        const title = document.createElement('strong');
        title.textContent = 'PRENDA BLANCA';
        const description = document.createElement('span');
        description.textContent = 'La imagen muestra la versión negra. Tu pedido se prepara en blanco.';
        note.classList.remove('is-hidden');
        note.replaceChildren(title, description);
        return;
    }
    if (hasPreview && selectedCatalogFrontRef?.defaultPrintMode === 'double' && selectedPrintMode !== 'double') {
        note.classList.remove('is-hidden');
        note.textContent = 'La imagen muestra frente y dorso. Tu pedido está configurado con solo frente.';
        return;
    }
    if (hasPreview && garment==='remera') {
        note.classList.remove('is-hidden');
        note.textContent = 'Todos los frentes y dorsos se pueden pedir con o sin mangas. Elegí la prenda; la imagen es de referencia.';
        return;
    }
    note.classList.toggle('is-hidden', hasPreview);
    if (hasPreview) {
        note.replaceChildren();
        return;
    }
    const title = document.createElement('strong');
    title.textContent = `DISPONIBLE EN ${garmentLabel.toUpperCase()}`;
    const description = document.createElement('span');
    description.textContent = 'Podés personalizar la ubicación y combinación de estampas.';
    const consultation = document.createElement('button');
    consultation.type = 'button';
    consultation.className = 'modal-preview-reference-consult';
    consultation.textContent = '¿Querés confirmar cómo quedaría? Consultanos por WhatsApp';
    consultation.addEventListener('click', consultCurrentDesign);
    note.replaceChildren(title, description, consultation);
}

function selectCatalogDesignPreviewForGarment(modalGarment) {
    if (!currentCatalogDesign || !currentModalSourceRefs.length) return;
    const garment = getCatalogDesignGarmentKey(modalGarment);
    // La prenda o el color pueden cambiar la referencia visual, pero no la
    // variante de arte ni la configuración comercial elegida por el cliente.
    const preservedSelection = {
        printMode: selectedPrintMode,
        color: selectedColor,
        backIndex: selectedBackIndex,
        catalogBackRef: selectedCatalogBackRef,
        catalogBackDeferred: selectedCatalogBackDeferred,
        typographicBack: selectedTypographicBack ? {...selectedTypographicBack} : null,
        dorsoChips: new Set(selectedDorsoChips),
        backs: new Set(selectedBacks),
        customBack: document.getElementById('dorsoCustomInput')?.value || ''
    };
    const previousSelection = selectedCatalogFrontRef;
    const previousSelectionLabel = normalizeText(previousSelection?.selectionLabel || previousSelection?.label || '');
    const garmentRefs = getCatalogDesignFrontRefs(currentCatalogDesign)
        .filter(ref => ref.garment === garment
            && (ref.garmentStyle === 'sin_mangas') === (modalGarment === 'sin_mangas'));
    const compatibleGarmentRef = garmentRefs.find(ref => (
        Number(ref.productId) === Number(previousSelection?.productId)
        && Number(ref.variantIndex) === Number(previousSelection?.variantIndex)
    )) || garmentRefs.find(ref => (
        previousSelectionLabel
        && normalizeText(ref.selectionLabel || ref.label || '') === previousSelectionLabel
    ));
    const previousGarmentRefs = getCatalogDesignFrontRefs(currentCatalogDesign)
        .filter(ref => ref.garment === previousSelection?.garment);
    const canUseSingleGarmentPreview = garmentRefs.length === 1 && previousGarmentRefs.length <= 1;
    const targetGarmentRef = compatibleGarmentRef || (canUseSingleGarmentPreview ? garmentRefs[0] : null);
    if (targetGarmentRef) {
        const currentKeys = currentModalSourceRefs.map(ref => `${ref.productId}:${ref.variantIndex}:${ref.image}`);
        const garmentKeys = garmentRefs.map(ref => `${ref.productId}:${ref.variantIndex}:${ref.image}`);
        const needsRefresh = currentKeys.length !== garmentKeys.length
            || currentKeys.some((key, index) => key !== garmentKeys[index]);
        if (needsRefresh) {
            currentModalSourceRefs = garmentRefs;
            currentModalImages = garmentRefs.map(catalogDesignRefToModalImage);
            currentModalSourceIndexes = garmentRefs.map(ref => (
                ref.productId === currentProduct.id
                    ? ref.variantIndex
                    : currentCatalogDesign.front.variantIndex
            ));
            renderCurrentModalCarousel();
        }
    }
    const previews = currentCatalogDesign.previewsByGarment?.[garment] || [];
    const selectedColorKey = normalizeText(selectedColor);
    const colorPreviews = garmentRefs.filter(ref => (
        normalizeText(ref.color || 'negro') === selectedColorKey
        && Number(ref.productId) === Number(previousSelection?.productId)
        && ((ref.orderVariantIndex ?? ref.variantIndex) === (previousSelection?.orderVariantIndex ?? previousSelection?.variantIndex)
            || (previousSelectionLabel && normalizeText(ref.selectionLabel || ref.label || '') === previousSelectionLabel))
    ));
    const colorPreview = colorPreviews.find(ref => isSameAssetPath(ref.image, previousSelection?.image || ''))
        || colorPreviews.find(ref => selectedPrintMode === 'double' ? ref.isColorPreview : !ref.isColorPreview)
        || colorPreviews[0];
    const preferCleanFront = normalizeText(currentCatalogDesign.band) === 'helloween';
    const currentSelection = previews.find(item => (
        isSameAssetPath(item.image, selectedCatalogFrontRef?.image || '')
    ));
    const matchingPrintPreviews = usesMatchedPrintPreview(currentCatalogDesign)
        ? garmentRefs.filter(ref => ref.role === 'front' && ref.color === selectedColorKey && ref.defaultPrintMode === selectedPrintMode)
        : [];
    const backLabel = normalizeText(selectedCatalogBackRef?.selectionLabel || selectedCatalogBackRef?.label || '');
    const matchingPrintPreview = (backLabel && matchingPrintPreviews.find(ref => normalizeText(ref.autoSelectBack) === backLabel))
        || matchingPrintPreviews[0];
    let preview = matchingPrintPreview || colorPreview || currentSelection || targetGarmentRef || previousSelection || (preferCleanFront
        ? chooseCleanCatalogPreview(previews, selectedColorKey)
        : previews.find(item => selectedColorKey && normalizeText(item.color) === selectedColorKey)
            || previews.find(item => item.preferredPreview)
            || previews[0]);
    if (!preview) {
        const fallbackGarments = ['remera', 'hoodie', 'buzo_cuello_redondo'];
        const fallbackPreviews = fallbackGarments
            .flatMap(key => currentCatalogDesign.previewsByGarment?.[key] || []);
        preview = preferCleanFront
            ? chooseCleanCatalogPreview(fallbackPreviews, selectedColorKey) || currentCatalogDesign.front
            : fallbackPreviews.find(item => selectedColorKey && normalizeText(item.color) === selectedColorKey)
                || fallbackPreviews.find(item => item.preferredPreview)
                || fallbackPreviews[0]
                || currentCatalogDesign.front;
    }
    if (preview) {
        const slideIndex = currentModalSourceRefs.findIndex(ref => (
            isSameAssetPath(ref.image, preview.image)
        ));
        if (slideIndex >= 0) goToSlide(slideIndex, false);
    }
    if (modalGarment === 'sin_mangas' && !garmentRefs.length) {
        const reference = getCatalogDesignFrontRefs(currentCatalogDesign).filter(ref => !ref.garmentStyle && ref.garment === 'remera');
        currentModalSourceRefs = reference;
        currentModalImages = reference.map(catalogDesignRefToModalImage);
        currentModalSourceIndexes = reference.map(ref => ref.variantIndex);
        renderCurrentModalCarousel();
        const index = reference.findIndex(ref => ref.variantIndex === previousSelection?.variantIndex);
        if (reference.length) goToSlide(Math.max(0, index), false);
    }
    selectedPrintMode = preservedSelection.printMode;
    if (preservedSelection.color || normalizeText(currentCatalogDesign.band) === 'slayer' || modalGarment === 'sin_mangas') {
        selectedColor = preservedSelection.color;
        document.querySelectorAll('#colorSelector button').forEach(button => {
            button.classList.toggle('active', button.dataset.color === selectedColor);
            button.style.cssText = '';
        });
    }
    selectedBackIndex = preservedSelection.backIndex;
    selectedCatalogBackRef = preservedSelection.catalogBackRef;
    if (selectedCatalogBackRef) {
        selectedCatalogBackRef = getCatalogDesignBackChoices().find(ref => (
            ref.productId === selectedCatalogBackRef.productId && ref.variantIndex === selectedCatalogBackRef.variantIndex
        )) || selectedCatalogBackRef;
    }
    selectedCatalogBackDeferred = preservedSelection.catalogBackDeferred;
    selectedTypographicBack = preservedSelection.typographicBack;
    selectedDorsoChips = preservedSelection.dorsoChips;
    selectedBacks = preservedSelection.backs;
    const dorsoInput = document.getElementById('dorsoCustomInput');
    if (dorsoInput) dorsoInput.value = preservedSelection.customBack;
    updateModalPrices();
    updateDobleWaLink();
    updateCatalogDesignReferenceNote();
}

function updateModalGarmentUI() {
    const selector = document.getElementById('modalGarmentSelector');
    const garmentGroup = document.getElementById('modalGarmentGroup');
    const available = getAvailableModalGarments(currentProduct);
    const availableTypes = getAvailableModalGarmentTypes(available);
    const selectedType = getSelectedModalGarmentType();
    const shouldShowGarmentChoice = availableTypes.length > 1;
    if (selector) {
        selector.innerHTML = availableTypes.map(type => `
            <button type="button" class="option-btn modal-garment-btn${selectedType === type ? ' active' : ''}" data-modal-garment-type="${type}" ${availableTypes.length === 1 ? 'disabled' : `onclick="selectModalGarmentType('${type}')"`}>${MODAL_GARMENT_TYPE_LABELS[type]}</button>
        `).join('');
    }
    if (garmentGroup) {
        const label = garmentGroup.querySelector('.option-label');
        if (label) label.textContent = currentProduct?.carouselPreviewOnly ? '1. Prenda:' : 'Prenda:';
        garmentGroup.classList.toggle('modal-garment-group-locked', availableTypes.length === 1);
        garmentGroup.style.display = shouldShowGarmentChoice ? '' : 'none';
    }

    const remeraVariantGroup = document.getElementById('modalRemeraVariantGroup');
    const remeraVariantSelector = document.getElementById('modalRemeraVariantSelector');
    const availableRemeraVariants = MODAL_REMERA_VARIANTS.filter(variant => available.includes(variant.garment));
    if (remeraVariantSelector) {
        const activeRemeraVariant = getSelectedRemeraVariantId();
        remeraVariantSelector.innerHTML = availableRemeraVariants.map(variant => `
            <button type="button" class="option-btn${activeRemeraVariant === variant.id ? ' active' : ''}" data-remera-variant="${variant.id}" onclick="selectRemeraVariant('${variant.id}')">${variant.label}</button>
        `).join('');
    }
    if (remeraVariantGroup) {
        remeraVariantGroup.style.display = selectedType === 'remera' && availableRemeraVariants.length ? '' : 'none';
    }

    const isHoodie = selectedModalGarment === 'hoodie';
    const isBuzo = selectedModalGarment === 'buzo';
    const isOversize = selectedModalGarment === 'oversize';
    const ageGroup = document.getElementById('ageGroup');
    const cutGroup = document.getElementById('cutGroup');
    const hoodieInfoBanner = document.getElementById('hoodieInfoBanner');
    const buzoRedondoInfoBanner = document.getElementById('buzoRedondoInfoBanner');

    if (ageGroup) ageGroup.style.display = 'none';
    if (cutGroup) cutGroup.style.display = 'none';
    if (hoodieInfoBanner) hoodieInfoBanner.style.display = isHoodie ? 'block' : 'none';
    if (buzoRedondoInfoBanner) buzoRedondoInfoBanner.style.display = isBuzo ? 'block' : 'none';

    const sizeAdult = document.getElementById('sizeSelector');
    const sizeKids = document.getElementById('sizeSelectorKids');
    if (sizeAdult) sizeAdult.style.display = selectedAge === 'chico' && !isHoodie && !isBuzo ? 'none' : 'flex';
    if (sizeKids) sizeKids.style.display = selectedAge === 'chico' && !isHoodie && !isBuzo ? 'flex' : 'none';

    document.querySelectorAll('#ageSelector button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.age === selectedAge);
    });
    document.querySelectorAll('#cutSelector button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cut === selectedCut);
    });
    document.querySelectorAll('#sizeSelector .size-oversize').forEach(btn => {
        const size = btn.dataset.size;
        const show = isHoodie || isBuzo
            ? size === 'XS'
            : isOversize;
        btn.style.display = show ? '' : 'none';
    });
    document.querySelectorAll('#sizeSelector button, #sizeSelectorKids button').forEach(btn => {
        btn.classList.toggle('active', Boolean(selectedSize) && btn.dataset.size === selectedSize);
    });
    if (selectedModalGarment === 'sin_mangas') {
        const sizes = MODAL_SIZE_GUIDES.sin_mangas?.rows.map(row => row[0]) || [];
        document.querySelectorAll('#sizeSelector button').forEach(button => {
            button.style.display = sizes.includes(button.dataset.size) ? '' : 'none';
        });
    } else {
        document.querySelectorAll('#sizeSelector button:not(.size-oversize)').forEach(button => { button.style.display = ''; });
    }
}

window.selectModalGarment = selectModalGarment;
window.selectModalGarmentType = selectModalGarmentType;
window.selectRemeraVariant = selectRemeraVariant;

const DELIVERY_LABELS = {
    domicilio: 'Envío a domicilio',
    retiro_andreani: 'Envío a sucursal o punto de retiro',
    taller: 'Retiro sin cargo en Villa Martelli'
};

const SHIPPING_ZONES = Object.freeze({
    amba: { label: 'AMBA (CABA y GBA)', point: 7000, home: 10000 },
    centro: { label: 'Interior de Buenos Aires + Región Centro', point: 9000, home: 11000 },
    resto: { label: 'Resto del país', point: 10000, home: 12000 }
});

function shippingZoneOptions(value = '') {
    const labels = { centro: 'Región Centro: Córdoba, Santa Fe, Entre Ríos, La Pampa e interior de Buenos Aires' };
    return '<option value="">Elegí tu zona</option>' + Object.entries(SHIPPING_ZONES)
        .map(([id, zone]) => `<option value="${id}"${id === value ? ' selected' : ''}>${labels[id] || zone.label}</option>`).join('');
}

function inferShippingZone(data = {}) {
    const province = normalizeText(data.provincia || '').replace(/^provincia (?:de|del)\s+/, '').trim();
    if (['caba', 'capital federal', 'ciudad autonoma de buenos aires', 'ciudad de buenos aires'].includes(province)) return 'amba';
    if (['cordoba', 'santa fe', 'entre rios', 'la pampa'].includes(province)) return 'centro';
    if (['catamarca', 'chaco', 'chubut', 'corrientes', 'formosa', 'jujuy', 'la rioja', 'mendoza', 'misiones', 'neuquen', 'rio negro', 'salta', 'san juan', 'san luis', 'santa cruz', 'santiago del estero', 'tierra del fuego', 'tucuman'].includes(province)) return 'resto';
    // Only this confirmed city/postal pair is inferred without an explicit province.
    if (!province && normalizeText(data.localidad || '').trim() === 'rosario' && normalizePostalCode(data.cp) === '2000') return 'centro';
    // The explicit promotional region resolves Buenos Aires without assuming GBA.
    if (yearEndActive() && promotionalShippingRegion === 'national' && ['buenos aires', 'bs as', 'bs. as.'].includes(province)) return 'centro';
    return '';
}

function syncShippingZoneFromCustomerData(data) {
    if (!selectedDeliveryMethod || selectedDeliveryMethod === 'taller') return false;
    const inferred = inferShippingZone(data);
    if (!inferred && !shippingZoneWasInferred) return false;
    shippingZoneWasInferred = Boolean(inferred);
    if (inferred === selectedShippingZone) return false;
    selectedShippingZone = inferred;
    saveOrderCheckoutState();
    return true;
}

function getStandardShippingCost(method, quantity, zoneId, campaignItems = cart.getCart()) {
    if (!quantity || method === 'taller') return 0;
    if (!method) return null;
    const campaignShipping = window.FMDYearEnd?.shippingCost?.(method, quantity, zoneId);
    if (campaignShipping !== undefined) return campaignShipping;
    if (method === 'retiro_andreani' && quantity>=2) return 0;
    const zone = SHIPPING_ZONES[zoneId];
    if (!zone) return null;
    return method === 'retiro_andreani' ? zone.point : zone.home;
}

function getShippingCost(method, quantity, zoneId) {
    const items = cart.getCart();
    if (quantity === items.length && items.some(item => item.bundleOfferId)) {
        const promotion = calculateVolumePromotion(items, method, zoneId);
        if (promotion.bundleApplied) return promotion.shippingCost;
    }
    const rateZone = yearEndActive() && !zoneId && method === 'domicilio' && promotionalShippingRegion === 'national' ? 'resto' : zoneId;
    return getStandardShippingCost(method, quantity, rateZone);
}

function renderShippingRateTable() {
    return `<details class="shipping-rate-details"><summary>${yearEndActive()?'Ver tarifas de aniversario':'Ver tarifas por zona'}</summary>
        ${yearEndActive()?'<p class="shipping-service-note">'+FMDYearEnd.campaign.shippingText+'. '+FMDYearEnd.campaign.homeShippingText+'. Tarifas por pedido, independientemente de la cantidad de prendas. Moto con tarifa habitual.</p>':''}
        <div class="shipping-rate-table-wrap"><table class="shipping-rate-table">
        <thead><tr><th>Zona</th><th>Sucursal o punto de retiro</th><th>Domicilio</th></tr></thead>
        <tbody>${Object.entries(SHIPPING_ZONES).map(([id,zone]) => `<tr><th scope="row">${zone.label}</th><td>${yearEndActive()?'GRATIS':'$'+zone.point.toLocaleString('es-AR')}</td><td>$${(yearEndActive()?FMDYearEnd.shippingCost('domicilio',1,id):zone.home).toLocaleString('es-AR')}</td></tr>`).join('')}</tbody></table></div>
        <p class="cart-customer-hint">Región Centro: Córdoba, Santa Fe, Entre Ríos y La Pampa. Confirmamos la zona y el valor según localidad y código postal antes de finalizar el pedido.</p>
        <p class="shipping-service-note">El envío gratis aplica al servicio de correo incluido en la promoción. Domicilio según la tarifa de tu zona. Las entregas express por moto se cotizan aparte. Retiro coordinado por Villa Martelli sin cargo.</p>
        </details>`;
}

const ORDER_CHECKOUT_STORAGE_KEY = 'fmd_order_checkout_v1';

function loadOrderCheckoutState() {
    try {
        const parsed = JSON.parse(localStorage.getItem(ORDER_CHECKOUT_STORAGE_KEY) || '{}');
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (error) {
        return {};
    }
}

function saveOrderCheckoutState() {
    try {
        localStorage.setItem(ORDER_CHECKOUT_STORAGE_KEY, JSON.stringify({
            deliveryMethod: selectedDeliveryMethod || '',
            shippingZone: selectedShippingZone,
            promotionalShippingRegion
        }));
    } catch (error) {
        // El checkout sigue funcionando aunque el navegador bloquee storage.
    }
}

selectedDeliveryMethod = DELIVERY_LABELS[loadOrderCheckoutState().deliveryMethod]
    ? loadOrderCheckoutState().deliveryMethod
    : '';
let selectedShippingZone = SHIPPING_ZONES[loadOrderCheckoutState().shippingZone]
    ? loadOrderCheckoutState().shippingZone
    : '';
let promotionalShippingRegion = ['amba', 'national'].includes(loadOrderCheckoutState().promotionalShippingRegion) ? loadOrderCheckoutState().promotionalShippingRegion : '';
let shippingZoneWasInferred = false;

function selectPromotionalShippingRegion(region) {
    if (!yearEndActive()) return;
    const data = getShippingCustomerData();
    saveShippingCustomerDataToStorage(data);
    promotionalShippingRegion = ['amba', 'national'].includes(region) ? region : '';
    const inferred = inferShippingZone(data);
    selectedShippingZone = inferred || (region === 'amba' ? 'amba' : region === 'national' && selectedShippingZone !== 'amba' ? selectedShippingZone : '');
    shippingZoneWasInferred = Boolean(inferred);
    saveOrderCheckoutState(); renderCartPreview();
}

function selectShippingZone(zoneId) {
    const data = getShippingCustomerData();
    saveShippingCustomerDataToStorage(data);
    const inferred = inferShippingZone(data);
    shippingZoneWasInferred = Boolean(inferred);
    selectedShippingZone = inferred || (SHIPPING_ZONES[zoneId] ? zoneId : '');
    saveOrderCheckoutState();
    renderCartPreview();
}

function getModalAnalyticsContext() {
    if (!currentProduct) return {};
    return {
        band: currentCatalogDesign?.band || getCatalogBandLabel(currentProduct),
        design_id: currentCatalogDesign?.designId || currentProduct.id,
        design_name: currentCatalogDesign?.publicName || currentProduct.name,
        garment: getSelectedModalGarmentType(),
        print_mode: selectedPrintMode,
        ...getSlayerPurchaseContext()
    };
}

function selectDeliveryMethod(method) {
    const previousMethod = selectedDeliveryMethod;
    selectedDeliveryMethod = DELIVERY_LABELS[method] ? method : '';
    saveOrderCheckoutState();
    updateDeliveryUI();
    const cartPreview = document.getElementById('cartPreviewModal');
    if (cartPreview?.classList.contains('active')) renderCartPreview();
    if (selectedDeliveryMethod && selectedDeliveryMethod !== previousMethod) {
        trackCatalogEvent('delivery_select', {
            delivery_method: selectedDeliveryMethod,
            cart_items: cart?.getCart?.().length || 0
        });
    }
}

function updateDeliveryUI() {
    document.querySelectorAll('[data-order-delivery]').forEach(button => {
        button.classList.toggle('active', button.dataset.delivery === selectedDeliveryMethod);
    });
    updateCheckoutWhatsappAvailability();
}

function getModalOrderSummaryParts() {
    if (!currentProduct) return [];
    const garmentType = getSelectedModalGarmentType();
    const garment = garmentType === 'remera'
        ? (MODAL_REMERA_VARIANTS.find(item => item.id === getSelectedRemeraVariantId())?.label || 'Remera')
        : garmentType === 'sin_mangas' ? 'Remera sin mangas unisex'
        : garmentType === 'hoodie' ? 'Hoodie' : 'Buzo cuello redondo';
    const print = selectedPrintMode === 'double' ? 'frente y dorso' : 'solo frente';
    const color = selectedColor === 'blanco' ? 'blanca' : selectedColor === 'negro' ? 'negra' : 'color pendiente';
    const prices = resolveModalPriceConfig(currentProduct);
    const price = selectedPrintMode === 'double' ? prices.doble : prices.simple;
    return [garment, print, selectedSize ? `talle ${selectedSize}` : 'talle pendiente', color, `$${price.toLocaleString('es-AR')}`];
}

function updateModalOrderSummary() {
    const summary = document.getElementById('modalOrderSummaryText');
    const parts = getModalOrderSummaryParts();
    if (summary) {
        summary.textContent = parts.join(' · ');
        if (document.getElementById('modalPurchaseFlow')) {
            const rows = [['Prenda', parts[0]], ['Color', parts[3]], ['Talle', selectedSize || 'Por elegir'], ['Estampa', parts[1]]];
            if (selectedPrintMode === 'double') {
                rows.push([!selectedCatalogBackRef && selectedDorsoChips.size ? 'Idea de dorso' : 'Dorso', selectedTypographicBack ? 'Tu frase · Aprobación antes de producir' : selectedCatalogBackRef?.selectionLabel || selectedCatalogBackRef?.label
                    || (selectedDorsoChips.size ? `${Array.from(selectedDorsoChips).join(' + ')} · A confirmar` : '')
                    || (usesBandLandingShownComposition() ? 'Como se muestra en el mock' : 'A definir por WhatsApp')]);
            }
            summary.replaceChildren(...rows.map(([label, value]) => {
                const row = document.createElement('span');
                const title = document.createElement('b');
                title.textContent = `${label}: `;
                row.append(title, document.createTextNode(value || 'Por elegir'));
                return row;
            }));
        }
    }
    updateModalOrderVisualPreview();
    updateModalPurchaseFlow();
}

function getSelectedOrderVisuals() {
    if (!currentProduct) return null;

    const activeImage = getModalImages()[currentSlide];
    const frontRef = selectedCatalogFrontRef || currentCatalogDesign?.front || null;
    const backVariant = selectedBackIndex >= 0 ? currentProduct.variants?.[selectedBackIndex] : null;
    const backRef = selectedCatalogBackRef || backVariant || null;
    const orderFrontIndex = frontRef?.orderVariantIndex ?? frontRef?.variantIndex;
    const cleanFront = frontRef?.autoSelectBack
        ? getCatalogDesignFrontRefs(currentCatalogDesign).find(ref => (
            ref.productId === frontRef.productId && ref.variantIndex === orderFrontIndex
            && (ref.garmentStyle || '') === (frontRef.garmentStyle || '') && !ref.autoSelectBack
        ))
        : null;
    const frontImage = cleanFront?.image || frontRef?.image
        || activeImage?.img
        || currentProduct.img
        || '';
    const backImage = backRef?.image || backRef?.img || '';

    if (!frontImage || !backImage || selectedPrintMode !== 'double') return null;

    return {
        frontImage,
        frontLabel: frontRef?.selectionLabel || frontRef?.label || activeImage?.name || currentCatalogDesign?.publicName || currentProduct.name || 'Frente elegido',
        backImage,
        backLabel: backRef?.selectionLabel || backRef?.label || backRef?.name || 'Dorso elegido'
    };
}

function ensureModalOrderVisualPreview() {
    let section = document.getElementById('modalOrderVisualPreview');
    if (section) return section;

    const orderSummary = document.getElementById('modalOrderSummary');
    if (!orderSummary) return null;

    section = document.createElement('section');
    section.id = 'modalOrderVisualPreview';
    section.className = 'modal-order-visual-preview';
    section.hidden = true;
    orderSummary.insertAdjacentElement('afterend', section);
    return section;
}

function createOrderVisualButton(side, image, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'modal-order-visual-card';
    button.setAttribute('aria-label', `Ampliar ${side.toLowerCase()}: ${label}`);
    button.addEventListener('click', () => openZoom(image, `${side}: ${label}`));

    const sideLabel = document.createElement('strong');
    sideLabel.textContent = side;
    const img = document.createElement('img');
    img.src = image;
    img.alt = `${side}: ${label}`;
    img.loading = 'lazy';
    const name = document.createElement('span');
    name.textContent = label;
    const action = document.createElement('small');
    action.textContent = 'VER GRANDE';

    button.append(sideLabel, img, name, action);
    return button;
}

function updateModalOrderVisualPreview() {
    const section = ensureModalOrderVisualPreview();
    if (!section) return;

    const visuals = getSelectedOrderVisuals();
    section.replaceChildren();
    section.hidden = !visuals;
    if (!visuals) return;

    const title = document.createElement('p');
    title.textContent = 'REVISÁ TU ELECCIÓN';
    const copy = document.createElement('span');
    copy.textContent = 'Tocá cada imagen para verla en grande.';
    const grid = document.createElement('div');
    grid.append(
        createOrderVisualButton('FRENTE', visuals.frontImage, visuals.frontLabel),
        createOrderVisualButton('DORSO', visuals.backImage, visuals.backLabel)
    );
    section.append(title, copy, grid);
}

function validateModalSelectionsBeforeWhatsapp() {
    const availableTypes = getAvailableModalGarmentTypes();
    const garmentType = getSelectedModalGarmentType();
    const checks = [
        {valid:!selectedTypographicBack || Boolean(selectedTypographicBack.text.trim()),group:'dorsoVariantsSection',message:'Escribí la frase que querés en el dorso.'},
        {
            valid: availableTypes.includes(garmentType),
            group: 'modalGarmentGroup',
            message: 'Elegí la prenda para continuar.'
        },
        {
            valid: garmentType !== 'remera' || Boolean(getSelectedRemeraVariantId()),
            group: 'modalRemeraVariantGroup',
            message: 'Elegí el tipo de remera para continuar.'
        },
        {
            valid: selectedPrintMode === 'simple' || selectedPrintMode === 'double',
            group: 'printModeSelector',
            message: 'Elegí solo frente o frente y dorso.'
        },
        {
            valid: Boolean(selectedSize),
            group: 'sizeGroup',
            message: 'Elegí el talle para continuar.'
        },
        {
            valid: Boolean(selectedColor),
            group: 'colorGroup',
            message: 'Elegí el color para continuar.'
        }
    ];
    const missing = checks.find(check => !check.valid);
    if (!missing) return true;
    trackCatalogEvent('modal_validation_error', {
        ...getModalAnalyticsContext(),
        validation_error: `missing_${missing.group}`
    });
    showNotification(missing.message, 2600);
    markSelectionError(missing.group);
    const focusSelectors = {
        sizeGroup: '[data-size]:not([disabled])',
        colorGroup: '[data-color]:not([disabled])',
        modalGarmentGroup: '[data-garment-type]:not([disabled])',
        modalRemeraVariantGroup: '[data-remera-variant]:not([disabled])',
        printModeSelector: '[data-print-mode]:not([disabled])'
    };
    const group = document.getElementById(missing.group);
    const focusTarget = [...(group?.querySelectorAll(focusSelectors[missing.group] || 'input, button:not([disabled])') || [])]
        .find(element => element.offsetParent !== null);
    focusTarget?.focus({ preventScroll: true });
    return false;
}

window.selectDeliveryMethod = selectDeliveryMethod;

function hasDorsoSelection() {
    const dorsoInputValue = (document.getElementById('dorsoCustomInput')?.value || '').trim();
    const hasBackExamples = typeof selectedBacks !== 'undefined' && selectedBacks && selectedBacks.size > 0;
    const hasChips = typeof selectedDorsoChips !== 'undefined' && selectedDorsoChips && selectedDorsoChips.size > 0;
    return Boolean(selectedCatalogBackRef) || selectedCatalogBackDeferred || selectedBackIndex >= 0 || hasBackExamples || hasChips || dorsoInputValue.length > 0;
}

function isDoubleSelectionActive(product = currentProduct) {
    if (selectedPrintMode === 'double') return true;
    if (selectedPrintMode === 'simple') return false;
    return isDoubleByDefault(product) || hasDorsoSelection();
}

function updatePrintModeUI() {
    if (!currentProduct) return;
    const prices = resolveModalPriceConfig(currentProduct);
    const simplePrice = document.getElementById('printModeSimplePrice');
    const doublePrice = document.getElementById('printModeDoublePrice');
    const help = document.getElementById('printModeHelp');
    const doubleNote = document.getElementById('modalDoubleNote');
    const dorsoPanel = document.getElementById('upsellDorso');
    const isDouble = selectedPrintMode === 'double';
    const usesShownComposition = usesBandLandingShownComposition();

    if (currentProduct.carouselPreviewOnly) {
        const sizeLabel = document.querySelector('#sizeGroup .option-label');
        if (sizeLabel) sizeLabel.textContent = isDouble ? '5. Talle:' : '4. Talle:';
        const doubleBadge = document.getElementById('badgeDoble');
        if (doubleBadge) doubleBadge.style.display = isDouble ? 'block' : 'none';
    }

    if (simplePrice) simplePrice.textContent = `$${prices.simple.toLocaleString('es-AR')}`;
    if (doublePrice) doublePrice.textContent = `$${prices.doble.toLocaleString('es-AR')}`;
    document.querySelectorAll('[data-print-mode]').forEach(button => {
        button.classList.toggle('active', button.dataset.printMode === selectedPrintMode);
    });
    if (help) help.textContent = '';
    if (doubleNote) {
        doubleNote.textContent = 'Todos los diseños son personalizables. Si querés cambiar, agregar o quitar estampas, lo coordinamos por WhatsApp antes de producir tu pedido.';
        doubleNote.classList.add('is-hidden');
    }
    if (dorsoPanel) dorsoPanel.style.display = isDouble && !usesShownComposition ? 'block' : 'none';
    if (isDouble && dorsoPanel && !usesShownComposition) {
        renderDorsoSelector();
    }
}

function usesMatchedPrintPreview(design) {
    return design?.designId === 'megadeth-hangar-18-outbreak-vaccination'
        || design?.designId === 'cd-megadeth-so-far-so-good--alternative'
        || design?.designId === 'cd-testament-souls-of-black--p5123'
        || design?.designId === 'testament-live-at-the-fillmore'
        || design?.designId === 'cd-iron-maiden-eddie-gaucho-argentino--p7040'
        || design?.designId === 'cd-slayer-seasons-in-the-abyss--p7104'
        || design?.designId === 'cd-slayer-fmd-originals--hell-awaits'
        || design?.designId === 'iron-maiden-run-for-your-lives-japan-edition'
        || design?.designId === 'cd-megadeth-rust-in-peace--rust-in-peace'
        || design?.designId === 'cd-megadeth-rust-in-peace--alternate';
}

function selectPrintMode(mode) {
    selectedPrintMode = mode === 'double' ? 'double' : 'simple';
    if (usesMatchedPrintPreview(currentCatalogDesign)
        && selectedCatalogFrontRef?.defaultPrintMode !== selectedPrintMode && selectedColor) {
        selectCatalogDesignPreviewForGarment(selectedModalGarment);
    }
    clearSelectionError('printModeSelector');

    if (selectedPrintMode === 'simple') {
        selectedBackIndex = -1;
        selectedCatalogBackRef = null;
        selectedTypographicBack = null;
        selectedCatalogBackDeferred = false;
        selectedDorsoChips.clear();
        selectedBacks.clear();
        document.querySelectorAll('#chipsRow .chip, .thumb-dorso').forEach(item => item.classList.remove('active', 'selected'));
        const dorsoInput = document.getElementById('dorsoCustomInput');
        if (dorsoInput) dorsoInput.value = '';
        const summary = document.getElementById('dorsoSelectionSummary');
        if (summary) summary.style.display = 'none';
    } else if (currentCatalogDesign
        && !selectedCatalogBackRef
        && !selectedCatalogBackDeferred
        && (currentCatalogDesign.backOptions?.length === 1 || selectedCatalogFrontRef?.autoSelectBack || currentCatalogDesign.designId === 'megadeth-hangar-18-outbreak-vaccination')) {
        const recommended = (BAND_LANDING_BAND === 'Slayer' ? getCatalogDesignBackChoices() : currentCatalogDesign.backOptions)
            .find(ref => (ref.selectionLabel || ref.label) === selectedCatalogFrontRef?.autoSelectBack)
            || currentCatalogDesign.backOptions[0];
        selectedCatalogBackRef = getCatalogDesignBackChoices().find(ref => (
            ref.productId === recommended?.productId && ref.variantIndex === recommended?.variantIndex
        )) || recommended;
        selectedBackIndex = -1;
    }

    updatePrintModeUI();
    if (selectedPrintMode === 'double' && !usesBandLandingShownComposition() && !selectedCatalogBackRef && !document.getElementById('modalPurchaseFlow')) {
        const advancedPanel = document.getElementById('modalAdvancedPanel');
        const dorsoPanel = document.getElementById('upsellDorso');
        if (advancedPanel) advancedPanel.open = true;
        requestAnimationFrame(() => {
            dorsoPanel?.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                block: 'start'
            });
        });
    }
    updateDobleWaLink();
    trackCatalogEvent('print_mode_select', {
        ...getModalAnalyticsContext(),
        print_mode: selectedPrintMode
    });
    updateModalOrderSummary();
    updateCatalogDesignReferenceNote();
}

window.selectPrintMode = selectPrintMode;

function isDoubleByDefault(product) {
    if (currentCatalogDesign) return false;
    const activeVariantGarment = getVariantGarmentType(getModalImages()[currentSlide]);
    return activeVariantGarment === 'hoodie' || activeVariantGarment === 'buzo' || product?.category === 'Buzo Cuello Redondo';
}

function updateDoubleSelectionStatus(isDoubleActive) {
    const statusEl = document.getElementById('doubleSelectionStatus');
    if (!statusEl || !currentProduct) return;

    statusEl.style.display = 'none';
    statusEl.textContent = '';
}

let replacingMegadethAlbumSelection = false;
function renderMegadethAlbumSleevelessChoices() {
    let nav = document.getElementById('megadethAlbumSleevelessChoices');
    const sourceId = selectedCatalogFrontRef?.productId || currentCatalogDesign?.front?.productId;
    const albumIds = new Set([1,2,3,4,5,6,8,17,18]);
    if (selectedModalGarment !== 'sin_mangas' || !albumIds.has(sourceId) || !currentCatalogDesign) { nav?.remove();return; }
    const options = new Map();
    catalogDesigns.filter(design => design.sourceProductIds.includes(sourceId)).forEach(design => {
        getCatalogDesignFrontRefs(design).filter(ref => ref.role === 'front' && ref.garmentStyle === 'sin_mangas'
            && !/double|doble/.test(ref.defaultPrintMode || '')).forEach(ref => {
            const color = ref.color || 'negro';
            options.set([ref.productId,ref.orderVariantIndex ?? ref.variantIndex,color].join(':'), {design,ref,color});
        });
    });
    if (options.size < 2) { nav?.remove();return; }
    const state = JSON.stringify([sourceId,selectedCatalogFrontRef?.image,selectedColor]);
    if (nav?.dataset.state === state) return;
    if (!nav) { nav=document.createElement('section');nav.id='megadethAlbumSleevelessChoices';nav.className='megadeth-album-options';document.getElementById('modalName').after(nav); }
    nav.dataset.state=state;
    nav.setAttribute('aria-label','Versiones sin mangas del mismo disco');
    const title=document.createElement('strong');title.textContent='OTRAS VERSIONES DE ESTE DISCO';
    const rail=document.createElement('div');rail.className='megadeth-album-options-rail';
    nav.replaceChildren(title,rail);
    options.forEach(({design,ref,color}) => {
        const button=document.createElement('button');button.type='button';button.dataset.albumDesign=design.designId;button.dataset.albumImage=ref.image;
        const selected=isSameAssetPath(selectedCatalogFrontRef?.image || '',ref.image);
        button.setAttribute('aria-pressed',String(selected));
        button.setAttribute('aria-label','Elegir '+(ref.label || design.publicName)+' · '+(color==='blanco'?'Blanca':'Negra'));
        const image=document.createElement('img');image.src=ref.image;image.alt=ref.label || design.publicName;image.loading='lazy';image.decoding='async';image.width=108;image.height=135;
        const label=document.createElement('span');label.textContent=ref.label || design.publicName;
        button.append(image,label);
        button.onclick=()=>{
            if(isSameAssetPath(selectedCatalogFrontRef?.image || '',ref.image))return;
            const previous={size:selectedSize,mode:selectedPrintMode,back:selectedCatalogBackRef,deferred:selectedCatalogBackDeferred,scroll:scrollPosition,returnId:modalReturnDesignId,returnElement:modalReturnElement};
            replacingMegadethAlbumSelection = true;
            try { openCatalogDesignPreview(design.designId,'sin_mangas',previous.mode || 'simple',ref.image); }
            finally { replacingMegadethAlbumSelection = false; }
            scrollPosition=previous.scroll;modalReturnDesignId=previous.returnId;modalReturnElement=previous.returnElement;
            selectColor(color);
            if(previous.size && MODAL_SIZE_GUIDES.sin_mangas.rows.some(row=>row[0]===previous.size))selectSize(previous.size);
            if(previous.mode==='double' && previous.deferred)deferCatalogDesignBack();
            else if(previous.mode==='double' && previous.back){
                const compatible=getCatalogDesignBackChoices().find(back=>back.productId===previous.back.productId&&back.variantIndex===previous.back.variantIndex);
                if(compatible && (selectedCatalogBackRef?.productId!==compatible.productId || selectedCatalogBackRef?.variantIndex!==compatible.variantIndex))selectCatalogDesignBack(compatible.productId,compatible.variantIndex);
            }
            renderMegadethAlbumSleevelessChoices();
        };
        rail.append(button);
    });
}

function updateModalPrices() {
    if (!currentProduct) return;
    const precios = resolveModalPriceConfig(currentProduct);

    // Precio depende de si el producto ya es doble o si el usuario sumó dorso
    const tieneDoble = isDoubleSelectionActive(currentProduct);
    const precio = tieneDoble ? precios.doble : precios.simple;
    document.getElementById('modalPrice').textContent = 'Precio del producto: $' + precio.toLocaleString('es-AR');

    const pSimple = '$' + precios.simple.toLocaleString('es-AR');
    const pDoble = '$' + precios.doble.toLocaleString('es-AR');
    const elSimple = document.getElementById('modalPrecioSimple');
    const elDoble = document.getElementById('modalPrecioDoble');
    if(elSimple) elSimple.textContent = pSimple;
    if(elDoble) elDoble.textContent = pDoble;
    updatePrintModeUI();

    // Actualizar nota de precio para hoodies
    const priceNote = document.querySelector('.modal-price-note');
    if (priceNote) priceNote.textContent = '';

    updateDoubleSelectionStatus(tieneDoble);
    updateModalOrderSummary();
    renderMegadethAlbumSleevelessChoices();
}

// === SISTEMA DE CARRITO ===
class CartSystem {
    constructor() {
        this.cart = this.loadCart();
    }

    // Generar abreviatura del nombre del producto
    generateProductAbbreviation(productName) {
        if (!productName) return 'PROD';
        
        // Limpiar el nombre
        const cleaned = productName
            .replace(/[^\w\s]/g, '') // Remover caracteres especiales
            .toUpperCase()
            .trim();
        
        const words = cleaned.split(/\s+/);
        
        // Si es una palabra, usar primeras 6 letras
        if (words.length === 1) {
            return cleaned.substring(0, 6);
        }
        
        // Si son dos palabras cortas, usar todo
        if (words.length === 2 && words.join('').length <= 8) {
            return words.join('');
        }
        
        // Si son varias palabras, tomar iniciales
        const abbreviation = words.map(w => w[0]).join('');
        return abbreviation.substring(0, 6);
    }

    // Generar código único para un producto (sin .DBL, solo base + variante)
    generateCode(productId, variantIndex = 0) {
        const product = db.find(p => p.id === productId);
        if (!product) return null;
        if (product.variants?.[variantIndex]?.orderCode) return product.variants[variantIndex].orderCode;
        
        const abbrev = this.generateProductAbbreviation(product.name);
        const baseCode = `${abbrev}-${String(productId).padStart(3, '0')}`;
        const codeVariantIndex = getOrderCodeVariantIndex(product, variantIndex);
        const variantPart = product.variants && product.variants.length > 1 ? `.V${codeVariantIndex + 1}` : '';
        return `${baseCode}${variantPart}`;
    }

    // Agregár al carrito con soporte para dorso específico
    addToCart(productId, variantIndex = 0, isDouble = false, options = {}) {
        const product = db.find(p => p.id === productId);
        if (!product || isWithdrawnCatalogItem(product) || isWithdrawnCatalogItem(options)) return false;

        const gift=Boolean(options.yearEndGift);
        if(gift)return false;
        let forceDouble = isDouble;
        const garmentCategory = options.category || getVariantGarmentCategory(product, variantIndex);

        // Código del frente
        const frontCode = options.orderCodeBase || this.generateCode(productId, variantIndex);
        let frontName = options.frontName || options.designName || (product.variants && product.variants[variantIndex]
            ? product.variants[variantIndex].name
            : product.name);
        const slayerGarmentLabel = product.category === 'Slayer' ? getSlayerPreferredGarmentLabel() : '';
        if (slayerGarmentLabel && !options.designId && !options.frontName) frontName = `${product.name} - ${slayerGarmentLabel}`;

        // Información del dorso (si es doble estampa)
        let backCode = null;
        let backName = null;
        let backIndex = options.backIndex !== undefined ? options.backIndex : -1;
        
        if (forceDouble && backIndex >= 0 && product.variants && product.variants[backIndex]) {
            backCode = this.generateCode(productId, backIndex);
            backName = product.variants[backIndex].name;
        }
        if (forceDouble && options.backName) {
            backCode = options.backCode || null;
            backName = options.backName;
        }

        const item = {
            id: productId,
            code: frontCode, // Código principal (frente)
            productName: options.designName || product.name,
            category: garmentCategory,
            variantIndex: variantIndex,
            variantName: frontName,
            isDouble: forceDouble,
            // Nuevos campos para doble estampa
            frontCode: frontCode,
            frontName: frontName,
            backIndex: backIndex,
            backCode: backCode,
            backName: backName,
            backIdeas: Array.isArray(options.backIdeas) ? [...options.backIdeas] : [],
            frontImage: options.frontImage || '',
            backImage: options.backImage || '',
            usesShownComposition: Boolean(options.usesShownComposition),
            // Opciones de prenda
            age: options.age || 'adulto',
            size: options.size || '',
            cut: options.cut || 'clasica',
            color: options.color || 'negro',
            isCustom: Boolean(options.isCustom),
            designId: options.designId || '',
            customizationText: options.customizationText || '',
            typographicBack: forceDouble && options.typographicBack ? {...options.typographicBack} : null,
            publicGarmentLabel: options.publicGarmentLabel || '',
            priceOverride: options.priceOverride || null,
            garment: options.garment || '',
            customPrintCount: options.customPrintCount || 1,
            yearEndGift: gift,
            ...(options.bundleOfferId && options.bundleGroupId ? {bundleOfferId:options.bundleOfferId,bundleGroupId:options.bundleGroupId,entrySource:options.entrySource} : {}),
            personalizationExtra: getPersonalizationExtra(Boolean(options.isCustom),forceDouble,options.customPrintCount||1),
            timestamp: Date.now()
        };

        item.lockedUnitPrice = calculateItemBasePrice(item) + getPersonalizationExtra(item.isCustom, item.isDouble, item.customPrintCount);
        item.pricingVersion = FECHA_VIGENCIA;
        const replaceIndex = options.replaceItem ? this.cart.indexOf(options.replaceItem) : -1;
        if (options.replaceItem && replaceIndex < 0) return false;
        if (replaceIndex >= 0) this.cart.splice(replaceIndex, 1, item);
        else this.cart.push(item);
        this.saveCart();
        this.updateCartUI();
        return true;
    }

    // Remover del carrito
    removeFromCart(index) {
        if (index >= 0 && index < this.cart.length) {
            this.cart.splice(index, 1);
            this.saveCart();
            this.updateCartUI();
            return true;
        }
        return false;
    }

    // Obtener carrito
    getCart() {
        this.cart = normalizeYearEndGifts(archiveWithdrawnCartItems(this.cart));
        return this.cart;
    }

    // Limpiar carrito
    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartUI();
    }

    // Guardar en localStorage
    saveCart() {
        try {
            localStorage.setItem('fmd_cart', JSON.stringify(this.cart));
        } catch (error) {
            // Keep the in-memory cart usable when browser storage is unavailable.
            console.warn('No se pudo guardar el carrito en este navegador.', error);
        }
    }

    // Cargar desde localStorage
    loadCart() {
        try {
            const stored = localStorage.getItem('fmd_cart');
            const parsed = stored ? JSON.parse(stored) : [];
            if (!Array.isArray(parsed)) return [];
            const activeItems = archiveWithdrawnCartItems(parsed);
            let migrated = refreshSavedCartPrices(activeItems);
            const cartItems = activeItems.map(rawItem => {
                const item = rawItem && typeof rawItem === 'object' ? { ...rawItem } : {};
                ['delivery', 'deliveryMethod', 'shippingMethod', 'postalCode', 'codigoPostal', 'cp'].forEach(key => {
                    if (Object.prototype.hasOwnProperty.call(item, key)) {
                        delete item[key];
                        migrated = true;
                    }
                });
                if (item.options && typeof item.options === 'object') {
                    const options = { ...item.options };
                    ['delivery', 'deliveryMethod', 'shippingMethod', 'postalCode', 'codigoPostal', 'cp'].forEach(key => {
                        if (Object.prototype.hasOwnProperty.call(options, key)) {
                            delete options[key];
                            migrated = true;
                        }
                    });
                    item.options = options;
                }
                return item;
            });

            if (migrated) {
                try { localStorage.setItem('fmd_cart', JSON.stringify(cartItems)); }
                catch (error) { console.warn('No se pudieron guardar los precios actualizados del carrito.', error); }
            }
            return cartItems;
        } catch (error) {
            return [];
        }
    }

    // Generar resumen para copiar
    generateSummary() {
        const items = this.cart.map(item => {
            const product = db.find(product => Number(product.id) === Number(item.id));
            const design = typeof catalogDesignById !== 'undefined' ? catalogDesignById.get(item.designId) : null;
            return {...item, band: design?.band || (product ? getCatalogBandLabel(product) : ''),
                frontCode:item.frontCode || item.code || this.generateCode(item.id,item.variantIndex)};
        });
        return formatWhatsappOrderSummary(items,calculateCartItemPrices(this.cart),calculateCartTotal(),selectedDeliveryMethod,yearEndActive());
    }

    generateConsultationSummary() {
        if (this.cart.length === 0) return 'Pedido vacío';

        const itemPrices = calculateCartItemPrices(this.cart);
        return this.cart.map((item, idx) => {
            const isHoodie = isHoodieItem(item);
            const isBuzoRedondo = isBuzoRedondoItem(item);
            const garment = item.age === 'chico'
                ? 'Remera infantil'
                : item.garment === 'sin_mangas' || item.cut === 'sin_mangas' || /sin mangas/i.test(item.publicGarmentLabel || '')
                    ? 'SIN MANGAS unisex'
                : item.publicGarmentLabel || (isBuzoRedondo
                ? 'Buzo cuello redondo oversize unisex'
                : isHoodie
                    ? 'Hoodie oversize unisex'
                    : item.cut === 'oversize'
                        ? 'Remera oversize unisex'
                        : item.cut === 'mujer'
                            ? 'Remera corte mujer'
                            : 'Remera clásica hombre');
            const color = item.color === 'blanco' ? 'Blanca' : 'Negra';
            const product = db.find(p => Number(p?.id) === Number(item.id));
            const frontVariant = product?.variants?.[item.variantIndex];
            const backVariant = product?.variants?.[item.backIndex];
            const bothAreBacks = item.isDouble && item.backCode && isBackVariant(frontVariant) && isBackVariant(backVariant);
            const warning = bothAreBacks
                ? '\n* Importante: los dos diseños elegidos están identificados como dorso. Necesito confirmar cuál usar al frente.'
                : '';
            const designLines = item.isDouble && cartItemUsesShownComposition(item)
                ? `* Diseño: ${item.frontName || item.frontCode}\n* Frente y dorso: tal como se muestra en el mock`
                : item.isDouble && item.backCode
                ? `* Diseño 1: ${item.frontName || item.frontCode} (${item.frontCode})\n* Diseño 2: ${item.backName || item.backCode} (${item.backCode})`
                : item.isDouble
                    ? `* Diseño: ${item.frontName || item.frontCode}\n* ${item.backIdeas?.length ? 'Idea de dorso: '+item.backIdeas.join(' + ')+' · A confirmar' : 'Dorso: a definir'}`
                    : `* Diseño: ${item.frontName || item.code}`;
            const price = itemPrices[idx].toLocaleString('es-AR');
            return `${idx + 1}) ${item.productName}
* Prenda: ${garment}
* Talle: ${item.size || 'A confirmar'}
* Color: ${color}
* Estampa: ${item.isDouble ? 'Frente y dorso' : 'Solo frente'}
* Código: ${item.frontCode || item.code}
${designLines}
* Precio: $${price}${warning}`;
        }).join('\n\n');
    }

    // Actualizar UI del carrito
    updateCartUI() {
        const cartBtn = document.getElementById('cartBtn');
        const cartPanel = document.getElementById('cartPanel');
        const modalCartCount = document.getElementById('modalCartCount');
        const cartCount = this.cart.length;

        // Actualizar botón flotante
        if (cartBtn) {
            if (cartCount > 0) {
                cartBtn.style.display = 'flex';
                cartBtn.querySelector('.cart-count').textContent = cartCount;
            } else {
                cartBtn.style.display = 'none';
            }
        }

        // Actualizar contador en el modal del producto
        if (modalCartCount) {
            modalCartCount.textContent = cartCount;
        }

        if (cartPanel && cartPanel.classList.contains('active')) {
            this.renderCartPanel();
        }
    }

    // Renderizar panel del carrito
    renderCartPanel() {
        const cartList = document.getElementById('cartList');
        const cartSummary = document.getElementById('cartSummary');

        if (!cartList) return;

        if (this.cart.length === 0) {
            cartList.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px;">Tu pedido está vacío</p>';
            if (cartSummary) cartSummary.style.display = 'none';
            return;
        }

        cartList.innerHTML = this.cart.map((item, idx) => {
            const edad = item.age === 'chico' ? 'Niño' : 'Adulto';
            const talle = item.size || '—';
            const corte = item.publicGarmentLabel || (item.age === 'chico'
                ? 'Chicos'
                : item.cut === 'oversize'
                    ? 'Remera oversize'
                    : item.cut === 'mujer'
                        ? 'Remera corte mujer'
                        : 'Remera clásica hombre');
            const color = item.color === 'blanco' ? 'Blanca' : 'Negra';
            return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-code">${item.code}</div>
                    <div class="cart-item-name">${item.productName}</div>
                    ${item.variantName && item.variantName !== item.productName ? `<div class="cart-item-variant">${item.variantName}</div>` : ''}
                    ${item.isDouble ? '<div class="cart-item-double">Frente y dorso</div>' : ''}
                    <div class="cart-item-options">${edad} · T${talle} · ${corte} · ${color}</div>
                </div>
                <button class="cart-item-remove" onclick="cart.removeFromCart(${idx})">✕</button>
            </div>
        `}).join('');

        if (cartSummary) {
            cartSummary.style.display = 'block';
            cartSummary.innerHTML = `
                <div class="cart-summary-content">
                    <button onclick="openCartPreview()" class="btn-send-whatsapp" style="background: var(--magic-green); color: #000;">
                        Ver pedido completo
                    </button>
                    <button onclick="openCartPreview()" class="btn-send-whatsapp">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                        Revisar y enviar pedido
                    </button>
                    <button onclick="cart.clearCart()" class="btn-clear-cart">
                        Vaciar pedido
                    </button>
                </div>
            `;
        }
    }

    // Mostrar/ocultar panel
    togglePanel() {
        const cartPanel = document.getElementById('cartPanel');
        if (cartPanel) {
            cartPanel.classList.toggle('active');
            if (cartPanel.classList.contains('active')) {
                this.renderCartPanel();
            }
        }
    }
}

// Instancia global
let cart = new CartSystem();

function renderLatestReleases(limit = 5) {
    try {
        const latestGrid = document.getElementById('latestGrid');
        if (!latestGrid || !Array.isArray(db) || !db.length) return;
        
        let displayCards = [];

        // 1. Primero agregar productos con isNew: true a nivel de producto
        db.forEach(product => {
            if (product.isNew) {
                displayCards.push({
                    isNewVariant: false,
                    productId: product.id,
                    variantIndex: 0,
                    title: product.name,
                    img: product.img,
                    category: product.category,
                    year: product.year,
                    tipoPrecio: product.tipoPrecio,
                    variants: product.variants
                });
            }
        });

        // 2. Luego extraer TODAS las variantes marcadas como nuevas (aunque sean del mismo producto)
        db.forEach(product => {
            if (product.variants && product.variants.length > 0) {
                product.variants.forEach((variant, index) => {
                    if (variant.isNew) {
                        displayCards.push({
                            isNewVariant: true,
                            productId: product.id,
                            variantIndex: index,
                            title: `${product.name} - ${variant.name}`,
                            img: variant.img,
                            category: product.category,
                            year: product.year,
                            tipoPrecio: product.tipoPrecio
                        });
                    }
                });
            }
        });

        // Priorizar variantes nuevas recién cargadas y luego ordenar por id
        displayCards.sort((a, b) => {
            const tourBoostA = (a.isNewVariant && a.category === 'Tour') ? 2000000 : 0;
            const tourBoostB = (b.isNewVariant && b.category === 'Tour') ? 2000000 : 0;
            const priorityBoostA = Number.isFinite(Number(a.priority)) ? Number(a.priority) * 1000 : 0;
            const priorityBoostB = Number.isFinite(Number(b.priority)) ? Number(b.priority) * 1000 : 0;
            const scoreA = tourBoostA + (a.isNewVariant ? 1000000 : 0) + (typeof a.variantIndex === 'number' ? a.variantIndex : 0);
            const scoreB = tourBoostB + (b.isNewVariant ? 1000000 : 0) + (typeof b.variantIndex === 'number' ? b.variantIndex : 0);
            if ((scoreB + priorityBoostB) !== (scoreA + priorityBoostA)) return (scoreB + priorityBoostB) - (scoreA + priorityBoostA);
            if (scoreB !== scoreA) return scoreB - scoreA;
            return (b.productId || 0) - (a.productId || 0);
        });

        // 3. Rellenar el resto de espacios hasta el límite con productos recientes
        if (displayCards.length < limit) {
            const sortedProducts = [...db].sort(compareProductsByPriorityThenId);

            for (const product of sortedProducts) {
                const alreadyHasNewVariant = displayCards.some(card => card.productId === product.id);

                if (!alreadyHasNewVariant) {
                    displayCards.push({
                        isNewVariant: false,
                        productId: product.id,
                        variantIndex: 0,
                        title: product.name,
                        img: product.img,
                        category: product.category,
                        year: product.year,
                        priority: product.priority,
                        tipoPrecio: product.tipoPrecio,
                        variants: product.variants
                    });
                }

                if (displayCards.length >= limit) break;
            }
        }

        // Mostrar todos los diseños nuevos sin límite
        // Si limit es 0 o negativo, mostrar todos
        if (limit > 0) {
            displayCards = displayCards.slice(0, limit);
        }

        // 3. Renderizar las tarjetas en el DOM
        latestGrid.innerHTML = displayCards.map(card => {
            const sourceProduct = db.find(product => Number(product?.id) === Number(card.productId)) || card;
            const isDorsoIdea = card.category === 'Dorsales';
            // NUEVO badge
            const isNew = card.isNewVariant || card.isNew;
            const newBadge = isNew ? `<span class="pack-badge" style="background:var(--magic-green);color:#000;">🆕 NUEVO</span>` : '';
            // COMBO badge
            const comboBadge = card.isComboEligible ? `<span class="pack-badge" style="background:var(--magic-orange);color:#000;">COMBO</span>` : '';
            // Código
            const code = card.code ? card.code : '';
            // Badges arriba de la imagen
            let badges = '';
            if (newBadge) badges += newBadge;
            if (comboBadge) badges += comboBadge;

            return `<div class="product-card" onclick="openModal(${card.productId}${card.isNewVariant ? ', ' + card.variantIndex : ''})">
                <div class="product-badges">${badges}</div>
                <img src="${card.img}" class="product-img" loading="lazy">
                <div class="product-info">
                    <div class="product-name">${cleanCatalogCardText(card.title)}</div>
                    ${code ? `<div class="product-code" style="font-size:0.85em;color:var(--magic-orange);font-weight:600;letter-spacing:1px;">${code}</div>` : ''}
                    <div class="product-meta">${formatCategoryMeta(getPublicProductYear(sourceProduct), getPublicProductCategoryLabel(sourceProduct))}</div>
                    <div class="product-price-row">
                        ${
                            isDorsoIdea
                            ? `<span class="product-envio" style="color:var(--magic-green);border:1px solid rgba(57,255,20,.25);">Frente y dorso</span>`
                            : formatPreciosDual(card)
                        }
                    </div>
                </div>
            </div>`;
        }).join('');
    } catch(e) { console.warn('renderLatestReleases error', e); }
}

function repairCatalogEncoding(value) {
    return window.FMDCatalogCommerce.repairCatalogEncoding(...arguments);
}

function isHistoricalBackProduct(product) {
    return window.FMDCatalogCommerce.isHistoricalBackProduct(...arguments);
}

function getCatalogDesignResolverId({ product, conceptName, transitionId, slugify }) {
    return window.FMDCatalogCommerce.getCatalogDesignResolverId(...arguments);
}

function collectCatalogHistoricalBacks() {
    if (!window.FMDCatalogDesign) return [];
    const refs = [];
    db.forEach(product => {
        const variants = Array.isArray(product?.variants) && product.variants.length
            ? product.variants
            : [{ img: product?.img, name: product?.name, role: isHistoricalBackProduct(product) ? 'back' : 'front' }];
        variants.forEach((variant, variantIndex) => {
            if (!isHistoricalBackProduct(product) && !window.FMDCatalogDesign.isBackVariant(variant)) return;
            const productLabel = cleanPublicText(product?.name || getCatalogBandLabel(product) || 'Diseño');
            const variantLabel = cleanPublicText(variant?.name || 'Dorso');
            const selectionLabel = cleanPublicText(variant?.selectionLabel || '');
            const publicLabel = selectionLabel || (normalizeText(variantLabel).includes(normalizeText(productLabel))
                ? variantLabel
                : `${productLabel} - ${variantLabel}`);
            refs.push({
                productId: Number(product.id),
                variantIndex,
                image: variant?.img || product?.img || '',
                label: publicLabel,
                band: getCatalogBandLabel(product),
                role: 'back',
                tourRecommendation: variant?.tourRecommendation === true,
                featuredBack: variant?.featuredBack === true,
                stylePreviews: variant?.stylePreviews || []
            });
        });
    });
    const seen = new Set();
    return refs.filter(ref => {
        if (!ref.image || seen.has(ref.image)) return false;
        seen.add(ref.image);
        return true;
    });
}

function buildConservativeCatalogDesignIds(products) {
    return window.FMDCatalogCommerce.buildConservativeCatalogDesignIds(...arguments);
}

function initializeCatalogDesigns() {
    catalogDesigns = [];
    catalogDesignById = new Map();
    catalogHistoricalBacks = [];
    if (!ENABLE_CATALOG_DESIGN_RENDER || !window.FMDCatalogDesign || !Array.isArray(db) || !db.length) return;

    catalogDesigns = window.FMDCatalogCommerce.buildCatalogDesigns(db, BAND_ARCHIVE_CONFIGS);
    catalogDesignById = new Map(catalogDesigns.map(design => [design.designId, design]));
    db.filter(product=>product.catalogAliasOf).forEach(product=>{
        const canonical=catalogDesignById.get(product.catalogAliasOf);
        if(canonical)catalogDesignById.set(product.designId,canonical);
    });
    catalogHistoricalBacks = collectCatalogHistoricalBacks();

    if (isBandLandingMode()) {
        const designCount = catalogDesigns.filter(isCatalogDesignInScope).length;
        document.querySelectorAll('[data-band-design-count-copy]').forEach(element => {
            element.textContent = element.textContent.replace('{count}', String(designCount));
        });
        document.querySelectorAll('[data-band-design-count-number]').forEach(element => {
            element.textContent = String(designCount);
        });
    }

    const validationErrors = window.FMDCatalogDesign.validateCatalogDesigns(catalogDesigns);
    if (validationErrors.length) {
        console.warn('CatalogDesign validation:', validationErrors);
    }
}

function ensureProductionTrackingStrip() {
    if (!isBandLandingMode() || document.querySelector('.production-tracking-strip')) return;
    const promo = document.querySelector('.july-shipping-promo');
    if (!promo) return;

    const strip = document.createElement('section');
    strip.className = 'production-tracking-strip';
    strip.setAttribute('aria-label', 'Producción y seguimiento');
    strip.innerHTML = `
        <strong><span>PRODUCCIÓN</span> 48 A 72 H HÁBILES</strong>
        <p>Una vez despachado, te enviamos el enlace de seguimiento. Plazo total estimado: 3 a 7 días hábiles según destino.</p>
        ${BAND_LANDING_CONFIG?.productionNotice
            ? `<p class="production-tracking-alert">${BAND_LANDING_CONFIG.productionNotice}</p>`
            : ''}`;
    promo.insertAdjacentElement('afterend', strip);
}

let bandShowcaseCollectionMode = false;

function getBandShowcaseVariantMap() {
    const campaign = String(BAND_LANDING_SHOWCASE?.campaignPreview || '');
    const variants = db.flatMap(product => (product.variants || []).map((variant, variantIndex) => ({
        product,
        variant,
        variantIndex
    })));
    return new Map(variants
        .filter(({ variant }) => variant.campaignPreview === campaign && variant.designId)
        .map(({ variant }) => [variant.designId, variant]));
}

function setBandShowcasePaused(reason, paused) {
    const track = document.getElementById('bandDesignShowcaseTrack');
    if (!track) return;
    const reasons = new Set(String(track.dataset.pauseReasons || '').split(',').filter(Boolean));
    if (paused) reasons.add(reason);
    else reasons.delete(reason);
    track.dataset.pauseReasons = [...reasons].join(',');
    track.classList.toggle('is-paused', reasons.size > 0);
}

function openBandShowcaseDesign(designId) {
    setBandShowcasePaused('modal', true);
    bandShowcaseCollectionMode = true;
    openCatalogDesign(designId, 'remera');
    selectPrintMode('simple');
}

window.openBandShowcaseDesign = openBandShowcaseDesign;

function openBandShowcaseCollection() {
    bandShowcaseCollectionMode = true;
    const search = document.getElementById('searchInput');
    if (search) search.value = '';
    if (bandLandingCollection) selectBandLandingCollection('');
    selectBandLandingGarment('remera');
}

window.openBandShowcaseCollection = openBandShowcaseCollection;

function renderBandDesignShowcase() {
    const section = document.getElementById('bandDesignShowcase');
    const viewport = document.getElementById('bandDesignShowcaseViewport');
    const track = document.getElementById('bandDesignShowcaseTrack');
    const order = Array.isArray(BAND_LANDING_SHOWCASE?.order) ? BAND_LANDING_SHOWCASE.order : [];
    if (!section || !viewport || !track || !order.length || track.dataset.rendered === 'true') return;

    const variants = getBandShowcaseVariantMap();
    const items = order.map(designId => ({
        designId,
        design: catalogDesignById.get(designId),
        variant: variants.get(designId)
    })).filter(item => item.design && (item.variant?.img || item.design.front?.image));

    if (!items.length) {
        section.hidden = true;
        return;
    }

    const buildSet = (interactive, copyIndex) => {
        const set = document.createElement('div');
        set.className = 'band-design-showcase-set';
        if (!interactive) set.setAttribute('aria-hidden', 'true');
        items.forEach((item, index) => {
            const card = document.createElement(interactive ? 'button' : 'div');
            card.className = 'band-design-showcase-card';
            if (interactive) {
                card.type = 'button';
                card.dataset.designId = item.designId;
                card.setAttribute('aria-label', `Ver remera ${BAND_LANDING_CONFIG?.band || 'FMD'} — ${item.design.publicName}`);
                card.addEventListener('click', () => openBandShowcaseDesign(item.designId));
            }
            const image = document.createElement('img');
            const previewImage = item.variant?.campaignThumbnail || item.variant?.img || item.design.front.image;
            image.src = `/${previewImage.replace(/^\/+/, '')}`;
            image.alt = interactive ? (item.variant?.alt || `Remera ${BAND_LANDING_CONFIG?.band || 'FMD'} ${item.design.publicName}`) : '';
            image.decoding = 'async';
            image.loading = copyIndex === 0 && index < 6 ? 'eager' : 'lazy';
            card.appendChild(image);
            if (BAND_LANDING_SHOWCASE?.showNames) {
                const copy = document.createElement('span');
                copy.className = 'band-design-showcase-card-copy';
                const badges = Array.isArray(BAND_LANDING_SHOWCASE?.badges?.[item.designId])
                    ? BAND_LANDING_SHOWCASE.badges[item.designId]
                    : [];
                if (badges.length) {
                    const badgeRow = document.createElement('span');
                    badgeRow.className = 'band-design-showcase-badges';
                    badges.forEach(label => {
                        const badge = document.createElement('small');
                        badge.textContent = label;
                        badgeRow.appendChild(badge);
                    });
                    copy.appendChild(badgeRow);
                }
                const name = document.createElement('strong');
                name.textContent = BAND_LANDING_SHOWCASE?.labels?.[item.designId] || item.design.publicName;
                copy.appendChild(name);
                card.appendChild(copy);
                card.classList.add('has-copy');
            }
            set.appendChild(card);
        });
        return set;
    };

    track.style.setProperty('--showcase-duration', `${Number(BAND_LANDING_SHOWCASE.durationSeconds) || 60}s`);
    if (BAND_LANDING_SHOWCASE?.manualScroll) {
        viewport.classList.add('is-manual');
        track.classList.add('is-manual');
        track.append(buildSet(true, 0));
    } else {
        track.append(buildSet(true, 0), buildSet(false, 1));
    }
    track.dataset.rendered = 'true';
    track.dataset.itemCount = String(items.length);

    let touchResumeTimer = 0;
    viewport.addEventListener('touchstart', () => {
        clearTimeout(touchResumeTimer);
        setBandShowcasePaused('touch', true);
    }, { passive: true });
    viewport.addEventListener('touchend', () => {
        clearTimeout(touchResumeTimer);
        touchResumeTimer = window.setTimeout(() => setBandShowcasePaused('touch', false), 1500);
    }, { passive: true });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            setBandShowcasePaused('offscreen', !entry.isIntersecting);
        }, { threshold: 0.08 });
        observer.observe(section);
    }
    document.addEventListener('visibilitychange', () => {
        setBandShowcasePaused('hidden', document.hidden);
    });
    const modalObserver = new MutationObserver(() => {
        if (modal.classList.contains('active')) {
            setBandShowcasePaused('modal', true);
            return;
        }
        window.setTimeout(() => setBandShowcasePaused('modal', false), 1500);
    });
    modalObserver.observe(modal, { attributes: true, attributeFilter: ['class'] });
}

// Keep images in previously saved Hermética carts valid after folder moves.
function migrateHermeticaCartImagePaths() {
    const prefix='images/banda_sugeridas/hermetica/';
    const legacySleeveless='images/remeras sin mangas/remera_hermetica_doble_sin_mangas.jpg';
    const paths=new Map();
    const collect=value=>{
        if(typeof value==='string'){
            const path=value.replace(/^\/+/, '');
            if(path.startsWith(prefix)&&path.slice(prefix.length).includes('/'))paths.set(path.split('/').pop(),path);
        }else if(Array.isArray(value))value.forEach(collect);
        else if(value&&typeof value==='object')Object.values(value).forEach(collect);
    };
    collect(db);
    // Keep existing V8/Hermética cart images valid after the FMD/vintage renames.
    paths.set("v8 hermetica el metal nunca muere.jpg", "images/banda_sugeridas/hermetica/simples/negras/v8 hermetica version fmd.jpg");
    paths.set("v8 hermetica blanca.jpg", "images/banda_sugeridas/hermetica/simples/blancas/v8 hermetica version fmd.jpg");
    paths.set("v8 hermetica el metal nunca muere sin mangas.jpg", "images/banda_sugeridas/hermetica/sin mangas/simples/negras/v8 hermetica version fmd sin mangas.jpg");
    paths.set("v8 hermetica el metal nunca muere sin mangas blanca.jpg", "images/banda_sugeridas/hermetica/sin mangas/simples/blancas/v8 hermetica sin mangas version fmd.jpg");

    const acidoPreview = db.find(product=>Number(product.id)===5010)?.variants?.[4]?.img;
    if(acidoPreview)paths.set('remera_hermetica_acido.png',acidoPreview.replace(/^\/+/,''));
    let changed=false;
    cart.getCart().forEach(item=>{
        for(const key of ['frontImage','backImage']){
            const value=item[key];
            if(typeof value!=='string'||(!value.includes(prefix)&&!value.includes('remera_hermetica_doble_sin_mangas.jpg')))continue;
            try{
                const url=new URL(value,location.origin+'/');
                if(url.origin!==location.origin)continue;
                const path=decodeURIComponent(url.pathname.replace(/^\/+/, ''));
                if(!path.startsWith(prefix)&&path!==legacySleeveless)continue;
                const target=paths.get(path.split('/').pop()) || paths.get(path.split('/').pop().replace(/\.webp$/, ''));
                if(!target)continue;
                const next=(/^https?:\/\//.test(value)?url.origin:'')+'/'+target+url.search+url.hash;
                if(next!==value){item[key]=next;changed=true;}
            }catch(_) { /* Preserve custom images and unrecognized URLs. */ }
        }
    });
    if(changed)cart.saveCart();
}

let cartReferenceCorrectionNotice = false;
function repairSavedCartDesignReferences() {
    let changed = false;
    const movedIorioImages = {
        "images/banda_sugeridas/ricardo_iorio/buzo_v8_hermetica_almafuerte_iorio_blanca.jpg": "images/banda_sugeridas/ricardo_iorio/blancas/buzo_v8_hermetica_almafuerte_iorio_blanca.jpg",
        "images/banda_sugeridas/ricardo_iorio/remera_v8_blanca.jpg": "images/banda_sugeridas/ricardo_iorio/blancas/remera_v8_blanca.jpg",
        "images/banda_sugeridas/ricardo_iorio/remera_v8_hermetica_almafuerte_iorio_blanca.jpg": "images/banda_sugeridas/ricardo_iorio/blancas/remera_v8_hermetica_almafuerte_iorio_blanca.jpg",
        "images/banda_sugeridas/ricardo_iorio/remera_iorio_leyenda.png": "images/banda_sugeridas/ricardo_iorio/remera_iorio_leyenda.jpg",
        "images/banda_sugeridas/ricardo_iorio/remera_almafuerte_a_fondo_blanco.jpg": "images/banda_sugeridas/ricardo_iorio/a fondo blanco con mangas.jpg"
};
    cart.getCart().forEach(item => {
        for (const key of ['frontImage','backImage']) {
            if (!item[key]) continue;
            try {
                const url=new URL(item[key],location.origin);if(url.origin!==location.origin)continue;
                const path=decodeURIComponent(url.pathname.replace(/^\//,''));
                let target=movedIorioImages[path] || movedIorioImages[path.replace(/\.webp$/,'')];
                if(target?.endsWith('/a fondo blanco con mangas.jpg') && item.color==='blanco')target='images/banda_sugeridas/ricardo_iorio/blancas/remera_almafuerte_a_fondo_blanco.jpg';
                if(target){item[key]='/'+target;changed=true;}
            } catch {}
        }
        const design = catalogDesignById.get(item.designId);
        if (!design) return;
        const refs = getCatalogDesignFrontRefs(design).filter(ref => ref.role === 'front');
        if (item.frontImage?.includes('/show_2026_verticales/remera_helloween_18_keeper_I_')) {
            const name = item.frontImage.split('/').pop().replace(/\.webp$/, '');
            const moved = refs.find(ref => ref.image.split('/').pop().replace(/\.webp$/, '') === name);
            if (moved) { item.frontImage = moved.image;changed = true; }
        }
        const matches = item.frontImage ? refs.filter(ref => isSameAssetPath(ref.image, item.frontImage)) : [];
        const sources = new Set(matches.map(ref => `${ref.productId}:${ref.orderVariantIndex ?? ref.variantIndex}`));
        const ref = (sources.size === 1 ? matches[0] : null) || refs.find(ref => Number(ref.productId) === Number(item.id)
            && Number(ref.orderVariantIndex ?? ref.variantIndex) === Number(item.variantIndex))
            || refs.find(ref => Number(ref.productId) === Number(item.id) && Number(ref.variantIndex) === Number(item.variantIndex));
        if (!ref) return;
        const variantIndex = ref.orderVariantIndex ?? ref.variantIndex;
        const code = cart.generateCode(ref.productId, variantIndex);
        if (!code || (item.frontCode === code && item.code === code && item.id === ref.productId && item.variantIndex === variantIndex)) return;
        item.id = ref.productId;item.variantIndex = variantIndex;item.frontCode = item.code = code;
        changed = true;
    });
    if (changed) { cart.saveCart();cartReferenceCorrectionNotice = true; }
}

// Cargar productos desde JSON
async function loadProducts() {
    try {
        const productsUrl = `${isBandLandingMode() ? '/data/products.json' : 'data/products.json'}?v=front-artwork-codes-20261222`;
        const response = await fetch(productsUrl, { cache: 'no-cache' });
        if (!response.ok) throw new Error('Error cargando productos');
        db = normalizeBandLandingProductAssets(repairCatalogEncoding(await response.json())).filter(product => !isWithdrawnCatalogItem(product));
        migrateHermeticaCartImagePaths();
        initializeCatalogDesigns();
        if (refreshSavedCartPrices(cart.getCart())) cart.saveCart();
        repairSavedCartDesignReferences();
        buildDorsoAutocompletePool();
        updateCountsUI();
        if (ENABLE_UNIVERSE_SHOWCASES) renderUniverseShowcases();
        filterProducts(); // Renderizar después de cargar
        window.dispatchEvent(new Event('fmd:catalog-ready'));
        renderBandDesignShowcase();
        renderHomeNews();
        window.FMDHomeSleeveless?.render();
        initializeSleevelessSummerView();
        renderArgentina2027Collection();
        renderMaidenWhiteShirts();
        loadProductFromHash(); // Abrir producto desde URL hash si existe
        loadCategoryFromURL();  // Ir a categoría desde ?cat= si existe
        const initialSearch = new URLSearchParams(window.location.search).get('buscar');
        if (initialSearch && !isBandLandingMode()) showCatalogSearchResults(initialSearch);
    } catch (error) {
        console.error('Error:', error);
        // Fallback para desarrollo local
        db = [];
        dorsoAutocompletePool = [];
    }
}

function renderSlayerArchiveGrid() {
    try {
        const grid = document.getElementById('slayerArchiveGrid');
        const section = document.getElementById('slayerArchive');
        if (!grid || !section || !Array.isArray(db) || !db.length) return;

        const products = SLAYER_ARCHIVE_HIGHLIGHT_IDS
            .map(id => db.find(product => Number(product?.id) === id))
            .filter(Boolean)
            .sort(compareProductsByPriorityThenId);

        if (!products.length) {
            section.style.display = 'none';
            return;
        }

        const findGarmentImage = garment => {
            for (const product of products) {
                const variant = (product.variants || []).find(item => normalizeText(item?.name || '').includes(garment));
                if (variant?.img) return variant.img;
            }
            return products[0].img;
        };

        const garmentCards = [
            {
                id: 'remera',
                label: 'Remeras Slayer',
                meta: 'Clásicas y oversize',
                price: 'Desde $36.000',
                image: findGarmentImage('remera')
            },
            {
                id: 'hoodie',
                label: 'Hoodies Slayer',
                meta: 'Canguro oversize unisex',
                price: 'Desde $53.000',
                image: findGarmentImage('hoodie')
            },
            {
                id: 'buzo',
                label: 'Buzos Slayer',
                meta: 'Cuello redondo unisex',
                price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000',
                image: findGarmentImage('buzo')
            }
        ];

        grid.innerHTML = garmentCards.map(card => `
            <article class="slayer-garment-card" onclick="showSlayerGarment('${card.id}')">
                <div class="slayer-garment-card-image">
                    <img src="${card.image}" alt="${card.label}" loading="lazy" decoding="async">
                    <span>${products.length} diseños</span>
                </div>
                <div class="slayer-garment-card-info">
                    <strong>${card.label}</strong>
                    <p>${card.meta}</p>
                    <span>${card.price}</span>
                    <button onclick="event.stopPropagation(); showSlayerGarment('${card.id}')">ELEGIR Y VER DISEÑOS →</button>
                </div>
            </article>
        `).join('');
    } catch (error) {
        console.warn('renderSlayerArchiveGrid error', error);
    }
}

function renderEpicaArchiveGrid() {
    try {
        const grid = document.getElementById('epicaArchiveGrid');
        const section = document.getElementById('epicaArchive');
        const product = getEpicaProduct();
        if (!grid || !section || !product) {
            if (section) section.style.display = 'none';
            return;
        }

        const variants = product.variants || [];
        const getVariantsByGarment = garment => variants.filter(variant => getEpicaVariantGarment(variant) === garment);
        const findGarmentImage = garment => getVariantsByGarment(garment)[0]?.img || product.img;

        const garmentCards = [
            {
                id: 'remera',
                label: 'Remeras EPICA',
                meta: 'Estampa frontal',
                price: 'Desde $36.000',
                image: findGarmentImage('remera'),
                count: getVariantsByGarment('remera').length
            },
            {
                id: 'hoodie',
                label: 'Hoodies EPICA',
                meta: 'Canguro oversize unisex',
                price: 'Desde $53.000',
                image: findGarmentImage('hoodie'),
                count: getVariantsByGarment('hoodie').length
            },
            {
                id: 'buzo',
                label: 'Buzos EPICA',
                meta: 'Cuello redondo unisex',
                price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000',
                image: findGarmentImage('buzo'),
                count: getVariantsByGarment('buzo').length
            }
        ];

        grid.innerHTML = garmentCards.map(card => `
            <article class="epica-garment-card" onclick="showEpicaGarment('${card.id}')">
                <div class="epica-garment-card-image">
                    <img src="${card.image}" alt="${card.label}" loading="lazy" decoding="async">
                    <span>${card.count} diseños</span>
                </div>
                <div class="epica-garment-card-info">
                    <strong>${card.label}</strong>
                    <p>${card.meta}</p>
                    <span>${card.price}</span>
                    <button onclick="event.stopPropagation(); showEpicaGarment('${card.id}')">ELEGIR Y VER DISEÑOS →</button>
                </div>
            </article>
        `).join('');
    } catch (error) {
        console.warn('renderEpicaArchiveGrid error', error);
    }
}

function scoreMaidenArchiveProduct(product) {
    const text = normalizeText(`${product?.name || ''} ${product?.desc || ''} ${(product?.tags || []).join(' ')}`);
    let score = getProductPriority(product) * 100;

    if (text.includes('tour')) score += 420;
    if (text.includes('2026')) score += 220;
    if (text.includes('argentina')) score += 260;
    if (text.includes('eddie')) score += 230;
    if (text.includes('powerslave')) score += 200;
    if (text.includes('killers')) score += 210;
    if (text.includes('fear')) score += 190;
    if (text.includes('fmd') || text.includes('original')) score += 120;
    if (product?.tipoPrecio === 'doble') score += 130;

    return score;
}

function getMaidenArchiveMeta(product) {
    const text = normalizeText(`${product?.name || ''} ${product?.desc || ''}`);
    if (text.includes('tour')) return 'Tour 2026';
    if (text.includes('argentina')) return 'Eddie Argentina';
    if (text.includes('somewhere in time') || text.includes('killers')) return 'Iron Maiden';
    if (text.includes('eddie')) return 'Eddie Iconico';
    if (text.includes('powerslave')) return 'Powerslave FMD';
    if (text.includes('fear')) return 'Fear Of The Dark';
    if (product?.tipoPrecio === 'doble') return 'Frente y dorso';
    return 'Clasico remasterizado';
}

function getMaidenArchivePrice(product) {
    const isHoodie = product?.category === 'Hoodies FMD' || product?.category === 'Hoodies Otras Bandas';
    const isBuzo = product?.category === 'Buzo Cuello Redondo';

    if (isHoodie) return PRECIOS_HOODIES.doble;
    if (isBuzo) return PRECIOS_BUZO_REDONDO.doble;
    return product?.tipoPrecio === 'doble' ? PRECIOS.doble : PRECIOS.simple;
}

function renderMaidenArchiveGridLegacy() {
    try {
        const grid = document.getElementById('maidenArchiveGrid');
        const section = document.getElementById('maidenArchive');
        if (!grid || !section || !Array.isArray(db) || !db.length) return;

        const maidenPool = db.filter(product => {
            const category = normalizeText(product?.category || '');
            const band = normalizeText(product?.band || '');
            const text = normalizeText(`${product?.name || ''} ${product?.desc || ''} ${(product?.tags || []).join(' ')}`);
            return category === 'iron maiden' || band === 'iron maiden' || text.includes('iron maiden');
        });

        if (!maidenPool.length) {
            section.style.display = 'none';
            return;
        }

        const fixedHighlights = MAIDEN_ARCHIVE_HIGHLIGHT_IDS
            .map(id => maidenPool.find(product => Number(product?.id) === id))
            .filter(Boolean);

        const fallbackHighlights = [...maidenPool]
            .filter(product => !MAIDEN_ARCHIVE_HIGHLIGHT_IDS.includes(Number(product?.id)))
            .sort((a, b) => {
                const scoreDiff = scoreMaidenArchiveProduct(b) - scoreMaidenArchiveProduct(a);
                if (scoreDiff !== 0) return scoreDiff;
                return compareProductsByPriorityThenId(a, b);
            });

        const highlights = [...fixedHighlights, ...fallbackHighlights].slice(0, 6);

        grid.innerHTML = highlights.map((product, index) => {
            const meta = getMaidenArchiveMeta(product);
            const isDualOptionCard = [7027, 7023].includes(Number(product?.id));
            const priceMarkup = isDualOptionCard
                ? `<div>$${PRECIOS.simple.toLocaleString('es-AR')}</div><div>$${PRECIOS.doble.toLocaleString('es-AR')}</div>`
                : `<div>$${getMaidenArchivePrice(product).toLocaleString('es-AR')}</div>`;
            const priceMode = isDualOptionCard
                ? 'Solo frente<br>Frente y dorso'
                : (product?.tipoPrecio === 'doble' ? 'Frente y dorso' : 'Solo frente');
            const isLastCard = index === highlights.length - 1;
            const cardAction = isLastCard ? 'goToMaidenCollection()' : `openModal(${product.id})`;
            const ctaMarkup = isLastCard
                ? `<button class="maiden-archive-card-cta" onclick="event.stopPropagation(); goToMaidenCollection();">VER MÁS →</button>`
                : '';

            return `<div class="product-card hoodie-card" onclick="${cardAction}">
                <img src="${product.img}" class="product-img" loading="lazy" decoding="async">
                <div class="product-info">
                    <div class="product-name">${product.name}</div>
                    <div class="product-meta">${product.year || 'FMD'} · ${meta}</div>
                    <div class="product-price-row">
                        <span class="product-price hoodie-price">${priceMarkup}</span>
                    </div>
                    <div class="maiden-archive-price-mode">${priceMode}</div>
                    ${ctaMarkup}
                </div>
            </div>`;
        }).join('');
    } catch (e) {
        console.warn('renderMaidenArchiveGrid error', e);
    }
}

// Renderizar sección destacada de Hoodies FMD
function getMaidenGarmentLabel(product) {
    if (product?.category === 'Hoodies FMD' || product?.category === 'Hoodies Otras Bandas') return 'Hoodie';
    if (product?.category === 'Buzo Cuello Redondo') return 'Buzo cuello redondo';
    return 'Remera';
}

function renderMaidenArchiveGridGroupedLegacy() {
    try {
        const grid = document.getElementById('maidenArchiveGrid');
        const section = document.getElementById('maidenArchive');
        if (!grid || !section || !Array.isArray(db) || !db.length) return;

        const groups = MAIDEN_ARCHIVE_GROUPS.map(group => ({
            ...group,
            products: group.productIds
                .map(id => db.find(product => Number(product?.id) === id))
                .filter(Boolean)
        })).filter(group => group.products.length);

        if (!groups.length) {
            section.style.display = 'none';
            return;
        }

        grid.innerHTML = groups.map(group => {
            const garmentLabels = [...new Set(group.products.map(getMaidenGarmentLabel))];
            const garmentPills = garmentLabels.map(label => `<span>${label}</span>`).join('');
            const availabilityNote = `Prendas disponibles: ${garmentLabels.join(' / ')}`;
            const controls = group.products.length > 1
                ? `<button type="button" class="maiden-design-nav maiden-design-prev" aria-label="Prenda anterior" onclick="event.stopPropagation(); maidenArchiveMove(this, -1)">&#8249;</button>
                   <button type="button" class="maiden-design-nav maiden-design-next" aria-label="Prenda siguiente" onclick="event.stopPropagation(); maidenArchiveMove(this, 1)">&#8250;</button>`
                : '';

            const slides = group.products.map(product => {
                const garmentLabel = getMaidenGarmentLabel(product);
                const price = getMaidenArchivePrice(product).toLocaleString('es-AR');
                return `<button type="button" class="maiden-design-slide" onclick="openModal(${product.id})">
                    <span class="maiden-design-garment">${garmentLabel}</span>
                    <img src="${product.img}" alt="${group.title} - ${garmentLabel}" loading="lazy" decoding="async">
                    <span class="maiden-design-slide-footer">
                        <strong>$${price}</strong>
                        <small>${product.tipoPrecio === 'doble' ? 'Frente y dorso' : 'Solo frente'}</small>
                    </span>
                </button>`;
            }).join('');

            return `<article class="product-card maiden-design-card">
                <div class="maiden-design-head">
                    <div>
                        <div class="product-name">${group.title}</div>
                        <div class="product-meta">${group.meta} · ${group.products.length} ${group.products.length === 1 ? 'prenda' : 'prendas'}</div>
                    </div>
                    <span class="maiden-design-count">${group.products.length}</span>
                </div>
                <div class="maiden-design-carousel">
                    <div class="maiden-design-track">${slides}</div>
                    ${controls}
                </div>
                <div class="maiden-design-pills">${garmentPills}</div>
                <p class="maiden-design-note">${availabilityNote}</p>
            </article>`;
        }).join('');
    } catch (error) {
        console.warn('renderMaidenArchiveGrid grouped error', error);
    }
}

function renderMaidenArchiveGrid() {
    const grid = document.getElementById('maidenArchiveGrid');
    const section = document.getElementById('maidenArchive');
    if (!grid || !section || !Array.isArray(db) || !db.length) return;

    const cards = [
        { id: 'remera', title: 'Remeras Iron Maiden', price: 'Desde $36.000' },
        { id: 'hoodie', title: 'Hoodies Iron Maiden', price: 'Desde $53.000' },
        { id: 'buzo', title: 'Buzos Iron Maiden', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000' }
    ].map(card => ({ ...card, products: getMaidenArchiveProducts(card.id) }));

    if (!cards.some(card => card.products.length)) {
        section.style.display = 'none';
        return;
    }

    grid.innerHTML = cards.map(card => {
        const image = card.products[0]?.img || 'images/logos/iron-maiden-logo.png';
        return `<article class="product-card maiden-garment-card" onclick="showMaidenGarment('${card.id}')">
            <img src="${image}" class="product-img" alt="${card.title}" loading="lazy" decoding="async">
            <div class="product-info">
                <div class="product-name">${card.title}</div>
                <div class="product-meta">${card.products.length} diseños disponibles</div>
                <div class="maiden-garment-price">${card.price}</div>
                <button type="button" class="maiden-archive-card-cta" onclick="event.stopPropagation(); showMaidenGarment('${card.id}')">ELEGIR Y VER DISEÑOS →</button>
            </div>
        </article>`;
    }).join('');
}

function renderHoodiesGrid() {
    try {
        const hoodiesGrid = document.getElementById('hoodiesGrid');
        if (!hoodiesGrid || !Array.isArray(db) || !db.length) return;
        
        // Filtrar solo productos de la categoría "Hoodies FMD"
        const hoodies = db.filter(p => p.category === 'Hoodies FMD');
        
        if (hoodies.length === 0) {
            document.getElementById('hoodiesFeatured').style.display = 'none';
            return;
        }
        
        // Mostrar solo los primeros 5 hoodies y el resto oculto
        const maxVisible = 5;
        let html = '';
        hoodies.forEach((product, idx) => {
            // Hoodies: siempre doble estampa por defecto
            const precio = PRECIOS_HOODIES.doble;
            // Si es la 5ta card y hay más de 5, poner el botón y el blur
            if (idx === maxVisible - 1 && hoodies.length > maxVisible) {
                html += `<div class="product-card hoodie-card ver-mas-card" id="verMasHoodiesCard" onclick="filterByCategory('Hoodies FMD')">
                    <span class="variants-badge hoodie-badge">🧥 HOODIE</span>
                    <img src="${product.img}" class="product-img" loading="lazy">
                    <div class="product-info">
                        <div class="product-name">${product.name}</div>
                        <div class="product-meta">${product.year} · Frente y dorso</div>
                        <div class="product-price-row">
                            <span class="product-price hoodie-price">$${precio.toLocaleString('es-AR')}</span>
                        </div>
                        <div class="maiden-archive-price-mode">Colección completa</div>
                        <button class="maiden-archive-card-cta" onclick="event.stopPropagation(); filterByCategory('Hoodies FMD')">VER COLECCIÓN →</button>
                    </div>
                </div>`;
            } else if (idx < maxVisible - 1) {
                html += `<div class="product-card hoodie-card" onclick="openModal(${product.id})">
                    <span class="variants-badge hoodie-badge">🧥 HOODIE</span>
                    <img src="${product.img}" class="product-img" loading="lazy">
                    <div class="product-info">
                        <div class="product-name">${product.name}</div>
                        <div class="product-meta">${product.year} · Frente y dorso</div>
                        <div class="product-price-row">
                            <span class="product-price hoodie-price">$${precio.toLocaleString('es-AR')}</span>
                        </div>
                    </div>
                </div>`;
            }
        });
        hoodiesGrid.innerHTML = html;
    } catch(e) { console.warn('renderHoodiesGrid error', e); }
}

// Renderizar sección destacada de Buzos Cuello Redondo
function renderBuzosRedondoGrid() {
    try {
        const grid = document.getElementById('buzosRedondoGrid');
        if (!grid || !Array.isArray(db) || !db.length) return;

        const buzos = db
            .filter(p => p.category === 'Buzo Cuello Redondo')
            .sort(compareProductsByPriorityThenId);

        if (buzos.length === 0) {
            const section = document.getElementById('buzosRedondoFeatured');
            if (section) section.style.display = 'none';
            return;
        }

        const maxVisible = 5;
        let html = '';
        buzos.forEach((product, idx) => {
            const precio = PRECIOS_BUZO_REDONDO.doble;
            const launchBadge = product.id === 7014
                ? `<span class="pack-badge pack-badge-launch">LANZAMIENTO</span>`
                : '';
            if (idx === maxVisible - 1 && buzos.length > maxVisible) {
                html += `<div class="product-card hoodie-card ver-mas-card" id="verMasBuzosCard" onclick="filterByCategory('Buzo Cuello Redondo')">
                    <div class="product-badges">
                        ${launchBadge}
                    </div>
                    <img src="${product.img}" class="product-img" loading="lazy">
                    <div class="product-info">
                        <div class="product-name">${product.name}</div>
                        <div class="product-meta">${product.year || ''} · Frente y dorso</div>
                        <div class="product-price-row">
                            <span class="product-price hoodie-price">$${precio.toLocaleString('es-AR')}</span>
                        </div>
                        <div class="maiden-archive-price-mode">Colección completa</div>
                        <button class="maiden-archive-card-cta" onclick="event.stopPropagation(); filterByCategory('Buzo Cuello Redondo')">VER COLECCIÓN →</button>
                    </div>
                </div>`;
            } else if (idx < maxVisible - 1) {
                html += `<div class="product-card hoodie-card" onclick="openModal(${product.id})">
                    <div class="product-badges">
                        ${launchBadge}
                    </div>
                    <img src="${product.img}" class="product-img" loading="lazy">
                    <div class="product-info">
                        <div class="product-name">${product.name}</div>
                        <div class="product-meta">${product.year || ''} · Frente y dorso</div>
                        <div class="product-price-row">
                            <span class="product-price hoodie-price">$${precio.toLocaleString('es-AR')}</span>
                        </div>
                    </div>
                </div>`;
            }
        });
        grid.innerHTML = html;
    } catch(e) { console.warn('renderBuzosRedondoGrid error', e); }
}

function isMegadethUniverseProduct(product) {
    const category = normalizeText(product?.category);
    const haystack = normalizeText(`${product?.name || ''} ${product?.desc || ''}`);
    const metadata = getMetadataText(product);
    const megadethCategories = [
        'album',
        'dave mustaine',
        'musician',
        'vicrattlehead',
        'singles',
        'tour',
        'dorsales',
        'hoodies fmd',
        'orígenes'
    ].map(normalizeText);

    return megadethCategories.includes(category)
        || /megadeth|mustaine|vic rattlehead|rust in peace|peace sells|youthanasia|countdown/.test(haystack)
        || /megadeth|mustaine|vic rattlehead|tour argentina|edicion argentina|post show/.test(metadata);
}

function formatPrecio(tipo) {
    return '$' + PRECIOS[tipo].toLocaleString('es-AR');
}

function formatPreciosDual(product = null) {
    if (product?.category === 'Slayer') {
        const slayerGarment = product?.matchedGarment || slayerGarmentPreference;
        if (slayerGarment === 'hoodie') {
            return `<div class="dual-prices">
        <div class="price-line"><span class="price-amount">${formatCustomOrderPrice(PRECIOS_HOODIES.simple)}</span><span class="price-label">Hoodie estampa frontal</span></div>
        <div class="price-line"><span class="price-amount">${formatCustomOrderPrice(PRECIOS_HOODIES.doble)}</span><span class="price-label">Hoodie con frente y dorso</span></div>
    </div>`;
        }
        if (slayerGarment === 'buzo') {
            return `<div class="dual-prices">
        <div class="price-line"><span class="price-amount">${formatCustomOrderPrice(PRECIOS_BUZO_REDONDO.simple)}</span><span class="price-label">Buzo estampa frontal</span></div>
        <div class="price-line"><span class="price-amount">${formatCustomOrderPrice(PRECIOS_BUZO_REDONDO.doble)}</span><span class="price-label">Buzo con frente y dorso</span></div>
    </div>`;
        }
        if (slayerGarment === 'remera') {
            return `<div class="dual-prices">
        <div class="price-line"><span class="price-amount">$39.000</span><span class="price-label">Remera estampa frontal</span></div>
        <div class="price-line"><span class="price-amount">$47.000</span><span class="price-label">Remera con frente y dorso</span></div>
    </div>`;
        }
        return `<div class="dual-prices">
        <div class="price-line"><span class="price-amount">$47.000</span><span class="price-label">Remera con frente y dorso</span></div>
        <div class="price-line"><span class="price-amount">${formatCustomOrderPrice(PRECIOS_HOODIES.doble)}</span><span class="price-label">Hoodie con frente y dorso</span></div>
        <div class="price-line"><span class="price-amount">${formatCustomOrderPrice(PRECIOS_BUZO_REDONDO.doble)}</span><span class="price-label">Buzo con frente y dorso</span></div>
    </div>`;
    }
    const isHoodie = product && (product.matchedGarment === 'hoodie' || product.category === 'Hoodies FMD' || product.category === 'Hoodies Otras Bandas');
    const isBuzoRedondo = product && (product.matchedGarment === 'buzo' || product.category === 'Buzo Cuello Redondo');
    const tabla = isHoodie ? PRECIOS_HOODIES : isBuzoRedondo ? PRECIOS_BUZO_REDONDO : PRECIOS;
    const pSimple = '$' + tabla.simple.toLocaleString('es-AR');
    const pDoble = '$' + tabla.doble.toLocaleString('es-AR');
    if (isBuzoRedondo) {
        return `<div class="dual-prices dual-prices-buzo">
        <div class="price-line price-line-primary"><span class="price-amount">${pDoble}</span><span class="price-label">Frente y dorso</span></div>
        <div class="price-line"><span class="price-amount">${pSimple}</span><span class="price-label">Solo frente opcional</span></div>
    </div>`;
    }
    return `<div class="dual-prices">
        <div class="price-line"><span class="price-amount">${pSimple}</span><span class="price-label">Estampa frontal</span></div>
        <div class="price-line"><span class="price-amount">${pDoble}</span><span class="price-label">Frente y dorso</span></div>
    </div>`;
}

function openPackWhatsapp(packName, packIncludes, packPrice) {
    // Blindaje anti-NaN: ignorar precio vacío o inválido
    let msg = `Hola FMD, quiero información sobre el pack ${packName}`;
    
    // Si hay detalles del pack, incluirlos en el mensaje
    if (packIncludes && packIncludes.trim()) {
        msg += `\n${packIncludes}`;
    }
    
    openWhatsapp(msg, `pack_${packName || 'general'}`);
}

// === FUNCIONES UTILITARIAS REUTILIZABLES ===

// Mostrar notificación flotante
function showNotification(text, duration = 2000) {
    const notification = document.createElement('div');
    notification.setAttribute('role', 'status');
    notification.style.cssText = `
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 16px);
        right: 20px;
        max-width: calc(100vw - 40px);
        box-sizing: border-box;
        background: var(--magic-green);
        color: #000;
        padding: 12px 20px;
        border-radius: 6px;
        font-weight: 600;
        z-index: 10001;
        animation: slideIn 0.3s ease;
        pointer-events: none;
    `;
    notification.textContent = text;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

// Copiar al portapapeles con feedback visual
function copyToClipboard(text, feedbackElement = null) {
    navigator.clipboard.writeText(text).then(() => {
        if (feedbackElement) {
            const originalText = feedbackElement.textContent;
            const originalBg = feedbackElement.style.background;
            
            feedbackElement.textContent = '✓';
            feedbackElement.style.background = 'rgba(0, 0, 0, 0.5)';
            
            setTimeout(() => {
                feedbackElement.textContent = originalText;
                feedbackElement.style.background = originalBg;
            }, 1500);
        }
        
        showNotification('✓ Copiado al portapapeles');
    }).catch(err => {
        console.error('Error al copiar:', err);
        showNotification('❌ Error al copiar', 1500);
    });
}

function buildWhatsappFallbackMessage() {
    if (currentProduct) {
        const images = getModalImages();
        const variantName = images?.[currentSlide]?.name || '';
        const displayName = currentCatalogDesign?.publicName || getProductDisplayName(currentProduct, variantName);
        return `Hola FMD! Quiero pedir este diseño:\n\nDiseño: ${displayName}\nTalle: A confirmar\nColor: A confirmar\n\n¿Me indicás cómo avanzamos?`;
    }

    return `Hola FMD! Quiero hacer un pedido:\n\nDiseño: ___\nTalle: A confirmar\nColor: A confirmar\nEntrega: A confirmar\n\n¿Me indicás cómo avanzamos?`;
}

// Abrir WhatsApp con mensaje
function openWhatsapp(message, source = 'general') {
    if (isWithdrawnCatalogItem(message)) { showNotification('Este diseño no está disponible.', 3000); return false; }
    const finalMessage = (message && String(message).trim()) ? message : buildWhatsappFallbackMessage();

    trackCatalogEvent('whatsapp_click', {
        ...getSlayerPurchaseContext(),
        event_category: 'engagement',
        event_label: source,
        contact_type: source === 'cart_confirmar_pedido' ? 'configured_order' : currentProduct ? 'design_consultation' : 'general_consultation',
        band: currentCatalogDesign?.band || (currentProduct ? getCatalogBandLabel(currentProduct) : undefined),
        design_id: currentCatalogDesign?.designId,
        design_name: currentCatalogDesign?.publicName || currentProduct?.name || 'general',
        garment: currentProduct ? getSelectedModalGarmentType() : undefined,
        print_mode: currentProduct ? selectedPrintMode : undefined,
        cart_items: cart?.getCart?.().length || 0
    });
    
    const encodedMessage = encodeURIComponent(finalMessage);
    const url = `https://wa.me/${WHATSAPP}?text=${encodedMessage}`;
    if (source === 'cart_confirmar_pedido' || source === 'cart_consulta') {
        showCartWhatsappFallback(finalMessage, url);
        try {
            window.location.href = url;
        } catch (error) {
            console.warn('Usá el enlace directo para abrir WhatsApp.', error);
        }
        return;
    }
    window.open(url, '_blank', 'noopener');
}

function showCartWhatsappFallback(message, url) {
    const footer = document.getElementById('cartPreviewFooter');
    if (!footer) return;
    document.getElementById('cartWhatsappFallback')?.remove();
    const notice = document.createElement('section');
    notice.id = 'cartWhatsappFallback';
    notice.className = 'cart-customer-fields';
    notice.setAttribute('role', 'status');
    const text = document.createElement('p');
    text.className = 'cart-customer-hint';
    text.textContent = 'Si WhatsApp no se abrió, usá el botón directo o copiá tu pedido.';
    const actions = document.createElement('div');
    actions.className = 'cart-preview-actions';
    const link = document.createElement('a');
    link.className = 'btn-preview-whatsapp';
    link.href = url;
    link.textContent = 'Abrir WhatsApp ahora';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'btn-preview-continue';
    copy.textContent = 'Copiar pedido';
    const manualCopy = document.createElement('textarea');
    manualCopy.className = 'cart-whatsapp-copy';
    manualCopy.readOnly = true;
    manualCopy.hidden = true;
    manualCopy.value = message;
    manualCopy.setAttribute('aria-label', 'Texto del pedido para copiar');
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(message);
            showNotification('Pedido copiado al portapapeles');
        } catch (error) {
            manualCopy.hidden = false;
            manualCopy.focus({ preventScroll: true });
            manualCopy.select();
            manualCopy.setSelectionRange(0, message.length);
            let copied = false;
            try { copied = document.execCommand('copy'); } catch (_) {}
            if (copied) {
                manualCopy.hidden = true;
                copy.focus({ preventScroll: true });
                showNotification('Pedido copiado al portapapeles');
            } else {
                text.textContent = 'Mantené presionado el texto seleccionado y elegí Copiar para enviarlo por WhatsApp.';
            }
        }
    });
    actions.append(link, copy);
    notice.append(text, actions, manualCopy);
    footer.appendChild(notice);
    notice.scrollIntoView({ behavior: 'instant', block: 'nearest' });
}

function formatCustomOrderPrice(value) {
    return `$${Number(value || 0).toLocaleString('es-AR')}`;
}

function getCustomOrderDetails() {
    const garment = document.getElementById('customOrderGarment')?.value || 'clasica';
    const print = document.getElementById('customOrderPrint')?.value || 'simple-front';
    const delivery = document.getElementById('customOrderDelivery')?.value || 'andreani';
    const isOversize = garment === 'oversize';
    const isDouble = print === 'double';
    const color = document.getElementById('customOrderColor')?.value || 'Negra';
    const prices = getCommercialPrices({ cut: isOversize ? 'oversize' : 'clasica', color });
    const extra = getPersonalizationExtra(true, isDouble, isDouble ? 2 : 1);
    const productPrice = prices[isDouble ? 'doble' : 'simple'] + extra;
    const zoneId = document.getElementById('customOrderZone')?.value || '';
    const method = delivery === 'domicilio' ? 'domicilio' : delivery === 'retiro' ? 'taller' : 'retiro_andreani';
    const shipping = getStandardShippingCost(method, 1, zoneId, [{age:'adulto',garment:isOversize?'oversize':'remera_clasica'}]);
    const printLabel = print === 'double' ? 'Frente + dorso' : print === 'simple-back' ? 'Solo dorso' : 'Solo frente';
    const deliveryLabel = delivery === 'domicilio'
        ? 'Envío a domicilio'
        : delivery === 'retiro'
            ? 'Retiro coordinado Villa Martelli'
            : 'Envío a sucursal o punto de retiro';
    return { garment, productPrice, extra, shipping, total: productPrice + (shipping || 0), printLabel, deliveryLabel, zoneId };
}

function updateCustomOrderQuote() {
    const quote = document.getElementById('customOrderQuote');
    if (!quote) return;
    const details = getCustomOrderDetails();
    const deliveryOptions = document.getElementById('customOrderDelivery');
    if (deliveryOptions) {
        deliveryOptions.querySelector('[value="andreani"]').textContent = yearEndActive()
            ? 'Sucursal o punto Andreani · GRATIS'
            : `Sucursal o punto de retiro · desde $${SHIPPING_ZONES.amba.point.toLocaleString('es-AR')}`;
        deliveryOptions.querySelector('[value="domicilio"]').textContent = yearEndActive()
            ? FMDYearEnd.campaign.homeShippingText
            : `Domicilio · desde $${SHIPPING_ZONES.amba.home.toLocaleString('es-AR')}`;
    }
    quote.dataset.quoteKey=JSON.stringify([details.productPrice,details.shipping,details.total]);
    const zone = document.getElementById('customOrderZone');
    const pickup = document.getElementById('customOrderDelivery')?.value === 'retiro';
    if (zone) {
        zone.required = !pickup && details.shipping === null;
        zone.disabled = pickup;
        zone.closest('label').style.display = pickup ? 'none' : '';
    }
    quote.innerHTML = `<span>REMERA PERSONALIZADA</span><strong>${formatCustomOrderPrice(details.productPrice)}</strong><small>${details.printLabel} · personalizado incluido (+${formatCustomOrderPrice(details.extra)})</small><div><span>${details.deliveryLabel}</span><b>${details.shipping === null ? 'Elegí tu zona' : details.shipping ? formatCustomOrderPrice(details.shipping) : 'GRATIS'}</b></div><div class="custom-order-total"><span>${details.shipping === null ? 'TOTAL SIN ENVÍO' : 'TOTAL'}</span><b>${formatCustomOrderPrice(details.total)}</b></div>`;
}

function openCustomOrderBuilder() {
    const modal = document.getElementById('customOrderModal');
    if (!modal) return;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('custom-order-open');
    updateCustomOrderQuote();
    document.getElementById('customOrderReference')?.focus();
}

function closeCustomOrderBuilder() {
    const modal = document.getElementById('customOrderModal');
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('custom-order-open');
}

async function submitCustomOrder(event) {
    event.preventDefault();
    const shownQuote=document.getElementById('customOrderQuote')?.dataset.quoteKey;
    if(!await FMDYearEnd.sync()){showNotification('No pudimos verificar las promociones vigentes. Intentá nuevamente.',4000);return;}
    updateCustomOrderQuote();
    const details = getCustomOrderDetails();
    if(shownQuote&&shownQuote!==JSON.stringify([details.productPrice,details.shipping,details.total])){showNotification('La promoción o el total cambió. Revisá el pedido actualizado antes de enviar.',4500);return;}
    if (details.shipping === null) {
        document.getElementById('customOrderZone')?.reportValidity();
        return;
    }
    const text = id => (document.getElementById(id)?.value || '').trim();
    const garmentLabel = details.garment === 'oversize' ? 'Remera oversize unisex' : 'Remera clásica';
    const method=document.getElementById('customOrderDelivery')?.value==='domicilio'?'domicilio':document.getElementById('customOrderDelivery')?.value==='retiro'?'taller':'retiro_andreani';
    const summary=formatWhatsappOrderSummary([{productName:text('customOrderBand')||'Diseño personalizado',publicGarmentLabel:garmentLabel,color:document.getElementById('customOrderColor')?.value,size:text('customOrderSize'),isDouble:details.printLabel==='Frente + dorso',printLabel:details.printLabel,customizationText:text('customOrderReference')}],[details.productPrice],{subtotal:details.productPrice,descuento:0,envio:details.shipping,total:details.total,shippingPending:false,promotion:{}},method,yearEndActive());
    const message='Hola! Quiero hacer este pedido:\n\n'+summary+'\n\n'+formatWhatsappCustomer({cp:text('customOrderCP')},method)+'\n\nQuiero confirmar el pedido y coordinar el pago';
    closeCustomOrderBuilder();
    openWhatsapp(message, 'custom_order_builder');
}

window.openCustomOrderBuilder = openCustomOrderBuilder;
window.closeCustomOrderBuilder = closeCustomOrderBuilder;
window.submitCustomOrder = submitCustomOrder;
window.updateCustomOrderQuote = updateCustomOrderQuote;

const BASE_URL = window.location.origin + window.location.pathname;
const DORSO_CATEGORIES = new Set(['Album','Tour','Musician','Dave Mustaine','Metallica','Iron Maiden','Avenged Sevenfold']);

let selectedDorsoChips = new Set();
let selectedBacks = new Set();
let dorsoAutocompletePool = [];

const MGX_SHOWCASE_TABS = [
    { key: 'todo', label: 'Todo Megadeth' },
    { key: 'nuevos', label: 'Nuevos' },
    { key: 'tour', label: 'Tour 2026' },
    { key: 'albumes', label: 'Albumes' },
    { key: 'musicos', label: 'Musicos' },
    { key: 'dorsos', label: 'Dorsos' }
];

const mgxState = {
    tab: 'todo',
    prenda: 'all',
    estampa: 'all'
};

function toggleChip(el){
    try{
        const val = el.dataset.val;
        if(!val) return;
        if(selectedDorsoChips.has(val)){
            selectedDorsoChips.delete(val);
            el.classList.remove('active');
        } else {
            selectedDorsoChips.add(val);
            el.classList.add('active');
        }
        selectedPrintMode = 'double';
        updateDobleWaLink();
        updateModalOrderSummary();
    }catch(e){console.warn(e)}
}

function buildDobleMessage(){
    const base = currentProduct
        ? `Hola FMD, quiero consultar por frente y dorso de: ${currentCatalogDesign?.publicName || currentProduct.name}`
        : 'Hola FMD, quiero consultar por una opción con frente y dorso';

    const images = currentProduct ? getModalImages() : [];
    const variant = images?.[currentSlide]?.name ? `\nVariante: ${images[currentSlide].name}` : '';
    const selectedBackVariant = selectedCatalogBackRef
        ? `\nDorso elegido: ${selectedCatalogBackRef.label}`
        : (selectedBackIndex >= 0 && currentProduct?.variants?.[selectedBackIndex])
        ? `\nDorso elegido: ${currentProduct.variants[selectedBackIndex].name}`
        : '';

    const chips = selectedDorsoChips.size
        ? `\nDorso (ideas): ${Array.from(selectedDorsoChips).join(' + ')}`
        : '';

    const backs = selectedBacks.size
        ? `\nEjemplos elegidos: ${Array.from(selectedBacks).join(' | ')}`
        : '';

    const input = (document.getElementById('dorsoCustomInput')?.value || '').trim();
    const custom = input ? `\nDetalle personalizado: ${input}` : '';

    return `${base}${variant}${selectedBackVariant}${chips}${backs}${custom}\n\nTalle: ___  Color: ___  Código postal si necesito envío: ___`;
}

function updateDobleWaLink(){
    const btn = document.getElementById('btnDobleAction');
    if(!btn) return;
    const text = buildDobleMessage();
    
    // Reemplazar el href con un onclick que use la función centralizada
    btn.onclick = (e) => {
        e.preventDefault();
        openWhatsapp(text);
    };
    
    btn.href = '#'; // Placeholder para accesibilidad
    
    // Actualizar precio según si hay dorso seleccionado
    updateModalPrices();
}

function renderBackExamples(){
    const row = document.getElementById('backsRow');
    if(!row) return;
    const list = (currentProduct && currentProduct.backs && currentProduct.backs.length) ? currentProduct.backs : [];
    if(!list || !list.length){ row.innerHTML = ''; return; }
    row.innerHTML = list.slice(0,6).map((p, i)=>{
        const src = p.img || p;
        let name = p.name || src.split('/').pop();
        name = name.replace(/[-_]/g,' ').replace(/\.(?:jpe?g|png|jfif)(?:\.webp)?$|\.webp$/i,'');
        return `<img src="${src}" class="thumb-dorso" data-name="${name}" data-src="${src}" alt="dorso-${i}">`;
    }).join('');
    row.querySelectorAll('.thumb-dorso').forEach(el=>{
        el.onclick = function(){
            const name = this.dataset.name || this.dataset.src;
            if(selectedBacks.has(name)){
                selectedBacks.delete(name);
                this.classList.remove('selected');
            } else {
                selectedBacks.add(name);
                this.classList.add('selected');
            }
            selectedPrintMode = 'double';
            updateDobleWaLink();
        };
    });
}

// === SELECTOR DE DORSO PARA DOBLE ESTAMPA ===

// Detectar variantes de dorso en el producto actual
function getDorsoVariants(product) {
    if (currentCatalogDesign) return currentCatalogDesign.backOptions || [];
    if (!product || !product.variants) return [];
    return product.variants
        .map((v, index) => ({ ...v, index }))
    .filter(v => isBackVariant(v));
}

function getCatalogDesignBackChoices() {
    if (!currentCatalogDesign) return [];
    const specific = (currentCatalogDesign.backOptions || []).map(ref => ({ ...ref, backType: 'Recomendado' }));
    if (CATALOG_DESIGNS_WITH_REQUIRED_BACK.has(currentCatalogDesign.designId)) return specific;
    const isMaidenTourWithoutSpecificBack = !specific.length
        && normalizeText(currentCatalogDesign.band) === 'iron maiden'
        && (currentCatalogDesign.sourceProductIds || []).some(productId => {
            const product = db.find(item => Number(item.id) === Number(productId));
            const campaignText = normalizeText([
                product?.name,
                ...(product?.campaigns || []),
                ...(product?.collections || []),
                ...(product?.tags || [])
            ].filter(Boolean).join(' '));
            return campaignText.includes('run for your lives')
                || campaignText.includes('world tour 2026')
                || campaignText.includes('tour 2026');
        });
    const specificImages = new Set(specific.map(ref => ref.image));
    const backBands = new Set([normalizeText(currentCatalogDesign.band)]);
    if (backBands.has('ricardo iorio') || backBands.has('almafuerte')) {
        backBands.add('ricardo iorio');backBands.add('almafuerte');
    }
    const historical = catalogHistoricalBacks
        .filter(ref => backBands.has(normalizeText(ref.band)))
        .filter(ref => !specificImages.has(ref.image))
        .map(ref => ({
            ...ref,
            backType: ref.featuredBack
                ? 'Conmemorativo'
                : isMaidenTourWithoutSpecificBack && ref.tourRecommendation
                    ? 'Recomendado'
                    : 'Archivo'
        }));
    const choices = [...specific, ...historical];
    const defaultBackLabel = currentCatalogDesign.front?.autoSelectBack;
    const defaultBackIndex = choices.findIndex(ref => (
        normalizeText(ref.selectionLabel || ref.label) === normalizeText(defaultBackLabel)
    ));
    if (defaultBackIndex > 0) {
        const [defaultBack] = choices.splice(defaultBackIndex, 1);
        choices.unshift({ ...defaultBack, backType: 'Recomendado' });
    }
    return choices.map(ref => {
        const preview = selectedModalGarment === 'sin_mangas'
            ? ref.stylePreviews?.find(item => item.garmentStyle === 'sin_mangas')
            : null;
        return preview ? { ...ref, image: normalizeBandLandingAssetPath(preview.img) } : ref;
    });
}

function previewCatalogDesignBack(productId, variantIndex) {
    const choice = getCatalogDesignBackChoices().find(ref => (
        Number(ref.productId) === Number(productId) && Number(ref.variantIndex) === Number(variantIndex)
    ));
    if (!choice?.image) return;
    openZoom(choice.image, `Dorso: ${choice.label || 'opción elegida'}`);
}

window.previewCatalogDesignBack = previewCatalogDesignBack;

// Opt-in typography option, reusable through product.typographicBack.enabled.
function typographicBackEnabled() {
    return Boolean(currentCatalogDesign?.sourceProductIds?.some(id => db.find(p => p.id === id)?.typographicBack?.enabled));
}
function escapeTypographicText(value) {
    return String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function selectTypographicBack() {
    if (!typographicBackEnabled()) return;
    selectedTypographicBack = selectedTypographicBack || {text:'', emphasis:''};
    selectedCatalogBackRef = null;
    selectedCatalogBackDeferred = true;
    selectedBackIndex = -1;
    selectedPrintMode = 'double';
    selectedDorsoChips.clear();
    const legacy = document.getElementById('dorsoCustomInput'); if (legacy) legacy.value = '';
    renderDorsoSelector();updateModalPrices();updateDobleWaLink();
    document.getElementById('typographicBackText')?.focus();
}
function updateTypographicBackText(field, value) {
    if (!selectedTypographicBack || !['text','emphasis'].includes(field)) return;
    selectedTypographicBack[field] = value;
    clearSelectionError('dorsoVariantsSection');
    updateModalOrderSummary();
}
function renderTypographicBackOption() {
    if (!typographicBackEnabled()) return '';
    const selected = Boolean(selectedTypographicBack);
    return `<div class="typographic-back-option">
        <button type="button" class="catalog-design-dorso-help" data-typographic-back aria-pressed="${selected}" onclick="selectTypographicBack()">Personalizá tu frase</button>
        ${selected ? `<label for="typographicBackText">Tu frase, estrofa o título<textarea id="typographicBackText" rows="4" maxlength="2000" oninput="updateTypographicBackText('text',this.value)" placeholder="Escribí el texto que querés en el dorso">${escapeTypographicText(selectedTypographicBack.text)}</textarea></label>
        <label for="typographicBackEmphasis">Palabras para destacar (opcional)<input id="typographicBackEmphasis" type="text" maxlength="200" value="${escapeTypographicText(selectedTypographicBack.emphasis)}" oninput="updateTypographicBackText('emphasis',this.value)"></label>
        <p>Mismo precio de doble estampa. FMD realizará la composición tipográfica y te enviará el diseño para tu aprobación antes de producir.</p>` : ''}
    </div>`;
}
function typographicBackOrderLines(back) {
    return back?.text ? ['Frase para el dorso: '+back.text, ...(back.emphasis ? ['Palabras para destacar: '+back.emphasis] : []), 'Composición tipográfica FMD: diseño a aprobar antes de producir.'] : [];
}

function selectCatalogDesignBack(productId, variantIndex) {
    const choice = getCatalogDesignBackChoices().find(ref => (
        Number(ref.productId) === Number(productId) && Number(ref.variantIndex) === Number(variantIndex)
    ));
    if (!choice) return;
    const isSame = selectedCatalogBackRef
        && Number(selectedCatalogBackRef.productId) === Number(choice.productId)
        && Number(selectedCatalogBackRef.variantIndex) === Number(choice.variantIndex);
    selectedCatalogBackRef = isSame ? null : choice;
    if (BAND_LANDING_BAND === 'Slayer') trackCatalogEvent('back_select', { ...getModalAnalyticsContext(), back_code: selectedCatalogBackRef ? `${productId}:${variantIndex}` : 'none' });
    selectedTypographicBack = null;
    selectedCatalogBackDeferred = false;
    selectedBackIndex = -1;
    if (selectedCatalogBackRef) selectedPrintMode = 'double';
    if (selectedCatalogBackRef && currentCatalogDesign.designId === 'megadeth-hangar-18-outbreak-vaccination') {
        selectCatalogDesignPreviewForGarment(selectedModalGarment);
    }
    clearSelectionError('dorsoVariantsSection');
    renderDorsoSelector();
    updateModalPrices();
    updateDobleWaLink();
}

window.selectCatalogDesignBack = selectCatalogDesignBack;

function deferCatalogDesignBack() {
    if (!currentCatalogDesign) return;
    selectedTypographicBack = null;
    selectedCatalogBackRef = null;
    selectedCatalogBackDeferred = true;
    selectedBackIndex = -1;
    selectedPrintMode = 'double';
    clearSelectionError('dorsoVariantsSection');
    renderDorsoSelector();
    updateModalPrices();
    updateDobleWaLink();
}

window.deferCatalogDesignBack = deferCatalogDesignBack;

function consultCatalogBackChoice() {
    if (!currentCatalogDesign) return;
    const front = selectedCatalogFrontRef?.selectionLabel || selectedCatalogFrontRef?.label || currentCatalogDesign.publicName;
    const message = [
        'Hola FMD! Quiero elegir otro dorso para este diseño:',
        '',
        `Diseño: ${currentCatalogDesign.publicName}`,
        `Frente: ${front.replace(/^Frente\s+/i, '')}`,
        'Quiero pedirlo con frente y dorso, pero busco una opción diferente de las que aparecen en el catálogo.',
        '',
        '¿Qué otros dorsos pueden ofrecerme?'
    ].filter(Boolean).join('\n');
    openWhatsapp(message, 'modal_consultar_dorso');
}

window.consultCatalogBackChoice = consultCatalogBackChoice;

// Renderizar selector de dorso con variantes disponibles
function renderDorsoSelector() {
    const variantsSection = document.getElementById('dorsoVariantsSection');
    const variantsGrid = document.getElementById('dorsoVariantsGrid');
    const customSection = document.getElementById('dorsoCustomSection');
    const summarySection = document.getElementById('dorsoSelectionSummary');
    
    if (!variantsSection || !variantsGrid || !currentProduct) return;
    
    if (currentCatalogDesign) {
        const choices = getCatalogDesignBackChoices();
        const isEddieGaucho = currentCatalogDesign.designId === 'cd-iron-maiden-eddie-gaucho-argentino--p7040';
        const collapseHistoricalBacks = normalizeText(currentCatalogDesign.band) === 'iron maiden' || Boolean(document.getElementById('modalPurchaseFlow'));
        const compactSuggestions = Boolean(currentProduct.carouselPreviewOnly || document.getElementById('modalPurchaseFlow'));
        const recommended = choices.filter(ref => ref.backType === 'Recomendado');
        const commemorative = choices.filter(ref => ref.backType === 'Conmemorativo');
        const hasTourRecommendation = recommended.some(ref => ref.tourRecommendation);
        const historical = choices
            .filter(ref => ref.backType === 'Archivo' || (compactSuggestions && ref.backType === 'Conmemorativo'))
            .sort((a, b) => {
                const genericScore = ref => /(?:dorso_logo_rojo|iron_maiden_dorso\.jpg)(?:\.webp)?$/i.test(ref.image || '') ? 0 : 1;
                return genericScore(a) - genericScore(b);
            });
        const renderChoice = ref => {
            const selected = selectedCatalogBackRef
                && Number(selectedCatalogBackRef.productId) === Number(ref.productId)
                && Number(selectedCatalogBackRef.variantIndex) === Number(ref.variantIndex);
            const backProduct = db.find(product => Number(product.id) === Number(ref.productId));
            const orderCode = cart.generateCode(ref.productId, ref.variantIndex);
            const orderVariantNumber = getOrderCodeVariantIndex(backProduct, ref.variantIndex) + 1;
            const searchText = normalizeText([
                ref.label,
                ref.band,
                ref.productId,
                `${ref.productId}.v${orderVariantNumber}`,
                orderCode
            ].join(' '));
            return `<div class="catalog-design-dorso-choice" data-dorso-search="${searchText}" data-dorso-product-id="${ref.productId}" data-dorso-variant-index="${ref.variantIndex}">
                <button type="button" class="dorso-variant-item catalog-design-dorso${selected ? ' selected' : ''}"
                        aria-pressed="${selected ? 'true' : 'false'}"
                        onclick="selectCatalogDesignBack(${ref.productId}, ${ref.variantIndex})">
                    <span class="catalog-design-dorso-state">${selected ? 'DORSO ELEGIDO' : 'ELEGIR ESTE DORSO'}</span>
                    <img src="${ref.image}" alt="${ref.label}" loading="lazy" decoding="async">
                    <span><strong>${ref.label}</strong><small>${ref.backType === 'Conmemorativo' ? 'Dorso conmemorativo' : ref.backType === 'Recomendado' ? 'Dorso recomendado' : 'Opci&oacute;n de dorso'}</small></span>
                </button>
                <button type="button" class="catalog-design-dorso-preview" onclick="previewCatalogDesignBack(${ref.productId}, ${ref.variantIndex})" aria-label="Abrir ${ref.label} en grande">VER DORSO GRANDE</button>
            </div>`;
        };
        variantsSection.style.display = choices.length ? 'block' : 'none';
        customSection.style.display = choices.length ? 'none' : 'block';
        variantsGrid.classList.add('catalog-design-dorso-grid');
        variantsGrid.innerHTML = `
            <div class="catalog-design-dorso-heading"><b>${compactSuggestions ? 'DORSOS PARA ESTE DISE&Ntilde;O' : '2. ELEG&Iacute; EL DORSO'}</b><span>Tocá el dorso para elegirlo. Todas las estampas se pueden pedir con o sin mangas, independientemente de la imagen.</span></div>
            <label class="catalog-design-dorso-search"><span>BUSCAR DORSO</span><input type="search" placeholder="Buscar dorso por nombre" oninput="filterCatalogDesignBacks(this.value)" autocomplete="off"></label>
            ${recommended.length ? `<div class="catalog-design-dorso-recommended"><p><b>${isEddieGaucho || hasTourRecommendation ? 'DORSO RECOMENDADO' : 'RECOMENDADOS PARA ESTE DISE&Ntilde;O'}</b><span>${isEddieGaucho ? 'La opci&oacute;n Buenos Aires 2026 completa este dise&ntilde;o.' : hasTourRecommendation ? 'Opciones pensadas para completar los dise&ntilde;os del tour.' : 'Opciones creadas para combinar con este frente.'}</span></p><div>${recommended.map(renderChoice).join('')}</div></div>` : ''}
            ${renderTypographicBackOption()}
            ${commemorative.length && !compactSuggestions ? `<div class="catalog-design-dorso-recommended catalog-design-dorso-commemorative"><p><b>DORSOS CONMEMORATIVOS · ARGENTINA 2026</b><span>Combinables con este frente.</span></p><div>${commemorative.map(renderChoice).join('')}</div></div>` : ''}
            ${historical.length ? (collapseHistoricalBacks
                ? `<details class="catalog-design-dorso-all"><summary>${recommended.length ? `VER OTROS DORSOS DE ${currentCatalogDesign.band.toUpperCase()}` : `VER DORSOS DISPONIBLES DE ${currentCatalogDesign.band.toUpperCase()}`} <span>${historical.length}</span></summary><div>${historical.map(renderChoice).join('')}</div></details>`
                : `<div class="catalog-design-dorso-all"><p><b>${recommended.length ? `TODOS LOS DEM&Aacute;S DORSOS DE ${currentCatalogDesign.band.toUpperCase()}` : `DORSOS DISPONIBLES DE ${currentCatalogDesign.band.toUpperCase()}`}</b></p><div>${historical.map(renderChoice).join('')}</div></div>`
            ) : ''}
            <button type="button" class="catalog-design-dorso-help catalog-design-dorso-whatsapp" onclick="consultCatalogBackChoice()">ELEGIR OTRO DORSO POR WHATSAPP</button>
            ${document.getElementById('modalPurchaseFlow') ? '<button type="button" class="purchase-flow-defer" onclick="deferCatalogDesignBack()">Prefiero definir el dorso por WhatsApp</button>' : ''}
        `;
        if (summarySection) {
            const summaryText = document.getElementById('dorsoSelectionText');
            summarySection.style.display = selectedCatalogBackRef || selectedCatalogBackDeferred ? 'block' : 'none';
            if (summaryText) summaryText.textContent = selectedTypographicBack ? 'Tu frase · Aprobación antes de producir' : selectedCatalogBackRef?.label || (selectedCatalogBackDeferred ? 'A definir por WhatsApp' : '');
        }
        return;
    }

    variantsGrid.classList.remove('catalog-design-dorso-grid');
    const dorsoVariants = getDorsoVariants(currentProduct);
    
    if (dorsoVariants.length > 0) {
        // Hay variantes de dorso disponibles
        variantsSection.style.display = 'block';
        customSection.style.display = 'none'; // Ocultar opciones de personalización
        hideDorsoAutocomplete();
        
        variantsGrid.innerHTML = dorsoVariants.map(v => `
            <div class="legacy-dorso-choice">
                <button type="button" class="dorso-variant-item" data-index="${v.index}" onclick="selectDorsoVariant(${v.index})">
                    <img src="${v.img}" alt="${v.name}">
                    <span>${v.name.replace('Dorso ', '').replace(' Dorso', '')}</span>
                </button>
                <button type="button" class="catalog-design-dorso-preview" onclick="previewDorsoVariant(${v.index})" aria-label="Ver ${v.name} en grande">VER GRANDE</button>
            </div>
        `).join('');
    } else {
        // No hay variantes de dorso, mostrar opciones de personalización
        variantsSection.style.display = 'none';
        customSection.style.display = 'block';
    }
    
    // Resetear resumen
    if (summarySection) summarySection.style.display = 'none';
}

function previewDorsoVariant(index) {
    const variant = currentProduct?.variants?.[index];
    if (!variant?.img) return;
    openZoom(variant.img, `Dorso: ${variant.name || 'opción elegida'}`);
}

window.previewDorsoVariant = previewDorsoVariant;

function filterCatalogDesignBacks(query = '') {
    const term = normalizeText(query);
    const codeData = parseProductCode(query);
    document.querySelectorAll('#dorsoVariantsGrid [data-dorso-search]').forEach(choice => {
        const product = db.find(item => Number(item.id) === Number(choice.dataset.dorsoProductId));
        const codeMatches = codeData
            && Number(choice.dataset.dorsoProductId) === Number(codeData.id)
            && Number(choice.dataset.dorsoVariantIndex) === getRawVariantIndexFromOrderCode(product, codeData.variantIndex);
        choice.hidden = Boolean(term) && !choice.dataset.dorsoSearch.includes(term) && !codeMatches;
    });
    document.querySelectorAll('#dorsoVariantsGrid details.catalog-design-dorso-all').forEach(group => {
        const hasMatch = [...group.querySelectorAll('[data-dorso-search]')].some(choice => !choice.hidden);
        if (term && hasMatch) group.open = true;
    });
}

window.filterCatalogDesignBacks = filterCatalogDesignBacks;

// Seleccionar una variante de dorso
function selectDorsoVariant(index) {
    const variantsGrid = document.getElementById('dorsoVariantsGrid');
    const summarySection = document.getElementById('dorsoSelectionSummary');
    const summaryText = document.getElementById('dorsoSelectionText');
    
    if (!variantsGrid || !currentProduct || !currentProduct.variants) return;
    
    // Actualizar variable global
    if (selectedBackIndex === index) {
        // Si ya estaba seleccionado, deseleccionar
        selectedBackIndex = -1;
    } else {
        selectedBackIndex = index;
        selectedPrintMode = 'double';
    }
    
    // Actualizar UI - marcar el seleccionado
    variantsGrid.querySelectorAll('.dorso-variant-item').forEach(item => {
        const itemIndex = parseInt(item.dataset.index);
        if (itemIndex === selectedBackIndex) {
            item.style.borderColor = '#39ff14';
            item.style.boxShadow = '0 0 10px rgba(57,255,20,0.3)';
        } else {
            item.style.borderColor = '#333';
            item.style.boxShadow = 'none';
        }
    });
    
    // Actualizar resumen
    if (summarySection && summaryText) {
        if (selectedBackIndex >= 0 && currentProduct.variants[selectedBackIndex]) {
            const variant = currentProduct.variants[selectedBackIndex];
            summaryText.textContent = variant.name;
            summarySection.style.display = 'block';
        } else {
            summarySection.style.display = 'none';
        }
    }
    
    // Actualizar precio (simple si no hay dorso, doble si hay)
    updateModalPrices();
    updateDobleWaLink();
}

function hideDorsoAutocomplete() {
    const box = document.getElementById('dorsoAutocomplete');
    const list = document.getElementById('dorsoAutocompleteList');
    if (list) list.innerHTML = '';
    if (box) box.style.display = 'none';
}

function buildDorsoAutocompletePool() {
    if (!Array.isArray(db) || !db.length) {
        dorsoAutocompletePool = [];
        return;
    }

    const unique = new Map();
    const pushSuggestion = (rawValue) => {
        const value = String(rawValue || '').trim();
        if (!value || value.length < 3) return;
        const key = normalizeText(value);
        if (!key || unique.has(key)) return;
        unique.set(key, value);
    };

    db.forEach(product => {
        if (!product) return;

        if (DORSO_CATEGORIES.has(product.category) || normalizeText(product.category) === 'dorsales') {
            pushSuggestion(product.name);
        }

        if (Array.isArray(product.variants)) {
            product.variants.forEach(variant => {
                const variantName = String(variant?.name || '').trim();
                const looksLikeBack = isBackVariant(variant) || /dorso|espalda|back|tour|tracklist|logo/i.test(variantName);
                if (looksLikeBack) pushSuggestion(variantName);
            });
        }

        if (Array.isArray(product.backs)) {
            product.backs.forEach(back => {
                if (typeof back === 'string') return;
                pushSuggestion(back?.name);
            });
        }
    });

    dorsoAutocompletePool = Array.from(unique.values()).slice(0, 220);
}

function getDorsoAutocompleteSuggestions(query, limit = 7) {
    if (!Array.isArray(dorsoAutocompletePool) || !dorsoAutocompletePool.length) return [];
    const normalizedQuery = normalizeText(query);

    if (!normalizedQuery) {
        return dorsoAutocompletePool.slice(0, limit);
    }

    const startsWith = [];
    const includes = [];
    dorsoAutocompletePool.forEach(item => {
        const normalizedItem = normalizeText(item);
        if (normalizedItem.startsWith(normalizedQuery)) {
            startsWith.push(item);
        } else if (normalizedItem.includes(normalizedQuery)) {
            includes.push(item);
        }
    });

    return [...startsWith, ...includes].slice(0, limit);
}

function applyDorsoSuggestion(value) {
    const input = document.getElementById('dorsoCustomInput');
    if (!input) return;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    hideDorsoAutocomplete();
}

function renderDorsoAutocomplete(query = '') {
    const customSection = document.getElementById('dorsoCustomSection');
    const box = document.getElementById('dorsoAutocomplete');
    const list = document.getElementById('dorsoAutocompleteList');
    if (!customSection || !box || !list) return;

    const customHidden = window.getComputedStyle(customSection).display === 'none';
    if (customHidden) {
        hideDorsoAutocomplete();
        return;
    }

    const suggestions = getDorsoAutocompleteSuggestions(query, 7);
    if (!suggestions.length) {
        hideDorsoAutocomplete();
        return;
    }

    list.innerHTML = suggestions.map(item =>
        `<button type="button" class="chip" data-suggestion="${item.replace(/"/g, '&quot;')}" style="border:1px solid #333;background:#111;color:#d7d7d7;">${item}</button>`
    ).join('');

    list.querySelectorAll('[data-suggestion]').forEach(btn => {
        btn.addEventListener('pointerdown', (event) => {
            event.preventDefault();
            applyDorsoSuggestion(btn.dataset.suggestion || '');
        });
    });

    box.style.display = 'block';
}

// === ELEMENTOS DOM ===
const productsGrid = document.getElementById('productsGrid');
const categoryNav = document.getElementById('categoryNav');
const modal = document.getElementById('modal');
const carousel = document.getElementById('carousel');
const carouselDots = document.getElementById('carouselDots');
const modalZoomInBtn = document.getElementById('modalZoomIn');
const modalZoomOutBtn = document.getElementById('modalZoomOut');
const modalZoomResetBtn = document.getElementById('carouselReset');
const fullZoomInBtn = document.getElementById('zoomIn');
const fullZoomOutBtn = document.getElementById('zoomOut');
const fullZoomResetBtn = document.getElementById('zoomReset');
const searchInput = document.getElementById('searchInput');
const searchClear = document.getElementById('searchClear');
const zoomOverlay = document.getElementById('zoomOverlay');
const zoomImg = document.getElementById('zoomImg');
const viewGridBtn = document.getElementById('viewGrid');
const viewGalleryBtn = document.getElementById('viewGallery');

let currentProduct = null;
let currentSlide = 0;
let currentModalImages = [];
let currentModalSourceIndexes = [];
let currentModalSourceRefs = [];
let currentAlbumGarmentFilter = 'all';
let scrollPosition = 0;
let cartReturnScrollPosition = null;
let cartEditSession = null;
let modalReturnElement = null;
let modalReturnDesignId = '';
let isScrolling = false;
let carouselScrollTimer;
let carouselTouchActive = false;
let scrollTimeout;
let currentView = 'grid';
let currentCategory = BAND_LANDING_BAND || null;
let currentUniverse = null;
let currentGarmentFilter = null;
let currentSearch = '';
const MODAL_ZOOM_MIN = 1;
const MODAL_ZOOM_MAX = 3;
const MODAL_ZOOM_STEP = 0.25;
const FULL_ZOOM_MIN = 1;
const FULL_ZOOM_MAX = 4;
const FULL_ZOOM_STEP = 0.25;
let modalImageZoom = {
    scale: 1,
    x: 0,
    y: 0,
    isDragging: false,
    isPinching: false,
    lastX: 0,
    lastY: 0,
    dragMoved: false,
    pointerId: null,
    pinchStartDistance: 0,
    pinchStartScale: 1,
    pinchLastCenterX: 0,
    pinchLastCenterY: 0
};

function removeModalPurchaseFlow() {
    const flow = document.getElementById('modalPurchaseFlow');
    document.getElementById('conversionDock')?.querySelector('#btnBuyNow') && document.querySelector('.modal-actions-primary')?.prepend(document.getElementById('btnBuyNow'));
    document.getElementById('conversionDock')?.remove();
    if (!flow) return;
    // Return the existing controls before mounting another product. Never clone inputs.
    flow.querySelectorAll('.purchase-flow-panel').forEach(panel => {
        [...panel.children].filter(node => !node.hasAttribute('data-flow-only')).forEach(node => flow.before(node));
    });
    flow.remove();
    modal.classList.remove('guided-purchase-modal');
}

function getSlayerPurchaseContext() {
    if (BAND_LANDING_BAND !== 'Slayer') return {};
    const flow = document.getElementById('modalPurchaseFlow');
    return {
        purchase_route: flow?.dataset.purchaseRoute || 'custom',
        entry_source: flow?.dataset.entrySource || 'catalog',
        collection: ({slayer_originals:'originals-only',slayer_threeD:'3d-fmd',slayer_anniversary:'reign-in-blood',argentina_2026:'argentina-2026'})[flow?.dataset.entrySource] || bandLandingCollection || undefined,
        back_code: selectedCatalogBackRef ? `${selectedCatalogBackRef.productId}:${selectedCatalogBackRef.variantIndex}` : undefined
    };
}

function trackSlayerPurchaseStep() {
    if (BAND_LANDING_BAND !== 'Slayer') return;
    const flow = document.getElementById('modalPurchaseFlow');
    if (!flow?.dataset.entrySource) return;
    const key = `${flow.dataset.purchaseRoute}:${flow.dataset.step}`;
    if (flow.dataset.lastTrackedStep === key) return;
    flow.dataset.lastTrackedStep = key;
    trackCatalogEvent('purchase_step_view', {
        ...getModalAnalyticsContext(),
        step_name: ['garment', 'color_size', 'print_back', 'review'][Number(flow.dataset.step) - 1]
    });
}

function enableSlayerCombinationPurchase() {
    if (BAND_LANDING_BAND !== 'Slayer' || selectedPrintMode !== 'double' || !selectedCatalogBackRef) return;
    const flow = document.getElementById('modalPurchaseFlow');
    if (!flow) return;
    flow.dataset.combination = 'true';
    flow.dataset.purchaseRoute = 'combination';
    flow.dataset.quickPurchase = 'true';
    flow.dataset.editBack = 'false';
    flow.dataset.step = '4';
    flow.dataset.proposedBackProduct = String(selectedCatalogBackRef.productId);
    flow.dataset.proposedBackVariant = String(selectedCatalogBackRef.variantIndex);
    const preset = flow.querySelector('.purchase-flow-preset');
    preset.innerHTML = '<p></p><button type="button" data-quick-back>Cambiar dorso</button><button type="button" data-quick-simple>Pedir solo frente</button>';
    preset.querySelector('[data-quick-back]').addEventListener('click', () => {
        selectPrintMode('double');
        if (!selectedCatalogBackRef) {
            selectCatalogDesignBack(Number(flow.dataset.proposedBackProduct), Number(flow.dataset.proposedBackVariant));
        }
        setModalPurchaseStep(3);
    });
    preset.querySelector('[data-quick-simple]').addEventListener('click', () => {
        flow.dataset.editBack = 'false';
        flow.dataset.combination = 'false';
        flow.dataset.purchaseRoute = 'custom';
        selectPrintMode('simple');
        trackCatalogEvent('combination_customize', getModalAnalyticsContext());
    });
    flow.querySelector('h3').after(preset);
    updateModalInfo();
    trackSlayerPurchaseStep();
}

function getModalPurchaseProblem(throughStep) {
    if (!getAvailableModalGarmentTypes().includes(getSelectedModalGarmentType())) {
        return { step: 1, group: 'modalGarmentGroup', message: 'Elegí qué prenda querés.' };
    }
    if (throughStep >= 2) {
        if (!selectedColor) return { step: 2, group: 'colorGroup', message: 'Elegí el color de la prenda para continuar.' };
        if (!selectedSize) return { step: 2, group: 'sizeGroup', message: 'Elegí el talle para continuar. Podés consultar la tabla de medidas.' };
    }
    if (throughStep >= 3 && selectedTypographicBack && !selectedTypographicBack.text.trim()) return {step:3,group:'dorsoVariantsSection',message:'Escribí la frase que querés en el dorso.'};
    if (throughStep >= 3 && selectedPrintMode === 'double' && !usesBandLandingShownComposition()
        && getCatalogDesignBackChoices().length && !selectedCatalogBackRef && !selectedCatalogBackDeferred && !selectedDorsoChips.size) {
        return { step: 3, group: 'dorsoVariantsSection', message: 'Elegí un dorso o marcá que preferís definirlo por WhatsApp.' };
    }
    return null;
}

function setModalPurchaseStep(step, focus = true) {
    const flow = document.getElementById('modalPurchaseFlow');
    if (!flow) return;
    if (flow.dataset.compact === 'true') {
        const problem = step > 1 ? getModalPurchaseProblem(step - 1) : null;
        const error = flow.querySelector('.purchase-flow-error');
        error.textContent = problem?.message || ''; error.hidden = !problem; error.dataset.group = problem?.group || '';
        updateModalPurchaseFlow();
        if (focus) document.getElementById(problem?.group || (step === 3 ? 'printModeSelector' : 'modalGarmentGroup'))?.scrollIntoView({block:'nearest',behavior:'instant'});
        return;
    }
    if (BAND_LANDING_BAND === 'Slayer' && flow.dataset.quickPurchase === 'true') {
        if (step === 3) {
            flow.dataset.editBack = 'true';
            flow.dataset.combination = 'false';
            flow.dataset.purchaseRoute = 'custom';
            trackCatalogEvent('combination_customize', getModalAnalyticsContext());
        }
        updateModalPurchaseFlow();
        if (focus) {
            const target = flow.querySelector(`[data-step="${step}"]`);
            target?.scrollIntoView({ behavior: 'instant', block: 'nearest' });
        }
        return;
    }
    if (step === 3 && flow.dataset.combination === 'true') {
        flow.dataset.combination = 'false';
        flow.dataset.purchaseRoute = 'custom';
        trackCatalogEvent('combination_customize', getModalAnalyticsContext());
    }
    const problem = step > 1 ? getModalPurchaseProblem(step - 1) : null;
    const activeStep = problem?.step || Math.max(1, Math.min(step, 4));
    flow.dataset.step = String(activeStep);
    flow.querySelectorAll('.purchase-flow-panel').forEach(panel => {
        panel.hidden = Number(panel.dataset.step) !== activeStep;
    });
    const titles = ['Elegí la prenda', 'Elegí el color y el talle', 'Elegí la estampa', 'Revisá tu pedido'];
    const steps = flow.dataset.combination === 'true' ? [1, 2, 4] : [1, 2, 3, 4];
    flow.setAttribute('aria-label', `Configurá tu prenda en ${steps.length} pasos`);
    flow.querySelector('.purchase-flow-progress').textContent = `Paso ${steps.indexOf(activeStep) + 1} de ${steps.length}`;
    const title = flow.querySelector('h3');
    title.textContent = titles[activeStep - 1];
    flow.querySelector('[data-flow-action="back"]').hidden = activeStep === 1;
    flow.querySelector('[data-flow-action="next"]').hidden = activeStep === 4;
    const error = flow.querySelector('.purchase-flow-error');
    error.textContent = problem?.message || '';
    error.hidden = !problem;
    error.dataset.group = problem?.group || '';
    if (problem) {
        const target = [...(document.getElementById(problem.group)?.querySelectorAll('button, input') || [])]
            .find(node => node.offsetParent !== null);
        target?.focus({ preventScroll: true });
    } else if (focus) title.focus({ preventScroll: true });
    if (focus) flow.scrollIntoView({ behavior: 'instant', block: 'start' });
    updateModalPurchaseFlow();
    if (focus) {
        trackSlayerPurchaseStep();
        if (problem && BAND_LANDING_BAND === 'Slayer') {
            trackCatalogEvent('purchase_step_blocked', { ...getModalAnalyticsContext(), missing_choice: problem.group });
        }
    }
}

function updateModalPurchaseFlow() {
    const flow = document.getElementById('modalPurchaseFlow');
    if (!flow) return;
    const startPrice = flow.querySelector('.purchase-flow-start-price');
    if (startPrice) {
        const prices = selectedColor ? resolveModalPriceConfig() : getCommercialPrices({
            category: getActiveGarmentCategory(currentProduct), cut: selectedCut, age: selectedAge,
            garment: selectedModalGarment, color: 'blanco'
        });
        const double = selectedPrintMode === 'double';
        const extra = selectedColor ? 0 : getPersonalizationExtra(isPersonalizedSelection(currentProduct), double,
            1);
        startPrice.textContent = `${selectedColor ? 'Precio' : 'Desde'} $${(prices[double ? 'doble' : 'simple'] + extra).toLocaleString('es-AR')} · ${double ? 'Frente + dorso' : 'Solo frente'}`;
    }
    const shownComposition = selectedPrintMode === 'double' && usesBandLandingShownComposition();
    const preset = flow.querySelector('.purchase-flow-preset');
    if (preset) preset.hidden = flow.dataset.combination !== 'true' || flow.dataset.step === '4' || selectedPrintMode !== 'double' || !selectedCatalogBackRef;
    if (BAND_LANDING_BAND === 'Slayer' && flow.dataset.quickPurchase === 'true') {
        flow.setAttribute('aria-label', 'Elegí tu prenda, color y talle');
        flow.querySelector('.purchase-flow-progress').hidden = true;
        flow.querySelector('.purchase-flow-nav').hidden = true;
        flow.querySelector('.purchase-flow-edits').hidden = true;
        flow.querySelector('h3').textContent = 'Elegí tu prenda y talle';
        flow.querySelectorAll('.purchase-flow-panel').forEach(panel => {
            panel.hidden = panel.dataset.step === '3' && flow.dataset.editBack !== 'true';
        });
        preset.hidden = false;
        preset.querySelector('p').textContent = selectedPrintMode === 'double'
            ? 'Frente + dorso incluidos. Podés revisar ambos en el resumen de tu pedido.'
            : 'Solo frente seleccionado.';
        preset.querySelector('[data-quick-back]').textContent = selectedPrintMode === 'double' ? 'Cambiar dorso' : 'Agregar dorso';
        preset.querySelector('[data-quick-simple]').hidden = selectedPrintMode === 'simple';
    }
    if (flow.dataset.compact === 'true') {
        flow.setAttribute('aria-label', 'Elegí prenda, color, talle y estampa');
        flow.querySelector('h3').textContent = 'Elegí tu prenda';
        flow.querySelector('.purchase-flow-progress').hidden = true;
        flow.querySelector('.purchase-flow-nav').hidden = true;
        flow.querySelector('.purchase-flow-edits').hidden = true;
        flow.querySelectorAll('.purchase-flow-panel').forEach(panel => { panel.hidden = false; });
        if (preset) preset.hidden = true;
        const dockPrice = document.getElementById('conversionDockPrice');
        if (dockPrice && startPrice) dockPrice.textContent = startPrice.textContent;
    }
    const composition = flow.querySelector('.purchase-flow-composition');
    composition.hidden = !shownComposition;
    composition.textContent = shownComposition ? 'El frente y el dorso son los que se muestran en la imagen de este diseño.' : '';
    const sizeLabel = document.querySelector('#sizeGroup .option-label');
    if (sizeLabel) sizeLabel.textContent = 'Talle:';
    const garmentLabel = document.querySelector('#modalGarmentGroup .option-label');
    if (garmentLabel) garmentLabel.textContent = 'Prenda:';
    const help = document.querySelector('#upsellDorso .dorso-help-box strong');
    if (help) help.textContent = 'Elegí el dorso';
    const error = flow.querySelector('.purchase-flow-error');
    if (!error.hidden) {
        const resolved = error.dataset.group === 'colorGroup' ? Boolean(selectedColor)
            : error.dataset.group === 'sizeGroup' ? Boolean(selectedSize)
            : error.dataset.group === 'dorsoVariantsSection'
                ? selectedPrintMode !== 'double' || Boolean(selectedCatalogBackRef) || selectedCatalogBackDeferred || usesBandLandingShownComposition()
                : getAvailableModalGarmentTypes().includes(getSelectedModalGarmentType());
        if (resolved) {
            error.textContent = '';
            error.hidden = true;
        }
    }
}

function setupModalPurchaseFlow() {
    if (!currentCatalogDesign) return;
    const garment = document.getElementById('modalGarmentGroup');
    const info = document.querySelector('.modal-product-info');
    if (!garment || !info) return;
    const flow = document.createElement('section');
    flow.id = 'modalPurchaseFlow';
    flow.className = 'purchase-flow';
    flow.setAttribute('aria-label', 'Configurá tu prenda en cuatro pasos');
    flow.innerHTML = '<p class="purchase-flow-progress" aria-live="polite"></p><h3 tabindex="-1"></h3><p class="purchase-flow-start-price" aria-live="polite" data-flow-only></p>';
    const controls = [
        ['modalGarmentGroup', 'modalRemeraVariantGroup'],
        ['colorGroup', 'sizeGroup'],
        ['printModeSelector', 'upsellDorso'],
        ['modalPrice', 'modalOrderSummary', 'modalOrderVisualPreview']
    ];
    garment.before(flow);
    controls.forEach((ids, index) => {
        const panel = document.createElement('div');
        panel.className = 'purchase-flow-panel';
        panel.dataset.step = String(index + 1);
        ids.forEach(id => {
            const node = document.getElementById(id);
            if (node) panel.appendChild(node);
        });
        flow.appendChild(panel);
    });
    const composition = document.createElement('p');
    composition.className = 'purchase-flow-composition';
    composition.setAttribute('data-flow-only', '');
    flow.querySelector('[data-step="3"]').appendChild(composition);
    if (BAND_LANDING_BAND === 'Slayer' || !isBandLandingMode()) {
        const preset = document.createElement('div');
        preset.className = 'purchase-flow-preset';
        preset.hidden = true;
        preset.innerHTML = '<p>Frente + dorso: la combinación que elegiste.</p><button type="button">Cambiar dorso o estampa</button>';
        preset.querySelector('button').addEventListener('click', () => setModalPurchaseStep(3));
        flow.appendChild(preset);
    }
    const review = flow.querySelector('[data-step="4"]');
    const edits = document.createElement('div');
    edits.className = 'purchase-flow-edits';
    edits.setAttribute('data-flow-only', '');
    ['Modificar prenda', 'Modificar color o talle', BAND_LANDING_BAND === 'Slayer' ? 'Cambiar dorso o estampa' : 'Modificar estampa'].forEach((label, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => setModalPurchaseStep(index + 1));
        edits.appendChild(button);
    });
    review.appendChild(edits);
    ['.modal-actions', '.modal-shipping-promo', '.modal-show-delivery-note', '#modalAdvancedPanel'].forEach(selector => {
        const node = info.querySelector(selector);
        if (node) review.appendChild(node);
    });
    const actions = review.querySelector('.modal-actions');
    if (actions) document.getElementById('modalOrderSummary').after(actions);
    const error = document.createElement('p');
    error.className = 'purchase-flow-error';
    error.setAttribute('role', 'alert');
    error.hidden = true;
    const nav = document.createElement('div');
    nav.className = 'purchase-flow-nav';
    nav.innerHTML = '<button type="button" data-flow-action="back">Volver</button><button type="button" data-flow-action="next">CONTINUAR</button>';
    nav.addEventListener('click', event => {
        const action = event.target.closest('[data-flow-action]')?.dataset.flowAction;
        if (action) {
            if (flow.dataset.combination === 'true' && (selectedPrintMode !== 'double' || !selectedCatalogBackRef)) {
                flow.dataset.combination = 'false';
                flow.dataset.purchaseRoute = 'custom';
            }
            const steps = flow.dataset.combination === 'true' ? [1, 2, 4] : [1, 2, 3, 4];
            setModalPurchaseStep(steps[steps.indexOf(Number(flow.dataset.step)) + (action === 'next' ? 1 : -1)]);
        }
    });
    const help = document.createElement('button');
    help.type = 'button';
    help.className = 'purchase-flow-help';
    help.textContent = '¿Tenés una duda? Consultanos';
    help.addEventListener('click', consultCurrentDesign);
    flow.querySelector('h3').after(error);
    flow.append(nav, help);
    document.querySelector('.product-options-tight')?.classList.add('is-hidden');
    document.querySelector('#colorGroup .option-label').textContent = 'Color de la prenda:';
    document.querySelector('#printModeSelector .print-mode-title').textContent = '¿Cómo querés la estampa?';
    modal.classList.add('guided-purchase-modal');
    flow.dataset.compact = 'true';
    const dock = document.createElement('div'); dock.id = 'conversionDock'; dock.className = 'conversion-dock';
    const dockTop = document.createElement('div'); dockTop.className = 'conversion-dock-top';
    const dockPrice = document.createElement('strong'); dockPrice.id = 'conversionDockPrice'; dockPrice.setAttribute('aria-live','polite');
    const guide = document.createElement('button'); guide.type='button'; guide.textContent='Ver medidas'; guide.onclick=openSizeGuideForCurrentGarment;
    dockTop.append(dockPrice,guide); dock.append(dockTop,document.getElementById('btnBuyNow'));
    modal.querySelector('.modal-body').parentElement.append(dock);
    setModalPurchaseStep(1, false);
    updatePrintModeUI();
    updateModalOrderSummary();
    info.scrollTop = 0;
    modal.querySelector('.modal-body').scrollTop = 0;
}

function configureCatalogConversionModalLayout(previewOnly = false) {
    removeModalPurchaseFlow();
    const garment = document.getElementById('modalGarmentGroup');
    const remeraVariant = document.getElementById('modalRemeraVariantGroup');
    const printMode = document.getElementById('printModeSelector');
    const doubleNote = document.getElementById('modalDoubleNote');
    const dorso = document.getElementById('upsellDorso');
    const productOptions = document.querySelector('.product-options-tight');
    const delivery = document.getElementById('modalDeliveryBox');
    const price = document.getElementById('modalPrice');
    const priceNote = document.querySelector('.modal-price-note');
    const shippingPromo = document.querySelector('.modal-shipping-promo');
    const showDeliveryNote = document.querySelector('.modal-show-delivery-note');
    const actions = document.querySelector('.modal-actions');
    const orderSummary = document.getElementById('modalOrderSummary');
    const advanced = document.getElementById('modalAdvancedPanel');
    const primaryAction = document.getElementById('btnBuyNow');
    const secondaryAction = document.getElementById('btnAddCart');
    const legacyHelpAction = document.getElementById('modalWaBtn');
    const dorsoHelp = dorso?.querySelector('.dorso-help-box');
    const dorsoLabel = dorso?.querySelector('.dorso-label-green');
    const colorGroup = document.getElementById('colorGroup');
    const sizeGroup = document.getElementById('sizeGroup');
    const cutGroup = document.getElementById('cutGroup');

    if (!garment || !remeraVariant || !printMode || !doubleNote || !dorso || !productOptions || !price || !actions || !colorGroup || !sizeGroup) return;
    const referenceNote = document.getElementById('modalPreviewReferenceNote');
    if (referenceNote) {
        referenceNote.classList.toggle('is-configuration-hint', previewOnly);
        if (previewOnly) garment.before(referenceNote);
        else document.querySelector('.carousel-container')?.appendChild(referenceNote);
    }
    // Restore the shared layout when leaving a product with a guided purchase flow.
    [sizeGroup, cutGroup, colorGroup].filter(Boolean).forEach(group => productOptions.appendChild(group));
    productOptions.classList.toggle('is-hidden', previewOnly);
    garment.after(remeraVariant);
    remeraVariant.after(printMode);
    printMode.after(doubleNote);
    doubleNote.after(productOptions);
    productOptions.after(dorso);
    dorso.after(price);
    if (delivery) delivery.remove();
    if (priceNote) price.after(priceNote);
    if (shippingPromo) (priceNote || price).after(shippingPromo);
    (shippingPromo || priceNote || price).after(orderSummary || actions);
    if (orderSummary) orderSummary.after(actions);
    if (showDeliveryNote && orderSummary) orderSummary.after(showDeliveryNote);
    if (showDeliveryNote) showDeliveryNote.after(actions);
    if (advanced?.querySelector('summary')) advanced.querySelector('summary').textContent = 'Detalles del producto';
    if (primaryAction) {
        primaryAction.textContent = cartEditSession ? 'GUARDAR CAMBIOS' : 'AGREGAR AL PEDIDO';
        primaryAction.onclick = addToOrderAndOpenCart;
    }
    if (secondaryAction) {
        secondaryAction.textContent = 'CONSULTAR ESTE DISEÑO';
        secondaryAction.onclick = consultCurrentDesign;
    }
    if (dorsoHelp) dorsoHelp.innerHTML = '<strong>ELEGÍ EL DORSO</strong><span>Seleccioná una opción para completar la prenda. También podés dejarlo a confirmar por WhatsApp.</span>';
    if (dorsoLabel) dorsoLabel.hidden = true;
    legacyHelpAction?.remove();
    dorso.style.display = 'none';
    garment.querySelector('.option-label').textContent = previewOnly ? '1. Prenda:' : 'Prenda:';
    colorGroup.querySelector('.option-label').textContent = previewOnly ? '2. Color de la prenda:' : 'Color:';
    printMode.querySelector('.print-mode-title').textContent = previewOnly ? '3. Estampa:' : 'Elegí el tipo de estampa:';
    sizeGroup.querySelector('.option-label').textContent = previewOnly ? '5. Talle:' : 'Talle:';
    if (previewOnly) {
        remeraVariant.after(colorGroup);
        colorGroup.after(printMode);
        printMode.after(dorso);
        dorso.after(sizeGroup);
        sizeGroup.after(price);
        if (dorsoHelp) dorsoHelp.querySelector('strong').textContent = '4. ELEGÍ EL DORSO';
    }
}

configureCatalogConversionModalLayout();
let fullImageZoom = {
    scale: 1,
    x: 0,
    y: 0,
    isDragging: false,
    isPinching: false,
    lastX: 0,
    lastY: 0,
    pointerId: null,
    pinchStartDistance: 0,
    pinchStartScale: 1
};

function setView(view) {
    currentView = view;
    if (view === 'gallery') {
        productsGrid.classList.add('gallery-view');
        viewGalleryBtn.classList.add('active');
        viewGridBtn.classList.remove('active');
    } else {
        productsGrid.classList.remove('gallery-view');
        viewGridBtn.classList.add('active');
        viewGalleryBtn.classList.remove('active');
    }
}

viewGridBtn.addEventListener('click', function() {
    setView('grid');
});
viewGalleryBtn.addEventListener('click', function() {
    setView('gallery');
});

function getImages(p) {
    if (!p?.variants || !p.variants.length) {
        return [{
            img: p?.img,
            name: p?.name || '',
            role: 'front',
            garmentCategory: p?.category || '',
            garments: p?.garments || []
        }];
    }

    const variants = p.variants.map(v => ({ ...v }));
    const hasFront = variants.some(isFrontVariant) || variants.some(v => !isBackVariant(v));
    const hasBack = variants.some(isBackVariant);

    if (!hasFront && hasBack) {
        const fallbackFront = { img: p.img, name: p.name || 'Frente', role: 'front' };
        variants.unshift(fallbackFront);
    }

    return variants;
}

function getModalImages() {
    if (Array.isArray(currentModalImages) && currentModalImages.length) {
        return currentModalImages;
    }
    return currentProduct ? getImages(currentProduct) : [];
}

function getActiveVariantIndex() {
    if (currentCatalogDesign?.front) {
        return selectedCatalogFrontRef?.variantIndex ?? currentCatalogDesign.front.variantIndex;
    }
    if (!Array.isArray(currentModalSourceIndexes) || !currentModalSourceIndexes.length) {
        return currentSlide;
    }

    const safeSlide = Math.max(0, Math.min(currentSlide, currentModalSourceIndexes.length - 1));
    const sourceIndex = currentModalSourceIndexes[safeSlide];
    return Number.isFinite(sourceIndex) ? sourceIndex : currentSlide;
}

function getCurrentCatalogOrderCode(fallbackVariantIndex = getActiveVariantIndex()) {
    if (currentCatalogDesign && selectedCatalogFrontRef) {
        const orderVariantIndex = Number.isInteger(selectedCatalogFrontRef.orderVariantIndex)
            ? selectedCatalogFrontRef.orderVariantIndex
            : selectedCatalogFrontRef.variantIndex;
        return cart.generateCode(selectedCatalogFrontRef.productId, orderVariantIndex);
    }
    return currentCatalogDesign?.orderCodeBase
        || cart.generateCode(currentProduct?.id, fallbackVariantIndex);
}

function getVariantGarmentType(variant) {
    if (!variant) return '';
    const category = normalizeText(variant?.garmentCategory || '');
    const name = normalizeText(variant?.name || '');
    const img = normalizeText(variant?.img || '');
    const garments = Array.isArray(variant?.garments) ? variant.garments.map(normalizeText) : [];
    if (category.includes('hoodie') || name.includes('hoodie') || img.includes('hoodie') || img.includes('hoddies') || garments.includes('hoodie')) return 'hoodie';
    if (category.includes('buzo cuello redondo') || name.includes('buzo cuello redondo') || name.includes('buzo c/r') || img.includes('buzo') || garments.includes('buzo_cuello_redondo') || garments.includes('buzo')) return 'buzo';
    return 'remera';
}

function renderModalCarouselIndicators(modalImages, activeIndex = 0) {
    if (modalImages.length < 2) return '';
    const showNames = currentCatalogDesign && ['iron maiden', 'slayer'].includes(normalizeText(currentCatalogDesign.band));
    return modalImages.map((item, index) => {
        const active = index === activeIndex ? ' active' : '';
        if (!showNames) return `<button type="button" class="carousel-dot${active}" data-index="${index}" aria-label="Ver variante ${index + 1}"></button>`;
        let rawLabel = cleanPublicText(item?.name || `Versión ${index + 1}`);
        if (BAND_LANDING_BAND === 'Slayer') rawLabel = rawLabel.replace(/\s*[-·]\s*Mock nuevo/gi, '');
        const label = rawLabel
            .replace(new RegExp(`^${String(currentCatalogDesign.publicName || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[·-]?\\s*`, 'i'), '')
            .trim() || `Versión ${index + 1}`;
        return `<button type="button" class="carousel-dot carousel-variant-tab${active}" data-index="${index}" aria-label="Ver ${label}">${label}</button>`;
    }).join('');
}

function setModalCarouselNavigationVisibility(visible) {
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    [prevBtn, nextBtn].forEach(button => {
        if (!button) return;
        button.classList.toggle('is-hidden', !visible);
        button.style.display = visible ? '' : 'none';
    });
    if (carouselDots) carouselDots.style.display = visible ? '' : 'none';
}

function renderCurrentModalCarousel() {
    clearTimeout(carouselScrollTimer);
    carouselTouchActive = false;
    const modalImages = getModalImages();
    carousel.innerHTML = modalImages.map((v, index) => `
        <div class="carousel-slide">
            ${renderModalDesignBadge(currentModalSourceIndexes[index])}
            <img src="${v.img}" alt="${currentProduct?.name || ''}" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async" fetchpriority="${index === 0 ? 'high' : 'low'}" width="1080" height="1350">
        </div>
    `).join('');
    carouselDots.innerHTML = renderModalCarouselIndicators(modalImages, 0);
    currentSlide = 0;
    carousel.scrollLeft = 0;
    resetModalImageZoom();

    document.querySelectorAll('.carousel-dot').forEach(dot => {
        dot.addEventListener('click', function() {
            goToSlide(parseInt(this.dataset.index), true);
        });
    });

    setModalCarouselNavigationVisibility(modalImages.length > 1);
}

function renderAlbumGarmentFilter() {
    const filter = document.getElementById('albumGarmentFilter');
    if (!filter) return;
    filter.style.display = 'none';
    filter.classList.add('is-hidden');
}

function filterCurrentAlbumByGarment(garment) {
    if (currentProduct?.category !== 'Album') return;
    const images = getImages(currentProduct);
    const validGarment = ['all', 'remera', 'hoodie', 'buzo'].includes(garment) ? garment : 'all';
    const indexes = images.reduce((result, variant, index) => {
        if (validGarment === 'all' || getVariantGarmentType(variant) === validGarment) result.push(index);
        return result;
    }, []);
    if (!indexes.length) return;

    currentAlbumGarmentFilter = validGarment;
    currentModalSourceIndexes = indexes;
    currentModalImages = indexes.map(index => images[index]);
    renderCurrentModalCarousel();
    updateModalInfo();
}

const MODAL_SIZE_GUIDES = {
    sin_mangas: {
        title: 'Remera clásica sin mangas unisex',
        copy: 'Medidas en centímetros. Disponible en negro y blanco.',
        rows: [['S', '52', '75'], ['M', '54', '77'], ['L', '55', '79'], ['XL', '57,5', '81'], ['2XL', '59,5', '83']]
    },
    hombre: {
        title: 'Remera clásica hombre',
        copy: 'Medidas en centimetros. Pueden variar +/-5%.',
        rows: [['S', '52', '75'], ['M', '54', '77'], ['L', '56', '79'], ['XL', '58', '81'], ['2XL', '60', '83']]
    },
    mujer: {
        title: 'Remera corte mujer',
        copy: 'Medidas en centimetros. Pueden variar +/-5%.',
        rows: [['S', '47', '61'], ['M', '49', '63'], ['L', '51', '65'], ['XL', '53', '67'], ['2XL', '55', '69']]
    },
    oversize: {
        title: 'Remera oversize unisex',
        copy: 'Medidas en centimetros. En remera oversize llegamos hasta 3XL.',
        rows: [['2XS', '55', '69'], ['XS', '57', '71'], ['S', '59', '73'], ['M', '61', '75'], ['L', '63', '77'], ['XL', '66', '79'], ['2XL', '69', '81'], ['3XL', '72', '83']]
    },
    hoodies: {
        title: 'Hoodie canguro over unisex',
        copy: 'Algodon frizado. Medidas en centimetros. Pueden variar +/-5%.',
        rows: [['XS', '64', '67'], ['S', '66', '69'], ['M', '68', '71'], ['L', '70', '73'], ['XL', '72', '75'], ['2XL', '74', '77']]
    },
    'buzo-redondo': {
        title: 'Buzo cuello redondo over unisex',
        copy: 'Medidas en centimetros. Pueden variar +/-5%.',
        rows: [['XS', '65', '66'], ['S', '67', '68'], ['M', '69', '70'], ['L', '71', '72'], ['XL', '73', '74'], ['2XL', '75', '76']]
    },
    ninos: {
        title: 'Remera chicos',
        copy: 'Medidas en centimetros. Disponible en negro o blanco segun modelo.',
        rows: [['4', '38', '53'], ['6', '40', '55'], ['8', '42', '57'], ['10', '44', '59'], ['12', '46', '61'], ['14', '48', '63'], ['16', '50', '66']]
    }
};

function getSizeGuideDefinition(tabName) {
    const baseGuide = MODAL_SIZE_GUIDES[tabName] || MODAL_SIZE_GUIDES.hombre;
    return usesBandLandingShownComposition() && tabName === 'hoodies'
        ? { ...baseGuide, title: 'Hoodie canguro oversize unisex' }
        : baseGuide;
}

function renderModalSizeGuide(tabName) {
    const panel = document.getElementById('modalSizeGuidePanel');
    const title = document.getElementById('modalSizeGuideTitle');
    const copy = document.getElementById('modalSizeGuideCopy');
    const table = document.getElementById('modalSizeGuideTable');
    const guide = getSizeGuideDefinition(tabName);
    if (!panel || !title || !copy || !table) return;

    title.textContent = guide.title;
    copy.textContent = guide.copy;
    table.innerHTML = `<table class="size-table modal-size-table">
        <thead><tr><th>Talle</th><th>Ancho axila a axila</th><th>Largo</th></tr></thead>
        <tbody>${guide.rows.map(row => `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td></tr>`).join('')}</tbody>
    </table>
    <p class="size-selection-policy size-selection-policy-table"><strong>IMPORTANTE:</strong> las medidas son aproximadas y pueden presentar una variación de hasta ±5% debido al proceso de confección. El ancho se mide de axila a axila, con la prenda extendida sobre una superficie plana, sin estirar la tela.</p>
    <p class="size-selection-policy size-selection-policy-table">Compará estas medidas con una prenda tuya antes de elegir el talle. Cada prenda se prepara especialmente para vos, por eso no realizamos cambios por elección de talle.</p>`;
    panel.classList.remove('is-hidden');
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderLandingSizeGuide(tabName = 'hombre') {
    const title = document.getElementById('landingSizeGuideTitle');
    const copy = document.getElementById('landingSizeGuideCopy');
    const table = document.getElementById('landingSizeGuideTable');
    if (!title || !copy || !table) return;

    const guide = getSizeGuideDefinition(tabName);
    title.textContent = guide.title;
    copy.textContent = guide.copy;
    table.innerHTML = `<table class="size-table modal-size-table">
        <thead><tr><th>Talle</th><th>Ancho axila a axila</th><th>Largo</th></tr></thead>
        <tbody>${guide.rows.map(row => `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td></tr>`).join('')}</tbody>
    </table>`;

    document.querySelectorAll('[data-landing-size-guide]').forEach(button => {
        button.classList.toggle('active', button.dataset.landingSizeGuide === tabName);
    });
}

function selectLandingSizeGuide(tabName) {
    renderLandingSizeGuide(tabName);
}

function closeModalSizeGuide() {
    document.getElementById('modalSizeGuidePanel')?.classList.add('is-hidden');
}

function openSizeGuideForCurrentGarment() {
    const tabName = selectedModalGarment === 'sin_mangas' ? 'sin_mangas' : selectedModalGarment === 'hoodie'
        ? 'hoodies'
        : selectedModalGarment === 'buzo'
            ? 'buzo-redondo'
            : selectedAge === 'chico'
                ? 'ninos'
                : selectedCut === 'mujer'
                    ? 'mujer'
                : selectedModalGarment === 'remera_clasica'
                    ? 'hombre'
                    : 'oversize';
    renderModalSizeGuide(tabName);
}

window.filterCurrentAlbumByGarment = filterCurrentAlbumByGarment;
window.openSizeGuideForCurrentGarment = openSizeGuideForCurrentGarment;
window.closeModalSizeGuide = closeModalSizeGuide;
window.selectLandingSizeGuide = selectLandingSizeGuide;

function getAutoHighlightSlideIndex(product, images) {
    if (!product || !Array.isArray(images) || !images.length) return -1;

    return -1;
}

function getCatalogDesignFrontRefs(design) {
    if (!design) return [];
    const refs = Object.values(design.previewsByGarment || {}).flat();
    const seen = new Set();
    const frontRefs = refs.filter(ref => {
        const key = `${ref.productId}:${ref.variantIndex}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
    const colorRefs = frontRefs.flatMap(ref => (ref.colorPreviews || []).map(preview => ({
        ...ref,
        image: normalizeBandLandingAssetPath(preview.img),
        previewLabel: preview.previewLabel || 'Remera blanca · Frente y dorso',
        alt: preview.alt || `${design.publicName} en remera blanca`,
        color: preview.color || 'blanco',
        garmentStyle: preview.garmentStyle || ref.garmentStyle,
        defaultPrintMode: preview.defaultPrintMode || 'double',
        autoSelectBack: preview.autoSelectBack || '',
        isColorPreview: true,
        modalOrder: 100
    })));
    const carouselBacks = (design.backOptions || []).filter(ref => ref.carouselPreview);
    const baseRefs = [...frontRefs, ...carouselBacks];
    const styleRefs = baseRefs.flatMap(ref => (ref.stylePreviews || []).map(preview => ({
        ...ref,
        image: normalizeBandLandingAssetPath(preview.img),
        garmentStyle: preview.garmentStyle,
        color: preview.color || ref.color,
        previewLabel: preview.previewLabel || ref.previewLabel,
        defaultPrintMode: preview.defaultPrintMode || ref.defaultPrintMode,
        autoSelectBack: preview.autoSelectBack || ref.autoSelectBack,
        alt: preview.alt || `${design.publicName} en remera sin mangas`,
        isStylePreview: true
    })));
    return [...baseRefs, ...colorRefs, ...styleRefs].sort((a, b) => {
        const colorOrder = ref => normalizeText(ref.color) === 'blanco' ? 1 : 0;
        if (colorOrder(a) !== colorOrder(b)) return colorOrder(a) - colorOrder(b);
        if (Boolean(a.isColorPreview) !== Boolean(b.isColorPreview)) return a.isColorPreview ? 1 : -1;
        const aOrder = Number.isFinite(a.modalOrder) ? a.modalOrder : Number.MAX_SAFE_INTEGER;
        const bOrder = Number.isFinite(b.modalOrder) ? b.modalOrder : Number.MAX_SAFE_INTEGER;
        return aOrder - bOrder;
    });
}

function catalogDesignRefToModalImage(ref) {
    return {
        img: ref.image,
        name: ref.previewLabel || ref.label,
        alt: ref.alt,
        role: ref.role || 'front',
        garmentCategory: ref.garment === 'hoodie'
            ? 'Hoodies Otras Bandas'
            : ref.garment === 'buzo_cuello_redondo'
                ? 'Buzo Cuello Redondo'
                : 'Bandas Sugeridas',
        catalogSourceRef: ref
    };
}

function renderModalDesignBadge(sourceIndex) {
    if (currentCatalogDesign?.designId === 'iron-maiden-eddie-argentina-estadio-huracan-fmd') return '';
    if (!currentCatalogDesign) return renderFmdBadge(currentProduct, sourceIndex, 'carousel-fmd-original-badge');
    const badge = getPublicBadgeLabel(currentCatalogDesign.badges?.[0]);
    return badge ? `<span class="fmd-original-badge carousel-fmd-original-badge">${badge}</span>` : '';
}

function openCatalogDesign(designId, initialGarment = '', entrySource = 'catalog') {
    const design = catalogDesignById.get(designId);
    if (!design?.front || (!isCatalogDesignInScope(design) && cartEditSession?.designId !== design.designId)) return;
    const requestedGarment = initialGarment || (isBandLandingMode() ? getBandLandingModalGarment() : '');
    trackCatalogEvent('design_open', {
        ...(BAND_LANDING_BAND === 'Slayer' ? {
            entry_source: entrySource,
            purchase_route: ['argentina_2026', 'launch_double'].includes(entrySource) ? 'combination' : 'custom'
        } : {}),
        band: design.band,
        design_id: design.designId,
        design_name: design.publicName,
        collection: ({slayer_originals:'originals-only',slayer_threeD:'3d-fmd',slayer_anniversary:'reign-in-blood',argentina_2026:'argentina-2026'})[entrySource] || bandLandingCollection || undefined,
        initial_garment: requestedGarment || undefined
    });
    openModal(design.front.productId, design.front.variantIndex, undefined, 'catalog_design', designId, requestedGarment);
    if (BAND_LANDING_BAND === 'Slayer') {
        const flow = document.getElementById('modalPurchaseFlow');
        if (flow) {
            flow.dataset.entrySource = entrySource;
            flow.dataset.purchaseRoute = ['argentina_2026', 'launch_double'].includes(entrySource) ? 'combination' : 'custom';
            if (flow.dataset.purchaseRoute === 'custom') trackSlayerPurchaseStep();
        }
    }
    const pendingBack = pendingCatalogBackRef && normalizeText(pendingCatalogBackRef.band) === normalizeText(design.band)
        ? getCatalogDesignBackChoices().find(ref => (
            Number(ref.productId) === Number(pendingCatalogBackRef.productId)
            && Number(ref.variantIndex) === Number(pendingCatalogBackRef.variantIndex)
        ))
        : null;
    if (pendingBack) {
        selectedCatalogBackRef = pendingBack;
        selectedTypographicBack = null;
        selectedCatalogBackDeferred = false;
        selectedBackIndex = -1;
        selectedPrintMode = 'double';
        pendingCatalogBackRef = null;
        updatePendingCatalogBackNotice();
        updatePrintModeUI();
        renderDorsoSelector();
        updateModalPrices();
        updateDobleWaLink();
    } else if (currentCatalogDesign.front?.autoSelectBack) {
        applyCatalogPreviewSelection(currentCatalogDesign.front);
        renderDorsoSelector();
        updateModalPrices();
        updateDobleWaLink();
    }
    if (bandLandingCollection === 'fmd-originals') {
        const fmdIndex = currentModalSourceRefs.findIndex(ref => {
            const copy = normalizeText([
                ref.fmdBadge,
                ref.selectionLabel,
                ref.label,
                ref.name
            ].filter(Boolean).join(' '));
            return copy.includes('fmd') && !copy.includes('arte clasico');
        });
        if (fmdIndex >= 0) goToSlide(fmdIndex, false);
    }
    if (bandShowcaseCollectionMode
        && normalizeText(BAND_LANDING_BAND) === 'helloween'
        && designId !== 'helloween-keeper-i-setlist-buenos-aires-2026') {
        selectPrintMode('simple');
    }
}

window.openCatalogDesign = openCatalogDesign;

function openCatalogDesignPreview(designId, initialGarment = '', initialPrintMode = 'simple', previewImage = '') {
    openCatalogDesign(designId, initialGarment);
    if (!currentCatalogDesign || currentCatalogDesign.designId !== designId) return;

    const normalizedPreviewImage = String(previewImage || '').replace(/^\/+/, '');
    let previewIndex = -1;
    if (normalizedPreviewImage) {
        previewIndex = currentModalSourceRefs.findIndex(ref => (
            String(ref.image || '').replace(/^\/+/, '') === normalizedPreviewImage
        ));
        if (previewIndex >= 0) {
            goToSlide(previewIndex, false);
            if (currentProduct?.carouselPreviewOnly || BAND_LANDING_BAND === 'Slayer') applyCatalogPreviewSelection(currentModalSourceRefs[previewIndex]);
        }
    }

    const printMode = normalizeText(initialPrintMode);
    if (printMode === 'double' || printMode === 'doble') {
        selectPrintMode('double');
        const requestedPreview = getCatalogDesignFrontRefs(currentCatalogDesign).find(ref => isSameAssetPath(ref.image, previewImage));
        const previewBackLabel = requestedPreview?.autoSelectBack;
        const back = normalizedPreviewImage
            ? getCatalogDesignBackChoices().find(ref => isSameAssetPath(ref.image, previewImage)
                || (previewBackLabel && normalizeText(ref.selectionLabel || ref.label) === normalizeText(previewBackLabel)))
            : null;
        if (back) {
            selectedCatalogBackRef = back;
            selectedTypographicBack = null;
            selectedCatalogBackDeferred = false;
            selectedBackIndex = -1;
            renderDorsoSelector();
            updateModalPrices();
            updateDobleWaLink();
        }
        if (previewIndex < 0 && normalizedPreviewImage) {
            if (back) openZoom(back.image, `Dorso: ${back.label || 'opción elegida'}`);
        }
        return;
    }

    selectPrintMode('simple');
}

window.openCatalogDesignPreview = openCatalogDesignPreview;

function openCatalogDesignForGarment(designId, garment) {
    openCatalogDesign(designId, garment);
    if (garment !== 'sin_mangas' || !currentCatalogDesign) return;
    const preview = getCatalogDesignSleevelessPreview(currentCatalogDesign);
    const index = preview
        ? currentModalSourceRefs.findIndex(ref => isSameAssetPath(ref.image, preview.image))
        : -1;
    if (index >= 0) goToSlide(index, false);
}

window.openCatalogDesignForGarment = openCatalogDesignForGarment;

function showMaidenWhiteShirts() {
    const section = document.getElementById('bandWhiteShirts');
    if (!section) return;
    section.querySelector('details').open = true;
    scrollToBandLandingSection('bandWhiteShirts');
}

function renderMaidenWhiteShirts() {
    const grid = document.getElementById('bandWhiteShirtsGrid');
    if (!grid) return;
    const cards = (BAND_LANDING_ARCHIVE_CONFIG?.whiteShirts || []).filter(card => catalogDesignById.has(card.designId));
    grid.replaceChildren(...cards.map(card => {
        const design = catalogDesignById.get(card.designId);
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.designId = card.designId;
        button.setAttribute('aria-label', `Ver ${design.publicName} en remera blanca`);
        button.addEventListener('click', () => openCatalogDesignPreview(card.designId, 'remera', 'double', card.image));
        const img = document.createElement('img');
        img.src = `/${card.image}`;
        img.alt = `${design.publicName} · Remera blanca · Frente y dorso`;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.width = 1200;
        img.height = 1200;
        const title = document.createElement('strong');
        title.textContent = design.publicName;
        const price = document.createElement('small');
        price.textContent = `Desde $${PRECIOS_CLASICA_BLANCA.simple.toLocaleString('es-AR')}`;
        button.append(img, title, price);
        return button;
    }));
    const count = document.getElementById('bandWhiteShirtsCount');
    if (count) count.textContent = `${cards.length} diseños`;
}

function openOuterwearFeaturedModal(id, variantIndex = undefined) {
    openModal(id, variantIndex, undefined, 'outerwear_feature');
}

function openModal(id, variantIndex = undefined, scopedVariantIndexes = undefined, source = 'catalog', catalogDesignId = null, initialModalGarment = '') {
    currentCatalogDesign = catalogDesignId ? catalogDesignById.get(catalogDesignId) || null : null;
    modal.classList.toggle('catalog-design-modal', Boolean(currentCatalogDesign));
    selectedCatalogBackRef = null;
    selectedTypographicBack = null;
    selectedCatalogBackDeferred = false;
    selectedCatalogFrontRef = currentCatalogDesign?.front || null;
    const canonicalProductId = currentCatalogDesign?.front?.productId ?? id;
    const product = db.find(p => p.id === canonicalProductId);
    const aliasDesign=product?.catalogAliasOf&&catalogDesignById.get(product.catalogAliasOf);
    if(aliasDesign&&isCatalogDesignInScope(aliasDesign)){
        openCatalogDesign(aliasDesign.designId,initialModalGarment);
        return;
    }
    if (!product || !isPublicProduct(product)) return;
    currentProduct = product;
    configureCatalogConversionModalLayout(Boolean(product.carouselPreviewOnly));
    const adaptableNote = document.querySelector('.modal-adaptable-note');
    const previewReferenceNote = document.getElementById('modalPreviewReferenceNote');
    if (adaptableNote && !currentCatalogDesign) {
        adaptableNote.textContent = '¿Querés este diseño en otra prenda o con otro dorso? Lo adaptamos por WhatsApp.';
        adaptableNote.classList.remove('is-reference-view');
        adaptableNote.classList.remove('is-hidden');
    }
    if (previewReferenceNote && !currentCatalogDesign) {
        previewReferenceNote.textContent = '';
        previewReferenceNote.classList.add('is-hidden');
    }
    currentAlbumGarmentFilter = 'all';
    const outerwearCatalogButton = document.getElementById('modalOuterwearCatalogBtn');
    if (outerwearCatalogButton) {
        const outerwearBand = getCatalogBandLabel(product);
        outerwearCatalogButton.hidden = source !== 'outerwear_feature';
        outerwearCatalogButton.dataset.bandFilter = encodeURIComponent(outerwearBand);
        outerwearCatalogButton.textContent = `VER HOODIES Y BUZOS DE ${outerwearBand.toUpperCase()}`;
    }

    scrollPosition = window.pageYOffset;
    modalReturnDesignId = catalogDesignId || '';
    modalReturnElement = catalogDesignId
        ? [...document.querySelectorAll('.catalog-design-card[data-design-id]')]
            .find(card => card.dataset.designId === catalogDesignId)?.querySelector('.catalog-design-card-main') || null
        : document.activeElement?.closest?.('.product-card, .collection-card, .catalog-design-card-main') || null;
    document.body.classList.add('modal-open');
    document.body.style.top = `-${scrollPosition}px`;

    history[replacingMegadethAlbumSelection && history.state?.modal ? 'replaceState' : 'pushState'](
        { modal: true, id: canonicalProductId, designId: currentCatalogDesign?.designId || null },
        '',
        currentCatalogDesign ? `#diseno-${currentCatalogDesign.designId}` : `#producto-${canonicalProductId}`
    );
    const images = getImages(currentProduct);
    const hasSpecificVariant = variantIndex !== undefined && variantIndex !== null;
    const hasScopedVariants = Array.isArray(scopedVariantIndexes) && scopedVariantIndexes.length > 0;
    const autoHighlightSlide = hasSpecificVariant ? -1 : getAutoHighlightSlideIndex(currentProduct, images);

    if (currentCatalogDesign) {
        // El carrusel presenta frentes/prendas. Los dorsos se eligen una sola vez
        // en el selector de estampa para no confundir vista previa con selección.
        const designRefs = getCatalogDesignFrontRefs(currentCatalogDesign);
        currentModalSourceRefs = [...designRefs];
        currentModalImages = designRefs.map(catalogDesignRefToModalImage);
        currentModalSourceIndexes = designRefs.map(ref => (
            ref.productId === currentProduct.id ? ref.variantIndex : currentCatalogDesign.front.variantIndex
        ));
        const canonicalPosition = designRefs.findIndex(ref => (
            ref.productId === currentCatalogDesign.front.productId
            && ref.variantIndex === currentCatalogDesign.front.variantIndex
        ));
        currentSlide = canonicalPosition >= 0 ? canonicalPosition : 0;
    } else if (hasScopedVariants) {
        currentModalSourceRefs = [];
        const safeScopedIndexes = Array.from(new Set(
            scopedVariantIndexes
                .map(index => Number(index))
                .filter(index => Number.isFinite(index) && index >= 0 && index < images.length)
        ));

        if (!safeScopedIndexes.length) {
            currentModalImages = images;
            currentModalSourceIndexes = images.map((_, index) => index);
            currentSlide = autoHighlightSlide >= 0 ? autoHighlightSlide : 0;
        } else {
            currentModalSourceIndexes = safeScopedIndexes;
            currentModalImages = safeScopedIndexes.map(index => images[index]);

            const safeVariantIndex = Math.max(0, Math.min(Number(variantIndex) || 0, images.length - 1));
            const scopedStartIndex = currentModalSourceIndexes.indexOf(safeVariantIndex);
            currentSlide = scopedStartIndex >= 0 ? scopedStartIndex : 0;
        }
    } else if (hasSpecificVariant) {
        currentModalSourceRefs = [];
        const safeVariantIndex = Math.max(0, Math.min(Number(variantIndex) || 0, images.length - 1));
        currentModalImages = [images[safeVariantIndex]];
        currentModalSourceIndexes = [safeVariantIndex];
        currentSlide = 0;
    } else {
        currentModalSourceRefs = [];
        currentModalImages = images;
        currentModalSourceIndexes = images.map((_, index) => index);
        currentSlide = autoHighlightSlide >= 0 ? autoHighlightSlide : 0;
    }

    const modalImages = getModalImages();

    carousel.innerHTML = modalImages.map((v, index) => `
        <div class="carousel-slide">
            ${renderModalDesignBadge(currentModalSourceIndexes[index])}
            <img src="${v.img}" alt="${v.alt || currentCatalogDesign?.publicName || currentProduct.name}" loading="${index === currentSlide ? 'eager' : 'lazy'}" decoding="async" fetchpriority="${index === currentSlide ? 'high' : 'low'}" width="1080" height="1350">
        </div>
    `).join('');
    resetModalImageZoom();

    carouselDots.innerHTML = renderModalCarouselIndicators(modalImages, currentSlide);
    
    // Añadir click listeners a los dots para que sean navegables
    if (modalImages.length > 1) {
        document.querySelectorAll('.carousel-dot').forEach(dot => {
            dot.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                goToSlide(index, true); // smooth = true para clicks en dots
            });
        });
    }

    // Ir al slide correcto (sin animación al abrir)
    if (currentSlide > 0) {
        // Usar setTimeout para que el DOM está listo
        setTimeout(() => goToSlide(currentSlide, false), 0);
    } else {
        carousel.scrollLeft = 0;
    }
    selectedDorsoChips.clear();
    selectedBacks.clear();
    document.querySelectorAll('#chipsRow .chip').forEach(c => c.classList.remove('active'));
    const dorsoInput = document.getElementById('dorsoCustomInput');
    if(dorsoInput) dorsoInput.value = '';
    hideDorsoAutocomplete();
    
    // Estilos para reset
    const activeStyle = 'background:#e8432e;border:1px solid #e8432e;color:#fff;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;';
    const inactiveStyle = 'background:#1a1a1a;border:1px solid #333;color:#888;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;';
    const activeColorStyle = 'background:#e8432e;border:1px solid #e8432e;color:#fff;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:6px;';
    const inactiveColorStyle = 'background:#1a1a1a;border:1px solid #333;color:#888;padding:6px 12px;border-radius:5px;font-size:0.8rem;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:6px;';
    
    // Reset todas las opciones del modal
    selectedAge = '';
    selectedSize = '';
    selectedCut = '';
    selectedColor = '';
    selectedBackIndex = -1; // Reset dorso seleccionado
    const isKeeperSetlistCombination = currentCatalogDesign?.designId === 'helloween-keeper-i-setlist-buenos-aires-2026';
    selectedPrintMode = currentCatalogDesign
        ? (normalizeText(currentCatalogDesign.band) === 'helloween'
            ? (isKeeperSetlistCombination ? 'double' : 'simple')
            : (currentCatalogDesign.defaultPrintMode === 'double' ? 'double' : 'simple'))
        : (isDoubleByDefault(currentProduct) ? 'double' : 'simple');
    if (isKeeperSetlistCombination && currentCatalogDesign.backOptions?.length === 1) {
        selectedCatalogBackRef = currentCatalogDesign.backOptions[0];
    }
    const availableModalGarments = getAvailableModalGarments(currentProduct);
    const activeVariantGarment = getVariantGarmentType(getModalImages()[currentSlide]);
    const preferredGarment = activeVariantGarment === 'hoodie'
        ? 'hoodie'
        : activeVariantGarment === 'buzo'
            ? 'buzo'
            : 'remera_clasica';
    selectedModalGarment = currentCatalogDesign
        ? (availableModalGarments.includes(initialModalGarment)
            ? initialModalGarment
            : (availableModalGarments.includes('remera_clasica') ? 'remera_clasica' : availableModalGarments[0]))
        : availableModalGarments.includes(preferredGarment)
        ? preferredGarment
        : (availableModalGarments[0] || 'remera_clasica');
    if (selectedModalGarment === 'sin_mangas') {
        selectedAge = 'adulto';
        selectedCut = 'sin_mangas';
    } else if (selectedModalGarment === 'hoodie' || selectedModalGarment === 'buzo' || selectedModalGarment === 'oversize') {
        selectedAge = 'adulto';
        selectedCut = 'oversize';
    } else if (selectedModalGarment === 'mujer') {
        selectedAge = 'adulto';
        selectedCut = 'mujer';
    } else {
        selectedAge = 'adulto';
        selectedCut = 'clasica';
    }
    
    // Reset botones de edad (sin preselección)
    document.querySelectorAll('#ageSelector button').forEach(btn => {
        btn.classList.remove('active');
        btn.style.cssText = inactiveStyle;
    });
    
    // Reset botones de talle (ninguno seleccionado)
    document.querySelectorAll('#sizeSelector button, #sizeSelectorKids button').forEach(btn => {
        btn.classList.remove('active');
        if (!btn.classList.contains('size-oversize')) {
            btn.style.cssText = inactiveStyle;
        }
    });
    
    // Ocultar talles exclusivos de oversize.
    document.querySelectorAll('#sizeSelector .size-oversize').forEach(btn => {
        btn.style.display = 'none';
    });
    
    // Mostrar talles adulto, ocultar niños
    const sizeAdult = document.getElementById('sizeSelector');
    const sizeKids = document.getElementById('sizeSelectorKids');
    if (sizeAdult) sizeAdult.style.display = 'flex';
    if (sizeKids) sizeKids.style.display = 'none';
    
    // Mostrar botón Oversize (porque es adulto por defecto)
    const btnOversize = document.getElementById('btnOversize');
    if (btnOversize) btnOversize.style.display = '';
    
    // Reset botones de corte (sin preselección)
    document.querySelectorAll('#cutSelector button').forEach(btn => {
        btn.classList.remove('active');
        btn.style.cssText = inactiveStyle;
    });
    
    // Reset botones de color (sin preselección)
    document.querySelectorAll('#colorSelector button').forEach(btn => {
        btn.classList.remove('active');
        btn.style.cssText = inactiveColorStyle;
    });
    
    // === LÓGICA ESPECIAL PARA HOODIES Y BUZOS CUELLO REDONDO ===
    const garmentCategory = getActiveGarmentCategory(currentProduct);
    const isHoodie = garmentCategory === 'Hoodies FMD' || garmentCategory === 'Hoodies Otras Bandas';
    const isBuzoRedondo = garmentCategory === 'Buzo Cuello Redondo';
    const hoodieInfoBanner = document.getElementById('hoodieInfoBanner');
    const buzoRedondoInfoBanner = document.getElementById('buzoRedondoInfoBanner');
    const ageGroup = document.getElementById('ageGroup');
    const cutGroup = document.getElementById('cutGroup');
    
    if (isHoodie) {
        // Mostrar banner de hoodie
        if (hoodieInfoBanner) hoodieInfoBanner.style.display = 'block';
        if (buzoRedondoInfoBanner) buzoRedondoInfoBanner.style.display = 'none';
        
        // Ocultar selector de edad (solo adultos para hoodies)
        if (ageGroup) ageGroup.style.display = 'none';
        
        // Ocultar selector de corte (solo oversize para hoodies)
        if (cutGroup) cutGroup.style.display = 'none';
        
        // Forzar oversize como corte seleccionado
        selectedCut = 'oversize';
        selectedAge = 'adulto';
        
        // Mostrar el talle XS adicional para hoodies (XS a 2XL).
        document.querySelectorAll('#sizeSelector .size-oversize').forEach(btn => {
            if (btn.dataset.size === 'XS') {
                btn.style.display = '';
                btn.style.cssText = inactiveStyle;
            } else {
                btn.style.display = 'none';
            }
        });
    } else if (isBuzoRedondo) {
        // Mostrar banner de buzo cuello redondo
        if (hoodieInfoBanner) hoodieInfoBanner.style.display = 'none';
        if (buzoRedondoInfoBanner) buzoRedondoInfoBanner.style.display = 'block';
        
        // Ocultar selector de edad (unisex)
        if (ageGroup) ageGroup.style.display = 'none';
        
        // Ocultar selector de corte (corte amplio fijo)
        if (cutGroup) cutGroup.style.display = 'none';
        
        // Forzar corte amplio y adulto
        selectedCut = 'oversize';
        selectedAge = 'adulto';
        
        // Mostrar el talle XS adicional para buzo cuello redondo (XS a 2XL).
        document.querySelectorAll('#sizeSelector .size-oversize').forEach(btn => {
            if (btn.dataset.size === 'XS') {
                btn.style.display = '';
                btn.style.cssText = inactiveStyle;
            } else {
                btn.style.display = 'none';
            }
        });
    } else {
        // Restaurar comportamiento normal para remeras
        if (hoodieInfoBanner) hoodieInfoBanner.style.display = 'none';
        if (buzoRedondoInfoBanner) buzoRedondoInfoBanner.style.display = 'none';
        if (ageGroup) ageGroup.style.display = 'flex';
        if (cutGroup) cutGroup.style.display = 'flex';
    }
    
    updateModalGarmentUI();
    updateModalInfo();
    
    // Mostrar/ocultar flechas según cantidad de imágenes
    try {
        const prevBtn = document.getElementById('carouselPrev');
        const nextBtn = document.getElementById('carouselNext');
        const dotsContainer = document.getElementById('carouselDots');
        
        const lockToSingle = !currentCatalogDesign && hasSpecificVariant && !hasScopedVariants;
        if (lockToSingle) {
            // Ocultar navegación si es variante específica
            setModalCarouselNavigationVisibility(false);
        } else {
            // Mostrar/ocultar según cantidad de imágenes
            if (modalImages.length > 1) {
                setModalCarouselNavigationVisibility(true);
            } else {
                setModalCarouselNavigationVisibility(false);
            }
        }
    } catch (e) { /* no bloquear si falla */ }

    // Actualizar contador del carrito en el modal
    const modalCartCount = document.getElementById('modalCartCount');
    if (modalCartCount) {
        modalCartCount.textContent = cart.getCart().length;
    }

    const modalAdvancedPanel = document.getElementById('modalAdvancedPanel');
    if (modalAdvancedPanel) {
        modalAdvancedPanel.open = false;
    }

    if (currentCatalogDesign) selectCatalogDesignPreviewForGarment(selectedModalGarment);
    setupModalPurchaseFlow();
    if(selectingYearEndGift()) selectPrintMode('simple');
    modal.classList.add('active');
    // Adjuntar listeners del carrusel una vez el modal está listo
    attachCarouselListeners();
    try { showScrollHintIfNeeded(); } catch (e) { }
}

function showScrollHintIfNeeded(){
    if (currentCatalogDesign) return;
    const modalBody = modal.querySelector('.modal-body');
    if(!modalBody) return;
    if(modalBody.scrollHeight <= modalBody.clientHeight) return;
    if(document.querySelector('.scroll-hint')) return;

    const hint = document.createElement('div');
    hint.className = 'scroll-hint';
    hint.setAttribute('aria-hidden','true');
    hint.textContent = 'Deslizar ↓';
    document.body.appendChild(hint);

    const removeHint = () => {
        if(!hint) return;
        hint.classList.add('hide');
        setTimeout(() => { if(hint.parentNode) hint.parentNode.removeChild(hint); }, 220);
    };

    modalBody.addEventListener('scroll', removeHint, { passive: true, once: true });
}
// Exponer openModal globalmente para onclick
window.openModal = openModal;
window.openOuterwearFeaturedModal = openOuterwearFeaturedModal;

function showOuterwearCatalogFromModal() {
    const button = document.getElementById('modalOuterwearCatalogBtn');
    const band = button?.dataset.bandFilter ? decodeURIComponent(button.dataset.bandFilter) : '';
    const landingUrl = getBandLandingUrl(band);
    closeModal(false, false);
    if (landingUrl) {
        window.location.href = landingUrl;
        return;
    }
    filterOuterwearByBand(band);
}

window.showOuterwearCatalogFromModal = showOuterwearCatalogFromModal;

function getModalReturnElement() {
    if (modalReturnElement?.isConnected) return modalReturnElement;
    if (!modalReturnDesignId) return null;
    const card = [...document.querySelectorAll('.catalog-design-card[data-design-id]')]
        .find(item => item.dataset.designId === modalReturnDesignId);
    return card?.querySelector('.catalog-design-card-main') || null;
}

function restoreModalCatalogPosition(returnScrollPosition) {
    const target = getModalReturnElement();
    window.scrollTo(0, returnScrollPosition);
    if (!target) return;
    try {
        target.focus({ preventScroll: true });
    } catch (error) {
        target.focus();
    }
    const card = target.closest('.catalog-design-card, .product-card, .collection-card');
    if (card) {
        card.classList.remove('is-modal-return-target');
        requestAnimationFrame(() => card.classList.add('is-modal-return-target'));
        setTimeout(() => card.classList.remove('is-modal-return-target'), 1800);
    }
}

function closeModal(fromHistory = false, shouldRestorePosition = true) {
    if (!modal.classList.contains('active')) return;
    if (BAND_LANDING_BAND === 'Slayer' && currentCatalogDesign) {
        const flow = document.getElementById('modalPurchaseFlow');
        trackCatalogEvent('purchase_modal_close', {
            ...getModalAnalyticsContext(),
            step_name: ['garment', 'color_size', 'print_back', 'review'][Number(flow?.dataset.step || 1) - 1],
            added_to_cart: flow?.dataset.addedToCart === 'true'
        });
    }
    const editing = cartEditSession;
    cartEditSession = null;
    document.getElementById('cancelCartEdit')?.remove();
    const returnScrollPosition = editing ? editing.returnPosition : scrollPosition;
    const root = document.documentElement;
    const previousInlineScrollBehavior = root.style.scrollBehavior;
    root.style.setProperty('scroll-behavior', 'auto', 'important');
    modal.classList.remove('active');
    // Remover listeners del carrusel para evitar fugas de memoria
    clearTimeout(carouselScrollTimer);
    carouselTouchActive = false;
    carousel.removeEventListener('scroll', onCarouselScroll);
    carousel.removeEventListener('scrollend', settleCarouselSlide);
    carousel.removeEventListener('click', onCarouselClick);
    try { const existing = document.querySelector('.scroll-hint'); if(existing) existing.remove(); } catch(e){}
    document.body.classList.remove('modal-open');
    document.body.style.removeProperty('top');
    currentModalImages = [];
    currentModalSourceIndexes = [];
    currentModalSourceRefs = [];
    currentCatalogDesign = null;
    modal.classList.remove('catalog-design-modal');
    selectedCatalogBackRef = null;
    selectedTypographicBack = null;
    selectedCatalogBackDeferred = false;
    selectedCatalogFrontRef = null;
    if (!editing && !fromHistory && /^#(?:producto|diseno)-/i.test(window.location.hash)) {
        history.replaceState(
            { catalog: true, category: currentCategory || null },
            '',
            `${window.location.pathname}${window.location.search}`
        );
    }
    if (shouldRestorePosition) {
        window.scrollTo(0, returnScrollPosition);
        requestAnimationFrame(() => {
            restoreModalCatalogPosition(returnScrollPosition);
            requestAnimationFrame(() => {
                restoreModalCatalogPosition(returnScrollPosition);
                if (previousInlineScrollBehavior) root.style.scrollBehavior = previousInlineScrollBehavior;
                else root.style.removeProperty('scroll-behavior');
            });
        });
    } else if (previousInlineScrollBehavior) {
        root.style.scrollBehavior = previousInlineScrollBehavior;
    } else {
        root.style.removeProperty('scroll-behavior');
    }
    resetModalImageZoom();
    closeZoom(true);
    if (editing) {
        openCartPreview(editing.returnPosition, true);
        if (!fromHistory && history.state?.modal) history.back();
    }
}

function requestModalClose() {
    if (zoomOverlay.style.display === 'flex') {
        closeZoom();
        return;
    }
    if (!modal.classList.contains('active')) return;
    if (history.state?.modal) {
        history.back();
        return;
    }
    closeModal();
}

function openZoom(src, alt = '') {
    if (zoomOverlay.style.display !== 'flex') {
        history.pushState({ ...history.state, fmdOverlay: 'zoom' }, '', window.location.href);
    }
    zoomImg.src = src;
    zoomImg.alt = alt || 'Vista ampliada del diseño';
    resetFullImageZoom();
    zoomOverlay.style.display = 'flex';
    setTimeout(() => { if (zoomOverlay.style.display === 'flex') zoomOverlay.classList.add('active'); }, 10);
}

function closeZoom(fromHistory = false) {
    if (fromHistory !== true && zoomOverlay.style.display === 'flex' && history.state?.fmdOverlay === 'zoom') {
        history.back();
        return;
    }
    zoomOverlay.classList.remove('active');
    zoomOverlay.style.display = 'none';
    setTimeout(() => {
        zoomOverlay.style.display = 'none';
        resetFullImageZoom();
    }, 300);
}

function clampFullImageZoomPan() {
    if (!zoomImg || fullImageZoom.scale <= FULL_ZOOM_MIN) {
        fullImageZoom.x = 0;
        fullImageZoom.y = 0;
        return;
    }

    const overflowX = Math.max(0, (zoomImg.clientWidth * (fullImageZoom.scale - 1)) / 2);
    const overflowY = Math.max(0, (zoomImg.clientHeight * (fullImageZoom.scale - 1)) / 2);
    fullImageZoom.x = Math.max(-overflowX, Math.min(overflowX, fullImageZoom.x));
    fullImageZoom.y = Math.max(-overflowY, Math.min(overflowY, fullImageZoom.y));
}

function applyFullImageZoom() {
    clampFullImageZoomPan();
    const isZoomed = fullImageZoom.scale > FULL_ZOOM_MIN;
    zoomImg.style.transform = isZoomed
        ? `translate(${fullImageZoom.x}px, ${fullImageZoom.y}px) scale(${fullImageZoom.scale})`
        : '';
    zoomImg.classList.toggle('zoomed', isZoomed);
    if (fullZoomOutBtn) fullZoomOutBtn.disabled = fullImageZoom.scale <= FULL_ZOOM_MIN;
    if (fullZoomResetBtn) fullZoomResetBtn.disabled = fullImageZoom.scale <= FULL_ZOOM_MIN;
    if (fullZoomInBtn) fullZoomInBtn.disabled = fullImageZoom.scale >= FULL_ZOOM_MAX;
}

function setFullImageZoom(scale) {
    fullImageZoom.scale = Math.max(FULL_ZOOM_MIN, Math.min(FULL_ZOOM_MAX, scale));
    if (fullImageZoom.scale <= FULL_ZOOM_MIN) {
        fullImageZoom.scale = FULL_ZOOM_MIN;
        fullImageZoom.x = 0;
        fullImageZoom.y = 0;
    }
    applyFullImageZoom();
}

function resetFullImageZoom() {
    fullImageZoom = {
        scale: 1,
        x: 0,
        y: 0,
        isDragging: false,
        isPinching: false,
        lastX: 0,
        lastY: 0,
        pointerId: null,
        pinchStartDistance: 0,
        pinchStartScale: 1
    };
    if (zoomImg) {
        zoomImg.style.transform = '';
        zoomImg.classList.remove('zoomed');
    }
}

function onFullZoomWheel(e) {
    if (!zoomOverlay.classList.contains('active')) return;
    e.preventDefault();
    const direction = e.deltaY > 0 ? -1 : 1;
    setFullImageZoom(fullImageZoom.scale + direction * FULL_ZOOM_STEP);
}

function onFullZoomTouchStart(e) {
    if (!zoomOverlay.classList.contains('active')) return;
    if (e.touches.length === 1 && fullImageZoom.scale > FULL_ZOOM_MIN) {
        e.preventDefault();
        fullImageZoom.isDragging = true;
        fullImageZoom.isPinching = false;
        fullImageZoom.lastX = e.touches[0].clientX;
        fullImageZoom.lastY = e.touches[0].clientY;
        return;
    }

    if (e.touches.length < 2) return;
    e.preventDefault();
    fullImageZoom.isPinching = true;
    fullImageZoom.isDragging = false;
    fullImageZoom.pinchStartDistance = getTouchDistance(e.touches);
    fullImageZoom.pinchStartScale = fullImageZoom.scale;
}

function onFullZoomTouchMove(e) {
    if (fullImageZoom.isPinching && e.touches.length >= 2) {
        e.preventDefault();
        const currentDistance = getTouchDistance(e.touches);
        if (!fullImageZoom.pinchStartDistance) return;
        setFullImageZoom(fullImageZoom.pinchStartScale * (currentDistance / fullImageZoom.pinchStartDistance));
        return;
    }

    if (!fullImageZoom.isDragging || fullImageZoom.scale <= FULL_ZOOM_MIN || e.touches.length !== 1) return;
    e.preventDefault();
    const touch = e.touches[0];
    fullImageZoom.x += touch.clientX - fullImageZoom.lastX;
    fullImageZoom.y += touch.clientY - fullImageZoom.lastY;
    fullImageZoom.lastX = touch.clientX;
    fullImageZoom.lastY = touch.clientY;
    applyFullImageZoom();
}

function endFullZoomTouch(e) {
    if (e.touches && e.touches.length >= 2) return;
    fullImageZoom.isDragging = false;
    fullImageZoom.isPinching = false;
    fullImageZoom.pinchStartDistance = 0;
    fullImageZoom.pinchStartScale = fullImageZoom.scale;
    applyFullImageZoom();
}

function onFullZoomPointerDown(e) {
    if (e.pointerType === 'touch' || fullImageZoom.scale <= FULL_ZOOM_MIN) return;
    e.preventDefault();
    fullImageZoom.isDragging = true;
    fullImageZoom.lastX = e.clientX;
    fullImageZoom.lastY = e.clientY;
    fullImageZoom.pointerId = e.pointerId;
    zoomImg.setPointerCapture?.(e.pointerId);
}

function onFullZoomPointerMove(e) {
    if (e.pointerType === 'touch' || !fullImageZoom.isDragging || fullImageZoom.pointerId !== e.pointerId) return;
    e.preventDefault();
    fullImageZoom.x += e.clientX - fullImageZoom.lastX;
    fullImageZoom.y += e.clientY - fullImageZoom.lastY;
    fullImageZoom.lastX = e.clientX;
    fullImageZoom.lastY = e.clientY;
    applyFullImageZoom();
}

function endFullZoomPointerDrag(e) {
    if (e.pointerType === 'touch' || fullImageZoom.pointerId !== e.pointerId) return;
    fullImageZoom.isDragging = false;
    fullImageZoom.pointerId = null;
    applyFullImageZoom();
}

function getActiveCarouselImage() {
    if (!carousel) return null;
    const slides = carousel.querySelectorAll('.carousel-slide img');
    return slides[currentSlide] || slides[0] || null;
}

function clampModalZoomPan() {
    const img = getActiveCarouselImage();
    if (!img || modalImageZoom.scale <= MODAL_ZOOM_MIN) {
        modalImageZoom.x = 0;
        modalImageZoom.y = 0;
        return;
    }

    const slide = img.closest('.carousel-slide');
    const viewportWidth = slide?.clientWidth || carousel?.clientWidth || img.clientWidth;
    const viewportHeight = slide?.clientHeight || img.clientHeight;
    const scaleOverflowX = Math.max(0, ((img.clientWidth * modalImageZoom.scale) - viewportWidth) / 2);
    const scaleOverflowY = Math.max(0, ((img.clientHeight * modalImageZoom.scale) - viewportHeight) / 2);
    modalImageZoom.x = Math.max(-scaleOverflowX, Math.min(scaleOverflowX, modalImageZoom.x));
    modalImageZoom.y = Math.max(-scaleOverflowY, Math.min(scaleOverflowY, modalImageZoom.y));
}

function updateModalZoomControls() {
    if (modalZoomOutBtn) modalZoomOutBtn.disabled = modalImageZoom.scale <= MODAL_ZOOM_MIN;
    if (modalZoomResetBtn) modalZoomResetBtn.disabled = modalImageZoom.scale <= MODAL_ZOOM_MIN;
    if (modalZoomInBtn) modalZoomInBtn.disabled = modalImageZoom.scale >= MODAL_ZOOM_MAX;
}

function applyModalImageZoom() {
    if (!carousel) return;
    const activeImg = getActiveCarouselImage();

    carousel.querySelectorAll('.carousel-slide img').forEach(img => {
        if (img !== activeImg) {
            img.style.transform = '';
            img.classList.remove('is-inline-zoomed', 'is-inline-dragging');
        }
    });

    clampModalZoomPan();
    const isZoomed = modalImageZoom.scale > MODAL_ZOOM_MIN;
    carousel.classList.toggle('is-zoomed', isZoomed);

    if (activeImg) {
        activeImg.style.transform = isZoomed
            ? `translate(${modalImageZoom.x}px, ${modalImageZoom.y}px) scale(${modalImageZoom.scale})`
            : '';
        activeImg.classList.toggle('is-inline-zoomed', isZoomed);
        activeImg.classList.toggle('is-inline-dragging', modalImageZoom.isDragging || modalImageZoom.isPinching);
    }

    updateModalZoomControls();
}

function setModalImageZoom(scale) {
    modalImageZoom.scale = Math.max(MODAL_ZOOM_MIN, Math.min(MODAL_ZOOM_MAX, scale));
    if (modalImageZoom.scale <= MODAL_ZOOM_MIN) {
        modalImageZoom.scale = MODAL_ZOOM_MIN;
        modalImageZoom.x = 0;
        modalImageZoom.y = 0;
    }
    applyModalImageZoom();
}

function resetModalImageZoom() {
    modalImageZoom = {
        scale: 1,
        x: 0,
        y: 0,
        isDragging: false,
        isPinching: false,
        lastX: 0,
        lastY: 0,
        dragMoved: false,
        pointerId: null,
        pinchStartDistance: 0,
        pinchStartScale: 1,
        pinchLastCenterX: 0,
        pinchLastCenterY: 0
    };
    applyModalImageZoom();
}

function isModalImageZoomed() {
    return modalImageZoom.scale > MODAL_ZOOM_MIN;
}

function onModalZoomWheel(e) {
    if (!modal.classList.contains('active')) return;
    const targetImg = e.target.closest?.('.carousel-slide img');
    if (!targetImg) return;

    e.preventDefault();
    const direction = e.deltaY > 0 ? -1 : 1;
    setModalImageZoom(modalImageZoom.scale + direction * MODAL_ZOOM_STEP);
}

function getTouchDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
}

function getTouchCenter(touches) {
    return {
        x: (touches[0].clientX + touches[1].clientX) / 2,
        y: (touches[0].clientY + touches[1].clientY) / 2
    };
}

function getModalZoomCenterOffset(clientX, clientY) {
    const img = getActiveCarouselImage();
    const slide = img?.closest('.carousel-slide');
    const rect = (slide || carousel || img)?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };

    return {
        x: clientX - (rect.left + rect.width / 2),
        y: clientY - (rect.top + rect.height / 2)
    };
}

function onModalZoomTouchStart(e) {
    if (!modal.classList.contains('active')) return;
    const targetImg = e.target.closest?.('.carousel-slide img');
    if (!targetImg) return;

    if (e.touches.length === 1 && isModalImageZoomed()) {
        e.preventDefault();
        modalImageZoom.isDragging = true;
        modalImageZoom.isPinching = false;
        modalImageZoom.lastX = e.touches[0].clientX;
        modalImageZoom.lastY = e.touches[0].clientY;
        modalImageZoom.dragMoved = false;
        applyModalImageZoom();
        return;
    }

    if (e.touches.length < 2) return;

    e.preventDefault();
    modalImageZoom.isPinching = true;
    modalImageZoom.isDragging = false;
    modalImageZoom.pinchStartDistance = getTouchDistance(e.touches);
    modalImageZoom.pinchStartScale = modalImageZoom.scale;
    const center = getTouchCenter(e.touches);
    modalImageZoom.pinchLastCenterX = center.x;
    modalImageZoom.pinchLastCenterY = center.y;
}

function onModalZoomTouchMove(e) {
    if (modalImageZoom.isPinching && e.touches.length >= 2) {
        e.preventDefault();
        const currentDistance = getTouchDistance(e.touches);
        if (!modalImageZoom.pinchStartDistance) return;

        const previousScale = modalImageZoom.scale;
        const center = getTouchCenter(e.touches);
        const centerOffset = getModalZoomCenterOffset(center.x, center.y);
        const nextScale = modalImageZoom.pinchStartScale * (currentDistance / modalImageZoom.pinchStartDistance);
        const clampedScale = Math.max(MODAL_ZOOM_MIN, Math.min(MODAL_ZOOM_MAX, nextScale));
        const ratio = previousScale > 0 ? clampedScale / previousScale : 1;
        const centerMoveX = center.x - modalImageZoom.pinchLastCenterX;
        const centerMoveY = center.y - modalImageZoom.pinchLastCenterY;

        modalImageZoom.x = centerOffset.x - (centerOffset.x - modalImageZoom.x) * ratio + centerMoveX;
        modalImageZoom.y = centerOffset.y - (centerOffset.y - modalImageZoom.y) * ratio + centerMoveY;
        modalImageZoom.pinchLastCenterX = center.x;
        modalImageZoom.pinchLastCenterY = center.y;
        setModalImageZoom(clampedScale);
        return;
    }

    if (!modalImageZoom.isDragging || !isModalImageZoomed() || e.touches.length !== 1) return;

    e.preventDefault();
    const touch = e.touches[0];
    const dx = touch.clientX - modalImageZoom.lastX;
    const dy = touch.clientY - modalImageZoom.lastY;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) modalImageZoom.dragMoved = true;
    modalImageZoom.x += dx;
    modalImageZoom.y += dy;
    modalImageZoom.lastX = touch.clientX;
    modalImageZoom.lastY = touch.clientY;
    applyModalImageZoom();
}

function endModalZoomTouch(e) {
    if (e.touches && e.touches.length >= 2) return;

    modalImageZoom.isPinching = false;
    modalImageZoom.isDragging = false;
    modalImageZoom.pinchStartDistance = 0;
    modalImageZoom.pinchStartScale = modalImageZoom.scale;
    applyModalImageZoom();
}

function onModalZoomPointerDown(e) {
    if (e.pointerType === 'touch') return;
    if (modalImageZoom.isPinching) return;
    if (!isModalImageZoomed()) return;
    const targetImg = e.target.closest?.('.carousel-slide img');
    if (!targetImg) return;

    e.preventDefault();
    modalImageZoom.isDragging = true;
    modalImageZoom.lastX = e.clientX;
    modalImageZoom.lastY = e.clientY;
    modalImageZoom.dragMoved = false;
    modalImageZoom.pointerId = e.pointerId;
    targetImg.setPointerCapture?.(e.pointerId);
    applyModalImageZoom();
}

function onModalZoomPointerMove(e) {
    if (e.pointerType === 'touch') return;
    if (modalImageZoom.isPinching) return;
    if (!modalImageZoom.isDragging || modalImageZoom.pointerId !== e.pointerId) return;

    e.preventDefault();
    const dx = e.clientX - modalImageZoom.lastX;
    const dy = e.clientY - modalImageZoom.lastY;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) modalImageZoom.dragMoved = true;
    modalImageZoom.x += dx;
    modalImageZoom.y += dy;
    modalImageZoom.lastX = e.clientX;
    modalImageZoom.lastY = e.clientY;
    applyModalImageZoom();
}

function endModalZoomPointerDrag(e) {
    if (e.pointerType === 'touch') return;
    if (modalImageZoom.pointerId !== null && e.pointerId !== modalImageZoom.pointerId) return;
    modalImageZoom.isDragging = false;
    modalImageZoom.pointerId = null;
    applyModalImageZoom();
}

// Event listeners para carousel - se agregan en openModal() después de cargar imágenes
function attachCarouselListeners() {
    clearTimeout(carouselScrollTimer);
    carouselTouchActive = false;
    // Remover listeners previos si existen
    carousel.removeEventListener('scroll', onCarouselScroll);
    carousel.removeEventListener('scrollend', settleCarouselSlide);
    carousel.removeEventListener('touchstart', onCarouselTouchStart);
    carousel.removeEventListener('touchend', onCarouselTouchEnd);
    carousel.removeEventListener('touchcancel', onCarouselTouchEnd);
    carousel.removeEventListener('click', onCarouselClick);
    carousel.removeEventListener('wheel', onModalZoomWheel);
    carousel.removeEventListener('touchstart', onModalZoomTouchStart);
    carousel.removeEventListener('touchmove', onModalZoomTouchMove);
    carousel.removeEventListener('touchend', endModalZoomTouch);
    carousel.removeEventListener('touchcancel', endModalZoomTouch);
    carousel.removeEventListener('pointerdown', onModalZoomPointerDown);
    carousel.removeEventListener('pointermove', onModalZoomPointerMove);
    carousel.removeEventListener('pointerup', endModalZoomPointerDrag);
    carousel.removeEventListener('pointercancel', endModalZoomPointerDrag);
    
    // Agregár listeners frescos
    carousel.addEventListener('scroll', onCarouselScroll, { passive: true });
    carousel.addEventListener('scrollend', settleCarouselSlide, { passive: true });
    carousel.addEventListener('touchstart', onCarouselTouchStart, { passive: true });
    carousel.addEventListener('touchend', onCarouselTouchEnd, { passive: true });
    carousel.addEventListener('touchcancel', onCarouselTouchEnd, { passive: true });
    carousel.addEventListener('click', onCarouselClick);
    carousel.addEventListener('wheel', onModalZoomWheel, { passive: false });
    carousel.addEventListener('touchstart', onModalZoomTouchStart, { passive: false });
    carousel.addEventListener('touchmove', onModalZoomTouchMove, { passive: false });
    carousel.addEventListener('touchend', endModalZoomTouch);
    carousel.addEventListener('touchcancel', endModalZoomTouch);
    carousel.addEventListener('pointerdown', onModalZoomPointerDown);
    carousel.addEventListener('pointermove', onModalZoomPointerMove);
    carousel.addEventListener('pointerup', endModalZoomPointerDrag);
    carousel.addEventListener('pointercancel', endModalZoomPointerDrag);
    
    // Forzar scroll a 0 y actualizar state
    carousel.scrollLeft = 0;
}

function onCarouselScroll() {
    clearTimeout(carouselScrollTimer);
    carouselScrollTimer = setTimeout(settleCarouselSlide, 150);
}

function onCarouselTouchStart() {
    carouselTouchActive = true;
    clearTimeout(carouselScrollTimer);
}

function onCarouselTouchEnd(event) {
    carouselTouchActive = Boolean(event.touches?.length);
    if (!carouselTouchActive) onCarouselScroll();
}

function settleCarouselSlide() {
    if (isScrolling || carouselTouchActive || isModalImageZoomed() || !modal.classList.contains('active')) return;
    clearTimeout(carouselScrollTimer);
    
    const slideWidth = carousel.offsetWidth;
    if (slideWidth <= 0) return;
    
    const scrollLeft = carousel.scrollLeft;
    // Calcular qué slide está más visible
    const newSlide = Math.round(scrollLeft / slideWidth);
    const images = getModalImages();
    const maxSlide = Math.max(0, images.length - 1);
    
    if (newSlide !== currentSlide && newSlide >= 0 && newSlide <= maxSlide) {
        currentSlide = newSlide;
        const activeCatalogRef = currentModalSourceRefs[newSlide];
        applyCatalogPreviewSelection(activeCatalogRef, true);
        resetModalImageZoom();
        updateModalInfo();
    }
}

function applyCatalogPreviewSelection(ref, fromCarousel = false) {
    // In Slayer the gallery is for viewing; changing the order requires an explicit choice.
    if (fromCarousel && BAND_LANDING_BAND === 'Slayer') return;
    if (fromCarousel && currentProduct?.carouselPreviewOnly) return;
    if (ref?.role === 'back' && normalizeText(currentCatalogDesign?.band) === 'slayer') {
        const choice = getCatalogDesignBackChoices().find(back => back.productId === ref.productId && back.variantIndex === ref.variantIndex);
        if (choice) {
            selectedCatalogBackRef = choice;
            selectedTypographicBack = null;
            selectedCatalogBackDeferred = false;
            selectedBackIndex = -1;
            selectPrintMode('double');
        }
        return;
    }
    if (ref?.role !== 'front') return;
    selectedCatalogFrontRef = ref;
    if (ref.color && selectedColor !== ref.color) {
        selectedColor = ref.color;
        document.querySelectorAll('#colorSelector button').forEach(button => {
            button.classList.toggle('active', button.dataset.color === ref.color);
            button.style.cssText = '';
        });
    }
    const previewPrintMode = normalizeText(ref.defaultPrintMode || '');
    if ((previewPrintMode === 'double' || previewPrintMode === 'doble') && selectedPrintMode !== 'double') {
        selectPrintMode('double');
    } else if ((previewPrintMode === 'simple' || previewPrintMode === 'frontal') && selectedPrintMode !== 'simple') {
        selectPrintMode('simple');
    }
    if (!ref.autoSelectBack || !currentCatalogDesign) return;

    const targetBack = getCatalogDesignBackChoices().find(back => (
        normalizeText(back.selectionLabel || back.label) === normalizeText(ref.autoSelectBack)
    ));
    if (!targetBack) return;

    selectedCatalogBackRef = targetBack;
    selectedTypographicBack = null;
    selectedCatalogBackDeferred = false;
    selectedBackIndex = -1;
    if (selectedPrintMode !== 'double') selectPrintMode('double');
}

function updateSlayerGalleryChoice() {
    let button = document.getElementById('slayerGalleryChoice');
    if (BAND_LANDING_BAND !== 'Slayer') {
        if (button) button.hidden = true;
        return;
    }
    if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.id = 'slayerGalleryChoice';
        button.addEventListener('click', () => {
            applyCatalogPreviewSelection(currentModalSourceRefs[currentSlide]);
            updateModalInfo();
        });
        carouselDots.after(button);
    }
    const ref = currentModalSourceRefs[currentSlide];
    const selected = ref?.role === 'back' ? selectedCatalogBackRef : selectedCatalogFrontRef;
    const same = ref && selected && Number(ref.productId) === Number(selected.productId)
        && Number(ref.variantIndex) === Number(selected.variantIndex);
    button.hidden = !ref || same || document.getElementById('modalPurchaseFlow')?.dataset.quickPurchase === 'true';
    button.textContent = ref?.role === 'back' ? 'Usar este dorso' : 'Usar este frente';
}

function onCarouselClick(e) {
    if (isScrolling) return;
    if (modalImageZoom.dragMoved) {
        modalImageZoom.dragMoved = false;
        return;
    }
    if (isModalImageZoomed()) return;
    const img = e.target.closest('img');
    if (img) openZoom(img.src);
}

function goToSlide(index, smooth = true) {
    clearTimeout(carouselScrollTimer);
    const images = getModalImages();
    if (!images.length) return;
    
    // Asegurar que el índice está dentro del rango válido
    const validIndex = Math.max(0, Math.min(index, images.length - 1));
    currentSlide = validIndex;
    const activeCatalogRef = currentModalSourceRefs[validIndex];
    applyCatalogPreviewSelection(activeCatalogRef, true);
    resetModalImageZoom();
    
    // Calcular la posición de scroll
    const slideWidth = carousel.offsetWidth;
    const targetScrollLeft = validIndex * slideWidth;
    
    // Usar scroll suave si se especifica (clicks en flechas/dots)
    // Sin suave para swipes (más responsivo)
    if (smooth && carousel.scrollTo) {
        try {
            carousel.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
        } catch (e) {
            carousel.scrollLeft = targetScrollLeft;
        }
    } else {
        carousel.scrollLeft = targetScrollLeft;
    }
    
    // Actualizar UI
    updateModalInfo();
}

document.getElementById('carouselPrev').addEventListener('click', () => {
    goToSlide(currentSlide - 1, true); // smooth = true para clicks
});

document.getElementById('carouselNext').addEventListener('click', () => {
    goToSlide(currentSlide + 1, true); // smooth = true para clicks
});

if (modalZoomInBtn) {
    modalZoomInBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setModalImageZoom(modalImageZoom.scale + MODAL_ZOOM_STEP);
    });
}

if (modalZoomOutBtn) {
    modalZoomOutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setModalImageZoom(modalImageZoom.scale - MODAL_ZOOM_STEP);
    });
}

if (modalZoomResetBtn) {
    modalZoomResetBtn.addEventListener('click', (e) => {
        e.preventDefault();
        resetModalImageZoom();
    });
}

if (fullZoomInBtn) {
    fullZoomInBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setFullImageZoom(fullImageZoom.scale + FULL_ZOOM_STEP);
    });
}

if (fullZoomOutBtn) {
    fullZoomOutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setFullImageZoom(fullImageZoom.scale - FULL_ZOOM_STEP);
    });
}

if (fullZoomResetBtn) {
    fullZoomResetBtn.addEventListener('click', (e) => {
        e.preventDefault();
        resetFullImageZoom();
    });
}

function getModalDisplayGarmentSuffix() {
    if (selectedModalGarment === 'buzo') return 'Buzo cuello redondo';
    if (selectedModalGarment === 'hoodie') return 'Hoodie';
    return '';
}

function stripGarmentPrefixFromName(name) {
    return String(name || '')
        .replace(/^\s*(buzo\s+cuello\s+redondo|buzo|hoodie|remera)\s+/i, '')
        .trim();
}

function cleanPublicText(text = '') {
    return getPublicCommerceText(String(text || ''))
        .replace(/Killing\s+Is\s+my\s+Bussines/gi, 'Killing Is My Business')
        .replace(/Killing\s+Is\s+my\s+bussines/gi, 'Killing Is My Business')
        .replace(/Killing\s+is\s+My\s+Business/gi, 'Killing Is My Business');
}

function cleanCatalogCardText(text = '') {
    return cleanPublicText(text)
        .replace(/\s*-\s*dise(?:n|ñ)os sugeridos\s*$/i, '')
        .trim();
}

function getPublicProductYear(product) {
    const id = Number(product?.id ?? product?.productId);
    const metallicaYears = {
        1060: 1984,
        1061: 1986,
        1062: 1988
    };
    return metallicaYears[id] || product?.year || '';
}

function getPublicProductCategoryLabel(product) {
    if (product?.band) return product.band;
    const category = normalizeText(product?.category);
    if (category === 'bandas sugeridas' || category === 'hoodies otras bandas') return 'FMD';
    return getCategoryLabel(product?.category);
}

function cleanVariantNameForModal(product, variantName = '') {
    let name = String(variantName || '').trim();
    if (!name) return '';

    const productName = String(product?.name || '').trim();
    if (productName && normalizeText(name).startsWith(normalizeText(productName))) {
        name = name.slice(productName.length).trim();
    }

    name = name.replace(/^\s*[-:–—]\s*/, '').trim();
    name = name.replace(/\s*-\s*(remera|hoodie|buzo\s+cuello\s+redondo|buzo)\s*$/i, '').trim();
    return name;
}

function getProductDisplayName(product, variantName = '') {
    if (!product) return '';
    const garmentSuffix = getModalDisplayGarmentSuffix();
    const baseName = cleanPublicText(garmentSuffix ? stripGarmentPrefixFromName(product.name) : product.name);
    const cleanVariantName = cleanPublicText(cleanVariantNameForModal(product, variantName));

    if (garmentSuffix) {
        const variantWithoutGarment = cleanVariantName;
        return variantWithoutGarment && normalizeText(variantWithoutGarment) !== normalizeText(baseName)
            ? `${variantWithoutGarment} - ${garmentSuffix}`
            : `${baseName} - ${garmentSuffix}`;
    }

    if (!cleanVariantName || normalizeText(cleanVariantName) === normalizeText(baseName)) return baseName;
    return `${baseName} - ${cleanVariantName}`;
}

function updateModalInfo() {
    updateSlayerGalleryChoice();
    if (!currentProduct) return;
    syncSelectedModalGarmentWithActiveVariant();
    updateModalGarmentUI();
    const images = getModalImages();
    const activeVariantIndex = getActiveVariantIndex();
    const activeVariantName = images?.[currentSlide]?.name?.trim() || '';
    let displayName = currentCatalogDesign?.publicName || getProductDisplayName(currentProduct, activeVariantName);
    if (currentCatalogDesign && selectedCatalogFrontRef?.selectionLabel && !currentProduct.carouselPreviewOnly) {
        displayName = `${currentCatalogDesign.publicName} · ${selectedCatalogFrontRef.selectionLabel}`;
    }
    const slayerPreview = normalizeText(currentCatalogDesign?.band) === 'slayer' ? currentModalSourceRefs[currentSlide] : null;
    if (slayerPreview) displayName = `${currentCatalogDesign.publicName} · ${slayerPreview.previewLabel || slayerPreview.label}`;
    const slayerGarmentLabel = currentProduct.category === 'Slayer' ? getSlayerPreferredGarmentLabel() : '';
    if (slayerGarmentLabel && !activeVariantName) displayName = `${cleanPublicText(currentProduct.name)} - ${slayerGarmentLabel}`;
    if (BAND_LANDING_BAND === 'Slayer') {
        displayName = document.getElementById('modalPurchaseFlow')?.dataset.quickPurchase === 'true'
            ? currentCatalogDesign.publicName
            : displayName.replace(/\s*[-·]\s*Mock nuevo/gi, '');
    }
    document.getElementById('modalName').textContent = displayName;
    
    // Actualizar código del producto
    const code = slayerPreview?.role === 'back'
        ? cart.generateCode(slayerPreview.productId, slayerPreview.variantIndex)
        : getCurrentCatalogOrderCode(activeVariantIndex);
    const displayCodeEl = document.getElementById('displayCode');
    if (displayCodeEl) displayCodeEl.textContent = code;
    
    // Actualizar breadcrumb
    const breadcrumbCategory = document.getElementById('breadcrumbCategory');
    const breadcrumbProduct = document.getElementById('breadcrumbProduct');
    if (breadcrumbCategory) breadcrumbCategory.textContent = getCategoryLabel(currentProduct.category);
    if (breadcrumbProduct) breadcrumbProduct.textContent = displayName;
    
    // Actualizar contador de productos
    updateProductCounter();
    
    const modalMetaLabel = currentCatalogDesign?.band || currentProduct.band || getCategoryLabel(currentProduct.category);
    const modalMeta = document.getElementById('modalMeta');
    const band = getCatalogBandLabel(currentProduct);
    const landingUrl = getBandLandingUrl(band);
    const sameArchive = isBandLandingMode() && normalizeText(band) === normalizeText(BAND_LANDING_BAND);
    const bandLink = document.createElement('a');
    bandLink.className = 'modal-band-link';
    bandLink.textContent = modalMetaLabel;
    bandLink.href = sameArchive ? '#catalogoPrincipal' : landingUrl || `/?banda=${encodeURIComponent(band)}#catalogoPrincipal`;
    bandLink.setAttribute('aria-label', `Ver todos los diseños de ${band}`);
    bandLink.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if (sameArchive || (!isBandLandingMode() && !landingUrl)) {
            event.preventDefault();
            closeModal(false, false);
            if (sameArchive) {
                showBandLandingFullArchive();
                scrollToSection('catalogoPrincipal');
            } else openBandAccess(band);
        }
    });
    modalMeta.replaceChildren();
    if (!currentCatalogDesign && currentProduct.year) modalMeta.append(`${currentProduct.year} · `);
    modalMeta.appendChild(bandLink);
    const fmdBadge = currentCatalogDesign?.designId === 'iron-maiden-eddie-argentina-estadio-huracan-fmd'
        ? null
        : currentCatalogDesign?.badges?.length
        ? { label: getPublicBadgeLabel(currentCatalogDesign.badges[0]), description: 'Diseño creado por FMD.' }
        : getFmdBadgeData(currentProduct, activeVariantIndex);
    const modalDesc = document.getElementById('modalDesc');
    modalDesc.innerHTML = `${fmdBadge ? `<span class="fmd-original-badge modal-fmd-original-badge">${fmdBadge.label}</span><span class="modal-fmd-original-copy">${fmdBadge.description}</span>` : ''}${getPublicCommerceText(currentProduct.desc || '')}`;
    modalDesc.classList.toggle('is-hidden', Boolean(currentCatalogDesign) && !currentProduct.showDescriptionInModal);
    updateModalSizeRange();
    
    // Actualizar precios según selector adulto/chico
    updateModalPrices();
    
    document.getElementById('modalCounter').textContent = `${currentSlide + 1}/${images.length}`;
    const shouldShowBadge = currentProduct.carouselPreviewOnly
        ? selectedPrintMode === 'double'
        : isDoubleByDefault(currentProduct) || DORSO_CATEGORIES.has(currentProduct.category);
    document.getElementById('badgeDoble').style.display = shouldShowBadge ? 'block' : 'none';
    const variantNameEl = document.getElementById('variantName');
    if (variantNameEl) {
        variantNameEl.textContent = '';
        variantNameEl.style.display = 'none';
    }
    const modalWaBtn = document.getElementById('modalWaBtn');
    if (modalWaBtn) {
        modalWaBtn.onclick = (e) => {
            e.preventDefault();
            consultCurrentDesign();
        };
        modalWaBtn.href = '#';
    }
    renderBackExamples();
    renderDorsoSelector(); // Renderizar selector de dorso
    updateCatalogDesignReferenceNote();
    renderAlbumGarmentFilter();
    updateDobleWaLink();
    document.querySelectorAll('.carousel-dot').forEach((dot, i) => { dot.classList.toggle('active', i === currentSlide); });
    updateShareLinks();
    renderRelatedProducts(currentProduct.category);
}

function getUniverseProducts(universe, includeArchive = true) {
    const allowedTiers = includeArchive ? PUBLIC_VISIBILITY_TIERS : SHOWCASE_VISIBILITY_TIERS;
    return db
        .filter(product => productBelongsToUniverse(product, universe))
        .filter(product => allowedTiers.has(product.visibilityTier))
        .sort(compareProductsByVisibilityThenPriority);
}

function renderUniverseShowcases() {
    const host = document.getElementById('universeShowcaseList');
    if (!host || !Array.isArray(db) || !db.length) return;

    host.innerHTML = UNIVERSE_SHOWCASE_DEFINITIONS.map(definition => {
        const previewProducts = getUniverseProducts(definition.universe, false);
        const totalProducts = getUniverseProducts(definition.universe, true).length;
        const visibleProducts = previewProducts.slice(0, definition.limit);
        const cards = visibleProducts.map(product => `
            <article class="universe-showcase-card" onclick="openModal(${product.id})">
                <img src="${product.img}" alt="${product.name}" loading="lazy" decoding="async">
                <div class="universe-showcase-card-copy">
                    <strong>${product.name}</strong>
                    <span>${product.band || 'FMD'} · ${product.visibilityTier}</span>
                </div>
            </article>
        `).join('');

        return `
            <article class="universe-showcase ${definition.primary ? 'is-primary' : ''}">
                <div class="universe-showcase-header">
                    <div>
                        <h3 class="universe-showcase-title">${definition.universe}</h3>
                        <p class="universe-showcase-meta">${totalProducts} productos disponibles</p>
                    </div>
                    <button type="button" class="universe-showcase-all" onclick="showUniverse('${definition.universe}')">VER TODO</button>
                </div>
                <div class="universe-showcase-grid ${definition.limit > 4 ? 'is-wide' : ''}">
                    ${cards}
                </div>
            </article>
        `;
    }).join('');
}

function resetCatalogPagination() {
    catalogVisibleLimit = !isBandLandingMode() && requestedBandLandingGarment === 'sin_mangas' ? Number.MAX_SAFE_INTEGER : CATALOG_INITIAL_VISIBLE_LIMIT;
    megadethVisibleLimit = MEGADETH_PAGE_SIZE;
}

function showUniverse(universe) {
    currentUniverse = universe;
    currentCategory = null;
    currentSearch = '';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.classList.remove('visible');
    resetCatalogPagination();
    document.querySelectorAll('.cat-btn, .filter-pill').forEach(button => button.classList.remove('active'));
    syncCatalogQuickFilters(null);
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

function showCompleteCatalog() {
    clearCatalogState();
    currentCategory = null;
    resetCatalogPagination();
    document.querySelectorAll('.cat-btn, .filter-pill').forEach(button => button.classList.remove('active'));
    const allPill = document.querySelector('.filter-pill[data-filter="all"]');
    if (allPill) allPill.classList.add('active');
    syncCatalogQuickFilters('all');
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

window.showUniverse = showUniverse;
window.showCompleteCatalog = showCompleteCatalog;

function getCatalogDesignStartingPrice(design) {
    // All designs use the same garment tariff.
    return design?.isPersonalized ? PRECIOS.simple_personalizado : PRECIOS.simple;
}

function getBandLandingDesignStartingPrice(design, garment = bandLandingGarment) {
    if (garment === 'hoodie') {
        return PRECIOS_HOODIES.simple + (design?.isPersonalized ? PERSONALIZADO_EXTRA : 0);
    }
    if (garment === 'buzo_cuello_redondo') {
        return PRECIOS_BUZO_REDONDO.simple + (design?.isPersonalized ? PERSONALIZADO_EXTRA : 0);
    }
    return getCatalogDesignStartingPrice(design);
}

function getCatalogDesignCardCtaLabel(garment = 'remera') {
    return /hoodie/i.test(garment) ? 'Elegí tu hoodie' : /buzo/i.test(garment) ? 'Elegí tu buzo' : 'Elegí tu remera';
}

function getCatalogDesignCardPriceText(design, preview, selectedGarment = bandLandingGarment) {
    const garment = selectedGarment || preview?.garment || 'remera';
    const prices = getCommercialPrices({ garment, color: preview?.color || 'negro' });
    const double = /double|doble/.test(normalizeText(preview?.defaultPrintMode || design?.defaultPrintMode || ''));
    const extra = getPersonalizationExtra(design?.isPersonalized, double, double ? 2 : 1);
    return double ? `Frente y dorso $${(prices.doble + extra).toLocaleString('es-AR')}`
        : `Solo frente desde $${(prices.simple + extra).toLocaleString('es-AR')}`;
}

function isSimpleFrontPreview(preview) {
    const printMode = normalizeText(preview?.defaultPrintMode || '');
    const presentation = normalizeText(`${preview?.label || ''} ${preview?.name || ''} ${preview?.alt || ''} ${preview?.image || ''}`);
    return printMode !== 'double'
        && printMode !== 'doble'
        && !presentation.includes('frente y dorso')
        && !presentation.includes('doble estampa');
}

function chooseCleanCatalogPreview(previews, colorKey = '') {
    const candidates = Array.isArray(previews) ? previews : [];
    const colorMatches = colorKey
        ? candidates.filter(item => normalizeText(item.color) === colorKey)
        : candidates;
    const pool = colorMatches.length ? colorMatches : candidates;
    return pool.find(item => item.preferredPreview && isSimpleFrontPreview(item))
        || pool.find(isSimpleFrontPreview)
        || pool.find(item => item.preferredPreview)
        || pool[0]
        || null;
}

function getBandLandingDesignPreview(design, garment = bandLandingGarment) {
    if (!isBandLandingMode() || !garment) return design?.front || null;
    if (garment === 'sin_mangas') {
        return chooseCleanCatalogPreview(getCatalogDesignFrontRefs(design).filter(ref => ref.role === 'front' && ref.garmentStyle === 'sin_mangas'));
    }
    if (!(design?.availableGarments || []).includes(garment)) return null;
    const garmentPreviews = design?.previewsByGarment?.[garment] || [];
    const previews = garment === 'remera' && ['slayer', 'kreator'].includes(normalizeText(BAND_LANDING_BAND))
        ? garmentPreviews.filter(ref => ref.garmentStyle !== 'sin_mangas')
        : garmentPreviews;
    if (garmentPreviews.length && !previews.length) return null;
    if (normalizeText(BAND_LANDING_BAND) === 'helloween') {
        return chooseCleanCatalogPreview(previews) || design?.front || null;
    }
    return previews.find(item => item.preferredPreview)
        || previews[0]
        || design?.front
        || null;
}

function getCatalogDesignSleevelessPreview(design) {
    return chooseCleanCatalogPreview(getCatalogDesignFrontRefs(design).filter(ref => (
        ref.role === 'front' && ref.garmentStyle === 'sin_mangas'
    )));
}

function selectCatalogBandGarment(garment = '') {
    if (isBandLandingMode()) {
        selectBandLandingCollection('');
        selectBandLandingGarment(garment === 'sin_mangas' ? garment : 'remera');
        return;
    }
    currentGarmentFilter = garment === 'sin_mangas' ? garment : null;
    resetCatalogPagination();
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

window.selectCatalogBandGarment = selectCatalogBandGarment;

function getIorioDesignStage(design) {
    const id=String(design?.designId || '');
    if (id.startsWith('hermetica-') || normalizeText(design?.band)==='hermetica') return 'hermetica';
    if (id.startsWith('v8-') && id!=='v8-hermetica-almafuerte-iorio') return 'v8';
    if (id.startsWith('almafuerte-') || id.includes('almafuerte-en-vida') || id==='cd-almafuerte-en-vida--p5118' || id==='ricardo-iorio-unas-estrofas-mas' || normalizeText(design?.band)==='almafuerte') return 'almafuerte';
    return 'solista';
}

function getCatalogSleevelessBand(design) {
    return getIorioDesignStage(design)==='almafuerte' ? 'Almafuerte' : design.band;
}

function getCatalogSleevelessRows(designs) {
    return designs.flatMap(design => {
        const seen = new Set();
        return getCatalogDesignFrontRefs(design)
            .filter(ref => ref.role === 'front' && ref.garmentStyle === 'sin_mangas')
            .filter(ref => {
                const key = `${ref.image}|${ref.color || ''}`;
                if (seen.has(key)) return false;
                seen.add(key); return true;
            })
            .sort((a,b) => Number(a.color === 'blanco') - Number(b.color === 'blanco'))
            .map(displayPreview => ({...design, displayGarment:'sin_mangas', displayPreview}));
    });
}

function initializeSleevelessSummerView() {
    if (isBandLandingMode() || requestedBandLandingGarment !== 'sin_mangas') return;
    document.body.classList.add('sleeveless-summer-view');
    document.title = 'Sin mangas · Todas las bandas | FIVE MAGICS DESIGNS';
    const hero = document.querySelector('#heroSection .hero-content');
    if (hero) hero.innerHTML = '<p class="hero-welcome">FIVE MAGICS DESIGNS® · TODAS LAS BANDAS</p><h1 class="hero-brand">SIN MANGAS</h1><p class="hero-description">Todas las bandas. Elegí tu diseño, color y talle.</p><a href="/" class="summer-back-link">Explorar el catálogo completo</a>';
    const filter = document.createElement('div');
    filter.className = 'summer-band-filter';
    const label = document.createElement('label'); label.htmlFor='summerBandFilter';label.textContent='Elegí tu banda';
    const select = document.createElement('select');select.id='summerBandFilter';
    const bands = [...new Set(getCatalogSleevelessRows(catalogDesigns).map(row=>getCatalogSleevelessBand(row)))].sort((a,b)=>a.localeCompare(b,'es'));
    select.add(new Option('Todas las bandas',''));
    bands.forEach(band=>select.add(new Option(band,band)));
    const requested = new URLSearchParams(location.search).get('banda');
    currentCategory = bands.includes(requested) ? requested : null;
    select.value = currentCategory || '';
    select.onchange = () => {
        currentCategory = select.value || null; currentGarmentFilter='sin_mangas'; currentSearch='';
        if(searchInput)searchInput.value='';searchClear?.classList.remove('visible');
        const url=new URL(location.href);url.searchParams.set('prenda','sin_mangas');
        if(currentCategory)url.searchParams.set('banda',currentCategory);else url.searchParams.delete('banda');
        history.replaceState(history.state,'',url);resetCatalogPagination();catalogVisibleLimit=Number.MAX_SAFE_INTEGER;filterProducts();
    };
    filter.append(label,select);document.getElementById('catalogoPrincipal').prepend(filter);
    currentGarmentFilter='sin_mangas';catalogVisibleLimit=Number.MAX_SAFE_INTEGER;filterProducts();
}

function renderBandSleevelessShowcase(designs) {
    // Megadeth retains its complete, dedicated summer collection.
    if (document.getElementById('megadethSleevelessCollection')) return;
    let section = document.getElementById('bandSummerSleeveless');
    const band = isBandLandingMode() ? BAND_LANDING_BAND : currentCategory;
    const garment = isBandLandingMode() ? bandLandingGarment : currentGarmentFilter;
    const canShow = band && !currentSearch && !bandLandingOuterwear && currentGarmentFilter !== 'abrigo' && garment !== 'sin_mangas';
    const almafuerteFeatured = BAND_LANDING_BAND === 'Ricardo Iorio';
    const scoped = canShow ? catalogDesigns.filter(design => almafuerteFeatured ? getCatalogSleevelessBand(design) === 'Almafuerte' : normalizeText(design.band) === normalizeText(band)) : [];
    const order = new Map(designs.map((design,index)=>[design.designId,index]));
    scoped.sort((a,b)=>(order.get(a.designId)??Infinity)-(order.get(b.designId)??Infinity));
    const rows = getCatalogSleevelessRows(scoped);
    if (!rows.length) { section?.remove();return; }
    if (!section) {
        section=document.createElement('section');section.id='bandSummerSleeveless';section.className='catalog-band-sleeveless';
        const hero=document.querySelector('section.hero, .band-landing-hero');
        if(isBandLandingMode() && hero)(document.querySelector('.iorio-stage-nav') || hero).after(section);else productsGrid.before(section);
    }
    section.replaceChildren();
    const heading=document.createElement('h2');heading.textContent=almafuerteFeatured ? 'ALMAFUERTE · COLECCIÓN SIN MANGAS' : `SIN MANGAS · ${band}`;section.append(heading);
    const grid=document.createElement('div');grid.className='summer-preview-grid';
    const previewRows = rows.filter((row,index) => rows.findIndex(other=>other.designId===row.designId)===index).slice(0,4);
    const white = rows.find(row=>row.displayPreview.color==='blanco' && !previewRows.some(other=>other.displayPreview.color==='blanco'));
    if(white && previewRows.length===4)previewRows[3]=white;
    previewRows.forEach(row=>{
        const ref=row.displayPreview;const button=document.createElement('button');button.type='button';button.className='summer-preview-card';
        const img=document.createElement('img');img.src=ref.image;img.alt=`${row.publicName} · Sin mangas ${ref.color==='blanco'?'blanca':'negra'}`;img.loading='lazy';img.decoding='async';img.width=1080;img.height=1350;
        const title=document.createElement('strong');title.textContent=row.publicName;
        const color=document.createElement('span');color.textContent=ref.color==='blanco'?'Blanca':'Negra';
        button.append(img,title,color);button.onclick=()=>openCatalogDesignPreview(row.designId,'sin_mangas',/doble|double/.test(ref.defaultPrintMode)?'double':'simple',ref.image);grid.append(button);
    });
    const link=document.createElement('a');link.className='catalog-quick-filter';link.href=`/?prenda=sin_mangas&banda=${encodeURIComponent(almafuerteFeatured ? 'Almafuerte' : band)}`;link.textContent='VER TODAS LAS SIN MANGAS';
    section.append(grid,link);
}

function getCatalogDesignSearchText(design) {
    const sourceProducts = (design?.sourceProductIds || [])
        .map(id => db.find(product => Number(product.id) === Number(id)))
        .filter(Boolean);
    const refs = [
        ...Object.values(design?.previewsByGarment || {}).flat(),
        ...(design?.backOptions || [])
    ];
    return normalizeText([
        design?.designId,
        design?.publicName,
        design?.band,
        design?.orderCodeBase,
        ...(design?.designFamilyIds || []),
        ...sourceProducts.flatMap(product => [product.name, product.category, product.album, product.description, ...(product.tags || []), ...[product.songs,product.tracks,product.tracklist,product.searchTerms].flatMap(value=>Array.isArray(value)?value.map(track=>typeof track==='string'?track:track?.title||track?.name||''):typeof value==='string'?[value]:[])]),
        ...refs.flatMap(ref => [ref.name, ref.label, ref.selectionLabel, ref.previewLabel])
    ].filter(Boolean).join(' '));
}

function getCatalogDesignSearchRef(design, query) {
    const normalizedQuery = normalizeText(query);
    if (!design || !normalizedQuery) return null;

    const refs = [
        ...(design?.backOptions || []),
        ...Object.values(design?.previewsByGarment || {}).flat()
    ];
    return refs.find(ref => normalizeText([
        ref.name,
        ref.label,
        ref.selectionLabel,
        ref.previewLabel
    ].filter(Boolean).join(' ')).includes(normalizedQuery)) || null;
}

function getCatalogDesignExactCodeRef(design, query) {
    const codeData = parseProductCode(query);
    if (!design || !codeData) return null;
    if(db.some(product=>Number(product.id)===codeData.id&&product.catalogAliasOf===design.designId))return design.front;
    if (!Number.isFinite(codeData.variantIndex)) return null;

    const refs = [
        ...Object.values(design.previewsByGarment || {}).flat(),
        ...(design.backOptions || [])
    ];
    return refs.find(ref => {
        if (Number(ref.productId) !== Number(codeData.id)) return false;
        const product = db.find(item => Number(item.id) === Number(ref.productId));
        return Number(ref.variantIndex) === getRawVariantIndexFromOrderCode(product, codeData.variantIndex);
    }) || null;
}

function getBandLandingAlbumOrderIndex(design) {
    if (!BAND_LANDING_ALBUM_ORDER_INDEX.size) return Number.MAX_SAFE_INTEGER;
    const indexes = (design?.sourceProductIds || [])
        .map(id => db.find(product => Number(product.id) === Number(id)))
        .map(product => BAND_LANDING_ALBUM_ORDER_INDEX.get(normalizeText(product?.album || '')))
        .filter(index => Number.isInteger(index));
    return indexes.length ? Math.min(...indexes) : Number.MAX_SAFE_INTEGER;
}

function catalogDesignBandExists(value) {
    const band = normalizeText(value);
    return Boolean(band) && catalogDesigns.some(design => normalizeText(design.band) === band);
}

function getCatalogDesignResults() {
    if (!ENABLE_CATALOG_DESIGN_RENDER || !catalogDesigns.length || currentGarmentFilter === 'abrigo') return null;

    let scopedDesigns = isBandLandingMode()
        ? catalogDesigns.filter(isCatalogDesignInScope)
        : catalogDesigns;
    const argentina2027View = !isBandLandingMode() && requestedBandLandingCollection==='argentina-2027';
    if(argentina2027View)scopedDesigns=scopedDesigns.filter(isArgentina2027Design);
    if (currentGarmentFilter === 'sin_mangas') {
        scopedDesigns = scopedDesigns.filter(design => Boolean(getCatalogDesignSleevelessPreview(design)));
        if (!isBandLandingMode() && currentCategory) {
            scopedDesigns = scopedDesigns.filter(design => normalizeText(getCatalogSleevelessBand(design)) === normalizeText(currentCategory));
        }
    }
    if (isBandLandingMode() && bandLandingGarment) {
        scopedDesigns = scopedDesigns.filter(design => Boolean(getBandLandingDesignPreview(design)));
    }
    if (bandLandingOuterwear) {
        scopedDesigns = scopedDesigns.filter(design => ['hoodie', 'buzo_cuello_redondo']
            .some(garment => (design?.availableGarments || []).includes(garment)));
    }
    updateBandLandingCollectionCounts(scopedDesigns);
    if (isBandLandingMode() && bandLandingCollection) {
        const collection = BAND_LANDING_COLLECTIONS.find(item => item.id === bandLandingCollection);
        if (collection) scopedDesigns = scopedDesigns.filter(design => matchesBandLandingCollection(design, collection));
    }
    let designs = null;
    if (currentSearch) {
        const query = normalizeText(currentSearch);
        const exactCodeMatches = scopedDesigns.filter(design => getCatalogDesignExactCodeRef(design, currentSearch));
        designs = exactCodeMatches.length
            ? exactCodeMatches
            : getCatalogSearchMatches(query, scopedDesigns).designs;
    } else if (normalizeText(currentCategory) === 'personalizados') {
        designs = scopedDesigns.filter(design => design.isPersonalized);
    } else if (currentGarmentFilter === 'sin_mangas') {
        designs = scopedDesigns;
    } else if (argentina2027View) {
        designs=scopedDesigns;
    } else if (isBandLandingMode()) {
        designs = scopedDesigns;
    } else if (catalogDesignBandExists(currentCategory)) {
        const band = normalizeText(currentCategory);
        designs = scopedDesigns.filter(design => normalizeText(design.band) === band);
    }

    if (!designs) return null;
    const designOrderIndex = isBandLandingMode() ? BAND_LANDING_DESIGN_ORDER_INDEX
        : currentGarmentFilter==='sin_mangas' && currentCategory==='Almafuerte'
        ? new Map((BAND_ARCHIVE_CONFIGS.find(config=>config.band==='Ricardo Iorio')?.designOrder || []).map((id,index)=>[id,index])) : new Map();
    designs.sort((a, b) => {
        if(argentina2027View && !currentSearch)return argentina2027Order(a)-argentina2027Order(b);
        if (BAND_LANDING_BAND==='Ricardo Iorio' && !currentSearch) {
            const stages={almafuerte:0,solista:1,v8:2,hermetica:3};
            const stageDiff=stages[getIorioDesignStage(a)]-stages[getIorioDesignStage(b)];
            if(stageDiff)return stageDiff;
        }
        if (currentSearch) { const match = getCatalogSearchScore(b,currentSearch)-getCatalogSearchScore(a,currentSearch); if(match)return match; }
        if (designOrderIndex.size) {
            const fallbackOrder = Number.MAX_SAFE_INTEGER;
            const archiveOrderDiff = (designOrderIndex.get(a.designId) ?? fallbackOrder)
                - (designOrderIndex.get(b.designId) ?? fallbackOrder);
            if (archiveOrderDiff) return archiveOrderDiff;
        }
        if (isBandLandingMode() && BAND_LANDING_ALBUM_ORDER_INDEX.size) {
            const albumOrderDiff = getBandLandingAlbumOrderIndex(a) - getBandLandingAlbumOrderIndex(b);
            if (albumOrderDiff) return albumOrderDiff;
        }
        const tierDiff = (VISIBILITY_TIER_ORDER[a.visibilityTier] ?? 99) - (VISIBILITY_TIER_ORDER[b.visibilityTier] ?? 99);
        if (tierDiff) return tierDiff;
        const priorityDiff = Number(b.commercialPriority || 0) - Number(a.commercialPriority || 0);
        if (priorityDiff) return priorityDiff;
        return a.publicName.localeCompare(b.publicName, 'es', { sensitivity: 'base' });
    });
    if (currentGarmentFilter === 'sin_mangas' || bandLandingGarment === 'sin_mangas') return getCatalogSleevelessRows(designs);
    if (BAND_LANDING_BAND === 'Ricardo Iorio' && !currentSearch && !bandLandingOuterwear
        && !['hoodie','buzo_cuello_redondo'].includes(bandLandingGarment)) {
        const shirtRows = designs.flatMap(design => {
            const seen = new Set();
            return getCatalogDesignFrontRefs(design)
                .filter(ref => ref.role === 'front' && ref.garment === 'remera'
                    && (bandLandingGarment !== 'sin_mangas' || ref.garmentStyle === 'sin_mangas'))
                .sort((a,b) => Number(a.color === 'blanco') - Number(b.color === 'blanco'))
                .filter(ref => {const key=JSON.stringify([ref.image,ref.garmentStyle,ref.defaultPrintMode,ref.autoSelectBack]);if(seen.has(key))return false;seen.add(key);return true;})
                .map(ref => ({...design, displayGarment:ref.garmentStyle === 'sin_mangas' ? 'sin_mangas' : 'remera', displayPreview:ref}));
        });
        return shirtRows;
    }
    if (BAND_LANDING_BAND === 'Slayer' && bandLandingCollection && !bandLandingGarment) {
        return designs.flatMap(design => ['remera', 'sin_mangas', 'hoodie', 'buzo_cuello_redondo']
            .filter(garment => garment === 'sin_mangas'
                ? Boolean(getCatalogDesignSleevelessPreview(design))
                : (design.previewsByGarment?.[garment] || []).some(ref => ref.garmentStyle !== 'sin_mangas'))
            .map(displayGarment => ({ ...design, displayGarment })));
    }
    return bandLandingOuterwear
        ? designs.flatMap(design => ['hoodie', 'buzo_cuello_redondo']
            .filter(garment => (design?.availableGarments || []).includes(garment))
            .map(displayGarment => ({ ...design, displayGarment })))
        : designs;
}

function updateBandLandingFinalMessage() {
    if (!isBandLandingMode()) return;

    const section = document.getElementById('bandLandingFinal');
    const kicker = document.getElementById('bandLandingFinalKicker');
    const title = document.getElementById('bandCustomTitle');
    const copy = document.getElementById('bandLandingFinalCopy');
    const cta = document.getElementById('bandLandingFinalCta');
    if (!section || !kicker || !title || !copy || !cta) return;

    const archiveDesignCount = catalogDesigns.filter(isCatalogDesignInScope).length;
    if (archiveDesignCount < 1 || archiveDesignCount >= 10) return;

    section.classList.add('band-landing-custom-growing');
    kicker.textContent = 'ARCHIVO FMD';
    title.textContent = 'ESTE ARCHIVO SIGUE CRECIENDO';
    copy.textContent = `Estamos sumando nuevos diseños de ${BAND_LANDING_BAND}. Si buscás uno en particular, escribinos y lo hacemos personalizado.`;
    cta.textContent = 'PEDIR UN DISEÑO';
}

function setCatalogUniversalGarmentNoteVisible(visible) {
    document.getElementById('catalogUniversalGarmentNote')?.classList.toggle('is-hidden', !visible);
}

const visibleCatalogImageObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.fetchPriority='high';entry.target.loading='eager';visibleCatalogImageObserver.unobserve(entry.target);}});
},{rootMargin:'100px'}) : null;
function prioritizeVisibleCatalogImages() {
    visibleCatalogImageObserver?.disconnect();
    document.querySelectorAll('#productsGrid .catalog-design-media img').forEach(img=>visibleCatalogImageObserver?.observe(img));
}

let catalogImagePriorityFrame = null;
if (productsGrid && visibleCatalogImageObserver) new MutationObserver(()=>{
    if (catalogImagePriorityFrame !== null) return;
    catalogImagePriorityFrame = requestAnimationFrame(()=>{catalogImagePriorityFrame=null;prioritizeVisibleCatalogImages();});
}).observe(productsGrid,{childList:true,subtree:true});

function renderCatalogDesignResults(designs) {
    const homeSearch = document.querySelector('.home-band-search');
    if (homeSearch) homeSearch.hidden = true;
    setCatalogUniversalGarmentNoteVisible(!isBandLandingMode());
    updateBandLandingFinalMessage();
    const visibleDesigns = designs.slice(0, catalogVisibleLimit);
    productsGrid.classList.remove('catalog-band-directory', 'gallery-view');
    productsGrid.classList.add('catalog-design-grid');
    document.querySelector('.catalog-toolbar')?.classList.remove('catalog-directory-active');

    const slayerCollection = BAND_LANDING_BAND === 'Slayer'
        ? BAND_LANDING_COLLECTIONS.find(collection => collection.id === bandLandingCollection) : null;
    if (BAND_LANDING_BAND === 'Slayer') document.getElementById('bandCatalogTitle').textContent = slayerCollection?.label || 'TODOS LOS DISEÑOS DE SLAYER';
    let heading = `${designs.length} DISEÑOS DISPONIBLES`;
    if (currentSearch) heading = `${designs.length} RESULTADOS`;
    else if (currentGarmentFilter === 'sin_mangas') heading = `${designs.length} OPCIONES · SIN MANGAS`;
    else if (bandLandingOuterwear) heading = `${designs.length} OPCIONES · HOODIES Y BUZOS HELLOWEEN`;
    else if (isBandLandingMode() && bandLandingGarment) heading = `${designs.length} DISEÑOS · ${getBandLandingGarmentLabel()} ${BAND_LANDING_BAND.toUpperCase()}`;
    else if (currentCategory) heading = `${designs.length} DISEÑOS · ${String(currentCategory).toUpperCase()}`;
    if (slayerCollection && !bandLandingGarment) heading = `${designs.length} OPCIONES · REMERAS, SIN MANGAS Y ABRIGOS`;
    document.getElementById('productsCount').textContent = heading;

    productsGrid.innerHTML = visibleDesigns.map((design,index) => {
        const cardGarment = design.displayGarment || bandLandingGarment;
        const exactCodeRef = currentSearch ? getCatalogDesignExactCodeRef(design, currentSearch) : null;
        const searchRef = currentSearch ? getCatalogDesignSearchRef(design, currentSearch) : null;
        const backPreview = exactCodeRef?.role === 'back' ? exactCodeRef : (searchRef?.role === 'back' ? searchRef : null);
        const isSleeveless = currentGarmentFilter === 'sin_mangas' || cardGarment === 'sin_mangas';
        const sleevelessPreview = isSleeveless
            ? getCatalogDesignSleevelessPreview(design)
            : null;
        const preview = backPreview
            ? backPreview
            : (design.displayPreview || sleevelessPreview || getBandLandingDesignPreview(design, cardGarment) || design.front);
        const cardImage = backPreview
            ? backPreview.image
            : (isSleeveless
                ? preview.image
                : (BAND_LANDING_CONFIG?.cardImageOverrides?.[design.designId] || preview.image));
        const availableGarments = new Set((design.availableGarments || []).map(garment => normalizeText(garment)));
        const garmentLabels = [
            [...availableGarments].some(garment => garment.includes('remera')) ? 'Remera' : '',
            getCatalogDesignSleevelessPreview(design) ? 'Sin mangas' : '',
            [...availableGarments].some(garment => garment.includes('hoodie')) ? 'Hoodie' : '',
            [...availableGarments].some(garment => garment.includes('buzo')) ? 'Buzo' : ''
        ].filter(Boolean);
        const priceText = getCatalogDesignCardPriceText(design, preview, cardGarment);
        const initialGarment = isSleeveless
            ? 'sin_mangas'
            : (isBandLandingMode() ? getBandLandingModalGarment(cardGarment || (preview.garmentStyle === 'sin_mangas' ? 'sin_mangas' : preview.garment)) : '');
        const previewPrintMode = normalizeText(preview?.defaultPrintMode || '');
        const campaignFeatureElement = document.getElementById('bandCampaignFeature');
        const campaignFeatureDesignIds = String(campaignFeatureElement?.dataset.designIds || campaignFeatureElement?.dataset.designId || '')
            .split(',')
            .map(value => value.trim())
            .filter(Boolean);
        const isCampaignFeatureDesign = campaignFeatureDesignIds.includes(design.designId);
        const directBackRef = exactCodeRef?.role === 'back'
            ? exactCodeRef
            : (searchRef?.role === 'back' ? searchRef : null);
        const openAction = design.displayPreview
            ? `openCatalogDesignPreview('${design.designId}', '${initialGarment}', '${/double|doble/.test(previewPrintMode) ? 'double' : 'simple'}', '${cardImage}')`
            : directBackRef
            ? `openCatalogDesignPreview('${design.designId}', '${initialGarment}', 'double', '${directBackRef.image}')`
            : exactCodeRef
            ? `openModal(${exactCodeRef.productId}, ${exactCodeRef.variantIndex})`
            : isCampaignFeatureDesign && (previewPrintMode === 'double' || previewPrintMode === 'doble')
            ? `openCatalogDesignPreview('${design.designId}', '${initialGarment}', 'double', '${cardImage}')`
            : isSleeveless
            ? `openCatalogDesignForGarment('${design.designId}', 'sin_mangas')`
            : `openCatalogDesign('${design.designId}', '${initialGarment}')`;
        // Eddie Argentina has its own featured section; do not repeat the FMD badge on its catalog card.
        const editorialBadge = design.designId === 'iron-maiden-eddie-argentina-estadio-huracan-fmd'
            ? null
            : BAND_LANDING_CONFIG?.editorialBadges?.[design.designId];
        const explicitBadges = [editorialBadge, ...(design.badges || [])]
            .filter(Boolean)
            .map(label => ({ label: getPublicBadgeLabel(label), className: '' }));
        const activeLandingCollection = BAND_LANDING_COLLECTIONS.find(collection => collection.id === bandLandingCollection);
        const explicitFeaturedIds = new Set((activeLandingCollection?.match?.designIds || []).map(String));
        const commercialBadges = [
            isBandLandingMode() && bandLandingCollection === 'featured' && explicitFeaturedIds.has(String(design.designId))
                ? { label: 'Destacado FMD', className: 'is-featured' }
                : null,
            design.isNew && BAND_LANDING_CONFIG?.suppressNewBadges !== true
                ? { label: 'Nuevo', className: 'is-new' }
                : null
        ].filter(Boolean);
        const cardBadges = [...commercialBadges, ...explicitBadges]
            .filter((badge, index, all) => all.findIndex(item => normalizeText(item.label) === normalizeText(badge.label)) === index)
            .slice(0, 2);
        const stage = BAND_LANDING_BAND==='Ricardo Iorio' ? getIorioDesignStage(design) : '';
        const stageLabel = ({almafuerte:'ALMAFUERTE',solista:'IORIO',v8:'V8',hermetica:'HERMÉTICA'})[stage];
        const groupHeading = stage && !currentSearch && !bandLandingCollection && (index===0 || getIorioDesignStage(visibleDesigns[index-1])!==stage)
            ? `<h2 class="catalog-stage-title" data-iorio-stage="${stage}">${stageLabel}</h2>` : '';
        return `${groupHeading}<article class="catalog-design-card" data-design-id="${design.designId}" data-display-garment="${cardGarment || preview.garment}">
            <button type="button" class="catalog-design-card-main" onclick="${openAction}" aria-label="${getCatalogDesignCardCtaLabel(cardGarment || preview.garment)}: ${design.publicName}${design.displayGarment ? ` en ${getBandLandingGarmentLabel(design.displayGarment).toLowerCase()}` : ''}">
                <span class="catalog-design-media">
                    ${cardBadges.length ? `<span class="catalog-design-badges">${cardBadges.map(badge => `<span class="catalog-design-badge ${badge.className}">${badge.label}</span>`).join('')}</span>` : ''}
                    <img src="${cardImage}" alt="${preview.alt || `${design.publicName} - ${design.band}`}" width="1080" height="1350" loading="lazy" decoding="async" fetchpriority="low" onerror="this.onerror=null;this.src='images/logo/MARCA DE AGUA.png';">
                </span>
                <span class="catalog-design-copy">
                    <span class="catalog-design-band">${stageLabel || design.band}</span>
                    <strong>${design.publicName}</strong>
                    ${design.displayPreview ? `<span class="catalog-design-subtitle">${isSleeveless ? 'Sin mangas' : 'Clásica'} · ${preview.color === 'blanco' ? 'Blanca' : 'Negra'} · ${/double|doble/.test(previewPrintMode) ? 'Frente y dorso' : 'Solo frente'}</span>` : design.publicSubtitle ? `<span class="catalog-design-subtitle">${getPublicCommerceText(design.publicSubtitle)}</span>` : ''}
                    ${design.displayGarment ? `<span class="catalog-design-garments"><b>Prenda:</b> ${getBandLandingGarmentLabel(design.displayGarment)}</span>` : garmentLabels.length ? `<span class="catalog-design-garments"><b>Disponible en:</b> ${garmentLabels.join(' · ')}</span>` : ''}
                    <span class="catalog-design-price">${priceText}</span>
                    <span class="catalog-design-cta">${getCatalogDesignCardCtaLabel(cardGarment || preview.garment)}</span>
                </span>
            </button>
        </article>`;
    }).join('');
    if (!visibleDesigns.length && currentSearch) {
        productsGrid.innerHTML = `<div class="catalog-empty-state">
            <strong>No encontramos coincidencias.</strong>
            <span>Limpiá la búsqueda para seguir explorando con tus filtros actuales.</span>
            <button type="button" onclick="clearCatalogSearch()">Limpiar búsqueda</button>
            <span>¿Buscás algo que no está en el catálogo? Contanos tu idea o mandanos una referencia.</span>
            <button type="button" data-custom-order onclick="openCustomOrderBuilder()">PEDIR DISEÑO PERSONALIZADO</button>
        </div>`;
    }

    ['megadethBackBtn', 'slayerBackBtn', 'maidenBackBtn'].forEach(id => {
        const button = document.getElementById(id);
        if (button) button.hidden = true;
    });
    const loadMore = document.getElementById('catalogLoadMore');
    const loadMoreStatus = document.getElementById('catalogLoadMoreStatus');
    const hasMore = visibleDesigns.length < designs.length;
    if (loadMore) loadMore.hidden = !hasMore;
    if (loadMoreStatus) loadMoreStatus.textContent = hasMore
        ? `MOSTRANDO ${visibleDesigns.length} DE ${designs.length} ${bandLandingOuterwear ? 'OPCIONES' : 'DISEÑOS'}`
        : '';
    const loadMoreButton = loadMore?.querySelector('button');
    if (loadMoreButton && hasMore) {
        loadMoreButton.textContent = `VER MÁS ${bandLandingOuterwear ? 'OPCIONES' : 'DISEÑOS'} (${designs.length - visibleDesigns.length} RESTANTES)`;
    }
}

function filterProducts() {
    const catalogDesignResults = getCatalogDesignResults();
    renderBandSleevelessShowcase(catalogDesignResults || []);
    if (catalogDesignResults) {
        renderCatalogDesignResults(catalogDesignResults);
        return;
    }
    productsGrid.classList.remove('catalog-design-grid');
    const garmentMetadataValue = currentGarmentFilter === 'buzo' ? 'buzo_cuello_redondo' : currentGarmentFilter;
    let filtered = currentGarmentFilter === 'abrigo'
        ? db.filter(product => isPublicProduct(product) && (!currentCategory || matchesCategoryOrMetadata(product, currentCategory)))
        : currentGarmentFilter
        ? db.filter(product => isPublicProduct(product) && Array.isArray(product.garments) && product.garments.includes(garmentMetadataValue))
        : currentUniverse
        ? getUniverseProducts(currentUniverse, true)
        : normalizeText(currentCategory) === 'megadeth'
        ? getMegadethArchiveEntries(megadethGarmentPreference, megadethSegmentPreference)
        : normalizeText(currentCategory) === 'iron maiden'
            ? getMaidenArchiveProducts(maidenGarmentPreference)
        : currentCategory ? db.filter(p => matchesCategoryOrMetadata(p, currentCategory) && isPublicProduct(p)) : db.filter(isPublicProduct);
    if (currentSearch) {
        filtered = getSearchResults(currentSearch, db.filter(isPublicProduct), true);
    }
    const normalizedCategory = normalizeText(currentCategory);
    if (normalizedCategory === 'album') {
        filtered = filtered.filter(p => !HIDDEN_FROM_ALBUM_CATEGORY.has(Number(p?.id)));
    }
    if (normalizedCategory === 'slayer' && slayerGarmentPreference) {
        filtered = filtered
            .map(product => {
                const matchedVariantIndexes = getSlayerPreferredVariantIndexes(product);
                if (!matchedVariantIndexes.length) return null;
                const matchedVariantIndex = matchedVariantIndexes[0];
                const matchedVariant = product.variants[matchedVariantIndex];
                return {
                    ...product,
                    matchedVariantIndex,
                    matchedVariantIndexes,
                    matchedVariantName: matchedVariant.name,
                    matchedVariantImage: matchedVariant.img
                };
            })
            .filter(Boolean);
    }
    if (normalizedCategory === 'epica' && currentGarmentFilter !== 'abrigo') {
        filtered = filtered.flatMap(product => expandEpicaVariants(product, epicaGarmentPreference));
    } else if (currentGarmentFilter !== 'abrigo' && shouldExpandBandDesigns(filtered, normalizedCategory)) {
        filtered = filtered.flatMap(expandBandProductDesigns);
    }
    if (currentGarmentFilter === 'abrigo') {
        filtered = filtered.flatMap(expandOuterwearProductDesigns);
    }
    const shouldSortAlbumsByYear = normalizedCategory === 'album' && filtered.every(p => normalizeText(p?.category) === 'album');
    const isAllCatalogView = !currentSearch && !currentCategory && !currentUniverse && !currentGarmentFilter;
    if (currentGarmentFilter === 'abrigo') {
        filtered.sort(compareOuterwearProducts);
    } else if (!isAllCatalogView && normalizedCategory !== 'megadeth') {
        filtered.sort(shouldSortAlbumsByYear ? compareAlbumProductsByYearAscThenId : compareProductsByVisibilityThenPriority);
    }
    renderFilteredProducts(filtered);
}

function getCatalogDirectoryImage(product) {
    const variants = Array.isArray(product?.variants) ? product.variants : [];
    return product?.img || variants[0]?.img || variants[0]?.image || 'images/logo/MARCA DE AGUA.png';
}

const FEATURED_COLLECTION_ART = Object.freeze({
    megadeth: { image: 'images/albums/Rust_in_peace/rust_in_peace sin mangas.jpg', alt: 'Remera sin mangas Megadeth Rust in Peace' },
    slayer: { image: 'images/slayer/dobles/remera_reign_in_blood_doble.jpg', alt: 'Remera Slayer Reign in Blood - Frente y dorso' },
    'iron maiden': { image: 'images/iron_maiden/iron_maiden_eddie_argentina_doble_estampa.jpg', alt: 'Remera Iron Maiden Eddie Argentina - Frente y dorso' },
    hermetica: { image: 'images/banda_sugeridas/hermetica/simples/negras/hermetica frente.jpg', alt: 'Remera Hermética 1989 - Estampa frontal' },
    epica: { image: 'images/banda_sugeridas/epica/hoodie_epica_the_phantom_agony.jpg', alt: 'Hoodie EPICA The Phantom Agony' },
    helloween: {
        image: 'images/banda_sugeridas/helloween/helloween_40_tour.jpg',
        alt: 'Remera Helloween 40 Years Anniversary Tour - Frente y dorso'
    },
    metallica: { image: 'images/metallica/remera_metallica_ride_the_lightning.jpg', alt: 'Remera Metallica Ride the Lightning - Frente y dorso' }
});

let catalogDirectoryImageObserver = null;
function renderCatalogBandDirectory(products) {
    document.getElementById('homeAllBandsBtn')?.setAttribute('aria-expanded', String(moreBandsDirectoryExpanded));
    const homeSearch = document.querySelector('.home-band-search');
    if (homeSearch) homeSearch.hidden = false;
    setCatalogUniversalGarmentNoteVisible(false);
    const groups = new Map();
    products.forEach(product => {
        const label = getCatalogBandLabel(product);
        if (!groups.has(label)) groups.set(label, []);
        groups.get(label).push(product);
    });
    // Offer direct entries for the stages currently grouped in the Iorio archive.
    const directoryStages = new Map();
    for (const [label,stage] of [['Almafuerte','almafuerte'],['V8','v8']]) {
        const designs=catalogDesigns.filter(design=>getIorioDesignStage(design)===stage);
        if(!designs.length)continue;
        const ids=new Set(designs.flatMap(design=>design.sourceProductIds || []));
        groups.set(label,products.filter(product=>ids.has(Number(product.id))));
        directoryStages.set(label,designs);
    }
    groups.forEach(group => group.sort(compareProductsByVisibilityThenPriority));

    const findLabel = label => [...groups.keys()].find(groupLabel => normalizeText(groupLabel) === normalizeText(label));
    const initialLabels = ['Megadeth', 'Slayer', 'Iron Maiden', 'Hermética', 'Helloween', 'Metallica']
        .map(findLabel)
        .filter(Boolean);
    const allLabels = [...groups.keys()]
        .sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));

    const renderBandCard = (label, emphasis = '') => {
        const group = groups.get(label) || [];
        const preview = group[0];
        const encodedFilter = encodeURIComponent(label);
        const landingUrl = label==='Almafuerte' ? '/ricardo-iorio/?coleccion=almafuerte' : label==='V8' ? '/ricardo-iorio/?coleccion=v8' : getBandLandingUrl(label);
        const designCount = (directoryStages.get(label) || catalogDesigns.filter(design=>normalizeText(design.band)===normalizeText(label))).length;
        if (landingUrl) {
            return `
            <a class="catalog-band-card ${emphasis}" href="${landingUrl}" aria-label="Ver diseños de ${label}">
                <img data-directory-src="${getCatalogDirectoryImage(preview)}" width="56" height="64" alt="${label}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='images/logo/MARCA DE AGUA.png';">
                <span class="catalog-band-card-shade"></span>
                <span class="catalog-band-card-copy">
                    <strong>${label}</strong>
                    <em>${designCount} ${designCount===1?'diseño':'diseños'} →</em>
                </span>
            </a>`;
        }
        return `
            <button type="button" class="catalog-band-card ${emphasis}" data-band-filter="${encodedFilter}">
                <img data-directory-src="${getCatalogDirectoryImage(preview)}" width="56" height="64" alt="${label}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='images/logo/MARCA DE AGUA.png';">
                <span class="catalog-band-card-shade"></span>
                <span class="catalog-band-card-copy">
                    <strong>${label}</strong>
                    <em>${designCount} ${designCount===1?'diseño':'diseños'} →</em>
                </span>
            </button>`;
    };

    const renderFeaturedCollectionCard = label => {
        const encodedFilter = encodeURIComponent(label);
        const landingUrl = getBandLandingUrl(label);
        const art = FEATURED_COLLECTION_ART[normalizeText(label)] || {};
        const artMarkup = art.image
            ? `${art.badge ? `<span class="catalog-featured-collection-badge">${art.badge}</span>` : ''}<img src="${art.image}" alt="${art.alt || label}" loading="lazy" decoding="async">`
            : `<span class="catalog-featured-collection-monogram" aria-hidden="true">${art.monogram || label.slice(0, 2)}</span>`;
        const content = `
            <span class="catalog-featured-collection-art">${artMarkup}</span>
            <span class="catalog-featured-collection-name">${label}</span>`;

        if (landingUrl) {
            return `<a class="catalog-featured-collection-card" href="${landingUrl}" aria-label="Explorar la colección ${label}">${content}</a>`;
        }
        return `<button type="button" class="catalog-featured-collection-card" data-band-filter="${encodedFilter}" aria-label="Explorar la colección ${label}">${content}</button>`;
    };

    const renderSection = (key, title, subtitle, labels, emphasis = '') => {
        if (!labels.length) return '';
        const isCollapsible = false;
        const isExpanded = isCollapsible && moreBandsDirectoryExpanded;
        return `
        <section class="catalog-band-directory-section ${emphasis}" data-directory-section="${key}"${isCollapsible && !isExpanded ? ' hidden' : ''}>
            <div class="catalog-band-directory-head">
                <h2>${title}</h2>
                ${subtitle ? `<p>${subtitle}</p>` : ''}
            </div>
            <div class="catalog-band-directory-grid${key === 'featured' ? ' catalog-featured-collections-grid' : ''}${isCollapsible && !isExpanded ? ' is-preview' : ''}"${key === 'more' ? ' id="catalogMoreBandsGrid"' : ''}>
                ${labels.map(label => key === 'featured' ? renderFeaturedCollectionCard(label) : renderBandCard(label, emphasis)).join('')}
            </div>

            ${isCollapsible ? `<button type="button" class="catalog-more-bands-toggle" id="catalogMoreBandsToggle" aria-expanded="${isExpanded}" aria-controls="catalogMoreBandsGrid">${isExpanded ? 'OCULTAR BANDAS' : 'VER TODAS LAS BANDAS'}</button>` : ''}
        </section>`;
    };

    productsGrid.classList.remove('gallery-view');
    productsGrid.classList.add('catalog-band-directory');
    document.querySelector('.catalog-toolbar')?.classList.add('catalog-directory-active');
    document.getElementById('productsCount').textContent = `${allLabels.length} COLECCIONES PARA EXPLORAR`;
    const libraryCount=document.getElementById('homeLibraryCount');
    if(libraryCount)libraryCount.textContent=`${catalogDesigns.length.toLocaleString('es-AR')} DISEÑOS · ${allLabels.length} COLECCIONES`;
    productsGrid.innerHTML = [
        renderSection('more', 'TODAS LAS COLECCIONES', 'Bandas, artistas y más. Elegí por dónde empezar.', allLabels),
        renderSection('featured', 'PARA SEGUIR EXPLORANDO', 'Algunas de nuestras colecciones destacadas.', initialLabels, 'is-primary')
    ].join('');
    catalogDirectoryImageObserver?.disconnect();
    const directoryImages=productsGrid.querySelectorAll('img[data-directory-src]');
    const revealDirectoryImage=img=>{img.src=img.dataset.directorySrc;img.removeAttribute('data-directory-src');};
    if(typeof IntersectionObserver==='function') {
        catalogDirectoryImageObserver=new IntersectionObserver(entries=>{
            entries.forEach(entry=>{if(entry.isIntersecting){revealDirectoryImage(entry.target);catalogDirectoryImageObserver.unobserve(entry.target);}});
        },{rootMargin:'250px'});
        directoryImages.forEach(img=>catalogDirectoryImageObserver.observe(img));
    }else directoryImages.forEach(revealDirectoryImage);
    productsGrid.querySelectorAll('[data-band-filter]').forEach(button => {
        button.addEventListener('click', () => openBandAccess(decodeURIComponent(button.dataset.bandFilter)));
    });
    document.getElementById('catalogMoreBandsToggle')?.addEventListener('click', event => {
        setMoreBandsDirectoryExpanded(event.currentTarget.getAttribute('aria-expanded') !== 'true');
    });
    document.getElementById('catalogFeaturedAllBands')?.addEventListener('click', showMoreBandsDirectory);

    ['megadethBackBtn', 'slayerBackBtn', 'maidenBackBtn'].forEach(id => {
        const button = document.getElementById(id);
        if (button) button.hidden = true;
    });
    const loadMore = document.getElementById('catalogLoadMore');
    if (loadMore) loadMore.hidden = true;
}

function renderFilteredProducts(filtered) {
    const isMegadethView = normalizeText(currentCategory) === 'megadeth';
    const isAllCatalogView = !currentSearch && !currentCategory && !currentUniverse && !currentGarmentFilter;
    const totalFiltered = filtered.length;
    if (isAllCatalogView) {
        renderCatalogBandDirectory(filtered);
        return;
    }
    const homeSearch = document.querySelector('.home-band-search');
    if (homeSearch) homeSearch.hidden = true;
    setCatalogUniversalGarmentNoteVisible(true);
    productsGrid.classList.remove('catalog-band-directory');
    document.querySelector('.catalog-toolbar')?.classList.remove('catalog-directory-active');
    const visibleLimit = isMegadethView ? megadethVisibleLimit : catalogVisibleLimit;
    const visibleProducts = filtered.slice(0, visibleLimit);
    const megadethBackBtn = document.getElementById('megadethBackBtn');
    if (megadethBackBtn) megadethBackBtn.hidden = !(isMegadethView && megadethGarmentPreference);
    const slayerBackBtn = document.getElementById('slayerBackBtn');
    if (slayerBackBtn) slayerBackBtn.hidden = !(normalizeText(currentCategory) === 'slayer' && slayerGarmentPreference);
    const maidenBackBtn = document.getElementById('maidenBackBtn');
    if (maidenBackBtn) maidenBackBtn.hidden = !(normalizeText(currentCategory) === 'iron maiden' && maidenGarmentPreference);
    const slayerGarmentLabel = normalizeText(currentCategory) === 'slayer' ? getSlayerPreferredGarmentLabel() : '';
    const megadethGarmentLabel = isMegadethView && megadethGarmentPreference
        ? (megadethGarmentPreference === 'remera' ? 'Remeras Megadeth' : megadethGarmentPreference === 'hoodie' ? 'Hoodies Megadeth' : 'Buzos Megadeth')
        : '';
    const maidenGarmentLabel = normalizeText(currentCategory) === 'iron maiden' && maidenGarmentPreference
        ? (maidenGarmentPreference === 'remera' ? 'Remeras Iron Maiden' : maidenGarmentPreference === 'hoodie' ? 'Hoodies Iron Maiden' : 'Buzos Iron Maiden')
        : '';
    let catalogHeading = 'DISEÑOS DISPONIBLES';
    if (currentSearch) catalogHeading = `${filtered.length} RESULTADOS`;
    else if (currentGarmentFilter) catalogHeading = currentGarmentFilter === 'remera' ? 'REMERAS' : currentGarmentFilter === 'hoodie' ? 'HOODIES' : currentGarmentFilter === 'abrigo' ? `HOODIES Y BUZOS · ${String(currentCategory || 'FMD').toUpperCase()}` : 'BUZOS CUELLO REDONDO';
    else if (megadethGarmentLabel) catalogHeading = megadethGarmentLabel;
    else if (slayerGarmentLabel) catalogHeading = slayerGarmentLabel;
    else if (maidenGarmentLabel) catalogHeading = maidenGarmentLabel;
    else if (currentUniverse) catalogHeading = currentUniverse;
    else if (currentCategory) catalogHeading = normalizeText(currentCategory) === 'epica' ? 'DISEÑOS EPICA' : `DISEÑOS ${getCategoryLabel(currentCategory)}`;
    document.getElementById('productsCount').textContent = catalogHeading;
    productsGrid.innerHTML = visibleProducts.map((p, index) => {
        const isDorsoIdea = p.category === 'Dorsales';
        // NUEVO badge
        const isNew = p.isNew;
        const newBadge = isNew ? `<span class="pack-badge" style="background:var(--magic-green);color:#000;">🆕 NUEVO</span>` : '';
        // COMBO badge
        const comboBadge = p.isComboEligible ? `<span class="pack-badge" style="background:var(--magic-orange);color:#000;">COMBO</span>` : '';
        // Código
        const code = p.code ? p.code : '';
        // Badges arriba de la imagen
        let badges = '';
        if (newBadge) badges += newBadge;
        if (comboBadge) badges += comboBadge;
        badges += renderFmdBadge(p, typeof p.matchedVariantIndex === 'number' ? p.matchedVariantIndex : undefined);
        const isSlayerFmdOriginalsCard = Number(p.id) === 7123 || p.designFamilyId === 'slayer-fmd-originals';
        const cardClasses = ['product-card'];
        if (isSlayerFmdOriginalsCard) cardClasses.push('slayer-fmd-originals-card');

        const modalArgs = typeof p.matchedVariantIndex === 'number'
            ? `, ${p.matchedVariantIndex}${p.matchedVariantIndexes?.length ? `, [${p.matchedVariantIndexes.join(',')}]` : ''}`
            : '';

        const previousSegment = visibleProducts[index - 1]?.matchedSegment;
        const segmentHeader = isMegadethView && p.matchedSegment !== previousSegment
            ? `<div class="megadeth-catalog-group-title">${MEGADETH_SEGMENT_LABELS[p.matchedSegment] || 'MEGADETH'}</div>`
            : '';

        const previousOuterwearGarment = visibleProducts[index - 1]?.matchedGarment;
        const outerwearHeader = currentGarmentFilter === 'abrigo' && p.matchedGarment !== previousOuterwearGarment
            ? `<div class="catalog-garment-group-title">${p.matchedGarment === 'buzo' ? 'BUZOS CUELLO REDONDO' : 'HOODIES'}</div>`
            : '';

        return `${outerwearHeader}${segmentHeader}<div class="${cardClasses.join(' ')}" onclick="openModal(${p.id}${modalArgs})">
            <div class="product-badges">${badges}</div>
            <img src="${p.matchedVariantImage || p.img}" class="product-img" loading="lazy" decoding="async" fetchpriority="low" onerror="this.onerror=null;this.src='images/logo/MARCA DE AGUA.png';this.classList.add('is-fallback');">
            <div class="product-info">
                <div class="product-name">${cleanCatalogCardText(p.matchedVariantName || p.name)}</div>
                ${code ? `<div class="product-code" style="font-size:0.85em;color:var(--magic-orange);font-weight:600;letter-spacing:1px;">${code}</div>` : ''}
                <div class="product-meta">${formatCategoryMeta(getPublicProductYear(p), getPublicProductCategoryLabel(p))}</div>
                <div class="product-price-row">
                    ${
                        isDorsoIdea
                        ? `<span class="product-envio" style="color:var(--magic-green);border:1px solid rgba(57,255,20,.25);">Frente y dorso</span>`
                        : formatPreciosDual(p)
                    }
                </div>
            </div>
        </div>`;
    }).join('');
    const loadMore = document.getElementById('catalogLoadMore');
    const loadMoreStatus = document.getElementById('catalogLoadMoreStatus');
    if (loadMore && loadMoreStatus) {
        const hasMore = visibleProducts.length < totalFiltered;
        loadMore.hidden = !hasMore;
        loadMoreStatus.textContent = hasMore
            ? `MOSTRANDO ${visibleProducts.length} DE ${totalFiltered} DISEÑOS`
            : '';
        const loadMoreButton = loadMore.querySelector('button');
        if (loadMoreButton && hasMore) {
            loadMoreButton.textContent = `VER MÁS DISEÑOS (${totalFiltered - visibleProducts.length} RESTANTES)`;
        }
    }
    setView(currentView);
}

let catalogRenderSearchTimer = null;
let catalogSearchEventTimer = null;
let lastTrackedCatalogSearch = '';

function queueCatalogSearchEvent(searchTerm) {
    if (catalogSearchEventTimer) clearTimeout(catalogSearchEventTimer);
    const normalizedTerm = String(searchTerm || '').trim().toLowerCase();
    if (normalizedTerm.length < 2) {
        lastTrackedCatalogSearch = '';
        return;
    }
    catalogSearchEventTimer = setTimeout(() => {
        if (normalizedTerm === lastTrackedCatalogSearch) return;
        lastTrackedCatalogSearch = normalizedTerm;
        trackCatalogEvent('catalog_search', {
            band: currentCategory || BAND_LANDING_BAND || undefined,
            query_length: normalizedTerm.length,
            results_count: getCatalogSearchMatches(normalizedTerm).designs.length,
            query_type: parseProductCode(normalizedTerm) ? 'code' : 'text'
        });
    }, 800);
}

searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (currentSearch === query) return;
    currentSearch = query;
    clearTimeout(catalogRenderSearchTimer);
    resetCatalogPagination();
    searchClear.classList.toggle('visible', currentSearch.length > 0);
    if (isCompleteVariantCode(currentSearch)) {
        setTimeout(() => {
            if (openExactCodeMatch(searchInput.value)) searchInput.blur();
        }, 0);
    }
    catalogRenderSearchTimer = setTimeout(filterProducts, 120);
    queueCatalogSearchEvent(currentSearch);
});

searchInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    // Enter con código exacto (ej: PS-002.V1) abre el modal directo
    const opened = openExactCodeMatch(e.target.value);
    if (opened) {
        e.preventDefault();
        searchInput.blur();
    }
});

function clearCatalogSearch() {
    clearTimeout(catalogRenderSearchTimer);
    searchInput.value = '';
    currentSearch = '';
    resetCatalogPagination();
    searchClear.classList.remove('visible');
    filterProducts();
}

window.clearCatalogSearch = clearCatalogSearch;
searchClear.onclick = clearCatalogSearch;

categoryNav.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (btn) {
        document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const scrollTarget = btn.dataset.scrollTarget;
        if (scrollTarget) {
            scrollToSection(scrollTarget);
            return;
        }

        currentUniverse = null;
        currentGarmentFilter = null;
        currentCategory = btn.dataset.cat;
        if (normalizeText(currentCategory) !== 'epica') epicaGarmentPreference = null;
        slayerGarmentPreference = null;
        if (normalizeText(currentCategory) !== 'iron maiden') maidenGarmentPreference = null;
        resetCatalogPagination();
        if (normalizeText(currentCategory) === 'megadeth') {
            megadethGarmentPreference = getActiveMegadethGarmentPreference();
            megadethSegmentPreference = 'all';
            megadethVisibleLimit = MEGADETH_PAGE_SIZE;
            renderMegadethArchiveGrid();
        }
        if (normalizeText(currentCategory) === 'iron maiden') {
            maidenGarmentPreference = null;
            renderMaidenArchiveGrid();
        }
        syncCatalogQuickFilters(currentCategory);
        filterProducts();
        const productsSection = document.querySelector('.products-section');
        const header = document.querySelector('header');
        if (productsSection) {
            const sectionTop = productsSection.getBoundingClientRect().top + window.pageYOffset;
            const headerHeight = header ? header.offsetHeight : 0;
            window.scrollTo({
                top: sectionTop - headerHeight - 9,
                behavior: 'smooth'
            });
        }
    }
});

// Evento para las tarjetas de "Destacados"
document.addEventListener('click', (e) => {
    const featuredCard = e.target.closest('.featured-card');
    if (featuredCard) {
        const categoryToTrigger = featuredCard.dataset.trigger;
        if (categoryToTrigger) {
            // Simular click en el botón de navegación correspondiente
            const navBtn = document.querySelector(`[data-cat="${categoryToTrigger}"]`);
            if (navBtn) {
                navBtn.click();
            } else {
                currentUniverse = null;
                currentCategory = categoryToTrigger;
                resetCatalogPagination();
                filterProducts();
            }
        }
    }
});

function getProductUrl(){
    const base = (location.origin === "null" || !location.origin)
        ? location.href.split('#')[0]
        : location.origin + location.pathname;
    if (currentCatalogDesign) return window.FMDCatalogCommerce.getDesignUrl(currentCatalogDesign, BAND_ARCHIVE_CONFIGS, location.origin === 'null' ? undefined : location.origin);
    return currentProduct ? `${base}#producto-${currentProduct.id}` : base;
}

function copyProductLink() {
    if(!currentProduct) return;
    const url = getProductUrl();
    copyToClipboard(url);
}

function updateShareLinks() {
    if (!currentProduct) return;
    const images = getModalImages();
    const activeVariantName = images?.[currentSlide]?.name?.trim() || '';
    const displayName = activeVariantName || currentProduct.name;
    const msg = `Mirá este diseño:\n${displayName}\n${getProductUrl()}`;
    
    // Usar onclick centralizado en lugar de href
    const btnShareWa = document.getElementById('btnShareWa');
    if (btnShareWa) {
        btnShareWa.onclick = (e) => {
            e.preventDefault();
            openWhatsapp(msg);
        };
        btnShareWa.href = '#';
    }
    
    // Actualizar meta tags dinámicamente para compartir el producto
    const productUrl = getProductUrl();
    const productImage = images[currentSlide]?.img || currentProduct.img;
    const year = currentProduct.year ? ` (${currentProduct.year})` : '';
    const desc = currentProduct.desc ? getPublicCommerceText(currentProduct.desc).substring(0, 100) : 'Diseño exclusivo premium';
    
    document.querySelector('meta[property="og:title"]').setAttribute('content', `${displayName} - Five Magics Designs`);
    document.querySelector('meta[property="og:description"]').setAttribute('content', `${displayName}${year} • ${getCategoryLabel(currentProduct.category)}\n${desc}...`);
    document.querySelector('meta[property="og:image"]').setAttribute('content', productImage);
    document.querySelector('meta[property="og:url"]').setAttribute('content', productUrl);
    
    document.querySelector('meta[name="twitter:title"]').setAttribute('content', displayName);
    document.querySelector('meta[name="twitter:description"]').setAttribute('content', `${getCategoryLabel(currentProduct.category)}${year}`);
    document.querySelector('meta[name="twitter:image"]').setAttribute('content', productImage);
}

// Cálculo de contadores dinámicos
const CATEGORY_LABELS = {
    'Orígenes': 'Orígenes Megadeth',
    'Album': 'Álbumes Megadeth',
    'Hoodies FMD': 'Hoodies Megadeth',
    'Hoodies Otras Bandas': 'Hoodies destacados',
    'Buzo Cuello Redondo': 'Buzos cuello redondo',
    'Bandas Sugeridas': 'Más bandas',
    'Dave Mustaine': 'Dave Mustaine',
    'Dorsales': 'Dorsos para combinar',
    'Musician': 'Miembros Megadeth',
    'Personalizados': 'Personalizados',
    'Singles': 'Singles Especiales',
    'Tour': 'Tours',
    'VicRattlehead': 'Vic Rattlehead',
    'AC/DC': 'AC/DC',
    'Iron Maiden': 'Iron Maiden',
    'Slayer': 'Slayer',
    'Metallica': 'Metallica',
    'Avenged Sevenfold': 'Avenged Sevenfold'
};

const MEGADETH_CATS = new Set(['Orígenes','Album','Musician','Tour','VicRattlehead','Singles','Dorsales']);
const HIDDEN_FROM_ALBUM_CATEGORY = new Set([6025, 6026, 6027]);

function getCategoryLabel(category) {
    return CATEGORY_LABELS[category] || category || 'Otros';
}

function formatCategoryMeta(year, categoryLabel) {
    return year ? `${year} · ${categoryLabel}` : categoryLabel;
}

function computeCounts(){
    const byCategory = db.reduce((acc, p) => {
        const c = p.category || 'Otros';
        acc[c] = (acc[c] || 0) + 1;
        return acc;
    }, {});
    const megadethTotal = db.filter(p => MEGADETH_CATS.has(p.category)).length;
    const totalAll = db.length;
    return { byCategory, megadethTotal, totalAll };
}

function countDesignsByFilter(filter) {
    return db
        .filter(p => isPublicProduct(p) && matchesCategoryOrMetadata(p, filter))
        .reduce((total, product) => total + Math.max(1, Array.isArray(product.variants) ? product.variants.length : 0), 0);
}

function updateCountsUI(){
    try{
        if(!Array.isArray(db) || !db.length) return;
        const { byCategory, megadethTotal, totalAll } = computeCounts();
        const origenesCount = byCategory['Orígenes'] || 0;
        const albumVisibleCount = Math.max(0, (byCategory['Album'] || 0) - Array.from(HIDDEN_FROM_ALBUM_CATEGORY).filter(id => db.some(p => Number(p?.id) === id)).length);
        const epicaDesignCount = countDesignsByFilter('Epica');
        const rhapsodyDesignCount = countDesignsByFilter('Rhapsody');

        // Destacados: badges
        document.querySelectorAll('.featured-badge').forEach(badge => {
            badge.textContent = '';
        });

        const ftMegadethCard = document.querySelector('.featured-card[data-trigger="Album"]');
        if(ftMegadethCard){
            const title = ftMegadethCard.querySelector('h3');
            if(title) title.textContent = 'Megadeth';
        }

        // Navegación categorías: sin contadores engañosos en home
        const setNavBadge = (cat, val) => {
            const el = document.querySelector(`.cat-btn[data-cat="${cat}"] .badge`);
            if(el) el.textContent = '';
        };
        const toggleNavCategory = (cat, isVisible) => {
            const btn = document.querySelector(`.cat-btn[data-cat="${cat}"]`);
            if(btn) btn.style.display = isVisible ? '' : 'none';
        };
        setNavBadge('Album', albumVisibleCount);
        setNavBadge('Megadeth', db.filter(isMegadethArchiveProduct).length);
        setNavBadge('Orígenes', byCategory['Orígenes']||0);
        setNavBadge('Avenged Sevenfold', byCategory['Avenged Sevenfold']||0);
        setNavBadge('AC/DC', byCategory['AC/DC']||0);
        setNavBadge('Iron Maiden', byCategory['Iron Maiden']||0);
        setNavBadge('Slayer', byCategory['Slayer']||0);
        setNavBadge('Epica', epicaDesignCount);
        setNavBadge('Rhapsody', rhapsodyDesignCount);
        setNavBadge('Metallica', byCategory['Metallica']||0);
        setNavBadge('Hoodies FMD', byCategory['Hoodies FMD']||0);
        setNavBadge('Hoodies Otras Bandas', byCategory['Hoodies Otras Bandas']||0);
        setNavBadge('Buzo Cuello Redondo', byCategory['Buzo Cuello Redondo']||0);
        setNavBadge('Bandas Sugeridas', byCategory['Bandas Sugeridas']||0);
        setNavBadge('Dave Mustaine', byCategory['Dave Mustaine']||0);
        setNavBadge('Dorsales', byCategory['Dorsales']||0);
        setNavBadge('Musician', byCategory['Musician']||0);
        setNavBadge('Personalizados', byCategory['Personalizados']||0);
        setNavBadge('Singles', byCategory['Singles']||0);
        setNavBadge('Tour', byCategory['Tour']||0);
        setNavBadge('VicRattlehead', byCategory['VicRattlehead']||0);
        toggleNavCategory('Orígenes', origenesCount > 0);

        // Filtros públicos sin conteos: la elección se centra en la banda.
        const setPill = (filter, label) => {
            const el = document.querySelector(`.filter-pill[data-filter="${filter}"]`);
            if(el) el.textContent = label;
        };
        const togglePill = (filter, isVisible) => {
            const el = document.querySelector(`.filter-pill[data-filter="${filter}"]`);
            if(el) el.style.display = isVisible ? '' : 'none';
        };
        setPill('all', 'Todas');
        setPill('Megadeth', 'Megadeth');
        setPill('Album', getCategoryLabel('Album'));
        setPill('Orígenes', getCategoryLabel('Orígenes'));
        setPill('Hoodies FMD', getCategoryLabel('Hoodies FMD'));
        setPill('Hoodies Otras Bandas', getCategoryLabel('Hoodies Otras Bandas'));
        setPill('Buzo Cuello Redondo', getCategoryLabel('Buzo Cuello Redondo'));
        setPill('Dave Mustaine', 'Dave Mustaine');
        setPill('Iron Maiden', 'Iron Maiden');
        setPill('Slayer', 'Slayer');
        setPill('Epica', 'EPICA');
        setPill('Rhapsody', 'RHAPSODY');
        setPill('Metallica', 'Metallica');
        setPill('Avenged Sevenfold', 'Avenged Sevenfold');
        setPill('AC/DC', 'AC/DC');
        setPill('Bandas Sugeridas', 'Más bandas');
        setPill('Musician', getCategoryLabel('Musician'));
        setPill('Singles', getCategoryLabel('Singles'));
        setPill('Tour', getCategoryLabel('Tour'));
        setPill('Dorsales', getCategoryLabel('Dorsales'));
        setPill('VicRattlehead', 'Vic Rattlehead');
        setPill('Personalizados', 'Personalizados');
        togglePill('Orígenes', origenesCount > 0);

        if (origenesCount === 0 && currentCategory === 'Orígenes') {
            currentCategory = 'Album';
            document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
            const albumBtn = document.querySelector('.cat-btn[data-cat="Album"]');
            if (albumBtn) albumBtn.classList.add('active');
            filterProducts();
            return;
        }
    } catch(e){ console.warn('updateCountsUI error', e); }
}

function openImageModal(src, alt) {
    const normalizedSrc = normalizeAssetPath(src);
    if (normalizedSrc.includes('images/fmd-edition-3d/') && openFmd3dPurchaseModal(src)) {
        return;
    }

    const imgModal = document.getElementById('imageModal');
    if (!imgModal.classList.contains('active')) {
        history.pushState({ ...history.state, fmdOverlay: 'image' }, '', window.location.href);
    }
    const modalImage = document.getElementById('imageModalImg');
    modalImage.src = src;
    modalImage.alt = alt || 'Vista ampliada del diseño';
    imgModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function normalizeAssetPath(pathValue) {
    return decodeURIComponent(String(pathValue || ''))
        .toLowerCase()
        .replace(/\\/g, '/')
        .replace(/^https?:\/\/[^/]+\//, '')
        .replace(/^\.\//, '')
        .replace(/^\//, '');
}

function isSameAssetPath(targetPath, candidatePath) {
    const target = normalizeAssetPath(targetPath);
    const candidate = normalizeAssetPath(candidatePath);
    if (!target || !candidate) return false;
    return target === candidate || target.endsWith(candidate) || candidate.endsWith(target);
}

function getFmd3dGroupContextFromEvent() {
    const evt = window.event;
    const baseTarget = evt?.currentTarget || evt?.target;
    const slideBtn = baseTarget?.closest ? baseTarget.closest('.fmd3d-group-slide') : null;
    if (!slideBtn) return null;

    const group = slideBtn.closest('.fmd3d-group');
    if (!group) return null;

    const images = Array.from(group.querySelectorAll('.fmd3d-group-slide img'))
        .map(img => img.getAttribute('src') || '')
        .filter(Boolean);

    return { images };
}

function findMatchesBySrc(src) {
    if (!Array.isArray(db) || !db.length) return [];

    const matches = [];
    for (const product of db) {
        if (!product) continue;

        const variants = Array.isArray(product.variants) ? product.variants : [];
        const variantIndex = variants.findIndex(variant => isSameAssetPath(src, variant?.img));
        if (variantIndex >= 0) {
            matches.push({ productId: product.id, variantIndex });
            continue;
        }

        if (isSameAssetPath(src, product.img)) {
            matches.push({ productId: product.id, variantIndex: variants.length ? 0 : 0 });
        }
    }

    return matches;
}

function getScopedVariantIndexes(productId, groupImages) {
    const product = db.find(p => p.id === productId);
    if (!product) return [];

    const variants = Array.isArray(product.variants) ? product.variants : [];
    const indexes = groupImages
        .map(imageSrc => {
            const idx = variants.findIndex(variant => isSameAssetPath(imageSrc, variant?.img));
            if (idx >= 0) return idx;
            if (isSameAssetPath(imageSrc, product.img)) return variants.length ? 0 : 0;
            return -1;
        })
        .filter(idx => idx >= 0);

    return Array.from(new Set(indexes));
}

function resolveProductVariantBySrc(src, groupImages = []) {
    const matches = findMatchesBySrc(src);
    if (!matches.length) return null;
    if (matches.length === 1 || !groupImages.length) return matches[0];

    let best = null;
    let bestScore = -1;

    for (const match of matches) {
        const scoped = getScopedVariantIndexes(match.productId, groupImages);
        const score = scoped.length;
        if (score > bestScore) {
            best = match;
            bestScore = score;
        }
    }

    return best || matches[0];
}

function openFmd3dPurchaseModal(src) {
    const context = getFmd3dGroupContextFromEvent();
    const groupImages = context?.images || [];
    const selected = resolveProductVariantBySrc(src, groupImages);
    if (!selected) return false;

    if (groupImages.length > 1) {
        const scopedVariantIndexes = getScopedVariantIndexes(selected.productId, groupImages);
        if (scopedVariantIndexes.length > 1) {
            openModal(selected.productId, selected.variantIndex, scopedVariantIndexes);
            return true;
        }
    }

    openModal(selected.productId, selected.variantIndex);
    return true;
}

function closeImageModal(fromHistory = false) {
    if (fromHistory !== true && document.getElementById('imageModal').classList.contains('active') && history.state?.fmdOverlay === 'image') {
        history.back();
        return;
    }
    document.getElementById('imageModal').classList.remove('active');
    if (!modal.classList.contains('active')) document.body.style.overflow = '';
}

document.getElementById('modalClose').onclick = requestModalClose;
document.getElementById('zoomClose').onclick = closeZoom;
zoomOverlay.onclick = (e) => { if(e.target.id === 'zoomContainer' || e.target === zoomOverlay) closeZoom(); };
zoomOverlay.addEventListener('wheel', onFullZoomWheel, { passive: false });
zoomOverlay.addEventListener('touchstart', onFullZoomTouchStart, { passive: false });
zoomOverlay.addEventListener('touchmove', onFullZoomTouchMove, { passive: false });
zoomOverlay.addEventListener('touchend', endFullZoomTouch);
zoomOverlay.addEventListener('touchcancel', endFullZoomTouch);
zoomImg.addEventListener('pointerdown', onFullZoomPointerDown);
zoomImg.addEventListener('pointermove', onFullZoomPointerMove);
zoomImg.addEventListener('pointerup', endFullZoomPointerDrag);
zoomImg.addEventListener('pointercancel', endFullZoomPointerDrag);
window.addEventListener('popstate', () => {
    if (zoomOverlay.style.display === 'flex') {
        closeZoom(true);
        return;
    }
    if (document.getElementById('imageModal').classList.contains('active')) {
        closeImageModal(true);
        return;
    }
    if (history.state?.cartPreview) {
        if (cartEditSession && modal.classList.contains('active')) closeModal(true, false);
        else if (!document.getElementById('cartPreviewModal')?.classList.contains('active')) openCartPreview(cartReturnScrollPosition, true);
        return;
    }
    if (document.getElementById('cartPreviewModal')?.classList.contains('active')) {
        closeCartPreview(true);
        return;
    }
    if (modal.classList.contains('active') && !history.state?.modal) closeModal(true);
});

// Agregár soporte de teclado para navegación del carousel
window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active') || !currentProduct) return;
    const images = getModalImages();
    if (images.length <= 1) return;
    
    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(Math.max(currentSlide - 1, 0));
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(Math.min(currentSlide + 1, images.length - 1));
    }
});


// Inicializar comportamiento de pestañas
(function initSizeTabs(){
    document.querySelectorAll('.tab-btn').forEach(btn=>{
        btn.addEventListener('click', function(){
            const tab = this.dataset.tab;
            if(!tab) return;
            document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
            this.classList.add('active');
            document.querySelectorAll('.tab-content').forEach(c=>c.classList.remove('active'));
            const el = document.getElementById('tab-' + tab);
            if(el) el.classList.add('active');
        });
    });
})();

// === FILTROS POR BANDA ===
const filterToggle = document.getElementById('filterToggle');
const filterDropdown = document.getElementById('filterDropdown');

if (filterToggle) {
    filterToggle.addEventListener('click', () => {
        filterDropdown.classList.toggle('active');
    });
}

document.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', (e) => {
        const filterValue = e.target.dataset.filter;
        
        // Actualizar estilos
        document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
        e.target.classList.add('active');
        
        // Actualizar filtro según qué se seleccione
        if (filterValue === 'all') {
            showFullCatalog();
        } else if (normalizeText(filterValue) === 'epica') {
            showAllEpica();
        } else {
            // Simular click en el botón de categoría correspondiente
            const navBtn = document.querySelector(`[data-cat="${filterValue}"]`);
            if (navBtn) {
                navBtn.click();
            } else {
                openBandAccess(filterValue);
            }
        }

        // Cerrar dropdown después de seleccionar
        filterDropdown.classList.remove('active');
    });
});

// Cerrar dropdown al hacer click fuera
document.addEventListener('click', (e) => {
    if (!e.target.closest('.band-filters')) {
        filterDropdown.classList.remove('active');
    }
});

// Enlazar input personalizado
const dorsoInputLive = document.getElementById('dorsoCustomInput');
if(dorsoInputLive) {
    dorsoInputLive.addEventListener('input', () => {
        if (dorsoInputLive.value.trim()) selectedPrintMode = 'double';
        updateDobleWaLink();
        updateModalPrices();
        renderDorsoAutocomplete(dorsoInputLive.value);
    });
    dorsoInputLive.addEventListener('focus', () => {
        renderDorsoAutocomplete(dorsoInputLive.value);
    });
    dorsoInputLive.addEventListener('blur', () => {
        setTimeout(() => hideDorsoAutocomplete(), 120);
    });
}

// === FUNCIONES PARA CARRITO ===
function copyProductCode() {
    const codeEl = document.getElementById('displayCode');
    if (!codeEl) return;
    const code = codeEl.textContent;
    copyToClipboard(code, event.target);
}

function copySummary() {
    const summaryText = document.getElementById('summaryText');
    if (summaryText) {
        const text = summaryText.value;
        copyToClipboard(text, event.target);
    }
}

function normalizePostalCode(value = '') {
    return String(value).replace(/\D/g, '').slice(0, 8);
}

function isValidPostalCode(value = '') {
    return /^\d{4,8}$/.test(value);
}

function normalizePhone(value = '') {
    return String(value).replace(/[^\d+\s()-]/g, '').trim();
}

const SHIPPING_FORM_STORAGE_KEY = 'fmd_shipping_form_v1';
const SHIPPING_FORM_FIELD_MAP = {
    nombre: 'inputNombre',
    apellido: 'inputApellido',
    telefono: 'inputTelefono',
    direccion: 'inputDireccion',
    cp: 'inputCP',
    localidad: 'inputLocalidad',
    referenciaPunto: 'inputReferenciaPunto',
    provincia: 'inputProvincia'
};

function loadShippingCustomerDataFromStorage() {
    try {
        const raw = localStorage.getItem(SHIPPING_FORM_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (error) {
        return {};
    }
}

function saveShippingCustomerDataToStorage(data) {
    try {
        const saved = loadShippingCustomerDataFromStorage();
        const next = { ...saved };
        // Switching delivery forms must not erase fields that are temporarily hidden.
        Object.entries(SHIPPING_FORM_FIELD_MAP).forEach(([key, inputId]) => {
            if (document.getElementById(inputId)) next[key] = data?.[key] || '';
        });
        if (document.getElementById('inputNombre') && !document.getElementById('inputApellido')) {
            const previousFullName = [saved.nombre, saved.apellido].filter(Boolean).join(' ');
            if (data?.nombre === previousFullName) {
                next.nombre = saved.nombre || '';
                next.apellido = saved.apellido || '';
            } else {
                next.nombre = data?.nombre || '';
                next.apellido = '';
            }
        }
        localStorage.setItem(SHIPPING_FORM_STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
        // Ignorar errores de storage para no romper el checkout
    }
}

function clearShippingCustomerData() {
    try {
        localStorage.removeItem(SHIPPING_FORM_STORAGE_KEY);
    } catch (error) {
        // Ignorar errores de storage
    }

    Object.values(SHIPPING_FORM_FIELD_MAP).forEach((inputId) => {
        const input = document.getElementById(inputId);
        if (input) input.value = '';
    });

    updateCheckoutWhatsappAvailability();
    showNotification('Datos de envío limpiados', 1800);
}

function hydrateAndBindShippingForm() {
    const saved = loadShippingCustomerDataFromStorage();

    Object.entries(SHIPPING_FORM_FIELD_MAP).forEach(([key, inputId]) => {
        const input = document.getElementById(inputId);
        if (!input) return;

        const value = key === 'nombre' && !document.getElementById('inputApellido')
            ? [saved.nombre, saved.apellido].filter(Boolean).join(' ')
            : saved[key];
        if (value) {
            input.value = String(value);
        }

        const onShippingInput = () => {
            if (inputId === 'inputCP') {
                input.value = normalizePostalCode(input.value);
            }
            if (inputId === 'inputTelefono') {
                input.value = normalizePhone(input.value);
            }
            input.removeAttribute('aria-invalid');
            input.closest('.cart-cp-field')?.classList.remove('field-required-error');
            const data = getShippingCustomerData();
            saveShippingCustomerDataToStorage(data);
            if (syncShippingZoneFromCustomerData(data)) {
                const start = input.selectionStart;
                const end = input.selectionEnd;
                renderCartPreview();
                const restored = document.getElementById(inputId);
                restored?.focus({ preventScroll: true });
                if (restored && start !== null && end !== null) restored.setSelectionRange(start, end);
                return;
            }
            updateCheckoutWhatsappAvailability();
        };
        input.addEventListener('input', onShippingInput);
        input.addEventListener('change', onShippingInput);
    });

    if (syncShippingZoneFromCustomerData(getShippingCustomerData())) {
        renderCartPreview();
        return;
    }
    updateCheckoutWhatsappAvailability();
}

function getShippingCustomerData() {
    const nombre = (document.getElementById('inputNombre')?.value || '').trim();
    const apellido = (document.getElementById('inputApellido')?.value || '').trim();
    const telefono = normalizePhone(document.getElementById('inputTelefono')?.value || '');
    const direccion = (document.getElementById('inputDireccion')?.value || '').trim();
    const cp = normalizePostalCode(document.getElementById('inputCP')?.value || '');
    const localidad = (document.getElementById('inputLocalidad')?.value || '').trim();
    const provincia = (document.getElementById('inputProvincia')?.value || '').trim();

    const referenciaPunto = (document.getElementById('inputReferenciaPunto')?.value || '').trim();
    return { nombre, apellido, telefono, direccion, cp, localidad, provincia, referenciaPunto };
}

function getRequiredShippingFields(method = selectedDeliveryMethod) {
    const common = ['nombre', 'apellido', 'telefono'];
    if (method === 'domicilio') return [...common, 'direccion', 'cp', 'localidad', 'provincia'];
    if (method === 'retiro_andreani') return ['nombre', 'cp', 'localidad'];
    if (method === 'taller') return ['nombre'];
    return [];
}

function getMissingShippingFields(data, method = selectedDeliveryMethod) {
    const missing = getRequiredShippingFields(method).filter(field => {
        if (field === 'cp') return !isValidPostalCode(data.cp);
        return !data[field];
    });
    if (getShippingCost(method, cart.getCart().length, selectedShippingZone) === null) missing.unshift('zona');
    return missing;
}

function focusFirstMissingShippingField(fieldKey) {
    const inputId = fieldKey === 'zona' ? (document.getElementById('shippingRegion') ? 'shippingRegion' : 'shippingZone') : SHIPPING_FORM_FIELD_MAP[fieldKey];
    if (!inputId) return;
    const input = document.getElementById(inputId);
    if (!input) return;
    input.setAttribute('aria-invalid', 'true');
    const field = input.closest('.cart-cp-field');
    field?.classList.add('field-required-error');
    field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => input.focus({ preventScroll: true }), 250);
}

function getShippingFieldLabel(fieldKey) {
    const labels = {
        zona: 'Zona de envío',
        nombre: selectedDeliveryMethod === 'taller' ? 'Nombre y apellido' : 'Nombre',
        apellido: 'Apellido',
        direccion: 'Direccion',
        cp: 'Codigo postal',
        localidad: 'Localidad',
        provincia: 'Provincia',
        telefono: 'Telefono'
    };
    return labels[fieldKey] || fieldKey;
}

function buildCustomerDataForWhatsapp(data) {
    return '\n\n'+formatWhatsappCustomer(data,selectedDeliveryMethod);
}

function updateCheckoutWhatsappAvailability() {
    const button = document.getElementById('btnConfirmCartWhatsapp');
    if (!button) return;
    const missingDelivery = !selectedDeliveryMethod;
    const missingFields = selectedDeliveryMethod
        ? getMissingShippingFields(getShippingCustomerData(), selectedDeliveryMethod)
        : [];
    const missingSize = cart.getCart().some(item => !String(item?.size || '').trim());
    const blocked = missingDelivery || missingFields.length > 0 || missingSize;
    button.classList.toggle('is-validation-blocked', blocked);
    button.setAttribute('aria-disabled', blocked ? 'true' : 'false');
    button.title = missingDelivery
        ? 'Elegí una forma de entrega.'
        : missingFields.includes('zona')
            ? 'Elegí tu zona para calcular el envío.'
        : missingFields.includes('cp')
            ? 'Ingresá el código postal para continuar.'
            : missingSize
                ? 'Elegí el talle de todas las prendas para continuar.'
                : blocked
                    ? 'Completá los datos del pedido.'
                    : '';
}

function buildShippingContextForWhatsapp(postalCode = '', customerData = null) {
    return '\n\n'+formatWhatsappCustomer({...getShippingCustomerData(),...(customerData||{}),...(!customerData?.cp&&postalCode?{cp:postalCode}:{})},selectedDeliveryMethod);
}

async function sendViaWhatsapp(postalCode = '', customerData = null) {
    const shownQuote=window.FMDYearEndUI?.lastQuoteKey;
    const beforeGift=cart.getCart().some(item=>item.yearEndGift);
    if(window.FMDYearEnd && !await FMDYearEnd.sync()){showNotification('No pudimos verificar las promociones vigentes. Intentá nuevamente.',4000);return;}
    const updated=calculateCartTotal();
    const updatedKey=JSON.stringify([updated.promotion.id,updated.total,updated.shippingPending]);
    window.FMDYearEndUI?.refresh();
    if(shownQuote&&shownQuote!==updatedKey){renderCartPreview();showNotification('La promoción o el total cambió. Revisá el pedido actualizado antes de enviar.',4500);return;}
    if(beforeGift&&!cart.getCart().some(item=>item.yearEndGift)){renderCartPreview();showNotification('La promoción cambió. Revisá el pedido actualizado antes de enviar.',4500);return;}
    const summary = cart.generateSummary();
    const shippingContext = buildShippingContextForWhatsapp(postalCode, customerData);
    const message = `Hola! Quiero hacer este pedido:\n\n${summary}${shippingContext}\n\nQuiero confirmar el pedido y coordinar el pago`;
    trackCatalogEvent('order_start', { order_type: 'configured_order', cart_items: cart.getCart().length, currency: 'ARS' });
    openWhatsapp(message, 'cart_confirmar_pedido');
}


function formatWhatsappOrderSummary(items, prices, totals, method, anniversary = false) {
    if (!items.length) return 'Pedido vacío';
    const money = value => '$'+Math.round(value).toLocaleString('es-AR');
    const details = items.map((item,index) => {
        const band = item.band === 'Hermetica' ? 'Hermética' : (item.band || '');
        let name = item.productName || item.frontName || 'Diseño personalizado';
        if (band && normalizeText(name) === normalizeText(band) && item.frontName) name = item.frontName;
        if (band && !normalizeText(name).startsWith(normalizeText(band))) name = band+' – '+name;
        const label = item.publicGarmentLabel || '';
        const garment = item.garment === 'sin_mangas' || item.cut === 'sin_mangas' || /sin mangas/i.test(label) ? 'SIN MANGAS unisex'
            : /hoodie/i.test([item.category,item.garment,label].join(' ')) ? 'Hoodie oversize unisex'
            : /buzo/i.test([item.category,item.garment,label].join(' ')) ? 'Buzo cuello redondo oversize unisex'
            : item.age === 'chico' ? 'Remera infantil'
            : item.cut === 'oversize' || /oversize/i.test(label) ? 'Oversize unisex'
            : item.cut === 'mujer' || /mujer/i.test(label) ? 'Clásica mujer' : /unisex/i.test(label) ? 'Clásica unisex' : 'Clásica hombre';
        const color = item.color === 'blanco' ? 'blanca' : item.color === 'negro' ? 'negra' : item.color || 'Color a confirmar';
        const print = item.printLabel || (item.isDouble ? 'Frente y dorso' : 'Solo frente');
        const codes = item.isDouble ? ['Frente: '+(item.frontCode || item.code || 'a definir'), 'Dorso: '+(item.backCode || (item.backIdeas?.length ? item.backIdeas.join(' + ')+' (a confirmar)' : item.backName || 'a definir'))]
            : ['Diseño: '+(item.frontCode || item.code || 'a definir')];
        return [`${index+1}. ${name}`,`${garment} ${color} | ${item.size || 'Talle a confirmar'} | ${print}`,
            ...codes,...typographicBackOrderLines(item.typographicBack),...(item.customizationText?['Personalización: '+item.customizationText]:item.isCustom?['Personalizada']:[]),money(prices[index])].join('\n');
    }).join('\n\n');
    const summary=['Subtotal: '+money(totals.subtotal)];
    if(totals.descuento>0){
        const rate=totals.promotion?.discountRate;
        const explicit=(totals.promotion?.discountLabel || totals.promotion?.label || '').match(/\d+(?:[.,]\d+)?%\s*OFF/i)?.[0];
        const label=anniversary&&rate?'Promo aniversario '+Math.round(rate*100)+'% OFF':explicit || 'Descuento aplicado';
        summary.push(label+': -'+money(totals.descuento));
    }
    if(method==='retiro_andreani')summary.push(totals.shippingPending?'Envío a punto Andreani: a confirmar':totals.envio===0?'Envío gratis a punto Andreani':'Envío a punto Andreani: '+money(totals.envio));
    else if(method==='domicilio')summary.push('Envío a domicilio: '+(totals.shippingPending?'a confirmar':money(totals.envio)));
    else if(method==='taller')summary.push('Retiro por taller: sin cargo');
    return details+'\n\n'+summary.join('\n')+'\n\n'+(totals.shippingPending?'TOTAL SIN ENVÍO: ':'TOTAL: ')+money(totals.total);
}

function formatWhatsappCustomer(data = {}, method = '') {
    const name=[data.nombre,data.apellido].filter(Boolean).join(' ');
    const lines=[name || 'Nombre a confirmar'];
    const location=[data.localidad,data.provincia,data.cp?'CP '+data.cp:''].filter(Boolean).join(' · ');
    if(location)lines.push(location);
    if(method==='domicilio'&&data.direccion)lines.push('Dirección: '+data.direccion);
    if(data.telefono)lines.push('Teléfono: '+data.telefono);
    if(method==='retiro_andreani'){
        if(String(data.referenciaPunto || '').trim())lines.push('Referencia para el punto de retiro: '+String(data.referenciaPunto).trim());
        const point=data.puntoAndreani || data.pickupPoint || data.sucursal;
        const description=typeof point==='string'?point:point?[point.nombre||point.name,point.direccion||point.address].filter(Boolean).join(' · '):'';
        lines.push('Entrega: '+(description?'Punto Andreani · '+description:'Punto Andreani a coordinar'));
    }else lines.push('Entrega: '+(method==='domicilio'?'Domicilio':method==='taller'?'Retiro por taller · Villa Martelli':'A coordinar'));
    return lines.join('\n');
}

// === MODAL VISTA PREVIA DEL CARRITO ===
function syncCartViewport() {
    const cartModal = document.getElementById('cartPreviewModal');
    if (!cartModal?.classList.contains('active')) return;
    const viewport = window.visualViewport;
    cartModal.style.setProperty('--cart-viewport-height', `${viewport?.height || window.innerHeight}px`);
    cartModal.style.setProperty('--cart-viewport-top', `${viewport?.offsetTop || 0}px`);
}

window.visualViewport?.addEventListener('resize', syncCartViewport);
window.visualViewport?.addEventListener('scroll', syncCartViewport);
window.addEventListener('resize', syncCartViewport);

function openCartPreview(returnScrollPosition = null, fromHistory = false) {
    if (cartReferenceCorrectionNotice) {
        cartReferenceCorrectionNotice = false;
        showNotification('Actualizamos los códigos de los diseños guardados. Las prendas y sus precios se mantienen.', 4500);
    }
    if (!document.getElementById('cartPreviewModal')?.classList.contains('active')) {
        cartReturnScrollPosition = Number.isFinite(returnScrollPosition) ? returnScrollPosition : (document.getElementById('modal')?.classList.contains('active') ? scrollPosition : window.scrollY);
        if (!fromHistory && !history.state?.cartPreview) history.pushState({ ...history.state, cartPreview: true }, '', location.href);
    }
    trackCatalogEvent('cart_open', {
        ...getSlayerPurchaseContext(),
        cart_items: cart.getCart().length,
        band: currentCatalogDesign?.band || (currentProduct ? getCatalogBandLabel(currentProduct) : undefined),
        design_id: currentCatalogDesign?.designId
    });
    const modal = document.getElementById('cartPreviewModal');
    if (!modal) {
        toggleCartPanel();
        return;
    }

    modal.classList.add('active');
    document.body.classList.add('cart-preview-open');
    syncCartViewport();
    document.body.style.overflow = 'hidden';

    try {
        renderCartPreview();
    } catch (error) {
        console.error('Error renderizando vista previa del carrito:', error);
        // Fallback seguro para no perder funcionalidad
        modal.classList.remove('active');
        document.body.classList.remove('cart-preview-open');
        document.body.style.overflow = '';
        toggleCartPanel();
    }
}

function closeCartPreview(fromHistory = false) {
    const modal = document.getElementById('cartPreviewModal');
    if (!modal?.classList.contains('active')) return;
    if (modal) {
        modal.classList.remove('active');
        document.body.classList.remove('cart-preview-open');
        document.body.style.overflow = '';
    }
    if (!fromHistory && history.state?.cartPreview) history.back();
    if (!document.getElementById('modal')?.classList.contains('active') && Number.isFinite(cartReturnScrollPosition)) {
        const returnPosition = cartReturnScrollPosition;
        cartReturnScrollPosition = null;
        requestAnimationFrame(() => window.scrollTo({ top: returnPosition, behavior: 'instant' }));
    }
}

window.openCartPreview = openCartPreview;
window.closeCartPreview = closeCartPreview;

function getProductImage(productId, variantIndex = 0) {
    const product = db.find(p => p.id === productId);
    if (!product) return 'images/logo/MARCA DE AGUA.png';
    
    if (product.variants && product.variants[variantIndex]) {
        return product.variants[variantIndex].img;
    }
    return product.img || 'images/logo/MARCA DE AGUA.png';
}

function calculateItemBasePrice(item) {
    if (Number(item?.lockedUnitPrice) > 0) return Number(item.lockedUnitPrice);
    const override = Number(item?.priceOverride?.[item?.isDouble ? 'doble' : 'simple']);
    if (override > 0) return override;
    const garment = item.garment || (/sin mangas/i.test(item.publicGarmentLabel || '') ? 'sin_mangas' : '');
    const prices = getCommercialPrices({ ...item, garment });
    return item.isDouble ? prices.doble : prices.simple;
}

function refreshSavedCartPrices(items) {
    let changed = false;
    items.forEach(item => {
        if (!item || typeof item !== 'object' || item.yearEndGift) return;
        const previous = Number(item.lockedUnitPrice);
        const catalogProduct = db.find(product => Number(product.id) === Number(item.id) && window.FMDCatalogCommerce.isPublicProduct(product));
        if (catalogProduct && !String(item.customizationText || '').trim()) {
            if (item.isCustom) changed = true;
            item.isCustom = false;
            if (normalizeText(item.category) === 'personalizados') { item.category = catalogProduct.category;changed = true; }
        }
        const custom = isCustomCartItem(item);
        const extra = getPersonalizationExtra(custom, item.isDouble, item.customPrintCount || 1);
        const current = calculateItemBasePrice({ ...item, lockedUnitPrice: 0, priceOverride: null }) + extra;
        if (previous !== current) {
            item.priceUpdate = { previous: previous > 0 ? previous : null, current };
            changed = true;
        }
        if (item.pricingVersion !== FECHA_VIGENCIA || item.personalizationExtra !== extra) changed = true;
        if (item.priceOverride) changed = true;
        item.priceOverride = null;
        item.lockedUnitPrice = current;
        item.personalizationExtra = extra;
        item.pricingVersion = FECHA_VIGENCIA;
    });
    return changed;
}

function isHoodieItem(item) {
    return item.category === 'Hoodies FMD' || item.category === 'Hoodies Otras Bandas';
}

function isBuzoRedondoItem(item) {
    return item.category === 'Buzo Cuello Redondo';
}

function isAdultRemeraItem(item) {
    return !isHoodieItem(item) && !isBuzoRedondoItem(item) && item.age !== 'chico';
}

function isCustomCartItem(item) {
    return Boolean(item?.isCustom) || Boolean(String(item?.customizationText || '').trim());
}

function getCustomDesignKey(item) {
    if (!isCustomCartItem(item)) return '';

    const explicitDesignId = String(item?.designId || '').trim();
    const fallbackIdentity = normalizeText(
        item?.productName || item?.frontName || item?.code || String(item?.id || '')
    );
    const customization = normalizeText(item?.customizationText || '');
    const designIdentity = explicitDesignId || fallbackIdentity || String(item?.id || 'personalizado');

    return `${designIdentity}::${customization || 'catalogo'}`;
}

function getCustomExtraAssignments(items) {
    return items.map(item => {
        if (Number(item.lockedUnitPrice) > 0) return 0;
        return getPersonalizationExtra(isCustomCartItem(item), item.isDouble, item.customPrintCount || 1);
    });
}

function calculateCartItemPrices(items) {
    const customExtras = getCustomExtraAssignments(items);
    return items.map((item, index) => calculateItemBasePrice(item) + customExtras[index]);
}

function calculateCartSubtotal(items) {
    return calculateCartItemPrices(items).reduce((sum, price) => sum + price, 0);
}

function calculateStandardVolumePromotion(items, deliveryMethod = selectedDeliveryMethod) {
    if(yearEndActive())return FMDYearEnd.quote(items,items.map(item=>calculateItemBasePrice(item)+(Number(item.lockedUnitPrice)>0?0:yearEndExtra(item))),items.map(yearEndExtra),deliveryMethod);
    const quantity = items.length;
    const rawSubtotal = calculateCartSubtotal(items);

    if (quantity >= 3) {
        const discount = rawSubtotal * 0.10;
        const deliveryBenefit = deliveryMethod === 'retiro_andreani'
            ? 'envío gratis a sucursal o punto de retiro'
            : deliveryMethod === 'taller'
                ? 'retiro sin cargo en Villa Martelli'
                : 'envío a domicilio con tarifa según zona';
        return {
            id: 'general_3_plus',
            label: `3 prendas o más: 10% OFF + ${deliveryBenefit}`,
            description: 'El descuento se aplica automáticamente sobre el subtotal de las prendas.',
            subtotal: rawSubtotal,
            descuento: discount,
            total: rawSubtotal - discount,
            envioGratis: deliveryMethod === 'retiro_andreani' || deliveryMethod === 'taller',
            envioGratisPuntoAndreani: deliveryMethod === 'retiro_andreani'
        };
    }

    if (quantity === 2 && deliveryMethod === 'retiro_andreani') {
        return {
            id: 'volumen_dos_prendas',
            label: '2 prendas: envío gratis a sucursal o punto de retiro',
            description: 'Elegí dónde te queda más cómodo retirar.',
            subtotal: rawSubtotal,
            descuento: 0,
            total: rawSubtotal,
            envioGratis: true,
            envioGratisPuntoAndreani: true
        };
    }

    if (quantity === 1 && deliveryMethod === 'retiro_andreani') {
        return {
            id: 'volumen_una_prenda',
            label: '1 prenda: envío a sucursal o punto de retiro desde $7.000 según zona',
            description: 'Elegí dónde te queda más cómodo retirar.',
            subtotal: rawSubtotal,
            descuento: 0,
            total: rawSubtotal,
            envioGratis: false,
            envioGratisPuntoAndreani: false
        };
    }

    return {
        id: 'sin_promo',
        label: '',
        description: '',
        subtotal: rawSubtotal,
        descuento: 0,
        total: rawSubtotal,
        envioGratis: false,
        envioGratisPuntoAndreani: false
    };
}

function calculateVolumePromotion(items, deliveryMethod = selectedDeliveryMethod, zoneId = selectedShippingZone) {
    const standard = calculateStandardVolumePromotion(items, deliveryMethod);
    if (yearEndActive() || !window.FMDBundleCampaigns || !window.FMDYearEnd?.trusted) return standard;
    return FMDBundleCampaigns.choose({items,prices:calculateCartItemPrices(items),standard,
        method:deliveryMethod,zoneId,rates:SHIPPING_ZONES,time:FMDYearEnd.now()});
}

function calculateCartTotal() {
    const items = cart.getCart();
    const cantidad = items.length;
    const promotion = calculateVolumePromotion(items);
    const shippingCost = getShippingCost(selectedDeliveryMethod, cantidad, selectedShippingZone);

    return {
        subtotal: promotion.subtotal,
        envio: shippingCost || 0,
        shippingPending: shippingCost === null,
        envioGratis: promotion.envioGratis,
        envioGratisPuntoAndreani: promotion.envioGratisPuntoAndreani,
        descuento: promotion.descuento,
        total: promotion.total + (shippingCost || 0),
        cantidad,
        promotion
    };
}

function openCartItemVisual(index, side = 'front') {
    const item = cart.getCart()[index];
    if (!item) return;
    const image = side === 'back'
        ? item.backImage
        : item.frontImage || getProductImage(item.id, item.variantIndex);
    if (!image) return;
    const label = side === 'back'
        ? `Dorso: ${item.backName || item.productName}`
        : `Frente: ${item.frontName || item.productName}`;
    openZoom(image, label);
}

window.openCartItemVisual = openCartItemVisual;

function getCartItemGroups(items = cart.getCart()) {
    const groups = new Map();
    items.forEach((item, index) => {
        const { timestamp, priceUpdate, pricingVersion, bundleOfferId, bundleGroupId, entrySource, ...selection } = item;
        const key = JSON.stringify(selection);
        if (!groups.has(key)) groups.set(key, { item, index, indexes: [] });
        groups.get(key).indexes.push(index);
    });
    return [...groups.values()];
}

function setCartItemQuantity(index, value) {
    const quantity = Number(value);
    const group = getCartItemGroups().find(row => row.indexes.includes(index));
    if (!group || !Number.isSafeInteger(quantity) || quantity < 1) { renderCartPreview(); return; }
    group.indexes.slice(quantity).reverse().forEach(position => cart.cart.splice(position, 1));
    for (let count = group.indexes.length; count < quantity; count++) {
        const copy = JSON.parse(JSON.stringify(group.item));
        copy.timestamp = Date.now();
        delete copy.bundleOfferId; delete copy.bundleGroupId; delete copy.entrySource; delete copy.priceUpdate;
        cart.cart.push(copy);
    }
    cart.saveCart(); cart.updateCartUI(); renderCartPreview();
}

function duplicateCartItem(index) {
    const group = getCartItemGroups().find(row => row.indexes.includes(index));
    if (group) setCartItemQuantity(index, group.indexes.length + 1);
}

function removeCartItemGroup(index) {
    const group = getCartItemGroups().find(row => row.indexes.includes(index));
    if (!group) return;
    group.indexes.slice().reverse().forEach(position => cart.cart.splice(position, 1));
    cart.saveCart(); cart.updateCartUI(); renderCartPreview();
}

function editCartItem(index) {
    const item = cart.getCart()[index];
    if (!item) return;
    const returnPosition = cartReturnScrollPosition ?? window.scrollY;
    saveShippingCustomerDataToStorage(getShippingCustomerData());
    closeCartPreview(true);
    if (modal.classList.contains('active')) closeModal(true, false);
    const design = catalogDesignById.get(item.designId) || catalogDesigns.find(candidate =>
        Object.values(candidate.previewsByGarment || {}).flat().some(ref => ref.productId === item.id && (ref.orderVariantIndex ?? ref.variantIndex) === item.variantIndex));
    const garment = item.garment === 'buzo_cuello_redondo' ? 'buzo' : item.garment || (/hoodie/i.test(item.category) ? 'hoodie' : /buzo/i.test(item.category) ? 'buzo' : item.cut === 'sin_mangas' ? 'sin_mangas' : item.cut === 'oversize' ? 'oversize' : item.cut === 'mujer' ? 'mujer' : 'remera_clasica');
    cartEditSession = { item, returnPosition, designId: design?.designId || '' };
    if (design) openCatalogDesign(design.designId, garment);
    else openModal(item.id, item.variantIndex);
    if (!modal.classList.contains('active')) { cartEditSession = null; openCartPreview(returnPosition, true); return; }
    const primary = document.getElementById('btnBuyNow');
    if (primary) { primary.textContent = 'GUARDAR CAMBIOS'; primary.onclick = addToOrderAndOpenCart; }
    const cancel = document.createElement('button'); cancel.id = 'cancelCartEdit'; cancel.type = 'button'; cancel.className = 'btn-preview-continue'; cancel.textContent = 'Cancelar edición'; cancel.onclick = requestModalClose;
    document.querySelector('.modal-actions')?.append(cancel);
    setTimeout(() => {
        if (cartEditSession?.item !== item || !modal.classList.contains('active')) return;
        selectModalGarment(garment, false);
        selectAge(item.age || 'adulto');
        const refs = getCatalogDesignFrontRefs(currentCatalogDesign);
        const ref = refs.find(ref => item.frontImage && isSameAssetPath(ref.image, item.frontImage)) || refs.find(ref => ref.productId === item.id && (ref.orderVariantIndex ?? ref.variantIndex) === item.variantIndex && (ref.garmentStyle === 'sin_mangas') === (garment === 'sin_mangas') && (ref.color || 'negro') === item.color);
        if (ref) {
            selectedCatalogFrontRef = ref;
            const position = currentModalSourceRefs.findIndex(candidate => isSameAssetPath(candidate.image, ref.image));
            if (position >= 0) goToSlide(position, false);
        }
        selectedAge = item.age || 'adulto'; selectedCut = item.cut || 'clasica'; selectedModalGarment = garment;
        selectColor(item.color || 'negro');
        selectPrintMode(item.isDouble ? 'double' : 'simple');
        selectedCatalogBackRef = item.isDouble ? getCatalogDesignBackChoices().find(ref => item.backCode && cart.generateCode(ref.productId, ref.variantIndex) === item.backCode) || null : null;
        selectedCatalogBackDeferred = Boolean(item.isDouble && !selectedCatalogBackRef && item.backIndex < 0);
        selectedTypographicBack = item.isDouble && item.typographicBack ? {...item.typographicBack} : null;
        selectedBackIndex = item.isDouble ? item.backIndex : -1;
        selectedDorsoChips = new Set(item.backIdeas || []);
        const custom = document.getElementById('dorsoCustomInput'); if (custom) custom.value = item.customizationText || '';
        updateModalGarmentUI(); selectSize(item.size); renderDorsoSelector(); updateModalPrices(); updateModalOrderSummary();
    }, 0);
}

function getCartRecommendations(items = cart.getCart()) {
    const last = items.at(-1);
    if (!last) return [];
    const source = catalogDesignById.get(last.designId) || catalogDesigns.find(design=>(design.sourceProductIds||[]).includes(last.id));
    if (!source) return [];
    const addedIds = new Set(items.map(item=>item.designId).filter(Boolean));
    const addedProducts = new Set(items.map(item=>item.id));
    const order = BAND_ARCHIVE_CONFIGS.find(config=>normalizeText(config.band)===normalizeText(source.band))?.designOrder || [];
    return catalogDesigns.filter(design=>normalizeText(design.band)===normalizeText(source.band)&&design.designId!==source.designId&&!addedIds.has(design.designId)&&!(design.sourceProductIds||[]).some(id=>addedProducts.has(id)))
        .sort((a,b)=>(order.includes(a.designId)?order.indexOf(a.designId):999)-(order.includes(b.designId)?order.indexOf(b.designId):999)||Number(b.commercialPriority||0)-Number(a.commercialPriority||0)).slice(0,4);
}
function renderCartRecommendations() {
    document.getElementById('cartRecommendations')?.remove();
    const designs = getCartRecommendations();
    if (!designs.length) return;
    const section = document.createElement('section');section.id='cartRecommendations';section.className='cart-recommendations';
    const title=document.createElement('h3');title.textContent='Más diseños de '+designs[0].band;
    const list=document.createElement('div');list.className='cart-recommendation-list';
    designs.forEach(design=>{
        const button=document.createElement('button');button.type='button';button.dataset.recommendation=design.designId;
        const image=document.createElement('img');image.src=design.front.image;image.alt=design.publicName;image.width=120;image.height=150;image.loading='lazy';image.decoding='async';image.fetchPriority='low';
        const name=document.createElement('span');name.textContent=design.publicName;button.append(image,name);
        button.onclick=()=>{
            const returnPosition=cartReturnScrollPosition;
            closeCartPreview(true);
            if(isCatalogDesignInScope(design)) { openCatalogDesign(design.designId); scrollPosition=returnPosition??scrollPosition; }
            else window.location.href=window.FMDCatalogCommerce.getDesignUrl(design,BAND_ARCHIVE_CONFIGS,location.origin);
        };
        list.append(button);
    });
    section.append(title,list);document.querySelector('#cartPreviewFooter .cart-preview-actions')?.after(section);
}

function renderCartPreview() {
    const body = document.getElementById('cartPreviewBody');
    const footer = document.getElementById('cartPreviewFooter');
    const items = cart.getCart();
    
    if (!body || !footer) return;
    
    if (items.length === 0) {
        body.innerHTML = `
            <div class="cart-preview-empty">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17 18c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2zM7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm0-3l1.1-2h7.45c.75 0 1.41-.41 1.75-1.03L21.7 4H5.21l-.94-2H1v2h2l3.6 7.59L3.62 17H19v-2H7z"/>
                </svg>
                <h3>Tu pedido está vacío</h3>
                <p>Agregá diseños para continuar</p>
            </div>
        `;
        footer.innerHTML = `
            <div class="cart-preview-actions">
                <button class="btn-preview-continue" onclick="closeCartPreview()">
                    ← Volver al catálogo
                </button>
            </div>
        `;
        return;
    }
    
    // Renderizar items
    const itemPrices = calculateCartItemPrices(items);
    body.innerHTML = getCartItemGroups(items).map(({ item, index: idx, indexes }) => {
        const img = item.frontImage || getProductImage(item.id, item.variantIndex);
        const backImg = item.isDouble ? item.backImage : '';
        const precio = itemPrices[idx];
        const edad = item.age === 'chico' ? 'Niño' : 'Adulto';
        const talle = item.size || 'Por confirmar';
        const corte = item.publicGarmentLabel || (isBuzoRedondoItem(item)
            ? 'Buzo cuello redondo oversize unisex'
            : isHoodieItem(item)
                ? 'Hoodie oversize unisex'
                : item.age === 'chico'
                    ? 'Remera niños'
                    : item.cut === 'oversize'
                        ? 'Remera oversize unisex'
                        : item.cut === 'mujer'
                            ? 'Remera clásica mujer'
                            : 'Remera clásica hombre');
        const color = item.color === 'blanco' ? 'Blanca' : 'Negra';
        
        return `
            <div class="cart-preview-item" data-cart-item-index="${idx}" tabindex="-1">
                <div class="cart-preview-item-visuals${backImg ? ' has-back' : ''}">
                    <button type="button" onclick="openCartItemVisual(${idx}, 'front')" aria-label="Ampliar frente de ${item.productName}">
                        <img src="${img}" alt="Frente de ${item.productName}" class="cart-preview-item-img" onerror="this.src='images/logo/MARCA DE AGUA.png'">
                        <span>FRENTE</span>
                    </button>
                    ${backImg ? `<button type="button" onclick="openCartItemVisual(${idx}, 'back')" aria-label="Ampliar dorso de ${item.productName}">
                        <img src="${backImg}" alt="Dorso de ${item.productName}" class="cart-preview-item-img" onerror="this.src='images/logo/MARCA DE AGUA.png'">
                        <span>DORSO</span>
                    </button>` : ''}
                </div>
                <div class="cart-preview-item-info">
                    <div class="cart-preview-item-code">${item.code}</div>
                    <div class="cart-preview-item-name">${item.yearEndGift?'REGALO · ':''}${item.productName}</div>
                    ${item.frontName && item.frontName !== item.productName
                        ? `<div class="cart-preview-item-variant"><b>Frente:</b> ${item.frontName.replace(/^Frente\s+/i, '')}</div>`
                        : ''}
                    ${item.isDouble && item.backName
                        ? `<div class="cart-preview-item-variant"><b>Dorso:</b> ${item.backName.replace(/^Dorso\s+/i, '')}</div>`
                        : item.isDouble && item.backIdeas?.length ? `<div class="cart-preview-item-variant"><b>Idea de dorso:</b> ${item.backIdeas.join(' + ')} · A confirmar</div>` : ''}
                    ${item.typographicBack ? `<div class="cart-preview-item-variant" style="white-space:pre-wrap">${typographicBackOrderLines(item.typographicBack).map(escapeTypographicText).join('<br>')}</div>` : ''}
                    ${item.isDouble ? '<span class="cart-preview-item-double">Frente y dorso</span>' : ''}
                    <div class="cart-preview-item-options">
                        <span class="cart-preview-option-tag">👤 ${edad}</span>
                        <span class="cart-preview-option-tag">📐 ${talle}</span>
                        <span class="cart-preview-option-tag">✂️ ${corte}</span>
                        <span class="cart-preview-option-tag">${color === 'Blanca' ? '⚪' : '⚫'} ${color}</span>
                    </div>
                    <div class="cart-preview-item-price">$${(item.yearEndGift?0:precio).toLocaleString('es-AR')}${item.yearEndGift&&precio>0?' + personalización $'+precio.toLocaleString('es-AR'):''}${item.yearEndGift?' · Valor habitual $'+calculateItemBasePrice(item).toLocaleString('es-AR'):''}</div>
                    <div class="cart-item-controls">
                        <button type="button" onclick="editCartItem(${idx})">${indexes.length > 1 ? 'Editar una' : 'Editar'}</button>
                        <button type="button" onclick="duplicateCartItem(${idx})">Duplicar</button>
                        <div class="cart-item-quantity" role="group" aria-label="Cantidad de prendas iguales">
                            <button type="button" onclick="setCartItemQuantity(${idx}, ${indexes.length - 1})" aria-label="Quitar una prenda" ${indexes.length === 1 ? 'disabled' : ''}>−</button>
                            <label>Cantidad <input type="number" inputmode="numeric" min="1" step="1" value="${indexes.length}" onchange="setCartItemQuantity(${idx}, this.value)" aria-label="Cantidad de prendas iguales"></label>
                            <button type="button" onclick="setCartItemQuantity(${idx}, ${indexes.length + 1})" aria-label="Sumar una prenda">+</button>
                        </div>
                    </div>
                    ${indexes.length > 1 ? `<p class="cart-customer-hint">${indexes.length} prendas · Precio por unidad: $${precio.toLocaleString('es-AR')} · Total: $${(precio * indexes.length).toLocaleString('es-AR')}</p>` : ''}
                    ${item.priceUpdate ? `<p class="cart-customer-hint" data-cart-price-update role="status">${item.priceUpdate.previous ? 'Precio actualizado: $'+item.priceUpdate.previous.toLocaleString('es-AR')+' → $'+precio.toLocaleString('es-AR')+'.' : 'Precio actualizado al tarifario vigente.'} Revisá el importe antes de confirmar.</p>` : ''}
                </div>
                <button class="cart-preview-item-remove" onclick="removeCartItemGroup(${idx})" title="Eliminar ${indexes.length > 1 ? 'estas prendas' : 'prenda'}" aria-label="Eliminar ${indexes.length > 1 ? 'estas prendas' : 'prenda'}">
                    ✕
                </button>
            </div>
        `;
    }).join('');
    
    // Calcular totales
    const totals = calculateCartTotal();
    
    // Renderizar footer con resumen
    const zone = SHIPPING_ZONES[selectedShippingZone];
    const pointDeliveryLabel = getShippingCost('retiro_andreani', totals.cantidad, selectedShippingZone) !== 0
        ? `Sucursal o punto de retiro · ${zone ? `$${zone.point.toLocaleString('es-AR')}` : 'desde $7.000'}`
        : 'Sucursal o punto de retiro · GRATIS';
    const homeCost = getShippingCost('domicilio', totals.cantidad, selectedShippingZone);
    const homeDeliveryLabel = `Domicilio · ${homeCost !== null ? `$${homeCost.toLocaleString('es-AR')}` : yearEndActive() ? 'CABA y GBA $5.000 · resto del país $7.000' : 'desde $10.000'}`;

    const deliverySelector = `
        <div class="cart-customer-fields cart-delivery-checkout" id="cartDeliveryGroup">
            <p class="cart-customer-title">Forma de entrega</p>
            <div class="modal-delivery-options">
                <button type="button" class="option-btn modal-delivery-btn ${selectedDeliveryMethod === 'retiro_andreani' ? 'active' : ''}" data-order-delivery data-delivery="retiro_andreani" onclick="selectDeliveryMethod('retiro_andreani')">${pointDeliveryLabel}</button>
                <button type="button" class="option-btn modal-delivery-btn ${selectedDeliveryMethod === 'domicilio' ? 'active' : ''}" data-order-delivery data-delivery="domicilio" onclick="selectDeliveryMethod('domicilio')">${homeDeliveryLabel}</button>
                <button type="button" class="option-btn modal-delivery-btn ${selectedDeliveryMethod === 'taller' ? 'active' : ''}" data-order-delivery data-delivery="taller" onclick="selectDeliveryMethod('taller')">Retiro sin cargo en Villa Martelli</button>
            </div>
            ${yearEndActive() ? (selectedDeliveryMethod === 'domicilio' ? `<div class="cart-customer-grid single"><div class="cart-cp-field">
                <label for="shippingRegion">Destino del envío</label>
                <select id="shippingRegion" onchange="selectPromotionalShippingRegion(this.value)">
                    <option value="">Elegí tu destino</option>
                    <option value="amba" ${(selectedShippingZone === 'amba' || !selectedShippingZone && promotionalShippingRegion === 'amba') ? 'selected' : ''}>CABA y GBA · $${FMDYearEnd.campaign.shipping.home.amba.toLocaleString('es-AR')}</option>
                    <option value="national" ${(selectedShippingZone && selectedShippingZone !== 'amba' || !selectedShippingZone && promotionalShippingRegion === 'national') ? 'selected' : ''}>Resto de Argentina · $${FMDYearEnd.campaign.shipping.home.resto.toLocaleString('es-AR')}</option>
                </select>
                <small>Interior de Buenos Aires corresponde a resto de Argentina.</small>
            </div></div>` : '') : selectedDeliveryMethod && selectedDeliveryMethod !== 'taller' ? `<div class="cart-customer-grid single"><div class="cart-cp-field">
                <label for="shippingZone">Zona de envío${totals.envio === 0 && !totals.shippingPending ? ' (opcional · envío gratis)' : ''}</label>
                <select id="shippingZone" onchange="selectShippingZone(this.value)">${shippingZoneOptions(selectedShippingZone)}</select>
                <small>Región Centro: Córdoba, Santa Fe, Entre Ríos y La Pampa.</small>
            </div></div>` : ''}
            <p class="cart-customer-hint">Elegí una opción para completar los datos necesarios del pedido.</p>
            ${renderShippingRateTable()}
        </div>`;

    const standardIdentityFields = `
        <div class="cart-customer-grid">
            <div class="cart-cp-field"><label for="inputNombre">Nombre</label><input type="text" id="inputNombre" placeholder="Ej: Juan" autocomplete="given-name"></div>
            <div class="cart-cp-field"><label for="inputApellido">Apellido</label><input type="text" id="inputApellido" placeholder="Ej: Pérez" autocomplete="family-name"></div>
        </div>
        <div class="cart-customer-grid single">
            <div class="cart-cp-field"><label for="inputTelefono">Teléfono</label><input type="text" id="inputTelefono" placeholder="Ej: 11 1234 5678" inputmode="tel" autocomplete="tel"></div>
        </div>`;
    const identityFields = selectedDeliveryMethod === 'retiro_andreani'
        ? `<div class="cart-customer-grid single">
            <div class="cart-cp-field"><label for="inputNombre">Nombre completo</label><input type="text" id="inputNombre" placeholder="Ej: Juan Pérez" autocomplete="name"></div>
        </div>`
        : selectedDeliveryMethod === 'taller'
            ? `<div class="cart-customer-grid single">
                <div class="cart-cp-field"><label for="inputNombre">Nombre y apellido</label><input type="text" id="inputNombre" placeholder="Ej: Juan Pérez" autocomplete="name"></div>
            </div>`
            : standardIdentityFields;

    let logisticsFields = '';
    let customerHint = '';
    if (selectedDeliveryMethod === 'domicilio') {
        logisticsFields = `
            <div class="cart-customer-grid single"><div class="cart-cp-field"><label for="inputDireccion">Dirección</label><input type="text" id="inputDireccion" placeholder="Ej: Av. Corrientes 1234" autocomplete="street-address"></div></div>
            <div class="cart-customer-grid">
                <div class="cart-cp-field"><label for="inputCP">Código postal</label><input type="text" id="inputCP" placeholder="Ej: 1425" maxlength="8" inputmode="numeric" autocomplete="postal-code"></div>
                <div class="cart-cp-field"><label for="inputLocalidad">Localidad</label><input type="text" id="inputLocalidad" placeholder="Ej: CABA" autocomplete="address-level2"></div>
            </div>
            <div class="cart-customer-grid single"><div class="cart-cp-field"><label for="inputProvincia">Provincia</label><input type="text" id="inputProvincia" placeholder="Ej: Buenos Aires" autocomplete="address-level1"></div></div>`;
        customerHint = totals.cantidad >= 3
            ? 'Con 3 prendas o más tenés 10% OFF sobre las prendas. El envío a domicilio se abona según zona; a punto Andreani es gratis.'
            : totals.cantidad === 2
                ? `Con 2 prendas, abonás únicamente la tarifa de domicilio correspondiente a tu zona${zone ? `: $${zone.home.toLocaleString('es-AR')}` : ' (desde $10.000)'}. El envío gratis es a sucursal o punto de retiro.`
                : `Envío a domicilio ${zone ? `$${zone.home.toLocaleString('es-AR')}` : 'desde $10.000'}, según zona.`;
    } else if (selectedDeliveryMethod === 'retiro_andreani') {
        logisticsFields = `
            <div class="cart-customer-grid">
            <div class="cart-cp-field"><label for="inputCP">Código postal</label><input type="text" id="inputCP" placeholder="Ej: 1425" maxlength="8" inputmode="numeric" autocomplete="postal-code"><small>Lo usamos para encontrar la sucursal o punto de retiro más conveniente.</small></div>
                <div class="cart-cp-field"><label for="inputLocalidad">Localidad</label><input type="text" id="inputLocalidad" placeholder="Ej: CABA" autocomplete="address-level2"></div>
            </div>
            <div class="cart-customer-grid single"><div class="cart-cp-field">
                <label for="inputReferenciaPunto">Barrio o calles de referencia (opcional)</label>
                <input type="text" id="inputReferenciaPunto" placeholder="Ej. Palermo, Gallo al 1500, entre Charcas y Güemes." aria-describedby="referenciaPuntoHelp">
                <small id="referenciaPuntoHelp">Así podemos ofrecerte el punto de retiro más cercano.</small>
            </div></div>`;
        customerHint = totals.cantidad === 1
            ? `Envío a sucursal o punto de retiro ${zone ? `$${zone.point.toLocaleString('es-AR')}` : 'desde $7.000'}, según zona.`
            : 'Con 2 prendas o más, el envío a sucursal o punto de retiro es gratis.';
    } else if (selectedDeliveryMethod === 'taller') {
        customerHint = 'Villa Martelli, zona Tecnópolis · Lunes a viernes de 10 a 16 h. La dirección se coordina por WhatsApp.';
    }

    if (totals.promotion.bundleApplied || (yearEndActive() && selectedDeliveryMethod && selectedDeliveryMethod !== 'taller')) customerHint = totals.promotion.description;

    const shippingForm = selectedDeliveryMethod ? `
        <div class="cart-customer-fields ${totals.cantidad >= 2 ? 'compact' : ''}" id="cartCustomerData">
            <p class="cart-customer-title">Datos del pedido</p>
            ${identityFields}
            ${logisticsFields}
            <div class="cart-customer-actions"><button type="button" class="btn-clear-shipping" onclick="clearShippingCustomerData()">Limpiar datos</button></div>
            <p class="cart-customer-hint">${customerHint}</p>
        </div>` : `
        <div class="cart-customer-fields compact" id="cartCustomerData">
            <p class="cart-customer-hint">Elegí la forma de entrega para continuar.</p>
        </div>`;

    const shippingStatus = !selectedDeliveryMethod
        ? 'Elegí una forma de entrega'
        : totals.shippingPending
            ? 'Elegí tu zona para calcular el envío'
        : selectedDeliveryMethod === 'taller'
            ? '<span style="color:var(--magic-green);">RETIRO SIN CARGO ✓</span>'
            : selectedDeliveryMethod === 'retiro_andreani'
                ? totals.envio > 0
                    ? `<span>Envío a sucursal o punto de retiro: $${totals.envio.toLocaleString('es-AR')}</span>`
                    : '<span style="color:var(--magic-green);">ENVÍO GRATIS A SUCURSAL O PUNTO DE RETIRO ✓</span>'
                : totals.envio > 0
                    ? `<span>Envío a domicilio: $${totals.envio.toLocaleString('es-AR')}</span>`
                    : '<span style="color:var(--magic-green);">ENVÍO GRATIS A DOMICILIO ✓</span>';
    
    footer.innerHTML = `
        <div class="cart-preview-summary">
            <div class="cart-preview-summary-row">
                <span>Subtotal (${totals.cantidad} ${totals.cantidad === 1 ? 'prenda' : 'prendas'})</span>
                <span class="value">$${totals.subtotal.toLocaleString('es-AR')}</span>
            </div>
            ${totals.descuento > 0 ? `
                <div class="cart-preview-summary-row">
                    <span>${totals.promotion.discountLabel || 'Descuento 10% (3 prendas o más)'}</span>
                    <span class="value" style="color: var(--magic-green);">-$${totals.descuento.toLocaleString('es-AR')}</span>
                </div>
            ` : ''}
            <div class="cart-preview-summary-row">
                <span>Envío</span>
                <span class="value">${shippingStatus}</span>
            </div>
            <div class="cart-preview-summary-row total">
                <span>${totals.shippingPending ? 'Total sin envío' : 'Total'}</span>
                <span class="value">$${totals.total.toLocaleString('es-AR')}</span>
            </div>
        </div>
        ${BAND_LANDING_BAND === 'Slayer' && !yearEndActive() ? `<p class="slayer-cart-benefit" role="status">${totals.cantidad === 1 ? 'Sumá una más y obtené envío gratis a punto de retiro.' : totals.cantidad === 2 ? 'Sumá una más y obtené 10% OFF + envío gratis a punto de retiro.' : 'Beneficios aplicados, según modalidad de entrega.'} Domicilio y moto se cotizan aparte.</p>` : ''}
        ${totals.promotion.comparisonNote ? `<p class="cart-customer-hint">${totals.promotion.comparisonNote}</p>` : ''}
        ${deliverySelector}
        ${shippingForm}
        <div class="cart-preview-info" style="margin-top:12px;padding:12px;background:#0a0a0a;border:1px solid #222;border-radius:8px;font-size:0.8rem;color:#888;">
            <div style="margin-bottom:8px;">
                ${totals.promotion.bundleApplied || yearEndActive() ? `<strong>${totals.promotion.label}</strong><p>${totals.promotion.description}</p>` : `                <span style="color:#39ff14;">2 prendas:</span> envío gratis a punto Andreani.<br><span style="color:#39ff14;">3 o más:</span> 10% OFF + envío gratis a punto Andreani.
                <p class="shipping-service-note">Combiná bandas y diseños. Domicilio y moto se abonan aparte.</p>`}

            </div>
            <div>
                <span style="color:#39ff14;">💳 PAGO:</span> Transferencia o MercadoPago. Tarjeta de crédito: recargo fijo de $7.000.
            </div>
        </div>
        <div class="cart-preview-actions">
            <button class="btn-preview-continue" onclick="closeCartPreview()">
                ← Seguir eligiendo
            </button>
            <button class="btn-preview-continue" onclick="consultFirstViaWhatsapp()">
                Necesito ayuda con este pedido
            </button>
            <button class="btn-preview-whatsapp" id="btnConfirmCartWhatsapp" onclick="confirmAndSendWhatsapp()">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Enviar pedido por WhatsApp
            </button>
        </div>
    `;

    renderCartRecommendations();
    hydrateAndBindShippingForm();
    window.FMDYearEndUI?.updateCart();
}

function removeAndRefreshPreview(index) {
    cart.removeFromCart(index);
    renderCartPreview();
    
    // Si queda vacío, cerrar después de un momento
    if (cart.getCart().length === 0) {
        setTimeout(() => closeCartPreview(), 1500);
    }
}

function confirmAndSendWhatsapp() {
    const incompleteSizeIndex = cart.getCart().findIndex(item => !String(item?.size || '').trim());
    if (incompleteSizeIndex >= 0) {
        const incompleteItem = cart.getCart()[incompleteSizeIndex];
        showNotification(`Elegí el talle de ${incompleteItem.productName} para continuar.`, 3500);
        const itemElement = document.querySelector(`[data-cart-item-index="${incompleteSizeIndex}"]`);
        itemElement?.classList.add('field-required-error');
        itemElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        updateCheckoutWhatsappAvailability();
        return;
    }

    if (!selectedDeliveryMethod) {
        showNotification('Elegí una forma de entrega para continuar.', 3000);
        const group = document.getElementById('cartDeliveryGroup');
        group?.classList.add('field-required-error');
        group?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => group?.querySelector('button')?.focus({ preventScroll: true }), 250);
        return;
    }

    const customerData = getShippingCustomerData();
    if (syncShippingZoneFromCustomerData(customerData)) renderCartPreview();
    const missing = getMissingShippingFields(customerData, selectedDeliveryMethod);

    if (missing.length) {
        const labels = missing.map(getShippingFieldLabel).join(', ');
        const message = missing[0] === 'cp'
            ? 'Ingresá un código postal válido para continuar.'
            : `Completá los datos del pedido: ${labels}.`;
        showNotification(message, 3500);
        focusFirstMissingShippingField(missing[0]);
        updateCheckoutWhatsappAvailability();
        return;
    }

    saveShippingCustomerDataToStorage(customerData);
    sendViaWhatsapp(selectedDeliveryMethod === 'taller' ? '' : customerData.cp, customerData);
}

async function consultFirstViaWhatsapp() {
    const clockVerified = window.FMDYearEnd ? await FMDYearEnd.sync().catch(() => false) : true;
    const summary = clockVerified ? cart.generateSummary() : cart.generateConsultationSummary()+'\n\nTotal, promociones y envío a confirmar con FMD.';
    const customerData = getShippingCustomerData();
    const message = `Hola FMD! Necesito ayuda para terminar de armar este pedido:\n\n${summary}${buildShippingContextForWhatsapp(customerData.cp,customerData)}\n\nQuiero revisar lo que falta y consultar antes de confirmar. También puedo sumar otras remeras.`;
    saveShippingCustomerDataToStorage(customerData);
    openWhatsapp(message, 'cart_consulta');
}

function consultCatalogAssistance() {
    if (cart.getCart().length) return consultFirstViaWhatsapp();
    const band = BAND_LANDING_BAND ? ` de ${BAND_LANDING_BAND}` : '';
    openWhatsapp(`Hola FMD! Necesito ayuda para elegir y armar mi pedido${band}.\n\nBusco estas bandas, discos o diseños: `, 'catalog_assistance');
}

function installCatalogAssistance() {
    const grid = document.getElementById('productsGrid');
    if (!grid || document.getElementById('catalogAssistance')) return;
    const help = document.createElement('aside');
    help.id = 'catalogAssistance';
    help.className = 'catalog-assistance';
    help.setAttribute('aria-label', 'Ayuda para comprar');
    help.innerHTML = `
        <strong>¿Querés varias remeras o necesitás ayuda?</strong>
        <p>Te ayudamos a elegir diseños, resolver dudas y armar tu pedido.</p>
        <button type="button" onclick="consultCatalogAssistance()">Armamos tu pedido por WhatsApp</button>
        <details><summary>Cómo comprar y preguntas frecuentes</summary>
            <details><summary>¿Cómo pido dos o más remeras?</summary><p>Elegí una remera, completá sus opciones y agregala al pedido. Tocá «Seguir eligiendo» para sumar las demás. Al terminar, abrí tu pedido y continuá por WhatsApp.</p></details>
            <details><summary>¿Puedo combinar bandas, talles y modelos?</summary><p>Sí. Configurá cada prenda por separado. El carrito calcula los beneficios vigentes según los productos participantes y las condiciones de la promoción.</p></details>
            <details><summary>¿Cómo elijo el talle o una doble estampa?</summary><p>Al abrir un diseño podés consultar sus medidas y elegir las opciones disponibles de prenda, color, talle, frente y dorso. Si falta la combinación que buscás, consultanos.</p></details>
            <details><summary>¿Cómo consulto el envío o pido algo personalizado?</summary><p>El pedido muestra las modalidades de entrega y calcula el envío según el destino y la promoción vigente. Para un diseño personalizado o cualquier otra duda, escribinos por WhatsApp.</p><button type="button" onclick="consultCatalogAssistance()">Consultar con FMD</button></details>
        </details>`;
    if (!isBandLandingMode()) grid.after(help);
    else grid.before(help);
}

function toggleCartPanel() {
    cart.togglePanel();
}

function getModalGarmentLabel(product = currentProduct) {
    if (selectedModalGarment === 'sin_mangas') return 'Remera clásica sin mangas unisex';
    if (selectedModalGarment === 'hoodie') return 'Hoodie canguro oversize unisex';
    if (selectedModalGarment === 'buzo') return 'Buzo cuello redondo oversize unisex';
    if (selectedModalGarment === 'oversize') return 'Remera oversize unisex';
    if (selectedModalGarment === 'mujer') return 'Remera clásica mujer';
    const garmentCategory = getActiveGarmentCategory(product);
    const isHoodie = garmentCategory === 'Hoodies FMD' || garmentCategory === 'Hoodies Otras Bandas';
    const isBuzoRedondo = garmentCategory === 'Buzo Cuello Redondo';

    if (isBuzoRedondo) return 'Buzo cuello redondo oversize unisex';
    if (isHoodie) return 'Hoodie canguro oversize unisex';
    if (selectedCut === 'oversize') return 'Remera oversize unisex';
    if (selectedCut === 'mujer') return 'Remera clásica mujer';
    if (selectedAge === 'chico') return 'Remera chicos';
    return 'Remera clásica hombre';
}

function getSelectedBackLabelForWhatsapp() {
    if (selectedCatalogBackRef) return selectedCatalogBackRef.label;
    if (selectedTypographicBack) return typographicBackOrderLines(selectedTypographicBack).join('\n');
    if (selectedCatalogBackDeferred) return 'A definir por WhatsApp';
    if (selectedBackIndex >= 0 && currentProduct?.variants?.[selectedBackIndex]) {
        return currentProduct.variants[selectedBackIndex].name;
    }

    const customInput = (document.getElementById('dorsoCustomInput')?.value || '').trim();
    const parts = [];
    if (selectedDorsoChips?.size) parts.push(Array.from(selectedDorsoChips).join(' + '));
    if (selectedBacks?.size) parts.push(Array.from(selectedBacks).join(' | '));
    if (customInput) parts.push(customInput);

    return parts.length ? parts.join(' / ') : 'A definir por WhatsApp';
}

function buildModalConsultationWhatsappMessage() {
    if (!currentProduct) return buildWhatsappFallbackMessage();

    const images = getModalImages();
    const activeVariantIndex = getActiveVariantIndex();
    const activeVariant = images?.[currentSlide];
    const variantName = activeVariant?.name?.trim() || '';
    const displayName = currentCatalogDesign?.publicName || getProductDisplayName(currentProduct, variantName);
    const code = getCurrentCatalogOrderCode(activeVariantIndex);
    const designHash = currentCatalogDesign?.designId
        ? `#diseno-${encodeURIComponent(currentCatalogDesign.designId)}`
        : `#producto-${encodeURIComponent(currentProduct.id)}`;
    const designLink = currentCatalogDesign ? getProductUrl() : `${BASE_URL}${designHash}`;

    return [
        '¡Hola FMD! Estoy viendo este diseño en el catálogo:',
        '',
        `Diseño: ${displayName}`,
        `Código: ${code}`,
        `Link: ${designLink}`,
        getModalOrderSummaryParts().join(' · ').replace(/sin mangas/gi, 'SIN MANGAS'),
        selectedPrintMode === 'double' ? `Dorso: ${selectedCatalogBackRef ? cart.generateCode(selectedCatalogBackRef.productId, selectedCatalogBackRef.variantIndex) + ' · ' + selectedCatalogBackRef.label : getSelectedBackLabelForWhatsapp()}` : '',
        (document.getElementById('dorsoCustomInput')?.value || '').trim() ? `Personalización: ${document.getElementById('dorsoCustomInput').value.trim()}` : '',
        '',
        'Quería hacerles una consulta sobre este diseño.',
        cart.getCart().length ? '\nAdemás, ya tengo estas prendas en mi pedido:\n'+cart.generateConsultationSummary() : ''
    ].filter(Boolean).join('\n');
}

function consultCurrentDesign() {
    if (!currentProduct) return;
    openWhatsapp(buildModalConsultationWhatsappMessage(), 'modal_consultar_diseno');
}

function addToCartFromModal() {
    if (!currentProduct) return false;
    if(selectingYearEndGift()&&(!FMDYearEnd.eligible({category:getActiveGarmentCategory(currentProduct),age:selectedAge,garment:selectedModalGarment})||isDoubleSelectionActive(currentProduct))){showNotification('El regalo debe ser una remera adulta con estampa simple.',3500);return false;}

    if (document.getElementById('modalPurchaseFlow')) {
        const problem = getModalPurchaseProblem(3);
        if (problem) {
            const flow = document.getElementById('modalPurchaseFlow');
            if (BAND_LANDING_BAND === 'Slayer' && flow.dataset.quickPurchase === 'true') {
                const error = flow.querySelector('.purchase-flow-error');
                error.textContent = problem.message;
                error.hidden = false;
                error.dataset.group = problem.group;
                if (problem.step === 3) flow.dataset.editBack = 'true';
                updateModalPurchaseFlow();
                markSelectionError(problem.group);
                document.getElementById(problem.group)?.scrollIntoView({ behavior: 'instant', block: 'nearest' });
                trackCatalogEvent('purchase_step_blocked', { ...getModalAnalyticsContext(), missing_choice: problem.group });
            } else setModalPurchaseStep(problem.step + 1);
            return false;
        }
    }

    if (!validateModalSelectionsBeforeWhatsapp()) return false;

    const garmentCategory = getActiveGarmentCategory(currentProduct);
    const isHoodie = garmentCategory === 'Hoodies FMD' || garmentCategory === 'Hoodies Otras Bandas';
    const isBuzoRedondo = garmentCategory === 'Buzo Cuello Redondo';
    const isHoodieOrBuzo = isHoodie || isBuzoRedondo;

    clearSelectionError('ageGroup');
    clearSelectionError('sizeGroup');
    clearSelectionError('cutGroup');
    clearSelectionError('colorGroup');

    if (!isHoodieOrBuzo && !selectedAge) {
        showNotification('Elegí edad antes de continuar.', 2200);
        markSelectionError('ageGroup');
        return false;
    }

    if (!selectedSize) {
        showNotification('Elegí talle antes de continuar.', 2200);
        markSelectionError('sizeGroup');
        return false;
    }

    if (!isHoodieOrBuzo && !selectedCut) {
        showNotification('Elegí corte antes de continuar.', 2200);
        markSelectionError('cutGroup');
        return false;
    }

    if (!selectedColor) {
        showNotification('Elegí color antes de continuar.', 2200);
        markSelectionError('colorGroup');
        return false;
    }
    
    // Determinar si es doble estampa basándose en el dorso seleccionado
    const isDouble = isDoubleSelectionActive(currentProduct);
    const catalogBackChoices = currentCatalogDesign ? getCatalogDesignBackChoices() : [];
    const requiresCatalogBackDecision = isDouble
        && !usesBandLandingShownComposition()
        && catalogBackChoices.length > 0;
    if (requiresCatalogBackDecision && !selectedCatalogBackRef && !selectedCatalogBackDeferred && !selectedDorsoChips.size) {
        showNotification('Elegí un dorso o consultanos por WhatsApp.', 2600);
        markSelectionError('dorsoVariantsSection');
        const advancedPanel = document.getElementById('modalAdvancedPanel');
        if (advancedPanel) advancedPanel.open = true;
        document.getElementById('dorsoVariantsSection')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        document.querySelector('#dorsoVariantsSection button')?.focus({ preventScroll: true });
        return false;
    }
    const isCustom = isPersonalizedSelection(currentProduct);
    const orderFront = currentCatalogDesign ? selectedCatalogFrontRef : null;
    const orderProductId = orderFront?.productId ?? currentProduct.id;
    const variantIndex = Number.isInteger(orderFront?.orderVariantIndex) ? orderFront.orderVariantIndex : getActiveVariantIndex();
    
    const orderVisuals = getSelectedOrderVisuals();
    const options = {
        age: selectedAge,
        size: selectedSize,
        cut: selectedCut,
        color: selectedColor,
        category: garmentCategory,
        backIndex: selectedBackIndex, // índice del dorso seleccionado
        isCustom: isCustom,
        garment: selectedModalGarment,
        customPrintCount: 1,
        designId: currentCatalogDesign?.designId || '',
        customizationText: (document.getElementById('dorsoCustomInput')?.value || '').trim(),
        typographicBack: isDouble && selectedTypographicBack ? {text:selectedTypographicBack.text.trim(),emphasis:selectedTypographicBack.emphasis.trim()} : null,
        publicGarmentLabel: selectedModalGarment === 'sin_mangas' || usesBandLandingShownComposition() ? getModalGarmentLabel(currentProduct) : '',
        priceOverride: resolveModalPriceConfig(currentProduct).priceOverride,
        ...(cartEditSession ? { replaceItem: cartEditSession.item } : {}),
        designName: currentCatalogDesign?.publicName || '',
        frontName: selectedCatalogFrontRef?.selectionLabel || '',
        orderCodeBase: getCurrentCatalogOrderCode(variantIndex) || '',
        usesShownComposition: isDouble && usesBandLandingShownComposition(),
        backName: selectedTypographicBack ? 'Frase tipográfica · Aprobación pendiente' : selectedCatalogBackRef?.label || (selectedCatalogBackDeferred ? 'A definir por WhatsApp' : ''),
        backIdeas: Array.from(selectedDorsoChips),
        backCode: selectedCatalogBackRef
            ? cart.generateCode(selectedCatalogBackRef.productId, selectedCatalogBackRef.variantIndex)
            : '',
        frontImage: selectedCatalogFrontRef?.color === 'blanco' ? selectedCatalogFrontRef.image
            : orderVisuals?.frontImage || selectedCatalogFrontRef?.image || '',
        backImage: orderVisuals?.backImage || ''
    };
    
    if (cartEditSession?.item.bundleOfferId) {
        const original = cartEditSession.item;
        Object.assign(options, { bundleOfferId: original.bundleOfferId, bundleGroupId: original.bundleGroupId, entrySource: original.entrySource });
    }
    options.yearEndGift=selectingYearEndGift();
    const success = cart.addToCart(orderProductId, variantIndex, isDouble, options);
    if(!success&&options.yearEndGift)showNotification('Revisá el pedido: el regalo requiere 3 remeras pagas, estampa simple y un máximo de un regalo.',4500);
    if(success&&options.yearEndGift){sessionStorage.removeItem('fmd_select_year_end_gift');window.FMDYearEndUI?.refresh();}
    
    if (success) {
        const purchaseFlow = document.getElementById('modalPurchaseFlow');
        if (purchaseFlow) purchaseFlow.dataset.addedToCart = 'true';
        const prices = resolveModalPriceConfig(currentProduct);
        trackCatalogEvent('add_to_cart', {
            ...getSlayerPurchaseContext(),
            band: currentCatalogDesign?.band || getCatalogBandLabel(currentProduct),
            design_id: currentCatalogDesign?.designId,
            design_name: currentCatalogDesign?.publicName || currentProduct.name,
            garment: getSelectedModalGarmentType(),
            garment_variant: getSelectedModalGarmentType() === 'remera' ? getSelectedRemeraVariantId() : undefined,
            print_mode: isDouble ? 'double' : 'simple',
            value: isDouble ? prices.doble : prices.simple,
            currency: 'ARS',
            cart_items: cart.getCart().length
        });
        const msg = cartEditSession ? '✓ Cambios guardados' : options.usesShownComposition
            ? '✓ Agregado con la composición mostrada'
            : isDouble && (selectedBackIndex >= 0 || selectedCatalogBackRef)
            ? '✓ Agregado con frente y dorso'
            : (isDouble ? '✓ Agregado (dorso a definir)' : '✓ Agregado al pedido');
        showNotification(msg, 2000);
    }
    
    return success;
}

function addToOrderAndOpenCart() {
    if (!addToCartFromModal()) return;
    const editing = cartEditSession;
    const returnScrollPosition = editing ? editing.returnPosition : scrollPosition;
    cartEditSession = null;
    document.getElementById('cancelCartEdit')?.remove();
    closeModal(Boolean(editing), false);
    if (editing && history.state?.modal) history.back();
    openCartPreview(returnScrollPosition, Boolean(editing));
}

// Compatibilidad con botones guardados en HTML anterior.
function addToCartAndOpenWhatsapp() {
    addToOrderAndOpenCart();
}

// Función para actualizar el contador de productos
function updateProductCounter() {
    if (!currentProduct) return;
    
    // Obtener productos de la misma categoría
    const relatedProducts = db.filter(p => p.category === currentProduct.category);
    const currentIndex = relatedProducts.findIndex(p => p.id === currentProduct.id);
    
    const counterEl = document.getElementById('productCounter');
    if (counterEl) {
        counterEl.textContent = `${currentIndex + 1}/${relatedProducts.length}`;
    }
    
    // Habilitar/deshabilitar botones de navegación
    const btnPrev = document.getElementById('btnNavPrev');
    const btnNext = document.getElementById('btnNavNext');
    if (btnPrev) btnPrev.disabled = currentIndex === 0;
    if (btnNext) btnNext.disabled = currentIndex === relatedProducts.length - 1;
}

// Navegar al siguiente producto
function navigateToNextProduct() {
    if (!currentProduct) return;
    
    const relatedProducts = db.filter(p => p.category === currentProduct.category);
    const currentIndex = relatedProducts.findIndex(p => p.id === currentProduct.id);
    
    if (currentIndex < relatedProducts.length - 1) {
        const nextProduct = relatedProducts[currentIndex + 1];
        openModal(nextProduct.id);
    }
}

// Navegar al producto anterior
function navigateToPrevProduct() {
    if (!currentProduct) return;
    
    const relatedProducts = db.filter(p => p.category === currentProduct.category);
    const currentIndex = relatedProducts.findIndex(p => p.id === currentProduct.id);
    
    if (currentIndex > 0) {
        const prevProduct = relatedProducts[currentIndex - 1];
        openModal(prevProduct.id);
    }
}

// Mostrar productos relacionados
function renderRelatedProducts(category) {
    if (!category) return;
    
    const relatedContainer = document.getElementById('relatedProducts');
    const relatedGrid = document.getElementById('relatedGrid');
    
    if (!relatedContainer || !relatedGrid) return;
    
    // Obtener productos de la misma categoría, excluyendo el actual
    const related = db
        .filter(p => isProductInCatalogScope(p) && matchesCategoryOrMetadata(p, category) && p.id !== currentProduct.id)
        .sort(compareProductsByPriorityThenId)
        .slice(0, 3);
    
    if (related.length === 0) {
        relatedContainer.style.display = 'none';
        return;
    }
    
    relatedContainer.style.display = 'block';
    
    relatedGrid.innerHTML = related.map(p => {
        const thumb = p.img || '';
        return `
            <div class="related-item" onclick="openModal(${p.id})">
                <img src="${thumb}" alt="${p.name}">
                <div class="related-item-name">${p.name}</div>
            </div>
        `;
    }).join('');
}

// Cargar producto desde URL hash (#producto-123)
function loadProductFromHash() {
    const hash = window.location.hash.replace('#', '');
    if (hash.startsWith('diseno-')) {
        let designId;
        try { designId = decodeURIComponent(hash.slice('diseno-'.length)); } catch (_) { return; }
        const design = catalogDesignById.get(designId);
        if (design && isCatalogDesignInScope(design)
            && !(modal.classList.contains('active') && currentCatalogDesign?.designId === designId)) openCatalogDesign(designId);
    } else if (hash.startsWith('producto-')) {
        const productId = parseInt(hash.split('-')[1]);
        const product = db.find(p => p.id === productId);
        if (product && isProductInCatalogScope(product)) {
            currentProduct = product;
            currentSlide = 0;
            updateShareLinks();
            openModal(productId);
        }
    }
}

// Cargar categoría desde URL query param (?cat=HoodiesFMD)
function loadCategoryFromURL() {
    if (isBandLandingMode() || requestedBandLandingGarment === 'sin_mangas' || requestedBandLandingCollection === 'argentina-2027') return;
    const params = new URLSearchParams(window.location.search);
    const band = String(params.get('banda') || '').trim();
    if (band && catalogDesignBandExists(band)) {
        openBandAccess(band);
        return;
    }
    const cat = params.get('cat');
    if (!cat) return;
    // Buscar coincidencia flexible (case-insensitive, ignorando espacios/guiones)
    const normalize = s => s.toLowerCase().replace(/[\s_-]/g, '');
    const catBtns = document.querySelectorAll('.cat-btn');
    let matched = null;
    catBtns.forEach(btn => {
        if (normalize(btn.dataset.cat) === normalize(cat)) matched = btn.dataset.cat;
    });
    if (matched) {
        filterByCategory(matched);
    }
}

// Funcionalidad del buscador en header
function openCatalogSearchBand(band) {
    const landingUrl = getBandLandingUrl(band);
    if (isBandLandingMode() && normalizeBandSearch(band) === normalizeBandSearch(BAND_LANDING_BAND)) {
        showBandLandingFullArchive();
        scrollToSection('catalogoPrincipal');
    } else if (landingUrl || isBandLandingMode()) {
        window.location.href = landingUrl || `/?banda=${encodeURIComponent(band)}#catalogoPrincipal`;
    } else {
        openBandAccess(band);
    }
}

function showCatalogSearchResults(query) {
    if (isBandLandingMode()) {
        window.location.href = `/?buscar=${encodeURIComponent(query)}#catalogoPrincipal`;
        return;
    }
    clearCatalogState();
    currentCategory = null;
    searchInput.value = query;
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    scrollToSection('catalogoPrincipal');
}

function submitCatalogSearch(query, close) {
    const value = String(query || '').trim();
    if (!value) return;
    queueCatalogSearchEvent(value);
    if (openExactCodeMatch(value, close)) return;
    const matches = getCatalogSearchMatches(value);
    close();
    if (matches.designs.length === 1 && getCatalogSearchScore(matches.designs[0], value) >= 700) {
        const design = matches.designs[0];
        if (isCatalogDesignInScope(design)) openCatalogDesign(design.designId);
        else location.href = window.FMDCatalogCommerce.getDesignUrl(design,BAND_ARCHIVE_CONFIGS,location.origin);
        return;
    }
    if (matches.bands.length === 1) openCatalogSearchBand(matches.bands[0]);
    else showCatalogSearchResults(value);
}

function renderCatalogSearchSuggestions(input, container, close) {
    const query = input.value.trim();
    container.replaceChildren();
    container.hidden = !query;
    if (!query) return;
    queueCatalogSearchEvent(query);
    if (isCompleteVariantCode(query) && openExactCodeMatch(query, close)) return;
    const matches = getCatalogSearchMatches(query);
    const makeItem = (title, detail, action, band = '') => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'search-result-item search-result-collection';
        if (band) item.dataset.searchBand = band;
        const name = document.createElement('div');
        name.className = 'search-result-name';
        name.textContent = title;
        const meta = document.createElement('div');
        meta.className = 'search-result-meta';
        meta.textContent = detail;
        item.append(name, meta);
        item.addEventListener('click', () => { close(); action(); });
        container.appendChild(item);
    };
    matches.bands.slice(0, 4).forEach(band => {
        const count = catalogDesigns.filter(design => normalizeBandSearch(design.band) === normalizeBandSearch(band)).length;
        makeItem(band, `VER COLECCIÓN COMPLETA · ${count} diseños`, () => openCatalogSearchBand(band), band);
    });
    const previewLimit = matches.bands.length === 1 ? 3 : 8;
    matches.designs.slice(0, previewLimit).forEach(design => {
        makeItem(design.publicName, `${design.band} · Desde $${getCatalogDesignStartingPrice(design).toLocaleString('es-AR')}`, () => {
            if (isCatalogDesignInScope(design)) openCatalogDesign(design.designId);
            else window.location.href = `${getBandLandingUrl(design.band) || '/'}#diseno-${design.designId}`;
        });
    });
    if ((!matches.bands.length && matches.designs.length > previewLimit) || matches.bands.length > 4) {
        makeItem('VER TODOS LOS RESULTADOS', `${matches.designs.length} diseños encontrados`, () => showCatalogSearchResults(query));
    }
    if (!container.children.length) {
        const empty = document.createElement('p');
        empty.className = 'search-empty';
        empty.textContent = '¿No encontrás lo que buscás? También hacemos diseños personalizados con tu imagen o referencia, aunque no estén en el catálogo.';
        container.appendChild(empty);
        makeItem('PEDIR DISEÑO PERSONALIZADO', 'Bandas, dibujos, fotos y otras temáticas. Contanos tu idea.', () => openCustomOrderBuilder());
    }
}

function initSearchModal() {
    const headerSearchBtn = document.getElementById('headerSearchBtn');
    const searchModal = document.getElementById('searchModal');
    const searchModalClose = document.getElementById('searchModalClose');
    const searchModalInput = document.getElementById('searchModalInput');
    const searchModalResults = document.getElementById('searchModalResults');
    
    if (!headerSearchBtn || !searchModal || !searchModalInput) return;
    
    // Abrir modal
    headerSearchBtn.onclick = () => {
        searchModal.classList.add('active');
        searchModalInput.focus();
        searchModalInput.value = '';
        searchModalResults.innerHTML = '';
    };
    
    // Cerrar modal
    searchModalClose.onclick = () => searchModal.classList.remove('active');
    
    // Cerrar al hacer click fuera
    searchModal.onclick = (e) => {
        if (e.target === searchModal) searchModal.classList.remove('active');
    };
    
    searchModalInput.oninput = () => renderCatalogSearchSuggestions(
        searchModalInput, searchModalResults, () => searchModal.classList.remove('active')
    );
    searchModalInput.addEventListener('keydown', event => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        submitCatalogSearch(searchModalInput.value, () => searchModal.classList.remove('active'));
    });

    const homeInput = document.getElementById('homeBandSearchInput');
    const homeResults = document.getElementById('homeBandSearchResults');
    const homeForm = document.getElementById('homeBandSearchForm');
    if (homeInput && homeResults && homeForm) {
        homeInput.addEventListener('input', () => renderCatalogSearchSuggestions(
            homeInput, homeResults, () => { homeResults.hidden = true; }
        ));
        homeForm.addEventListener('submit', event => {
            event.preventDefault();
            submitCatalogSearch(homeInput.value, () => { homeResults.hidden = true; });
        });
    }
    // Cerrar modal con tecla Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchModal.classList.contains('active')) {
            searchModal.classList.remove('active');
        }
    });
}

// === COUNTDOWN MEGADETH - ÚLTIMA GIRA ===
function initCountdown() {
    const showDate = new Date('2026-04-30T20:00:00-03:00'); // 30 abril 2026, 20:00 Argentina
    const banner = document.getElementById('countdownBanner');
    if (!banner) return;

    if (new Date() >= showDate) {
        banner.style.display = 'none';
        return;
    }
    
    function updateCountdown() {
        const now = new Date();
        const diff = showDate - now;
        
        if (diff <= 0) {
            banner.style.display = 'none';
            return;
        }
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        
        document.getElementById('countDays').textContent = String(days).padStart(2, '0');
        document.getElementById('countHours').textContent = String(hours).padStart(2, '0');
        document.getElementById('countMins').textContent = String(mins).padStart(2, '0');
        document.getElementById('countSecs').textContent = String(secs).padStart(2, '0');
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// === CARGAR PRODUCTOS DESTACADOS MEGADETH ===
function loadMegadethDestacados() {
    const grid = document.getElementById('megadethDestacadosGrid');
    if (!grid) return;
    
    // IDs de los productos MÁS VENDIDOS según ventas reales (análisis abril 2026)
    const destacadosIds = [
        6022,  // 💀 HISTÓRICO — Fast Loud and Rude 1984 Origins
        6014,  // 🇦🇷 Dave Mustaine Argentina V1 - destacado principal para el show
        6020,  // 🔥 Aguante Megadeth - frente y dorso
        6025,  // Megadeth 2026 - VIC LLAMAS FMD EDITION
        6026,  // KIMB FMD Edition
        4,     // Rust in Peace
        39,    // Vic Gaucho Argentino
        6,     // Youthanasia
        5062,  // Hoodie Rust in Peace
        40     // Tour Argentina
    ];
    
    // Filtrar productos por IDs destacados
    const destacados = destacadosIds
        .map(id => db.find(p => p.id === id))
        .filter(p => p);
    
    grid.innerHTML = destacados.map(p => {
        const isHoodie = p.category === 'Hoodies FMD' || p.category === 'Hoodies Otras Bandas';
        const isBuzoRedondo = p.category === 'Buzo Cuello Redondo';
        // Hoodies / buzos: precio doble por defecto, remeras: respetar simple o doble
        const precioBase = isHoodie ? PRECIOS_HOODIES.doble : isBuzoRedondo ? PRECIOS_BUZO_REDONDO.doble : (p.tipoPrecio === 'doble' ? PRECIOS.doble : PRECIOS.simple);
        
        return `
            <div class="megadeth-product-card" onclick="openModal(${p.id})">
                <div class="megadeth-product-badge">TOP VENTAS</div>
                <div class="megadeth-product-img">
                    <img src="${p.img}" alt="${p.name}" loading="lazy">
                </div>
                <div class="megadeth-product-info">
                    <h3>${p.name}</h3>
                    <p class="megadeth-product-year">${p.year || ''}</p>
                    <p class="megadeth-product-price">$${precioBase.toLocaleString('es-AR')}</p>
                </div>
            </div>
        `;
    }).join('');
}

// === COLECCIONES MEGADETH CON PREVIEW ===
// IDs prioritarios por categoría para mostrar en preview
const PREVIEW_PRIORITY_IDS = {
    'Album': [6025, 6026, 1],
    'Orígenes': [6022],
    'Dave Mustaine': [6014, 6020, 6013, 2814, 2815] // Argentina V1 + Aguante Megadeth primero para el show
};

function renderCollectionPreview(gridId, category, maxItems = 5, buttonText = 'VER MÁS') {
    const grid = document.getElementById(gridId);
    if (!grid || !db.length) return;
    
    // Filtrar productos por categoría
    let products = db.filter(p => p.category === category);
    
    // Si hay IDs prioritarios para esta categoría, reordenar
    if (PREVIEW_PRIORITY_IDS[category]) {
        const priorityIds = PREVIEW_PRIORITY_IDS[category];
        const priorityProducts = priorityIds.map(id => db.find(p => p.id === id)).filter(Boolean);
        const otherProducts = products.filter(p => !priorityIds.includes(p.id));
        products = [...priorityProducts, ...otherProducts];
    }
    if (products.length === 0) return;
    
    let html = '';
    // Siempre mostrar 4 cards normales + 1 card VER MÁS
    const normalCards = Math.min(4, products.length - 1);
    
    // Renderizar las primeras 4 cards normales
    for (let i = 0; i < normalCards; i++) {
        const product = products[i];
        const isHoodie = category === 'Hoodies FMD';
        const isBuzoRedondo = category === 'Buzo Cuello Redondo';
        // Hoodies / buzos: precio doble por defecto; remeras: respetar tipoPrecio del producto
        const precio = isHoodie 
            ? PRECIOS_HOODIES.doble
            : isBuzoRedondo ? PRECIOS_BUZO_REDONDO.doble
            : (product.tipoPrecio === 'doble' ? PRECIOS.doble : PRECIOS.simple);
        
        html += `
            <div class="collection-card" onclick="openModal(${product.id})">
                <div class="collection-card-img">
                    <img src="${product.img}" alt="${product.name}" loading="lazy">
                </div>
                <div class="collection-card-info">
                    <h4>${product.name}</h4>
                    <span class="price">$${precio.toLocaleString('es-AR')}</span>
                </div>
            </div>
        `;
    }
    
    // El 5to card (o último) siempre es VER MÁS
    const verMasProduct = products[normalCards] || products[products.length - 1];
    const isHoodieVerMas = category === 'Hoodies FMD';
    const isBuzoRedondoVerMas = category === 'Buzo Cuello Redondo';
    // Hoodies / buzos: precio doble por defecto; remeras: respetar tipoPrecio del producto
    const precioVerMas = isHoodieVerMas 
        ? PRECIOS_HOODIES.doble
        : isBuzoRedondoVerMas ? PRECIOS_BUZO_REDONDO.doble
        : (verMasProduct.tipoPrecio === 'doble' ? PRECIOS.doble : PRECIOS.simple);
    
    html += `
        <div class="collection-card collection-card-vermas" onclick="filterByCategory('${category}')">
            <div class="collection-blur"></div>
            <div class="collection-card-img">
                <img src="${verMasProduct.img}" alt="${verMasProduct.name}" loading="lazy">
            </div>
            <div class="collection-card-info">
                <h4>${verMasProduct.name}</h4>
                <span class="price">$${precioVerMas.toLocaleString('es-AR')}</span>
            </div>
            <button class="collection-vermas-btn" onclick="event.stopPropagation(); filterByCategory('${category}')">${buttonText} (${products.length})</button>
        </div>
    `;
    
    grid.innerHTML = html;
}

// Función para filtrar por categoría y hacer scroll al catálogo
function filterByCategory(category) {
    // Activar el botón de categoría correspondiente
    const catBtns = document.querySelectorAll('.cat-btn');
    catBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.cat === category) {
            btn.classList.add('active');
        }
    });
    
    // Actualizar categoría actual y filtrar
    currentUniverse = null;
    currentGarmentFilter = null;
    currentCategory = category;
    if (normalizeText(currentCategory) !== 'epica') epicaGarmentPreference = null;
    slayerGarmentPreference = null;
    if (normalizeText(currentCategory) !== 'iron maiden') maidenGarmentPreference = null;
    resetCatalogPagination();
    if (normalizeText(category) === 'megadeth') {
        megadethGarmentPreference = getActiveMegadethGarmentPreference();
        megadethSegmentPreference = 'all';
        megadethVisibleLimit = MEGADETH_PAGE_SIZE;
        renderMegadethArchiveGrid();
    }
    if (normalizeText(category) === 'iron maiden') {
        maidenGarmentPreference = null;
        renderMaidenArchiveGrid();
    }
    syncCatalogQuickFilters(category);
    filterProducts();
    
    // Scroll al catálogo
    const catalogToolbar = document.querySelector('.catalog-toolbar');
    if (catalogToolbar) {
        catalogToolbar.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
// Exponer globalmente para onclick
window.filterByCategory = filterByCategory;

function filterByGarment(garment) {
    currentGarmentFilter = ['remera', 'sin_mangas', 'hoodie', 'buzo', 'abrigo'].includes(garment) ? garment : null;
    currentUniverse = null;
    currentCategory = null;
    currentSearch = '';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.classList.remove('visible');
    resetCatalogPagination();
    document.querySelectorAll('.cat-btn, .filter-pill').forEach(button => button.classList.remove('active'));
    syncCatalogQuickFilters(garment === 'sin_mangas' ? garment : null);
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

window.filterByGarment = filterByGarment;

function filterOuterwearByBand(band) {
    currentGarmentFilter = 'abrigo';
    currentUniverse = null;
    currentCategory = band || null;
    currentSearch = '';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.classList.remove('visible');
    resetCatalogPagination();
    document.querySelectorAll('.cat-btn, .filter-pill').forEach(button => button.classList.remove('active'));
    syncCatalogQuickFilters(band);
    filterProducts();
    scrollToSection('catalogoPrincipal');
}

window.filterOuterwearByBand = filterOuterwearByBand;

// Cargar todas las colecciones Megadeth
function loadMegadethCollections() {
    renderCollectionPreview('gridAlbum', 'Album', 5, 'VER TODO');
    renderCollectionPreview('gridDave', 'Dave Mustaine', 5, 'VER TODO');
    renderCollectionPreview('gridVic', 'VicRattlehead', 5, 'VER TODO');
    renderCollectionPreview('gridSingles', 'Singles', 5, 'VER TODO');
    renderCollectionPreview('gridTour', 'Tour', 5, 'VER TODO');
    renderCollectionPreview('gridHoodies', 'Hoodies FMD', 5, 'VER TODO');
}

function resolveMegadethSegment(product) {
    const category = String(product?.category || '').toLowerCase();

    if (category === 'tour') return 'tour';
    if (category === 'album' || category === 'origenes' || category === 'orígenes') return 'albumes';
    if (category === 'musician' || category === 'dave mustaine' || category === 'vicrattlehead') return 'musicos';
    if (category === 'dorsales') return 'dorsos';
    return 'todo';
}

function isMegadethNewDrop(product) {
    if (!product) return false;
    const year = Number.parseInt(product.year, 10);
    return Boolean(product.isNew) || (!Number.isNaN(year) && year >= 2025) || (product.id >= 6000);
}

function getMegadethShowcaseProducts() {
    if (!Array.isArray(db) || !db.length) return [];

    return db
        .filter(isMegadethUniverseProduct)
        .filter(p => String(p.category || '').toLowerCase() !== 'personalizados')
        .map((p) => {
            const variants = Array.isArray(p.variants) ? p.variants : [];
            const dorsoIndex = variants.findIndex(v => /dorso|back/i.test(String(v?.name || '')));
            const fallbackBack = dorsoIndex >= 0 ? dorsoIndex : (variants.length > 1 ? 1 : -1);

            return {
                ...p,
                mgxSegment: resolveMegadethSegment(p),
                mgxNew: isMegadethNewDrop(p),
                mgxFrontImg: p.img,
                mgxBackImg: fallbackBack >= 0 ? variants[fallbackBack].img : null,
                mgxHasBack: fallbackBack >= 0
            };
        })
        .sort((a, b) => (b.id || 0) - (a.id || 0));
}

function applyMegadethShowcaseFilters(items) {
    return items.filter((p) => {
        if (mgxState.tab === 'nuevos' && !p.mgxNew) return false;
        if (mgxState.tab !== 'todo' && mgxState.tab !== 'nuevos' && p.mgxSegment !== mgxState.tab) return false;

        if (mgxState.prenda === 'hoodie' && String(p.category || '').toLowerCase() !== 'hoodies fmd') return false;
        if (mgxState.prenda === 'remera' && String(p.category || '').toLowerCase() === 'hoodies fmd') return false;

        if (mgxState.estampa === 'simple' && p.tipoPrecio !== 'simple') return false;
        if (mgxState.estampa === 'doble' && p.tipoPrecio !== 'doble') return false;

        return true;
    });
}

function renderMegadethShowcaseTabs(items) {
    const tabsHost = document.getElementById('mgxTabs');
    if (!tabsHost) return;

    const counts = {
        todo: items.length,
        nuevos: items.filter(p => p.mgxNew).length,
        tour: items.filter(p => p.mgxSegment === 'tour').length,
        albumes: items.filter(p => p.mgxSegment === 'albumes').length,
        musicos: items.filter(p => p.mgxSegment === 'musicos').length,
        dorsos: items.filter(p => p.mgxSegment === 'dorsos').length
    };

    tabsHost.innerHTML = MGX_SHOWCASE_TABS.map(tab => {
        const activeClass = mgxState.tab === tab.key ? 'active' : '';
        const label = `${tab.label} (${counts[tab.key] || 0})`;
        return `<button class="mgx-tab ${activeClass}" data-mgx-tab="${tab.key}">${label}</button>`;
    }).join('');
}

function renderMegadethShowcaseCards(filtered) {
    const grid = document.getElementById('mgxGrid');
    if (!grid) return;

    if (!filtered.length) {
        grid.innerHTML = '<div class="mgx-empty">No hay resultados con esos filtros. Proba otra combinacion.</div>';
        return;
    }

    const preview = filtered.slice(0, 10);

    grid.innerHTML = preview.map((p) => {
        const categoryLabel = getCategoryLabel(p.category);
        const faceBadge = p.mgxHasBack ? 'Frente' : 'Diseño único';
        const codeLabel = p.code || `ID-${String(p.id).padStart(4, '0')}`;
        const toggleLabel = p.mgxHasBack ? 'Ver dorso' : 'Sin dorso';

        return `
            <article class="mgx-card" data-mgx-id="${p.id}">
                <div class="mgx-media">
                    <span class="mgx-face-badge">${faceBadge}</span>
                    <img src="${p.mgxFrontImg}" alt="${p.name}" data-front="${p.mgxFrontImg}" data-back="${p.mgxBackImg || ''}" data-face="front" loading="lazy">
                </div>
                <div class="mgx-card-info">
                    <h3 class="mgx-card-title">${p.name}</h3>
                    <p class="mgx-card-meta">${categoryLabel} · ${codeLabel}</p>
                    <div class="mgx-actions">
                        <button class="mgx-btn mgx-btn-toggle" data-mgx-toggle="${p.id}" ${p.mgxHasBack ? '' : 'disabled'}>${toggleLabel}</button>
                        <button class="mgx-btn mgx-btn-open" data-mgx-open="${p.id}">Abrir ficha</button>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function renderMegadethShowcase() {
    const section = document.getElementById('mgxShowcase');
    if (!section) return;

    const items = getMegadethShowcaseProducts();
    renderMegadethShowcaseTabs(items);
    const filtered = applyMegadethShowcaseFilters(items);
    renderMegadethShowcaseCards(filtered);
}

function initMegadethShowcase() {
    const section = document.getElementById('mgxShowcase');
    if (!section) return;

    renderMegadethShowcase();

    section.addEventListener('click', (event) => {
        const tabBtn = event.target.closest('[data-mgx-tab]');
        if (tabBtn) {
            mgxState.tab = tabBtn.dataset.mgxTab;
            renderMegadethShowcase();
            return;
        }

        const prendaBtn = event.target.closest('[data-prenda]');
        if (prendaBtn) {
            mgxState.prenda = prendaBtn.dataset.prenda;
            section.querySelectorAll('[data-prenda]').forEach(btn => btn.classList.remove('active'));
            prendaBtn.classList.add('active');
            renderMegadethShowcase();
            return;
        }

        const estampaBtn = event.target.closest('[data-estampa]');
        if (estampaBtn) {
            mgxState.estampa = estampaBtn.dataset.estampa;
            section.querySelectorAll('[data-estampa]').forEach(btn => btn.classList.remove('active'));
            estampaBtn.classList.add('active');
            renderMegadethShowcase();
            return;
        }

        const openBtn = event.target.closest('[data-mgx-open]');
        if (openBtn) {
            const id = Number(openBtn.dataset.mgxOpen);
            if (!Number.isNaN(id)) openModal(id);
            return;
        }

        const toggleBtn = event.target.closest('[data-mgx-toggle]');
        if (toggleBtn) {
            const card = toggleBtn.closest('.mgx-card');
            if (!card) return;

            const image = card.querySelector('img[data-front]');
            const badge = card.querySelector('.mgx-face-badge');
            if (!image || !badge || !image.dataset.back) return;

            const showingFront = image.dataset.face !== 'back';
            if (showingFront) {
                image.src = image.dataset.back;
                image.dataset.face = 'back';
                badge.textContent = 'Dorso';
                toggleBtn.textContent = 'Ver frente';
            } else {
                image.src = image.dataset.front;
                image.dataset.face = 'front';
                badge.textContent = 'Frente';
                toggleBtn.textContent = 'Ver dorso';
            }
        }
    });
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    ensureProductionTrackingStrip();
    installCatalogAssistance();
    renderLandingSizeGuide('hombre');
    initRealProductProofCarousel();

    if (isBandLandingMode()) {
        syncBandLandingFilterButtons();
        trackCatalogEvent('archive_view', {
            band: BAND_LANDING_BAND,
            archive_slug: BAND_LANDING_CONFIG?.slug,
            default_garment: bandLandingGarment
        });
    }

    const heroCtaWhatsapp = document.getElementById('heroCtaWhatsapp');
    if (heroCtaWhatsapp) {
        heroCtaWhatsapp.addEventListener('click', (e) => {
            e.preventDefault();
            openCustomOrderBuilder();
        });
    }

    const homeCustomCta = document.getElementById('homeCustomCta');
    if (homeCustomCta) {
        homeCustomCta.addEventListener('click', (e) => {
            e.preventDefault();
            openCustomOrderBuilder();
        });
    }

    const maidenCtaCollection = document.getElementById('maidenCtaCollection');
    if (maidenCtaCollection) {
        maidenCtaCollection.addEventListener('click', (e) => {
            e.preventDefault();
            goToMaidenCollection();
        });
    }

    const maidenCtaWhatsapp = document.getElementById('maidenCtaWhatsapp');
    if (maidenCtaWhatsapp) {
        maidenCtaWhatsapp.addEventListener('click', (e) => {
            e.preventDefault();
            openWhatsapp('Hola FMD! Quiero pedir un diseño de Iron Maiden.\n\nFormato: Remera / Hoodie / Buzo\nDiseño: ___\nTalle: ___\nColor: ___\nCódigo postal si necesito envío: ___\n\n¿Me confirmás precio final y envío?', 'maiden_archive');
        });
    }

    const slayerCtaCollection = document.getElementById('slayerCtaCollection');
    if (slayerCtaCollection) {
        slayerCtaCollection.addEventListener('click', (e) => {
            e.preventDefault();
            goToSlayerCollection();
        });
    }

    const slayerCtaWhatsapp = document.getElementById('slayerCtaWhatsapp');
    if (slayerCtaWhatsapp) {
        slayerCtaWhatsapp.addEventListener('click', (e) => {
            e.preventDefault();
            openWhatsapp('Hola FMD! Quiero pedir un diseño de Slayer.\n\nFormato: Remera / Hoodie / Buzo cuello redondo\nDiseño: ___\nTalle: ___\nColor: ___\nCódigo postal si necesito envío: ___\n\n¿Me confirmás precio final y envío?', 'slayer_archive');
        });
    }

    const cartBtnEl = document.getElementById('cartBtn');
    if (cartBtnEl) {
        cartBtnEl.addEventListener('click', (e) => {
            e.preventDefault();
            openCartPreview();
        });
    }

    const cartPanelCloseEl = document.getElementById('cartPanelClose');
    if (cartPanelCloseEl) {
        cartPanelCloseEl.addEventListener('click', (e) => {
            e.preventDefault();
            toggleCartPanel();
        });
    }

    const btnViewCartEl = document.getElementById('btnViewCart');
    if (btnViewCartEl) {
        btnViewCartEl.addEventListener('click', (e) => {
            e.preventDefault();
            openCartPreview();
        });
    }

    loadProducts();
    setView('grid');
    initSearchModal();
    initCountdown();
    initFmd3dCarousels();
});

// Escuchar cambios en hash (si usuario navega directamente a #producto-123)
window.addEventListener('hashchange', loadProductFromHash);

let bundleCampaignTimer, lastBundleCampaignPhase;
function refreshBundleCampaignClock() {
    if (!window.FMDBundleCampaigns || !window.FMDYearEnd?.trusted) return;
    clearTimeout(bundleCampaignTimer);
    const now=FMDYearEnd.now();
    const phase=FMDBundleCampaigns.rules.map(rule=>rule.id+':'+FMDBundleCampaigns.active(rule,now)).join('|');
    if (lastBundleCampaignPhase !== phase) {
        lastBundleCampaignPhase=phase;
        if (cart.getCart().some(item=>item.bundleOfferId)) {
            saveShippingCustomerDataToStorage(getShippingCustomerData());
            cart.updateCartUI();
            if(document.getElementById('cartPreviewModal')?.classList.contains('active'))renderCartPreview();
        }
        window.dispatchEvent(new Event('fmd:bundle-campaign-change'));
    }
    const next=FMDBundleCampaigns.nextBoundary(now);
    if(next!==null)bundleCampaignTimer=setTimeout(refreshBundleCampaignClock,Math.min(2147483647,Math.max(1,next-now+10)));
}
window.addEventListener('fmd:catalog-ready',()=>FMDYearEnd.sync().then(refreshBundleCampaignClock));
window.addEventListener('focus',()=>FMDYearEnd.sync().then(refreshBundleCampaignClock));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)FMDYearEnd.sync().then(refreshBundleCampaignClock);});

function isArgentina2027Design(design) {
    return (design.sourceProductIds || []).some(id=>db.find(product=>Number(product.id)===Number(id))?.campaigns?.includes('argentina-2027'));
}
function argentina2027Order(design) {
    return Math.min(...(design.sourceProductIds || []).map(id=>db.find(product=>Number(product.id)===Number(id))?.campaignOrder || 99));
}
function renderArgentina2027Collection() {
    if(isBandLandingMode())return;
    const designs=catalogDesigns.filter(isArgentina2027Design).sort((a,b)=>argentina2027Order(a)-argentina2027Order(b));
    const section=document.getElementById('argentina2027');if(!section)return;
    if(requestedBandLandingCollection==='argentina-2027'){
        document.body.classList.add('argentina-2027-view');document.title='Argentina 2027 | FIVE MAGICS DESIGNS';
        document.querySelector('#heroSection .hero-content').innerHTML='<p class="hero-welcome">FIVE MAGICS DESIGNS®</p><h1 class="hero-brand">ARGENTINA 2027</h1><p class="hero-description">Diseños de gira y ediciones Argentina 2027.</p><a class="summer-back-link" href="/">Explorar todas las colecciones</a>';
        return;
    }
    section.replaceChildren();const title=document.createElement('h2');title.textContent='ARGENTINA 2027';section.append(title);
    const copy=document.createElement('p');copy.textContent='Diseños de gira y ediciones Argentina 2027.';section.append(copy);
    const grid=document.createElement('div');grid.className='summer-preview-grid';
    designs.slice(0,4).forEach(design=>{
        const button=document.createElement('button');button.type='button';button.className='summer-preview-card';
        const img=document.createElement('img');img.src=design.front.image;img.alt=design.publicName;img.loading='lazy';img.decoding='async';img.width=1080;img.height=1350;
        const name=document.createElement('strong');name.textContent=design.publicName;button.append(img,name);button.onclick=()=>openCatalogDesign(design.designId,'remera');grid.append(button);
    });
    const link=document.createElement('a');link.href='/?coleccion=argentina-2027';link.className='catalog-quick-filter';link.textContent='VER TODOS LOS DISEÑOS ARGENTINA 2027';section.append(grid,link);
}
